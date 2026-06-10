"""
LangGraph workflow: NLP analysis node only.
LLM streaming is handled directly in the API layer for better control.
"""
from typing import TypedDict, Annotated, Sequence
from langgraph.graph import StateGraph, START, END
from langchain_core.messages import BaseMessage

from nlp.vad_analyzer import analyze as vad_analyze
from nlp.keyword_extractor import extract as extract_keywords
from nlp.emotion_classifier import classify_emotion
from mapper.prompt_builder import build_system_prompt, build_reflection
from mapper.persona_templates import PERSONAS


class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], lambda x, y: list(x) + list(y)]
    nlp_result: dict


def nlp_node(state: AgentState):
    """NLP 分析节点：计算 VAD、提取关键词、判断情绪人格。"""
    last_message = state["messages"][-1]
    user_text = last_message.content

    vad = vad_analyze(user_text)
    keywords = extract_keywords(user_text)
    emotion_result = classify_emotion(vad)
    reflection = build_reflection(vad, emotion_result["emotion"], emotion_result["persona"])

    persona_detail = PERSONAS.get(emotion_result["persona"], PERSONAS.get("日常闲聊型", ""))

    nlp_result = {
        "vad": vad,
        "emotion": emotion_result["emotion"],
        "persona": emotion_result["persona"],
        "persona_detail": persona_detail,
        "keywords": keywords,
        "reflection": reflection,
        "intensity": emotion_result.get("intensity", 0.5)
    }

    return {"nlp_result": nlp_result}


workflow = StateGraph(AgentState)
workflow.add_node("nlp_analyzer", nlp_node)
workflow.add_edge(START, "nlp_analyzer")
workflow.add_edge("nlp_analyzer", END)

emotion_app = workflow.compile()
