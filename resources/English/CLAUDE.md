[根目录](../../CLAUDE.md) > [resources](../CLAUDE.md) > **English**

# English RAG 知识库

英语教学知识库，用于 RAG 检索增强生成。包含翻译指南、写作指南、常见错误和范文 Samples。

---

## 模块职责

为英语学习助手提供知识支撑：
- **翻译模块**: 出题规范、难度分级、批改标准
- **写作模块**: 题型定义、评分标准（语法/结构/词汇）
- **纠错模块**: 常见语法错误类型 + 纠正话术
- **范文库**: 分级中英对照范文，供出题参考

---

## 知识库结构

| 文件 | 类型 | 用途 |
|------|------|------|
| `translation_guide.md` | Markdown | 翻译出题规范、难度分级、批改标准 |
| `writing_guide.md` | Markdown | 写作题型、评分标准 |
| `common_errors.md` | Markdown | 常见语法错误类型 + 纠正话术 |
| `samples/translations.json` | JSON | 分级中英对照范文 |
| `samples/essays/sample_essays.json` | JSON | 作文范文 |

### JSONL 数据（训练/评测用）

| 文件 | 内容 |
|------|------|
| `English_Type1.jsonl` | 题型 1 训练数据 |
| `English_Type2.jsonl` | 题型 2 训练数据 |
| `English_Type3.jsonl` | 题型 3 训练数据 |
| `English_Type4.jsonl` | 题型 4 训练数据 |
| `English_Type1_Intermediate.jsonl` | 题型 1 中级难度 |
| `English_Type1_Advanced.jsonl` | 题型 1 高级难度 |
| `English_Type2_Grading.jsonl` | 批改评测数据 |
| `English_Type3_Writing_Generate.jsonl` | 写作生成训练数据 |
| `English_Type4_Writing_Grading.jsonl` | 写作批改训练数据 |

---

## 索引构建

由 `backend/rag/retriever.py` 在服务启动时自动扫描并建立 FAISS 索引：

```python
# 自动流程
resources/English/*.md  →  按标题切分段落
resources/English/*.json →  每条记录为一个 chunk
  → Jina Embeddings 向量化
  → FAISS 索引存储
```

---

## 相关文件清单

```
resources/English/
├── translation_guide.md
├── writing_guide.md
├── common_errors.md
├── samples/
│   ├── beginner/translations.json
│   ├── intermediate/translations.json
│   ├── advanced/translations.json
│   └── essays/sample_essays.json
├── English_Type1.jsonl
├── English_Type1_Intermediate.jsonl
├── English_Type1_Advanced.jsonl
├── English_Type2.jsonl
├── English_Type2_Grading.jsonl
├── English_Type3.jsonl
├── English_Type3_Writing_Generate.jsonl
├── English_Type4.jsonl
└── English_Type4_Writing_Grading.jsonl
```

---

## 变更记录

| 日期 | 变更 | 描述 |
|------|------|------|
| 2026-06-07 | 初始文档生成 | 模块全量扫描 |
