"""
Jina Embeddings v5 模型封装
"""

import torch
from transformers import AutoModel
from config import JINA_MODEL_PATH, DEVICE

_model = None


def _load_model():
    global _model
    if _model is not None:
        return
    _model = AutoModel.from_pretrained(
        JINA_MODEL_PATH,
        trust_remote_code=True,
        torch_dtype=torch.float16 if DEVICE == "cuda" else torch.float32
    )
    _model = _model.to(DEVICE)
    print(f"[Embedder] Jina model loaded on {DEVICE}")


def embed(texts: list[str], task: str = "retrieval") -> list:
    """
    对文本列表做嵌入

    Args:
        texts: 文本列表
        task: retrieval / text-matching / classification / clustering

    Returns:
        list of numpy arrays (768-dim)
    """
    _load_model()
    embeddings = _model.encode(texts, task=task)
    if isinstance(embeddings, torch.Tensor):
        embeddings = embeddings.cpu().numpy()
    return embeddings


def embed_single(text: str, task: str = "retrieval"):
    """单文本嵌入，返回 1D numpy array"""
    results = embed([text], task=task)
    return results[0]
