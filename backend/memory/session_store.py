"""
会话持久化存储

内存缓存 + JSON 文件双写，支持断线重连后恢复对话历史。
"""
import json
import os
import uuid
from datetime import datetime, timedelta
from pathlib import Path
from typing import Optional

from langchain_core.messages import HumanMessage, AIMessage, BaseMessage
from config import CONVERSATIONS_PATH


def _serialize_msg(msg: BaseMessage) -> dict:
    if isinstance(msg, HumanMessage):
        return {"type": "human", "content": msg.content}
    if isinstance(msg, AIMessage):
        return {"type": "ai", "content": msg.content}
    return {"type": "unknown", "content": str(msg.content)}


def _deserialize_msg(data: dict) -> BaseMessage:
    if data["type"] == "human":
        return HumanMessage(content=data["content"])
    if data["type"] == "ai":
        return AIMessage(content=data["content"])
    return HumanMessage(content=data["content"])


class ConversationMemory:
    """会话记忆管理器：内存缓存 + JSON 文件持久化"""

    def __init__(self, store_dir: str = CONVERSATIONS_PATH, max_history: int = 20):
        self.store_dir = Path(store_dir)
        self.store_dir.mkdir(parents=True, exist_ok=True)
        self.max_history = max_history
        self._cache: dict[str, list[BaseMessage]] = {}
        self._load_all()

    def _file_path(self, session_id: str) -> Path:
        return self.store_dir / f"{session_id}.json"

    def _load_all(self):
        """启动时加载所有会话到内存缓存"""
        for f in self.store_dir.glob("*.json"):
            sid = f.stem
            try:
                self._cache[sid] = self._load_from_file(sid)
            except (json.JSONDecodeError, KeyError):
                pass

    def _load_from_file(self, session_id: str) -> list[BaseMessage]:
        path = self._file_path(session_id)
        if not path.exists():
            return []
        with open(path, "r", encoding="utf-8") as fp:
            data = json.load(fp)
        return [_deserialize_msg(m) for m in data.get("messages", [])]

    def _save_to_file(self, session_id: str):
        messages = self._cache.get(session_id, [])
        with open(self._file_path(session_id), "w", encoding="utf-8") as fp:
            json.dump({
                "session_id": session_id,
                "updated_at": datetime.now().isoformat(),
                "message_count": len(messages),
                "messages": [_serialize_msg(m) for m in messages]
            }, fp, ensure_ascii=False, indent=2)

    def get_or_create(self, session_id: Optional[str] = None) -> tuple[str, list[BaseMessage]]:
        """获取已有会话或创建新会话。返回 (session_id, history)"""
        if session_id and session_id in self._cache:
            return session_id, self._cache[session_id]
        if session_id and self._file_path(session_id).exists():
            history = self._load_from_file(session_id)
            self._cache[session_id] = history
            return session_id, history
        # 新会话
        new_id = session_id or uuid.uuid4().hex[:12]
        self._cache[new_id] = []
        self._save_to_file(new_id)
        return new_id, self._cache[new_id]

    def append_and_save(self, session_id: str, msg: BaseMessage):
        """追加一条消息并持久化"""
        if session_id not in self._cache:
            self._cache[session_id] = self._load_from_file(session_id)
        self._cache[session_id].append(msg)
        # 保持最大长度
        if len(self._cache[session_id]) > self.max_history * 2:
            self._cache[session_id] = self._cache[session_id][-(self.max_history * 2):]
        self._save_to_file(session_id)

    def list_sessions(self) -> list[dict]:
        """列出所有会话（按更新时间倒序）"""
        sessions = []
        for f in sorted(self.store_dir.glob("*.json"), key=os.path.getmtime, reverse=True):
            try:
                with open(f, "r", encoding="utf-8") as fp:
                    data = json.load(fp)
                sessions.append({
                    "session_id": data["session_id"],
                    "updated_at": data.get("updated_at", ""),
                    "message_count": data.get("message_count", 0)
                })
            except (json.JSONDecodeError, KeyError):
                pass
        return sessions

    def delete_session(self, session_id: str):
        """删除会话"""
        self._cache.pop(session_id, None)
        path = self._file_path(session_id)
        if path.exists():
            path.unlink()

    def cleanup_old(self, days: int = 30):
        """清理超过指定天数的旧会话"""
        cutoff = datetime.now() - timedelta(days=days)
        for f in self.store_dir.glob("*.json"):
            mtime = datetime.fromtimestamp(os.path.getmtime(f))
            if mtime < cutoff:
                sid = f.stem
                self._cache.pop(sid, None)
                f.unlink()


_memory: Optional[ConversationMemory] = None


def get_memory() -> ConversationMemory:
    global _memory
    if _memory is None:
        _memory = ConversationMemory()
    return _memory
