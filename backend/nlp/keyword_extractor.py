"""
关键词提取

中文: SnowNLP 分词 + TF-IDF 提取名词/动词
"""

import re
import math
from collections import Counter
from snownlp import SnowNLP


def extract(text: str, top_k: int = 5) -> list[str]:
    """提取关键词，返回 list[str]"""
    if not text.strip():
        return []

    s = SnowNLP(text)
    words = s.words

    # 简单过滤：只保留长度 >= 2 的词，去掉纯数字和纯标点
    filtered = [
        w for w in words
        if len(w) >= 2
        and not w.isdigit()
        and not re.match(r"^[^\w]+$", w)
    ]

    # TF-IDF 风格：TF 加权（简化版，不需要语料库）
    total = len(filtered)
    if total == 0:
        return []

    tf = Counter(filtered)
    scored = [(w, cnt / total) for w, cnt in tf.most_common(20)]

    # 按分数排序取 top_k
    scored.sort(key=lambda x: x[1], reverse=True)
    return [w for w, _ in scored[:top_k]]
