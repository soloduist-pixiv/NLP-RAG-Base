"""
Personal AI Platform — FastAPI 入口
双击运行或 python main.py
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.emotion_chat import router as emotion_router
from api.english_translate import router as translate_router
from api.english_writing import router as writing_router
from api.english_spelling import router as spelling_router
from api.english_chat import router as english_chat_router
from api.notes import router as notes_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # 启动时：初始化 RAG 知识库
    try:
        from rag.retriever import initialize_knowledge_base
        initialize_knowledge_base()
    except Exception as e:
        print(f"[Startup] RAG init skipped: {e}")
    yield
    # 关闭时：清理资源


app = FastAPI(title="Personal AI Platform", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(emotion_router)
app.include_router(translate_router)
app.include_router(writing_router)
app.include_router(spelling_router)
app.include_router(english_chat_router)
app.include_router(notes_router)


@app.get("/api/health")
def health():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

