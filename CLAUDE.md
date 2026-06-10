# Personal AI Platform (全栈个人 AI 平台)

一个三板块 AI 平台：英语学习助手、情感分析变色龙 Agent、笔记展示。

**技术定位：** 本地模型 + NLP 情感计算 + RAG 知识增强 + 实时可视化，展示 NLP/AI 工程全栈能力。

---

## 架构总览

```
                                        ┌─────────────────────────────┐
                                        │    React Frontend (Vite)    │
                                        │                             │
                                        │  HomePage (3 板块入口)      │
                                        │     /emotion                │
                                        │     /english/{translate,    │
                                        │       writing,spelling,chat}│
                                        │     /notes                  │
                                        │                             │
                                        │  WebSocket (双通道) / HTTP  │
                                        └──────────┬──────────────────┘
                                                   │
                                        ┌──────────▼──────────────────┐
                                        │   FastAPI Server (Python)   │
                                        │                             │
                                        │  NLP 引擎 │ VAD映射│ RAG    │
                                        │  VAD计算  │人格模板│ Jina   │
                                        │  关键词提取│Prompt拼│ FAISS  │
                                        │  情绪分类  │装      │ 检索   │
                                        │                             │
                                        │  Qwen3.5-2B (GGUF + LoRA)  │
                                        └─────────────────────────────┘
```

---

## 模块结构图

```mermaid
graph TD
    A["(根) Personal AI Platform"] --> B["backend"];
    A --> C["frontend"];
    A --> D["Qwen3.5-2B"];
    A --> E["jina-embeddings-v5-text-nano"];
    A --> F["resources"];

    B --> B1["api: HTTP/WS 端点"];
    B --> B2["agent: LangGraph 工作流"];
    B --> B3["nlp: VAD 情感分析"];
    B --> B4["mapper: 人格 Prompt 映射"];
    B --> B5["llm: 大模型推理封装"];
    B --> B6["rag: RAG 检索增强"];
    B --> B7["ws: WebSocket 双通道管理"];
    B --> B8["data: 词库/词典/笔记"];

    C --> C1["pages: 7 个页面组件"];
    C --> C2["components: UI 组件库"];
    C --> C3["hooks: 自定义 Hooks"];

    F --> F1["English: RAG 知识库"];

    click B "./backend/CLAUDE.md" "查看 backend 模块文档"
    click C "./frontend/CLAUDE.md" "查看 frontend 模块文档"
    click D "./Qwen3.5-2B/CLAUDE.md" "查看 Qwen3.5-2B 模块文档"
    click E "./jina-embeddings-v5-text-nano/CLAUDE.md" "查看 jina-embeddings 模块文档"
    click F "./resources/CLAUDE.md" "查看 resources 目录文档"
    click F1 "./resources/English/CLAUDE.md" "查看 English 资源模块文档"
```

---

## 模块索引

| 模块 | 路径 | 语言/技术栈 | 入口 | 职责 |
|------|------|------------|------|------|
| **backend** | `backend/` | Python (FastAPI + LangChain + LangGraph) | `backend/main.py` | 后端 API 服务：情感分析、英语学习、RAG、笔记服务 |
| **frontend** | `frontend/` | React 19 + Vite + Recharts | `frontend/src/main.jsx` | 前端 SPA：路由/状态/可视化 |
| **Qwen3.5-2B** | `Qwen3.5-2B/` | Python (Transformers + LoRA) | `Qwen3.5-2B/chat.py` | Qwen 3.5 语言模型权重 + 训练/推理脚本 |
| **jina-embeddings** | `jina-embeddings-v5-text-nano/` | Python (Transformers) | `modeling_jina_embeddings_v5.py` | Jina Embeddings v5 (239M, 768-dim) 嵌入模型 |
| **English RAG** | `resources/English/` | Markdown + JSON | - | 英语教学知识库（翻译/写作/纠错指南 + 范文） |

---

## 运行与开发

### 后端启动

```bash
cd backend
pip install -r requirements.txt
python main.py
# FastAPI 运行在 http://localhost:8000
```

### 前端启动

```bash
cd frontend
npm install
npm run dev
# Vite 运行在 http://localhost:5173
```

### 关键配置 (`backend/config.py`)

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| `QWEN_MODEL_PATH` | Qwen3.5-2B 模型路径 | `D:/PersonalProject/Qwen3.5-2B` |
| `GGUF_MODEL_PATH` | GGUF 量化模型路径（用于 agent_engine） | `D:/PersonalProject/Qwen3.5-2B/qwen-2b-finetuned-q4_k_m.gguf` |
| `JINA_MODEL_PATH` | Jina Embeddings 模型路径 | `D:/PersonalProject/jina-embeddings-v5-text-nano` |
| `FAISS_INDEX_PATH` | FAISS 向量索引路径 | `backend/rag/faiss_index` |
| `DEVICE` | 运行设备 | `cpu`（或 `cuda` 通过环境变量） |

---

## 测试策略

当前项目**缺少自动化测试**。建议补充：

| 层级 | 建议框架 | 覆盖范围 |
|------|---------|---------|
| 单元测试 | pytest (backend) | NLP 引擎（VAD 计算、情绪分类、关键词提取） |
| 单元测试 | vitest (frontend) | 组件渲染、useWebSocket hook |
| 集成测试 | pytest + httpx | API 端点（翻译/写作/拼写/笔记） |
| E2E 测试 | Playwright | 完整用户流程 |

---

## 编码规范

- **Python**: 遵循 PEP 8，使用 `ruff` 进行 lint
- **JavaScript/JSX**: 使用 ESLint (`frontend/eslint.config.js`)
- **命名**: 小写蛇形（Python）/ camelCase（JS）
- **API 路径**: 统一 `/api/{module}/{action}` 命名风格
- **类型提示**: Python 已使用类型标注，前端推荐补充 PropTypes 或迁移 TypeScript

---

## AI 使用指引

- **模型选择**: 核心对话使用 Qwen3.5-2B，推理使用 HuggingFace Transformers 或 llama-cpp-python
- **流式生成**: 后端使用 `TextIteratorStreamer`，前端通过 WebSocket 接收逐 token 推送
- **RAG**: 英语教学功能使用 Jina Embeddings + FAISS 检索增强生成
- **LoRA 微调**: Qwen3.5-2B 支持通过 `Lora.py` 脚本进行低秩适配微调
- **情感分析**: 纯 NLP 方案（VAD 词典 + 规则引擎），零神经网络依赖

---

## 变更记录 (Changelog)

| 日期 | 变更 | 描述 |
|------|------|------|
| 2026-06-07 | 初始文档生成 | 项目全仓扫描，生成根级和模块级 CLAUDE.md |
