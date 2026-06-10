"""
Qwen3.5-2B inference wrapper
"""

import os
import torch
from threading import Thread
from transformers import Qwen3_5ForConditionalGeneration, AutoTokenizer, TextIteratorStreamer
from config import DEVICE

_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
QWEN_BASE = os.path.realpath(os.path.join(_ROOT, "Qwen3.5-2B"))
MODEL_PATH = os.path.realpath(os.path.join(QWEN_BASE, "sharded_model"))
LORA_PATH = os.path.realpath(os.path.join(QWEN_BASE, "output_lora"))

# 确保路径不越界
for _p in (MODEL_PATH, LORA_PATH):
    if not _p.startswith(QWEN_BASE + os.sep):
        raise ValueError(f"路径遍历风险: {_p}")

_model = None
_tokenizer = None


def _load_model():
    global _model, _tokenizer

    if _model is not None:
        return

    if DEVICE == "cuda" and torch.cuda.is_bf16_supported():
        dtype = torch.bfloat16
    elif DEVICE == "cuda":
        dtype = torch.float16
    else:
        dtype = torch.float32

    tokenizer_path = LORA_PATH if os.path.exists(LORA_PATH) else MODEL_PATH
    print(f"[Qwen] Loading tokenizer from {tokenizer_path}...")
    _tokenizer = AutoTokenizer.from_pretrained(tokenizer_path)
    if _tokenizer.pad_token is None:
        _tokenizer.pad_token = _tokenizer.eos_token

    print(f"[Qwen] Loading model from {MODEL_PATH}...")
    _model = Qwen3_5ForConditionalGeneration.from_pretrained(
        MODEL_PATH,
        torch_dtype=dtype,
        device_map="auto" if DEVICE == "cuda" else None,
        low_cpu_mem_usage=True
    )
    if DEVICE == "cpu":
        _model = _model.to(DEVICE)

    if os.path.exists(LORA_PATH):
        from peft import PeftModel
        print(f"[Qwen] Loading LoRA from {LORA_PATH}...")
        _model = PeftModel.from_pretrained(_model, LORA_PATH)
    else:
        print("[Qwen] No LoRA found, using base model")


def _format_chatml(messages: list) -> str:
    """Format messages as ChatML: <|im_start|>role\ncontent<|im_end|>"""
    prompt = ""
    for msg in messages:
        prompt += f"<|im_start|>{msg['role']}\n{msg['content']}<|im_end|>\n"
    prompt += "<|im_start|>assistant\n"
    return prompt


def generate(prompt: str, system_prompt: str = "", max_tokens: int = 512,
             temperature: float = 0.7, history: list = None) -> str:
    """Sync generation, returns full text"""
    _load_model()

    messages = []
    if system_prompt:
        messages.append({"role": "system", "content": system_prompt})
    if history:
        messages.extend(history)
    messages.append({"role": "user", "content": prompt})

    text = _format_chatml(messages)
    inputs = _tokenizer(text, return_tensors="pt").to(_model.device)

    outputs = _model.generate(
        **inputs,
        max_new_tokens=max_tokens,
        temperature=temperature,
        do_sample=True,
        top_p=0.9
    )
    response = outputs[0][inputs.input_ids.shape[1]:]
    return _tokenizer.decode(response, skip_special_tokens=True)


def generate_stream(prompt: str, system_prompt: str = "", max_tokens: int = 512,
                    temperature: float = 0.7, history: list = None):
    """Streaming generation, yields each token"""
    _load_model()

    messages = []
    if system_prompt:
        messages.append({"role": "system", "content": system_prompt})
    if history:
        messages.extend(history)
    messages.append({"role": "user", "content": prompt})

    text = _format_chatml(messages)
    inputs = _tokenizer(text, return_tensors="pt").to(_model.device)

    streamer = TextIteratorStreamer(_tokenizer, skip_prompt=True, skip_special_tokens=True)

    gen_kwargs = dict(
        **inputs,
        max_new_tokens=max_tokens,
        temperature=temperature,
        do_sample=True,
        top_p=0.9,
        streamer=streamer
    )

    Thread(target=_model.generate, kwargs=gen_kwargs).start()

    for token in streamer:
        yield token
