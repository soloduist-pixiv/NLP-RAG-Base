"""
写作练习 API

POST /api/english/writing/generate  → AI 出写作题
POST /api/english/writing/grade     → AI 批改作文
"""

from fastapi import APIRouter
from pydantic import BaseModel
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from llm.agent_engine import get_llm
from rag.retriever import build_context_for_prompt

router = APIRouter()

SYSTEM_GENERATE = (
    "你是英语写作出题专家。严格按以下格式出题，不要添加额外内容。\n\n"
    "【{{难度}}写作题 - {{题型}}】\n"
    "题目：{{英文题目，清晰具体}}\n"
    "字数要求：{{XX-XX words}}\n"
    "写作提示：\n"
    "- {{提示1}}\n"
    "- {{提示2}}\n"
    "评分标准：\n"
    "- 内容与结构（40%）：{{说明}}\n"
    "- 语法准确性（30%）：{{说明}}\n"
    "- 词汇与表达（20%）：{{说明}}\n"
    "- 拼写与格式（10%）：{{说明}}"
)

SYSTEM_GRADE = (
    "你是英语写作批改专家。严格按以下格式批改，不要添加额外内容。\n\n"
    "【批改结果】\n"
    "题目：{{写作题目}}\n"
    "学生作文：{{全文}}\n\n"
    "【总体评价】{{一句话概括，20字以内，先肯定再指出最重要的问题}}\n\n"
    "【分维度评分】\n"
    "| 维度 | 得分 | 简评 |\n"
    "| 内容与结构 | ?/4 | {{具体评价}} |\n"
    "| 语法 | ?/3 | {{具体评价}} |\n"
    "| 词汇 | ?/2 | {{具体评价}} |\n"
    "| 格式 | ?/1 | {{具体评价}} |\n"
    "总分：?/10\n\n"
    "【逐句批注】\n"
    "1. 原文：\"{{摘录}}\" → 建议：\"{{修改后}}\" → 说明：{{原因}} [{{错误编号}}]\n"
    "（挑2-4处典型错误）\n\n"
    "【润色范文】{{修改后的完整版本，保留原意原风格}}"
)


class GenerateRequest(BaseModel):
    difficulty: str = "beginner"


class GradeRequest(BaseModel):
    topic: str
    essay: str
    difficulty: str = "beginner"


@router.post("/api/english/writing/generate")
def writing_generate(req: GenerateRequest):
    rag_context = build_context_for_prompt(
        f"{req.difficulty} 英语写作题"
    )

    prompt = ChatPromptTemplate.from_messages([
        ("system", SYSTEM_GENERATE),
        ("user", "请出一道{difficulty}难度的英语写作题。题目要具体，给出字数和写作提示。{rag_context}")
    ])
    
    chain = prompt | get_llm() | StrOutputParser()
    response = chain.invoke({
        "difficulty": req.difficulty,
        "rag_context": rag_context
    })

    return {"topic": response, "requirements": {"type": "通用写作", "word_count": "不限"}}


@router.post("/api/english/writing/grade")
def writing_grade(req: GradeRequest):
    rag_context = build_context_for_prompt(
        f"写作批改 {req.difficulty} {req.topic[:50]} {req.essay[:100]}"
    )

    prompt = ChatPromptTemplate.from_messages([
        ("system", SYSTEM_GRADE),
        ("user", "请批改以下{difficulty}难度英语作文。\n题目：{topic}\n学生作文：\n{essay}\n{rag_context}")
    ])
    
    chain = prompt | get_llm() | StrOutputParser()
    response = chain.invoke({
        "difficulty": req.difficulty,
        "topic": req.topic,
        "essay": req.essay,
        "rag_context": rag_context
    })

    return {"feedback": response}
