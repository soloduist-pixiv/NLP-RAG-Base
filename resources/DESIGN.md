# Resources — 设计决策文档

## 资源组织策略

### 1. 双层结构：指南 + 样例

**选择：Markdown 指南（RAG 检索）+ JSON/JSONL 样例（题库）**

- **指南层**（`English/*.md`）：教学原则、方法论、常见错误 — 被 RAG 检索用于增强 LLM 回答
- **样例层**（`English/samples/` + 根目录 JSONL）：具体题目、范文 — 直接加载到 Prompt 作为 few-shot 示例
- 分离原因：指南需要语义检索（RAG），样例按难度/类型直接匹配（规则路由）

### 2. JSONL 格式选择

**选择：每行一个 JSON 对象（JSONL）而非单个 JSON 数组**

- 流式加载：后端可逐行读取，无需一次性加载全部到内存
- 增量追加：新增题目只需 append 一行，不影响已有数据
- 版本控制友好：Git diff 按行显示变更，而非整个数组重排

### 3. 难度分层

**选择：按文件分难度（Type1_Advanced / Type1_Intermediate / Type1）**

- 后端根据用户水平参数（`level`）选择对应文件
- 默认使用无后缀的基础版本
- 新增难度级别只需添加新文件，无需修改代码

### 4. RAG 索引策略

**选择：全量索引 `English/` 目录下的所有 Markdown 文件**

- `translation_guide.md` → 翻译建议检索
- `writing_guide.md` → 写作建议检索
- `common_errors.md` → 错误纠正检索
- 中文查询匹配中文指南，英文查询匹配英文指南（Jina v5 双语支持）
- 分块策略：512 token 窗口，64 token 重叠
