# Resources — 知识库资源

Personal AI Platform 的静态知识库和教学资源。

## 目录结构

```
resources/
├── English/                         # 英语教学知识库
│   ├── translation_guide.md         # 翻译教学指南
│   ├── writing_guide.md             # 写作教学指南
│   ├── common_errors.md             # 常见错误库
│   └── samples/
│       ├── beginner/translations.json    # 初级翻译样例
│       ├── intermediate/translations.json # 中级翻译样例
│       ├── advanced/translations.json     # 高级翻译样例
│       └── essays/sample_essays.json      # 范文库
├── English_Type1.jsonl              # 翻译题库（初级）
├── English_Type1_Intermediate.jsonl  # 翻译题库（中级）
├── English_Type1_Advanced.jsonl      # 翻译题库（高级）
├── English_Type2.jsonl              # 写作题库
├── English_Type2_Grading.jsonl       # 写作评分标准
├── English_Type3.jsonl              # 写作生成指令
├── English_Type3_Writing_Generate.jsonl
├── English_Type4.jsonl              # 口语对话场景
└── English_Type4_Writing_Grading.jsonl
```

## 用途

- **RAG 知识库**：`English/` 目录下的 Markdown 指南和 JSON 样例被 Jina Embeddings 向量化，存入 FAISS 索引
- **题库**：根目录的 JSONL 文件为英语翻译/写作/口语练习提供题目和评分标准
- **增量更新**：添加新文件后，后端启动时自动重建向量索引
