[根目录](../CLAUDE.md) > **backend**

# Backend — FastAPI 后端服务

FastAPI + LangChain + LangGraph 后端，提供情感分析、英语教学、RAG 检索和笔记展示功能。

---

## 模块职责

| 子模块 | 路径 | 职责 |
|--------|------|------|
| **API 端点** | `api/` | HTTP REST + WebSocket 接口层 |
| **LangGraph Agent** | `agent/` | 情感分析变色龙的工作流编排 |
| **NLP 引擎** | `nlp/` | VAD 情感计算、关键词提取、情绪分类 |
| **Prompt 映射器** | `mapper/` | VAD 数值到 12 人格 System Prompt 的映射 |
| **LLM 引擎** | `llm/` | Qwen3.5-2B 推理封装（HuggingFace + llama-cpp-python） |
| **RAG 引擎** | `rag/` | Jina Embeddings + FAISS 检索增强生成 |
| **WebSocket** | `ws/` | 双通道 WebSocket 推送管理 |
| **数据** | `data/` | 词库、VAD 词典、笔记存储 |

---

## 入口与启动

```bash
cd backend
pip install -r requirements.txt
python main.py
# FastAPI 运行在 http://localhost:8000
# Swagger 文档: http://localhost:8000/docs
```

配置文件：`config.py`，包含模型路径、WebSocket 参数、RAG 参数等。

---

## 对外接口

### REST API

| 端点 | 方法 | 功能 | LLM? | RAG? |
|------|------|------|------|------|
| `/api/health` | GET | 健康检查 | - | - |
| `/api/english/translate/generate` | POST | AI 出翻译题 | Yes | Yes |
| `/api/english/translate/grade` | POST | AI 批改翻译 | Yes | Yes |
| `/api/english/writing/generate` | POST | AI 出作文题 | Yes | Yes |
| `/api/english/writing/grade` | POST | AI 批改作文 | Yes | Yes |
| `/api/english/spelling/question` | GET | 随机抽词 | - | - |
| `/api/english/spelling/check` | POST | 校对答案 | - | - |
| `/api/notes/list` | GET | 笔记目录树 | - | - |
| `/api/notes/file` | GET | 返回笔记文件 | - | - |

### WebSocket 端点

| 端点 | 协议 | 功能 |
|------|------|------|
| `/api/emotion/chat/ws` | WebSocket | 情感分析聊天（双通道：NLP 结果 + LLM 流式 token） |
| `/api/english/chat` | WebSocket | 英文口语对话（固定 System Prompt，无 NLP） |

---

## 关键依赖与配置

### Python 依赖 (`requirements.txt`)

| 依赖 | 用途 |
|------|------|
| fastapi / uvicorn | Web 框架 |
| websockets | WebSocket 支持 |
| transformers / torch | 模型推理 |
| snownlp / vader-sentiment | NLP 情感分析 |
| faiss-cpu | 向量索引 |
| peft | LoRA 微调 |
| llama-cpp-python | GGUF 模型推理 |
| langchain / langchain-community | LLM 调用链 |
| langgraph | Agent 工作流编排 |

### 关键路径 (配置于 `config.py`)

| 路径配置 | 说明 |
|----------|------|
| `QWEN_MODEL_PATH` | Qwen3.5-2B 完整模型目录 |
| `GGUF_MODEL_PATH` | GGUF 量化模型文件 |
| `JINA_MODEL_PATH` | Jina Embeddings 模型目录 |
| `FAISS_INDEX_PATH` | FAISS 索引文件 |
| `NOTES_PATH` | 笔记文件存储目录 |
| `WORD_LIST_PATH` | 单词拼写词库 |
| `DOMINANCE_DICT_PATH` | D 维关键词词典 |

---

## 数据模型

### VAD 情感分析流水线

