"""
情感分析 WebSocket 端点

双通道推送：
  通道1: NLP 分析结果（<100ms，经由 LangGraph NLP 节点）
  通道2: LLM 流式生成（astream 逐 token 推送）

会话持久化：通过 session_id 查询参数关联对话历史，断线重连后自动恢复。
"""
import traceback
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from ws.manager import WebSocketManager
from agent.emotion_graph import emotion_app
from mapper.prompt_builder import build_system_prompt
from llm.agent_engine import get_llm
from memory.session_store import get_memory
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage
from config import WS_LLM_MAX_HISTORY

router = APIRouter()

# 启动时触发 memory 初始化
_memory = get_memory()


async def _process_message(user_text: str, session_id: str, history: list, mgr, llm):
    """处理单条用户消息：NLP 分析 + Prompt 构建 + LLM 流式生成"""
    history.append(HumanMessage(content=user_text))
    _memory.append_and_save(session_id, HumanMessage(content=user_text))

    # Step 1: NLP 分析（LangGraph）
    current_messages = history[-(WS_LLM_MAX_HISTORY * 2):]
    nlp_state = await emotion_app.ainvoke({"messages": current_messages})
    nlp_result = nlp_state.get("nlp_result", {})

    if nlp_result:
        await mgr.send_nlp_result(
            vad=nlp_result["vad"],
            emotion=nlp_result["emotion"],
            persona=nlp_result["persona"],
            persona_detail=nlp_result["persona_detail"],
            keywords=nlp_result["keywords"],
            reflection=nlp_result["reflection"]
        )

    # Step 2: 构建动态 System Prompt
    intensity_raw = nlp_result.get("intensity", 0.5)
    intensity = intensity_raw if isinstance(intensity_raw, (int, float)) else 0.5
    system_text = build_system_prompt(
        nlp_result.get("emotion", "平静满足"),
        nlp_result.get("persona", "日常闲聊型"),
        intensity
    )
    messages = [SystemMessage(content=system_text)] + list(current_messages)

    # Step 3: LLM 流式生成（通道2）
    token_count = 0
    full_response = ""
    async for chunk in llm.astream(messages):
        token = chunk.content
        if token:
            await mgr.send_llm_token(token, token_count)
            full_response += token
            token_count += 1

    history.append(AIMessage(content=full_response))
    _memory.append_and_save(session_id, AIMessage(content=full_response))
    await mgr.send_llm_done(token_count)


@router.websocket("/api/emotion/chat/ws")
async def emotion_chat_ws(websocket: WebSocket):
    session_id = websocket.query_params.get("session_id", "")
    session_id, history = _memory.get_or_create(session_id)

    mgr = WebSocketManager(websocket)
    await mgr.accept()

    # 告知前端 session_id（新会话时前端需要记录下来）
    await mgr.ws.send_json({"type": "session", "session_id": session_id})

    llm = get_llm()

    try:
        while True:
            data = await mgr.receive()
            if data.get("type") != "user_message":
                continue
            user_text = data.get("content", "").strip()
            if not user_text:
                continue
            await _process_message(user_text, session_id, history, mgr, llm)
    except WebSocketDisconnect:
        pass
    except Exception as e:
        traceback.print_exc()
        try:
            await mgr.send_error(str(e))
        except Exception:
            pass
    finally:
        await mgr.close()
