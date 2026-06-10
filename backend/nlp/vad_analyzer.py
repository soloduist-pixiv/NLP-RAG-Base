"""
VAD 三维情感分析器

纯 NLP 方案：词级 VAD 词典 + 句法规则聚合
零神经网络依赖，每个中间结果可解释、可可视化
"""

from nlp.vad_aggregator import aggregate as vad_aggregate


def compute_valence(text: str) -> float:
    return vad_aggregate(text)["valence"]


def compute_arousal(text: str) -> float:
    return vad_aggregate(text)["arousal"]


def compute_dominance(text: str) -> float:
    return vad_aggregate(text)["dominance"]


def analyze(text: str) -> dict:
    """综合分析，返回 VAD"""
    return vad_aggregate(text)
