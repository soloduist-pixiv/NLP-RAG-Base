"""
VAD 词级聚合引擎（纯 NLP，不依赖神经网络）

流程:
1. 分词 → 2. 查 VAD 词典 → 3. 句法规则修正 → 4. TF-IDF 加权聚合 → 输出整句 VAD
"""

import json
import re
import math
from collections import Counter
from config import BASE_DIR
import os

LEXICON_PATH = os.path.join(BASE_DIR, "backend", "data", "vad_lexicon.json")

_lexicon = None


def _load_lexicon():
    global _lexicon
    if _lexicon is not None:
        return
    with open(LEXICON_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)
    _lexicon = {}
    # 合并所有分类到一个扁平词典
    for category, entries in data.items():
        if category == "_meta":
            continue
        for word, scores in entries.items():
            _lexicon[word] = scores


def _tokenize(text: str) -> list[str]:
    """分词。先用 jieba，降级到正则。加入复合词检测"""
    _load_lexicon()
    try:
        import jieba
        tokens = list(jieba.cut(text))
    except ImportError:
        tokens = _regex_tokenize(text)
    return _merge_compounds(tokens)


def _merge_compounds(tokens: list[str]) -> list[str]:
    """合并相邻 token 为词典中的复合词，如 '别人'+'家'+'的'+'孩子' → '别人家的孩子'"""
    merged = []
    i = 0
    while i < len(tokens):
        best = None
        # 尝试 i 开头的 2~5 字组合
        for wl in range(5, 1, -1):
            if i + wl <= len(tokens):
                cand = "".join(tokens[i:i + wl])
                if cand in _lexicon:
                    best = cand
                    break
        if best:
            merged.append(best)
            i += len(best) // 2  # 近似：复合词覆盖的原始token数
        else:
            merged.append(tokens[i])
            i += 1
    return merged


def _regex_tokenize(text: str) -> list[str]:
    """简易正则分词（无 jieba 时的降级方案）"""
    # 先用标点分块
    chunks = re.split(r"[，。！？、；：\s,.!?;:\n]+", text)
    tokens = []
    for chunk in chunks:
        if not chunk:
            continue
        # 贪婪匹配已知词典词
        i = 0
        while i < len(chunk):
            matched = False
            for wl in [4, 3, 2]:
                if i + wl <= len(chunk):
                    cand = chunk[i:i + wl]
                    if cand in _lexicon:
                        tokens.append(cand)
                        i += wl
                        matched = True
                        break
            if not matched:
                tokens.append(chunk[i])
                i += 1
    return tokens


# ─── 规则引擎 ────────────────────────────────────────

def _find_degree_multiplier(tokens: list[str], pos: int) -> float:
    """向前查找程度副词，返回 A 倍率。大于 1 = 放大，小于 1 = 减弱"""
    if pos == 0:
        return 1.0
    prev_token = tokens[pos - 1]
    entry = _lexicon.get(prev_token, {})
    amp = entry.get("A", 1.0)
    # A 值在词典里表示倍率（不是唤醒度），>1.0 表示放大
    if abs(amp - 1.0) < 0.01:  # 不是程度副词
        return 1.0
    return amp


def _find_negation(tokens: list[str], pos: int) -> bool:
    """向前 2 个词范围内查找否定词"""
    for offset in range(1, min(3, pos + 1)):
        prev = tokens[pos - offset]
        entry = _lexicon.get(prev, {})
        if entry.get("V", 0) <= -0.5 and entry.get("A", 0) < 0.5:
            return True
    return False


def _find_passive(tokens: list[str], pos: int) -> bool:
    """检测前方是否有 '被/遭到/受到' 等被动标记"""
    for offset in range(1, min(4, pos + 1)):
        prev = tokens[pos - offset]
        entry = _lexicon.get(prev, {})
        if entry.get("D", 0) <= -0.5:
            return True
    return False


def _find_ba(tokens: list[str], pos: int) -> bool:
    """检测是否有 '把' 字结构"""
    for offset in range(1, min(3, pos + 1)):
        prev = tokens[pos - offset]
        if prev == "把":
            return True
    return False


