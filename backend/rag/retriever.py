"""
RAG 检索接口

从知识库文档（resources/English/）构建索引 + 检索
"""

import os
import json
from rag.embedder import embed_single
from rag.vector_store import build_index, load_index, search, is_ready
from config import RAG_KNOWLEDGE_PATH


def _scan_knowledge_files() -> list[dict]:
    """扫描知识库目录，返回待嵌入的文本块列表"""
    chunks = []

    # 扫描 .md 和 .json 文件
    for root, dirs, files in os.walk(RAG_KNOWLEDGE_PATH):
        for fname in files:
            fpath = os.path.join(root, fname)
            relpath = os.path.relpath(fpath, RAG_KNOWLEDGE_PATH)

            if fname.endswith(".md"):
                with open(fpath, "r", encoding="utf-8") as f:
                    content = f.read()
                # 按 ## 标题切分段落
                sections = content.split("\n## ")
                for i, sec in enumerate(sections):
                    if not sec.strip():
                        continue
                    chunks.append({
                        "source": relpath,
                        "type": "markdown",
                        "section_index": i,
                        "text": sec.strip() if i == 0 else "## " + sec.strip(),
                    })

            elif fname.endswith(".json"):
                with open(fpath, "r", encoding="utf-8") as f:
                    data = json.load(f)
                if isinstance(data, list):
                    for j, item in enumerate(data):
                        text = json.dumps(item, ensure_ascii=False)
                        chunks.append({
                            "source": relpath,
                            "type": "json",
                            "index": j,
                            "text": text,
                            "data": item
                        })

    return chunks


def initialize_knowledge_base():
    """初始化知识库：扫描文件 → 嵌入 → 建索引"""
    if load_index():
        print(f"[Retriever] Loaded existing FAISS index")
        return

    print("[Retriever] Building knowledge base index...")
    chunks = _scan_knowledge_files()
    if not chunks:
        print("[Retriever] No knowledge files found, skipping")
        return

    from rag.embedder import embed
    texts = [c["text"] for c in chunks]
    embeddings = embed(texts, task="retrieval")
    build_index(embeddings, chunks)
    print(f"[Retriever] Index built with {len(chunks)} chunks")


def retrieve(query: str, top_k: int = 3) -> list[dict]:
    """根据用户查询检索相关知识"""
    if not is_ready():
        return []

    query_emb = embed_single(query, task="retrieval")
    results = search(query_emb, top_k=top_k)

    # 只返回 metadata，不返回 embedding
    return [
        {"score": r["score"], "source": r["metadata"]["source"], "data": r["metadata"].get("data")}
        for r in results
    ]


def build_context_for_prompt(query: str, top_k: int = 3) -> str:
    """
    检索并拼装为 Prompt 上下文

    Returns:
        "参考知识:\n1. [source] ...\n2. [source] ..."
    """
    results = retrieve(query, top_k)
    if not results:
        return ""

    lines = ["\n【参考知识】"]
    for i, r in enumerate(results, 1):
        src = r["source"]
        if r.get("data"):
            content = json.dumps(r["data"], ensure_ascii=False)[:500]
        else:
            content = ""
        lines.append(f"{i}. [{src}] {content}")

    return "\n".join(lines)
