# Backend — 设计决策文档

## 架构决策

### 1. VAD 词典 + 规则引擎 vs 神经网络情感分析

**选择：纯 NLP 方案（VAD 词典 + 句法规则 + TF-IDF 加权）**

- **零推理延迟**：词典查表 < 100ms，满足 WebSocket 即时推送需求
- **可解释性**：每个维度（V/A/D）的计算路径完全透明，便于调试和展示
- **零 GPU 依赖**：情感分析不需要加载模型，CPU 即可运行
- **中文适配**：VAD 词典针对中文情感词标注，规则引擎支持中文句法特征（否定、程度副词、被动/把字结构）

### 2. WebSocket 双通道推送

**选择：单一 WebSocket 连接内分 type 推送（nlp_result / llm_token / llm_done）**

- **通道1 (nlp_result)**：NLP 分析完成后立即推送（< 100ms），前端可先渲染 VAD 仪表盘
- **通道2 (llm_token)**：LLM 流式逐 token 推送，实现打字机效果
- **优势**：单连接减少握手开销，type 字段区分消息类型，前端按 type 路由到不同 UI 更新逻辑

### 3. LangGraph 编排 Agent 工作流

**选择：LangGraph StateGraph 编排 NLP → Prompt → LLM 流水线**

- 节点化设计：每个处理步骤（NLP 分析、关键词提取、情绪分类、人格映射）作为独立节点
- 状态传递：`nlp_result` dict 在节点间流转，下游节点可访问上游输出
- 可扩展：新增处理步骤只需添加节点和边，不影响现有流程

### 4. 双 LLM 引擎并存

**选择：HuggingFace Transformers（主）+ llama-cpp-python（GGUF 备选）**

- `qwen_engine.py`：完整精度推理，支持 LoRA 动态加载
- `agent_engine.py`：GGUF Q4_K_M 量化推理，CPU 友好，内存占用 ~1.2GB
- 切换方式：`config.py` 中修改 `USE_GGUF` 标志

### 5. RAG 检索引擎

**选择：Jina Embeddings v5 (768-dim) + FAISS 向量索引**

- Jina v5 支持中英双语，768 维在精度和速度间平衡
- FAISS CPU 版本，无需 GPU
- 首次启动自动构建索引，增量更新

## 数据流

```
用户输入 → vad_aggregator (词级 VAD 聚合)
         → keyword_extractor (TF-IDF 关键词)
         → emotion_classifier (VAD → 12 情绪分类)
         → prompt_builder (情绪 + 人格 → System Prompt)
         → LangGraph (状态编排)
         → LLM (Qwen3.5-2B 流式生成)
```

## 配置约定

- 所有路径配置集中在 `config.py`，使用 `os.path.realpath()` 防止路径遍历
- 模型路径默认相对于项目根目录的 `Qwen3.5-2B/` 和 `jina-embeddings-v5-text-nano/`
- `DEVICE` 环境变量控制 CPU/CUDA，默认 `cpu`

### 6. 会话持久化 Memory

**选择：内存缓存 + JSON 文件双写**

- `ConversationMemory` 单例：启动时从 `backend/data/conversations/*.json` 全量加载到 `dict[str, list[BaseMessage]]`
- 每次消息追加同时写内存和磁盘（write-through）
- `session_id` 由前端生成（`localStorage` 持久化），通过 WebSocket query param 传递
- 断线重连：后端根据 `session_id` 恢复完整历史，前端消息列表需重新累积但后端对话上下文连续
- 自动清理：超过 30 天未更新的会话文件在 `cleanup_old()` 时删除
- 容量控制：单会话最多保留 40 条消息（20 轮对话）
- 优势：零外部依赖、人类可读 JSON 便于调试、冷启动快
