"""
单词拼写 API（纯 Python，不走 LLM）

GET  /api/english/spelling/question  → 随机抽词（含中文含义）
POST /api/english/spelling/check     → 校对答案
POST /api/english/spelling/upload    → 上传新单词
"""

import json
import secrets
import random
from fastapi import APIRouter
from pydantic import BaseModel, field_validator
from config import WORD_LIST_PATH

router = APIRouter()

_words = None


def _load_words():
    global _words
    if _words is not None:
        return
    try:
        with open(WORD_LIST_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
            _words = data.get("words", [])
    except FileNotFoundError:
        _words = [{"en": "apple", "zh": "苹果"}]


def _save_words():
    global _words
    with open(WORD_LIST_PATH, "w", encoding="utf-8") as f:
        json.dump({"words": _words}, f, ensure_ascii=False, indent=2)


class CheckRequest(BaseModel):
    id: int = 0
    answer: str = ""


class WordUpload(BaseModel):
    en: str
    zh: str

    @field_validator('en', 'zh')
    @classmethod
    def not_empty(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError('不能为空')
        return v


@router.get("/api/english/spelling/question")
def get_question():
    _load_words()
    if not _words:
        return {"error": "No words in the list"}

    idx = secrets.randbelow(len(_words))
    word = _words[idx]

    return {
        "id": idx,
        "chinese": word["zh"],
        "length": len(word["en"]),
        "total": len(_words)
    }


@router.post("/api/english/spelling/check")
def check_answer(req: CheckRequest):
    _load_words()
    if req.id < 0 or req.id >= len(_words):
        correct_word = ""
    else:
        correct_word = _words[req.id]["en"]

    user_answer = req.answer.strip().lower()
    is_correct = user_answer == correct_word.lower()

    return {
        "correct": is_correct,
        "answer": correct_word if not is_correct else None,
    }


@router.post("/api/english/spelling/upload")
def upload_word(req: WordUpload):
    _load_words()
    en_lower = req.en.strip().lower()

    # 检查是否已存在
    existing = next((w for w in _words if w["en"].lower() == en_lower), None)
    if existing:
        old_zh = existing["zh"]
        existing["zh"] = req.zh.strip()
        _save_words()
        return {
            "ok": True,
            "updated": True,
            "message": f"已更新 '{req.en}' 的释义：{old_zh} → {req.zh.strip()}",
            "total": len(_words)
        }

    _words.append({"en": req.en.strip(), "zh": req.zh.strip()})
    _save_words()
    return {
        "ok": True,
        "updated": False,
        "message": f"已添加 '{req.en.strip()}' → {req.zh.strip()}",
        "total": len(_words)
    }
