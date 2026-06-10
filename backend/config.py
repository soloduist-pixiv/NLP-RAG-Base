import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

QWEN_MODEL_PATH = os.path.join(BASE_DIR, "Qwen3.5-2B")
QWEN_LORA_PATH = os.path.join(BASE_DIR, "Qwen3.5-2B", "output_lora")
GGUF_MODEL_PATH = os.path.join(BASE_DIR, "Qwen3.5-2B", "qwen-2b-finetuned-q4_k_m.gguf")
JINA_MODEL_PATH = os.path.join(BASE_DIR, "jina-embeddings-v5-text-nano")

RAG_KNOWLEDGE_PATH = os.path.join(BASE_DIR, "resources", "English")
FAISS_INDEX_PATH = os.path.join(BASE_DIR, "backend", "rag", "faiss_index")
NOTES_PATH = os.path.join(BASE_DIR, "backend", "data", "notes")
WORD_LIST_PATH = os.path.join(BASE_DIR, "backend", "data", "word_list.json")
DOMINANCE_DICT_PATH = os.path.join(BASE_DIR, "backend", "data", "dominance_dict.json")

CONVERSATIONS_PATH = os.path.join(BASE_DIR, "backend", "data", "conversations")

WS_NLP_TIMEOUT_MS = 100
WS_LLM_MAX_HISTORY = 8
WS_LLM_MAX_TOKENS = 512
MEMORY_MAX_HISTORY = 20
MEMORY_CLEANUP_DAYS = 30

RAG_TOP_K = 3

import torch

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
