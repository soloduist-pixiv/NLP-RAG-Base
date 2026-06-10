# Personal AI Platform

**全栈个人 AI 平台** — 三板块 AI 应用：英语学习助手、情感分析变色龙 Agent、笔记展示。

本地模型驱动，纯 NLP + RAG + 实时可视化，展示 NLP/AI 工程全栈能力。

---

## 架构

```
┌─────────────────────────────────┐
│     React 19 + Vite (SPA)       │
│  玻璃拟态 UI · Recharts · WS    │
├─────────────────────────────────┤
│     FastAPI + LangGraph          │
│  NLP 引擎 · RAG · 会话 Memory   │
├──────────────┬──────────────────┤
│ Qwen3.5-2B   │ Jina Embeddings  │
│ (GGUF+LoRA)  │ (768-dim, FAISS) │
└──────────────┴──────────────────┘
```

---

## 三大板块

### 🎭 Emotion Analysis Agent

情感分析变色龙 — 输入一句话，实时检测 12 种复合情绪，AI 自动切换对应人格与你对话。

- **VAD 三轴情感模型**：效价 / 唤醒度 / 支配度，含折线图实时追踪
- **12 人格自动切换**：愤怒时冷静安抚、悲伤时温柔陪伴、焦虑时理性引导…
- **双通道 WebSocket**：NLP 结果 <100ms 即时推送 + LLM 流式逐 token 生成
- **会话持久化**：断线重连自动恢复对话历史

### 📚 English Learning Assistant

英语学习助手 — AI 出题、批改、纠错，RAG 知识增强。

- **翻译练习**：AI 生成中文句子 → 用户翻译 → AI 评分纠错
- **写作批改**：AI 出作文题 → 用户写作 → 语法/用词/结构点评
- **单词拼写**：随机抽词 → 用户拼写 → 即时校对（纯规则引擎，不走 LLM）
- **口语对话**：WebSocket 自由英语对话

### 📝 Notes Viewer

笔记展示 — 支持 PDF / Markdown / HTML 格式浏览，目录树导航。

---

## 快速开始

### 前置条件

- Python 3.10+
- Node.js 20+
- Git LFS（模型权重仓库需要）

### 1. 克隆模型

```bash
git clone https://huggingface.co/Qwen/Qwen3.5-2B Qwen3.5-2B
git clone https://huggingface.co/jinaai/jina-embeddings-v5-text-nano jina-embeddings-v5-text-nano
```

### 2. 启动后端

```bash
cd backend
pip install -r requirements.txt
python main.py
# → http://localhost:8000
# Swagger: http://localhost:8000/docs
```

### 3. 启动前端

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

---

## 技术栈

| 层 | 技术 | 说明 |
|----|------|------|
| **LLM** | Qwen3.5-2B (GGUF Q4_K_M) | 对话生成，支持 LoRA 微调 |
| **Embedding** | Jina Embeddings v5 (239M, 768d) | RAG 语义检索 |
| **NLP** | VAD 词典 + SnowNLP + 规则引擎 | 零神经网络情感分析 |
| **后端** | FastAPI + LangChain + LangGraph | API 服务 + Agent 编排 |
| **前端** | React 19 + Vite + Recharts | SPA + 实时可视化 |
| **向量库** | FAISS (CPU) | 本地向量检索 |
| **记忆** | JSON 文件 + 内存缓存 | 会话持久化 |

---

## 项目结构

```
PersonalAI/
├── backend/                     # FastAPI 后端
│   ├── api/                     # HTTP + WebSocket 端点
│   ├── agent/                   # LangGraph 工作流
│   ├── nlp/                     # VAD 情感引擎
│   ├── mapper/                  # 情绪→人格 Prompt 映射
│   ├── llm/                     # Qwen 推理封装
│   ├── rag/                     # Jina + FAISS 检索
│   ├── ws/                      # WebSocket 管理
│   ├── memory/                  # 会话持久化
│   ├── data/                    # 词库/词典/笔记
│   └── config.py                # 全局配置
├── frontend/                    # React SPA
│   └── src/
│       ├── pages/               # 7 个页面组件
│       ├── components/          # UI 组件库
│       └── hooks/               # useWebSocket
├── Qwen3.5-2B/                  # 模型权重 (git submodule)
├── jina-embeddings-v5-text-nano/ # Embedding 模型 (git submodule)
├── resources/                   # 知识库资源
│   └── English/                 # RAG 语料
├── CLAUDE.md                    # AI 开发指引
└── README.md
```

---

## API 总览

| 端点 | 方法 | 功能 |
|------|------|------|
| `/api/health` | GET | 健康检查 |
| `/api/emotion/chat/ws` | WS | 情感分析对话（双通道） |
| `/api/english/translate/generate` | POST | AI 出翻译题 |
| `/api/english/translate/grade` | POST | AI 批改翻译 |
| `/api/english/writing/generate` | POST | AI 出作文题 |
| `/api/english/writing/grade` | POST | AI 批改作文 |
| `/api/english/spelling/question` | GET | 随机抽单词 |
| `/api/english/spelling/check` | POST | 校对拼写 |
| `/api/english/chat` | WS | 英语口语对话 |
| `/api/notes/list` | GET | 笔记目录树 |
| `/api/notes/file` | GET | 笔记文件内容 |

---

## 配置

编辑 `backend/config.py`：

| 配置 | 说明 | 默认 |
|------|------|------|
| `DEVICE` | `cpu` / `cuda` | 自动检测 |
| `QWEN_MODEL_PATH` | 模型目录 | `../Qwen3.5-2B` |
| `GGUF_MODEL_PATH` | 量化模型 | `../Qwen3.5-2B/qwen-2b-finetuned-q4_k_m.gguf` |
| `JINA_MODEL_PATH` | Embedding 目录 | `../jina-embeddings-v5-text-nano` |
| `WS_LLM_MAX_HISTORY` | 对话上下文轮数 | `8` |
| `MEMORY_MAX_HISTORY` | 持久化最大轮数 | `20` |
| `RAG_TOP_K` | 检索返回条数 | `3` |

---

## 文档

- [CLAUDE.md](./CLAUDE.md) — AI 开发指引 + 架构全貌
- [backend/CLAUDE.md](./backend/CLAUDE.md) — 后端模块详解
- [backend/DESIGN.md](./backend/DESIGN.md) — 后端设计决策
- [frontend/CLAUDE.md](./frontend/CLAUDE.md) — 前端模块详解
- [frontend/DESIGN.md](./frontend/DESIGN.md) — 前端设计决策

---

*本地模型 + 全栈 AI，展示完整 NLP 工程能力。*