def _is_exclamation(text: str) -> bool:
    return bool(re.search(r"[！!]{1,}$", text.strip()))


def _is_question(text: str) -> bool:
    return bool(re.search(r"[？?]{1,}$", text.strip()))


def _is_rhetorical_question(text: str) -> bool:
    """反问句检测：'难道'+'？'"""
    return ("难道" in text or "怎么" in text or "凭什么" in text) and _is_question(text)


# ─── TF-IDF / 情感显著性加 ─────────────────────────

def _compute_weights(tokens: list[str]) -> dict:
    """
    计算每个 token 的情感显著性权重。
    情感词 > 动作词 > 描述词 >> 功能词
    """
    tf = Counter(tokens)
    total = len(tokens)
    weights = {}

    for token, count in tf.items():
        tf_norm = count / total
        entry = _lexicon.get(token)

        # 情感显著性倍率
        salience = 1.0
        if entry:
            v_abs = abs(entry.get("V", 0))
            a_val = entry.get("A", 0)
            d_abs = abs(entry.get("D", 0))
            # 情感越强（|V|大、A大、|D|大）→ 权重越高
            emotionality = max(v_abs * 1.5, a_val, d_abs * 0.8)
            salience = 1.0 + emotionality * 5.0  # [1.0 ~ 8.5]

        # 词长加权（长词信息量大）
        length_bonus = min(len(token) / 2.5, 1.6)

        # 单字功能词降权
        if len(token) == 1 and not entry:
            length_bonus = 0.2

        weights[token] = tf_norm * salience * length_bonus

    return weights


# ─── 主聚合函数 ─────────────────────────────────────

def _apply_sentence_corrections(v_final, a_final, text):
    """全句级修正：感叹/疑问/反问"""
    if _is_exclamation(text):
        a_final *= 1.3
    if _is_question(text):
        a_final *= 1.15
    if _is_rhetorical_question(text):
        v_final = -abs(v_final) * 0.7
        a_final = max(a_final, 0.6)
    return v_final, a_final


def _aggregate_tokens(tokens, weights):
    """逐词聚合 VAD 值，返回各维度的加权和"""
    v_sum, v_weight = 0.0, 0.0
    a_sum, a_weight = 0.0, 0.0
    d_sum, d_weight = 0.0, 0.0

    for i, token in enumerate(tokens):
        entry = _lexicon.get(token)
        w = weights.get(token, 0.05)

        if entry is None:
            v_sum += 0.0 * w; v_weight += w
            a_sum += 0.3 * w; a_weight += w
            d_sum += 0.0 * w; d_weight += w
            continue

        v = entry.get("V", 0.0)
        a = entry.get("A", 0.0)
        d = entry.get("D", 0.0)

        if _find_negation(tokens, i):
            v = -v
        degree = _find_degree_multiplier(tokens, i)
        a = a * degree
        if _find_passive(tokens, i):
            d = min(d, d - 0.3)
        if _find_ba(tokens, i):
            d = d + 0.2

        v_sum += v * w; v_weight += w
        a_sum += a * w; a_weight += w
        d_sum += d * w; d_weight += w

    return v_sum, v_weight, a_sum, a_weight, d_sum, d_weight


def aggregate(text: str) -> dict:
    """
    输入: 中文文本
    输出: {"valence": float, "arousal": float, "dominance": float}
    """
    _load_lexicon()
    tokens = _tokenize(text)
    if not tokens:
        return {"valence": 0.0, "arousal": 0.3, "dominance": 0.0}

    weights = _compute_weights(tokens)
    v_sum, v_weight, a_sum, a_weight, d_sum, d_weight = _aggregate_tokens(tokens, weights)

    v_final = v_sum / max(v_weight, 0.01)
    a_final = a_sum / max(a_weight, 0.01)
    d_final = d_sum / max(d_weight, 0.01)
    v_final = math.tanh(v_final * 3.5)

    v_final, a_final = _apply_sentence_corrections(v_final, a_final, text)

    return {
        "valence": round(max(min(v_final, 1.0), -1.0), 4),
        "arousal": round(max(min(a_final, 1.0), 0.0), 4),
        "dominance": round(max(min(d_final, 1.0), -1.0), 4)
    }
