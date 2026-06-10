# Frontend — 设计决策文档

## 架构决策

### 1. 玻璃拟态 (Glassmorphism) 视觉风格

**选择：半透明毛玻璃 + 柔和阴影 + 渐变背景**

- 通过 CSS 自定义属性（`--glass-bg`, `--glass-shadow`, `--glass-blur`）统一控制
- 适配浅色/深色模式（`prefers-color-scheme` 媒体查询）
- 变色龙动效背景（`FloatingBubbles` 组件）：CSS animation 驱动，零 JS 开销

### 2. 单页路由 + Tab 复合入口

**选择：React Router v7 平面路由 + 英语页面内部 Tab 切换**

- 5 个顶层路由：`/`, `/emotion`, `/english`, `/notes`, `/notes/view/:id`
- 英语页面（`/english`）内部 4 个 Tab：翻译、写作、拼写、对话
- Tab 切换不改变 URL，避免不必要的路由重渲染
- 优势：英语功能共享上下文（如 WebSocket 连接），Tab 切换即时响应

### 3. 自定义 useWebSocket Hook

**选择：单个 Hook 封装双通道 WebSocket 管理**

- 自动重连（指数退避，最大 5 次）
- 消息按 type 分流：`nlp_result` → 更新仪表盘，`llm_token` → 追加消息
- 返回简洁 API：`{ nlpResult, messages, send, connected }`
- 组件只需关注数据，无需处理 WebSocket 生命周期

### 4. Recharts 可视化 vs 手写 Canvas/SVG

**选择：Recharts（声明式 React 图表库）**

- 声明式 API，与 React 渲染模型一致
- 内置动画（仪表盘指针、折线图过渡）
- 响应式容器（`ResponsiveContainer`）自动适配卡片宽度
- VAD 三轴折线图 + 情绪仪表盘双图表联动

### 5. 笔记查看器：双模式渲染

**选择：PDF 使用 `<iframe>` + Blob URL，文本使用 sanitized innerHTML**

- PDF：后端返回二进制 → 前端 `createObjectURL` → `<iframe>` 内嵌渲染
- Markdown/HTML：前端自研轻量 markdown 解析器 → sanitizeHTML → `dangerouslySetInnerHTML`
- 安全措施：sanitizeHTML 剥离 `<script>`, `<iframe>`, `on*` 事件, `javascript:` 协议
- Markdown 内容先解析再清洗（双重防护）

### 6. 无状态管理库

**选择：React 内置 useState + useRef + useCallback**

- 项目规模适中（7 个页面），无需引入 Redux/Zustand
- 每个页面的状态独立，无跨页面共享状态
- WebSocket 数据通过 Hook 内部状态管理，对组件透明

## 组件树

```
App
├── HomePage (路由 /)
├── EmotionPage (路由 /emotion)
│   └── FloatingBubbles (背景)
├── EnglishHub (路由 /english)
│   ├── EnglishTranslate
│   ├── EnglishWriting
│   ├── EnglishSpelling
│   └── EnglishChat
├── NotesList (路由 /notes)
└── NotesViewer (路由 /notes/view/:id)
```

## 样式约定

- 全局样式集中在 `App.css`，CSS 自定义属性在 `:root` 定义
- 组件内联样式用于动态值（如 `maxWidth`, `height`）
- 动画使用 CSS `@keyframes`，不引入动画库
- 颜色系统基于 OKLCH（`--primary`, `--danger`, `--success` 等）
