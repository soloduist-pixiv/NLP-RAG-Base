"""
翻译练习 API

POST /api/english/translate/generate  → AI 出翻译题
POST /api/english/translate/grade     → AI 批改翻译
"""

from fastapi import APIRouter
from pydantic import BaseModel
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from llm.agent_engine import get_llm
from rag.retriever import build_context_for_prompt

router = APIRouter()

SYSTEM_GENERATE = (
    "你是英语翻译出题专家。严格按以下格式出题，不要添加额外内容。\n\n"
    "【{{难度}}翻译题 - {{中译英/英译中}}】\n"
    "题目：{{一句/段自然的中文或英文}}\n"
    "要求：\n"
    "- {{考察点1}}\n"
    "- {{考察点2}}\n"
    "- {{考察点3}}\n"
    "评分标准：\n"
    "- {{维度1}}（{{百分比}}%）：{{说明}}\n"
    "- {{维度2}}（{{百分比}}%）：{{说明}}\n"
    "- {{维度3}}（{{百分比}}%）：{{说明}}"
)

SYSTEM_GRADE = (
    "你是英语翻译批改专家。严格按以下格式批改学生翻译，不要添加额外内容。\n\n"
    "【批改结果】\n"
    "原文：{{原文}}\n"
    "学生译文：{{学生译文}}\n"
    "得分：{{总分}}/100\n\n"
    "【逐项纠错】\n"
    "1. {{错误类型}}：{{解释}} → {{正确写法}} [{{错误编号如T1-T10}}]\n"
    "（每个错误单独编号，最多列5个）\n\n"
    "【亮点】{{肯定1-2个做得好的地方，具体到词汇或句式}}\n\n"
    "【参考译文】{{自然流畅的完整译文}}"
)


class GenerateRequest(BaseModel):
    difficulty: str = "beginner"
    direction: str = "cn2en"


class GradeRequest(BaseModel):
    question: str
    student_answer: str
    difficulty: str = "beginner"
    direction: str = "cn2en"


@router.post("/api/english/translate/generate")
def translate_generate(req: GenerateRequest):
    dir_text = "中译英" if req.direction == "cn2en" else "英译中"

    # RAG: 检索同难度翻译范例
    rag_context = build_context_for_prompt(
        f"{req.difficulty} {dir_text} 翻译题 {req.direction}"
    )

    prompt = ChatPromptTemplate.from_messages([
        ("system", SYSTEM_GENERATE),
        ("user", "请出一道{difficulty}难度的{dir_text}翻译题。{rag_context}")
    ])
    
    chain = prompt | get_llm() | StrOutputParser()
    response = chain.invoke({
        "difficulty": req.difficulty, 
        "dir_text": dir_text,
        "rag_context": rag_context
    })

    return {"source": response, "difficulty": req.difficulty, "direction": req.direction}


@router.post("/api/english/translate/grade")
def translate_grade(req: GradeRequest):
    # RAG: 检索相关错误类型和批改范例
    rag_context = build_context_for_prompt(
        f"翻译批改 {req.difficulty} {req.direction} {req.student_answer[:100]}"
    )

    prompt = ChatPromptTemplate.from_messages([
        ("system", SYSTEM_GRADE),
        ("user", "请批改以下{difficulty}难度翻译。\n原文：{question}\n学生译文：{student_answer}\n{rag_context}")
    ])
    
    chain = prompt | get_llm() | StrOutputParser()
    response = chain.invoke({
        "difficulty": req.difficulty,
        "question": req.question,
        "student_answer": req.student_answer,
        "rag_context": rag_context
    })

    return {"feedback": response}
