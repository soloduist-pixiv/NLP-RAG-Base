"""
VAD → 12 种复合情绪分类（规则引擎）
"""

from mapper.emotion_table import classify


def classify_emotion(vad: dict) -> dict:
    v, a, d = vad["valence"], vad["arousal"], vad["dominance"]
    emotion, persona, desc = classify(v, a, d)
    intensity = max(abs(v), a, abs(d))

    return {
        "emotion": emotion,
        "persona": persona,
        "intensity": round(intensity, 4),
        "description": desc
    }
