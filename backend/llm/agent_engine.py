"""
LangChain-compatible LLM wrapper backed by HuggingFace Transformers (qwen_engine).
Avoids llama-cpp-python compilation issues on Python 3.14.
"""

import asyncio
from concurrent.futures import ThreadPoolExecutor
from typing import Iterator, Optional, Sequence

from langchain_core.callbacks import CallbackManagerForLLMRun
from langchain_core.language_models.chat_models import BaseChatModel, generate_from_stream
from langchain_core.messages import AIMessage, AIMessageChunk, BaseMessage
from langchain_core.outputs import ChatGeneration, ChatGenerationChunk, ChatResult

from llm.qwen_engine import generate as qwen_generate, generate_stream as qwen_stream, _load_model

_executor = ThreadPoolExecutor(max_workers=1)

ROLE_MAP = {"human": "user", "ai": "assistant"}


def _build_messages(messages: list[BaseMessage]):
    system_prompt = ""
    history = []
    for msg in messages:
        if msg.type == "system":
            system_prompt = msg.content
        else:
            history.append({"role": ROLE_MAP.get(msg.type, msg.type), "content": msg.content})
    prompt = history[-1]["content"] if history else ""
    history = history[:-1]
    return prompt, system_prompt, history


class QwenChatModel(BaseChatModel):
    """LangChain-compatible chat model wrapping qwen_engine."""

    def _generate(
        self,
        messages: list[BaseMessage],
        stop: Optional[list[str]] = None,
        run_manager: Optional[CallbackManagerForLLMRun] = None,
        **kwargs,
    ) -> ChatResult:
        prompt, system_prompt, history = _build_messages(messages)
        text = qwen_generate(prompt=prompt, system_prompt=system_prompt, history=history)
        return ChatResult(generations=[ChatGeneration(message=AIMessage(content=text))])

    def _stream(
        self,
        messages: list[BaseMessage],
        stop: Optional[list[str]] = None,
        run_manager: Optional[CallbackManagerForLLMRun] = None,
        **kwargs,
    ) -> Iterator[ChatGenerationChunk]:
        prompt, system_prompt, history = _build_messages(messages)
        for token in qwen_stream(prompt=prompt, system_prompt=system_prompt, history=history):
            chunk = ChatGenerationChunk(message=AIMessageChunk(content=token))
            if run_manager:
                run_manager.on_llm_new_token(token, chunk=chunk)
            yield chunk

    async def _astream(
        self,
        messages: list[BaseMessage],
        stop: Optional[list[str]] = None,
        run_manager: Optional[CallbackManagerForLLMRun] = None,
        **kwargs,
    ) -> Iterator[ChatGenerationChunk]:
        prompt, system_prompt, history = _build_messages(messages)

        q: asyncio.Queue = asyncio.Queue()

        def _run():
            try:
                for token in qwen_stream(prompt=prompt, system_prompt=system_prompt, history=history):
                    q.put_nowait(("token", token))
                q.put_nowait(("done", None))
            except Exception as e:
                q.put_nowait(("error", e))

        asyncio.get_event_loop().run_in_executor(_executor, _run)

        while True:
            typ, val = await q.get()
            if typ == "done":
                break
            if typ == "error":
                raise val
            chunk = ChatGenerationChunk(message=AIMessageChunk(content=val))
            if run_manager:
                run_manager.on_llm_new_token(val, chunk=chunk)
            yield chunk

    @property
    def _llm_type(self) -> str:
        return "qwen-chat"


_llm = None


def get_llm():
    global _llm
    if _llm is not None:
        return _llm

    print("[AgentEngine] Loading Qwen model via HuggingFace Transformers...")
    _load_model()
    _llm = QwenChatModel()
    return _llm
