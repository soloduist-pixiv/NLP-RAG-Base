from fastapi import WebSocket
import json
import asyncio

class WebSocketManager:
    """
    双通道推送管理：
    - 通道1: NLP分析结果，<100ms 即时推送
    - 通道2: LLM 流式 token，逐 token 推送
    """

    def __init__(self, websocket: WebSocket):
        self.ws = websocket

    async def accept(self):
        await self.ws.accept()

    async def send_nlp_result(self, vad, emotion, persona, keywords, reflection, **extra):
        """通道1: 推送 NLP 分析结果 + 人格详情"""
        payload = {
            "type": "nlp_result",
            "vad": vad,
            "emotion": emotion,
            "persona": persona,
            "keywords": keywords,
            "reflection": reflection
        }
        if extra.get("persona_detail"):
            payload["persona_detail"] = extra["persona_detail"]
        await self.ws.send_json(payload)

    async def send_llm_token(self, token: str, index: int):
        """通道2: 推送 LLM 流式 token"""
        await self.ws.send_json({
            "type": "llm_token",
            "token": token,
            "index": index
        })

    async def send_llm_done(self, total_tokens: int):
        """通道2: 流式结束"""
        await self.ws.send_json({
            "type": "llm_done",
            "total_tokens": total_tokens
        })

    async def send_error(self, message: str):
        await self.ws.send_json({"type": "error", "message": message})

    async def receive(self) -> dict:
        data = await self.ws.receive_text()
        return json.loads(data)

    async def close(self):
        try:
            await self.ws.close()
        except Exception:
            pass
