"""
笔记展示 API（纯文件服务，不走 LLM）

GET /api/notes/list        → 返回目录树
GET /api/notes/file?path=  → 返回文件内容
"""

import os
import json
from fastapi import APIRouter, Query, HTTPException
from fastapi.responses import FileResponse, Response
from config import NOTES_PATH

router = APIRouter()


@router.get("/api/notes/list")
def list_notes():
    """扫描 notes 目录，返回分类树"""
    categories = []

    if not os.path.exists(NOTES_PATH):
        return {"categories": []}

    for entry in sorted(os.listdir(NOTES_PATH)):
        entry_path = os.path.join(NOTES_PATH, entry)
        if os.path.isdir(entry_path):
            files = []
            for fname in sorted(os.listdir(entry_path)):
                fpath = os.path.join(entry_path, fname)
                if os.path.isfile(fpath):
                    ext = os.path.splitext(fname)[1].lower()
                    if ext in [".pdf", ".html", ".htm", ".md"]:
                        files.append({
                            "name": fname,
                            "type": ext.replace(".", ""),
                            "size": os.path.getsize(fpath)
                        })
            categories.append({
                "name": entry,
                "label": entry,
                "files": files,
                "count": len(files)
            })

    return {"categories": categories}


@router.get("/api/notes/file")
def get_file(path: str = Query("")):
    """返回笔记文件内容"""
    file_path = os.path.join(NOTES_PATH, path)

    # 安全检查：防止目录遍历
    real_path = os.path.realpath(file_path)
    real_notes = os.path.realpath(NOTES_PATH)
    if not real_path.startswith(real_notes):
        raise HTTPException(status_code=403, detail="Access denied")

    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")

    ext = os.path.splitext(file_path)[1].lower()

    if ext == ".pdf":
        return FileResponse(file_path, media_type="application/pdf")
    elif ext == ".html" or ext == ".htm":
        with open(file_path, "r", encoding="utf-8") as f:
            content = f.read()
        return Response(content, media_type="text/html")
    elif ext == ".md":
        with open(file_path, "r", encoding="utf-8") as f:
            content = f.read()
        return Response(content, media_type="text/plain")
    else:
        return FileResponse(file_path)
