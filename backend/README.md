# Backend — FastAPI 后端服务

Personal AI Platform 的后端 API 服务，提供情感分析、英语教学、RAG 检索增强和笔记展示功能。

## 快速启动

```bash
cd backend
pip install -r requirements.txt
python main.py
# → http://localhost:8000
# Swagger 文档: http://localhost:8000/docs
```

## 核心功能

| 板块 | 端点 | 说明 |
|------|------|------|
| 情感变色龙 | `/api/emotion/chat/ws` | WebSocket 双通道：NLP 即时分析 + LLM 流式生成 |
| 英语翻译 | `/api/english/translate/*` | AI 出题 + 批改，RAG 增强 |
| 英语写作 | `/api/english/writing/*` | AI 出题 + 批改，RAG 增强 |
| 英语拼写 | `/api/english/spelling/*` | 纯 Python 规则引擎，不走 LLM |
| 英语对话 | `/api/english/chat` | WebSocket 口语自由对话 |
| 笔记服务 | `/api/notes/*` | 目录树 + 文件读取（PDF/Markdown/HTML） |

## 架构

```
API 层 (FastAPI) → Agent 层 (LangGraph) → NLP 引擎 (VAD + 规则)
                                           → LLM 引擎 (Qwen3.5-2B)
                                           → RAG 引擎 (Jina + FAISS)
```

详见 [CLAUDE.md](./CLAUDE.md) 和 [DESIGN.md](./DESIGN.md)。
