[根目录](../CLAUDE.md) > **frontend**

# Frontend — React 前端 SPA

React 19 + Vite + Recharts 前端，提供情感分析变色龙、英语学习助手、笔记展示三大板块的用户界面。

---

## 模块职责

| 子模块 | 路径 | 职责 |
|--------|------|------|
| **页面** | `src/pages/` | 5 个路由页面：主页、情感分析、英语学习（Tab 统一入口）、笔记列表、笔记查看 |
| **组件** | `src/components/` | 可复用 UI 组件（气泡动画背景） |
| **Hooks** | `src/hooks/` | 自定义 Hook（WebSocket 双通道管理） |
| **样式** | `src/App.css` | 全局样式：玻璃拟态 (Glassmorphism)、变色龙背景、动画 |

---

## 入口与启动

```bash
cd frontend
npm install
npm run dev
# Vite 开发服务器: http://localhost:5173
```

构建生产版本：

```bash
npm run build
npm run preview
```

---

## 对外接口

### 路由 (React Router)

| 路径 | 页面组件 | 功能 |
|------|---------|------|
| `/` | `HomePage.jsx` | 三板块入口（3 个功能卡片） |
| `/emotion` | `EmotionPage.jsx` | 情感分析变色龙（VAD 仪表盘 + 聊天） |
| `/english` | `EnglishHub.jsx` | 英语学习统一入口（翻译/写作/拼写/对话 Tab 切换） |
| `/notes` | `NotesList.jsx` | 笔记列表 + 分类浏览 |
| `/notes/view/:id` | `NotesViewer.jsx` | PDF/HTML 笔记查看 |

### 后端 API 地址

前端通过以下地址与后端通信：

- REST API: `http://localhost:8000`
- WebSocket (情感): `ws://localhost:8000/api/emotion/chat/ws`
- WebSocket (英语): `ws://localhost:8000/api/english/chat`

---

## 关键依赖与配置

| 依赖 | 用途 | 版本 |
|------|------|------|
| react | UI 框架 | ^19.2.6 |
| react-dom | DOM 渲染 | ^19.2.6 |
| react-router-dom | 路由 | ^7.17.0 |
| recharts | 图表（VAD 仪表盘折线图） | ^3.8.1 |
| react-pdf | PDF 笔记浏览 | ^10.4.1 |
| vite | 构建工具 | ^8.0.12 |
| eslint | 代码检查 | ^10.3.0 |

---

## 数据模型

### WebSocket 双通道协议

**通道1 — NLP 结果推送** (`nlp_result`):
```json
{
  "type": "nlp_result",
  "vad": {"valence": -0.72, "arousal": 0.55, "dominance": -0.60},
  "emotion": "愤怒委屈",
  "persona": "冷静安抚型",
  "keywords": ["老板", "骂"],
  "reflection": "检测到用户情绪较低..."
}
```

**通道2 — LLM 流式 Token** (`llm_token` / `llm_done`):
```json
{"type": "llm_token", "token": "听", "index": 0}
...
{"type": "llm_done", "total_tokens": 45}
```

### 用户消息格式
```json
{
  "type": "user_message",
  "content": "今天又被老板骂了",
  "timestamp": 1717539200.123
}
```

### useWebSocket Hook 返回

| 属性 | 类型 | 说明 |
|------|------|------|
| `nlpResult` | Object | 最新 NLP 分析结果 |
| `messages` | Array | 聊天消息列表 |
| `send(text)` | Function | 发送用户消息 |
| `connected` | Boolean | 是否已连接 |
| `startConnect()` | Function | 启动连接 |

---

## 测试与质量

- **当前状态**: 无自动化测试
- **推荐框架**: vitest + @testing-library/react
- **建议覆盖**:
  - useWebSocket hook 测试（消息解析、状态管理）
  - 页面组件渲染测试
  - ESLint 已配置 (`eslint.config.js`)

---

## 常见问题 (FAQ)

**Q: 页面空白？**
A: 确保后端 `http://localhost:8000` 已启动，前端代理无需额外配置。

**Q: WebSocket 连接失败？**
A: 检查后端是否已启动，WS URL 是否正确（情感页面连接 `/api/emotion/chat/ws`）。

**Q: 笔记页面没有文件？**
A: 将笔记放入 `backend/data/notes/{分类目录}/` 下，支持 PDF/HTML 格式。

---

## 相关文件清单

```
frontend/
├── package.json           # 依赖与脚本
├── vite.config.js         # Vite 配置
├── index.html             # HTML 入口
├── eslint.config.js       # ESLint 配置
├── start.bat              # 启动脚本
├── public/
│   └── favicon.svg        # 图标
└── src/
    ├── main.jsx           # React 入口
    ├── App.jsx            # 路由配置
    ├── App.css            # 全局样式
    ├── pages/
    │   ├── HomePage.jsx         # 主页
    │   ├── EmotionPage.jsx      # 情感变色龙
    │   ├── EnglishTranslate.jsx  # 翻译
    │   ├── EnglishWriting.jsx    # 写作
    │   ├── EnglishSpelling.jsx   # 拼写
    │   ├── EnglishChat.jsx       # 英语聊天
    │   ├── NotesList.jsx         # 笔记列表
    │   └── NotesViewer.jsx       # 笔记查看
    ├── components/
    │   └── FloatingBubbles.jsx # 背景动画
    └── hooks/
        └── useWebSocket.js   # WebSocket Hook
```

---

## 变更记录

| 日期 | 变更 | 描述 |
|------|------|------|
| 2026-06-07 | 初始文档生成 | 模块全量扫描 |
