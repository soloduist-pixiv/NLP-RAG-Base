"""
FAISS 向量索引管理
"""

import os
import json
import faiss
import numpy as np
from config import FAISS_INDEX_PATH

_index = None
_metadata = []  # 与 index 行对应的元数据列表


def build_index(embeddings: list, metadata_list: list):
    """
    从 embedding 列表构建 FAISS 索引

    Args:
        embeddings: list of numpy arrays
        metadata_list: list of dict，与 embedding 一一对应
    """
    global _index, _metadata

    dim = embeddings[0].shape[0]
    _index = faiss.IndexFlatIP(dim)  # inner product (cosine similarity with normalized vectors)

    vectors = np.array(embeddings).astype("float32")
    faiss.normalize_L2(vectors)  # 归一化使内积=余弦相似度
    _index.add(vectors)
    _metadata = metadata_list

    # 持久化
    os.makedirs(os.path.dirname(FAISS_INDEX_PATH), exist_ok=True)
    faiss.write_index(_index, FAISS_INDEX_PATH)
    with open(FAISS_INDEX_PATH + ".meta.json", "w", encoding="utf-8") as f:
        json.dump(_metadata, f, ensure_ascii=False, indent=2)

    print(f"[VectorStore] Index built with {len(metadata_list)} vectors, dim={dim}")


def load_index():
    """从磁盘加载 FAISS 索引"""
    global _index, _metadata

    if _index is not None:
        return True

    if not os.path.exists(FAISS_INDEX_PATH):
        return False

    _index = faiss.read_index(FAISS_INDEX_PATH)
    meta_path = FAISS_INDEX_PATH + ".meta.json"
    if os.path.exists(meta_path):
        with open(meta_path, "r", encoding="utf-8") as f:
            _metadata = json.load(f)
    return True


def search(query_embedding, top_k: int = 3) -> list[dict]:
    """
    搜索最相似的 top_k 条记录

    Returns:
        [{ "score": 0.95, "metadata": {...} }, ...]
    """
    if _index is None:
        return []

    query = np.array([query_embedding]).astype("float32")
    faiss.normalize_L2(query)

    scores, indices = _index.search(query, top_k)

    results = []
    for score, idx in zip(scores[0], indices[0]):
        if idx >= 0 and idx < len(_metadata):
            results.append({
                "score": float(score),
                "metadata": _metadata[idx]
            })
    return results


def is_ready() -> bool:
    return _index is not None
