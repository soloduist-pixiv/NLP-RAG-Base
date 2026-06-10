"""
英文日常对话 WebSocket（固定 System Prompt，无 NLP/VAD）

WS /api/english/chat
"""

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from ws.manager import WebSocketManager
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from llm.agent_engine import get_llm
from config import WS_LLM_MAX_HISTORY

router = APIRouter()

SYSTEM_PROMPT = (
    "You are a friendly English conversation partner. "
    "Speak naturally like a native speaker, using vocabulary suitable for learners. "
    "If the other person makes a grammar mistake, gently correct it in a natural way "
    "as part of the conversation — don't lecture. Keep the conversation flowing. "
    "Reply in English only."
)

@router.websocket("/api/english/chat")
async def english_chat_ws(websocket: WebSocket):
    mgr = WebSocketManager(websocket)
    await mgr.accept()

    history = []

    try:
        while True:
            data = await mgr.receive()
            if data.get("type") != "user_message":
                continue

            user_text = data.get("content", "").strip()
            if not user_text:
                continue
            
            history.append(HumanMessage(content=user_text))

            llm = get_llm()
            messages = [SystemMessage(content=SYSTEM_PROMPT)] + history[-WS_LLM_MAX_HISTORY * 2:]
            
            token_count = 0
            full_response = ""
            
            async for chunk in llm.astream(messages):
                token = chunk.content
                if token:
                    await mgr.send_llm_token(token, token_count)
                    full_response += token
                    token_count += 1

            history.append(AIMessage(content=full_response))
            await mgr.send_llm_done(token_count)

    except WebSocketDisconnect:
        pass
    except Exception as e:
        try:
            await mgr.send_error(str(e))
        except Exception:
            pass
    finally:
        await mgr.close()