```
用户输入文本
  → vad_aggregator.py: 词级 VAD 词典 + 句法规则修正 + TF-IDF 加权聚合
  → keyword_extractor.py: SnowNLP 分词 + TF-IDF 关键词提取
  → emotion_classifier.py: VAD 规则引擎 → 12 种复合情绪
  → prompt_builder.py: 情绪 → 人格模板 → 完整 System Prompt
  → LangGraph → LLM 生成
```

### 12 人格模板

| 情绪 | 人格 | 适用场景 |
|------|------|---------|
| 愤怒委屈 | 冷静安抚型 | V<-0.3, A>0.3, D<-0.1 |
| 悲伤无助 | 温柔陪伴型 | V<-0.5, A<=0.55, D<-0.1 |
| 喜悦兴奋 | 欢快共鸣型 | V>0.4, A>0.35 |
| 焦虑紧张 | 理性引导型 | V<-0.1, A>0.3, D>-0.5 |
| 平静满足 | 日常闲聊型 | V>0, A<0.35 |
| 失望疏离 | 共情倾听型 | V<-0.1, A<0.4, D>-0.3 |
| 好奇期待 | 热情回应型 | V>0.3, A>0.4, D<-0.1 |
| 嫉妒不满 | 幽默化解型 | V<-0.4, A>0.5 |
| 羞愧内疚 | 接纳宽慰型 | V<0, A<0.45, D<-0.15 |
| 自豪自信 | 赞美肯定型 | V>0.4, D>0.2, A>0.2 |
| 怀疑警惕 | 坦诚透明型 | -0.3<V<0.3, A>0.3, D>0.3 |
| 疲惫倦怠 | 轻松充电型 | A<0.2, D<-0.1 |

---

## 测试与质量

- **当前状态**: 无自动化测试
- **推荐框架**: pytest + httpx
- **建议覆盖**:
  - NLP 引擎单元测试（VAD 聚合、情绪分类阈值）
  - API 端点集成测试
  - WebSocket 双通道协议测试

---

## 常见问题 (FAQ)

**Q: 模型加载失败？**
A: 确保 `config.py` 中的模型路径正确。首次启动会自动加载。

**Q: RAG 索引为空？**
A: 确保 `resources/English/` 目录下有知识库文件。首次启动自动构建索引。

**Q: WebSocket 连接失败？**
A: 检查前端 `WS_URL` 是否指向 `ws://localhost:8000/api/emotion/chat/ws`。

---

## 相关文件清单

```
backend/
├── main.py              # 入口
├── config.py            # 配置
├── requirements.txt     # 依赖
├── start.bat            # 启动脚本
├── api/
│   ├── emotion_chat.py  # 情感 WS 端点
│   ├── english_chat.py  # 英语 WS 端点
│   ├── english_translate.py  # 翻译 API
│   ├── english_writing.py    # 写作 API
│   ├── english_spelling.py   # 拼写 API
│   └── notes.py         # 笔记 API
├── agent/
│   └── emotion_graph.py # LangGraph 工作流
├── ws/
│   └── manager.py       # WebSocket 管理
├── nlp/
│   ├── vad_analyzer.py  # VAD 分析器
│   ├── vad_aggregator.py # VAD 聚合引擎
│   ├── keyword_extractor.py # 关键词提取
│   └── emotion_classifier.py # 情绪分类
├── mapper/
│   ├── emotion_table.py # 规则映射表
│   ├── persona_templates.py # 人格模板
│   └── prompt_builder.py # Prompt 拼装
├── llm/
│   ├── qwen_engine.py   # HF Transformers 封装
│   └── agent_engine.py  # LangChain LlamaCpp 封装
├── rag/
│   ├── embedder.py      # Jina 嵌入
│   ├── vector_store.py  # FAISS 索引
│   └── retriever.py     # 检索接口
└── data/
    ├── word_list.json   # 词库
    ├── dominance_dict.json # D 维词典
    ├── vad_lexicon.json # VAD 词典
    └── notes/           # 笔记存放
```

---

## 变更记录

| 日期 | 变更 | 描述 |
|------|------|------|
| 2026-06-07 | 初始文档生成 | 模块全量扫描 |
