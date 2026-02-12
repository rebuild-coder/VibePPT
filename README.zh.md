# VibePPT - 沉浸式 AI PPT 生成工具

<div align="center">

[![Vite](https://img.shields.io/badge/Vite-4.5-purple?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-18-blue?style=for-the-badge&logo=react)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20-green?style=for-the-badge&logo=node.js)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![SQLite](https://img.shields.io/badge/SQLite-3-blue?style=for-the-badge&logo=sqlite)](https://www.sqlite.org/)
[![Gemini](https://img.shields.io/badge/Google-Gemini-blue?style=for-the-badge&logo=google)](https://gemini.google.com/)

**一个支持"Vibe 口头编辑"的 AI PPT 创作工具**

[English](./README.md) | [中文](./README.zh.md)

</div>

---

## ✨ 功能特性

- 🤖 **AI 驱动** - 基于 Google Gemini 3 Pro 的智能生成
- 🎤 **Vibe 口头编辑** - 语音输入，AI 自动修改 PPT 内容
- 📋 **多路径创建** - Idea / Outline / Description 三种创建方式
- 🎨 **4 种主题** - 现代极简 / 科技感 / 商务蓝 / 极简白
- 📐 **6 种版式** - 左文右图 / 三段卡片 / 时间线 / 对比结构 / 流程图
- 📝 **逐字稿生成** - AI 自动生成演讲逐字稿
- 🖼️ **图片生成** - Gemini Image 生成配图
- 📦 **一键导出** - 支持导出为 PPTX 格式

---

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm 或 yarn
- Google Gemini API Key

### 安装依赖

```bash
# 安装所有依赖
npm install

# 或分别安装前后端
cd frontend && npm install
cd ../backend && npm install
```

### 配置环境变量

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑配置
vim .env
```

`.env.example`:
```env
# 后端配置
PORT=4000
NODE_ENV=development

# 数据库
DB_PATH=./data/vibeppt.db

# AI 服务
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_TEXT_MODEL=gemini-3.0-pro
GEMINI_IMAGE_MODEL=gemini-2.0-flash-exp-image-generation

# JWT 认证
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d

# 文件上传
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10mb
```

### 启动服务

```bash
# 启动后端 (端口 4000)
cd backend
npm run dev

# 启动前端 (端口 3000)
cd frontend
npm run dev
```

访问 http://localhost:3000

---

## 📁 项目结构

```
VibePPT/
├── frontend/                 # React 前端应用
│   ├── src/
│   │   ├── components/       # React 组件
│   │   │   ├── ai/          # AI 相关组件
│   │   │   ├── coach/       # 教练面板
│   │   │   ├── common/      # 通用组件
│   │   │   ├── editor/      # 编辑器组件
│   │   │   ├── export/      # 导出组件
│   │   │   ├── layout/      # 布局组件
│   │   │   └── material/    # 素材库
│   │   ├── hooks/           # 自定义 Hooks
│   │   ├── pages/           # 页面组件
│   │   ├── services/        # API 服务
│   │   ├── stores/          # Zustand 状态管理
│   │   ├── styles/          # 样式文件
│   │   └── types/           # TypeScript 类型
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── backend/                  # Node.js 后端
│   ├── src/
│   │   ├── db/              # 数据库
│   │   │   └── index.ts     # SQLite 连接和查询
│   │   ├── middleware/      # 中间件
│   │   │   └── auth.ts      # JWT 认证
│   │   ├── routes/          # API 路由
│   │   │   ├── ai.ts        # AI 接口
│   │   │   ├── auth.ts      # 认证接口
│   │   │   ├── export.ts    # 导出接口
│   │   │   ├── files.ts     # 文件解析
│   │   │   ├── materials.ts # 素材管理
│   │   │   ├── outline.ts   # 大纲管理
│   │   │   └── projects.ts  # 项目管理
│   │   ├── services/        # 业务逻辑
│   │   │   ├── geminiService.ts  # Gemini AI
│   │   │   └── pptService.ts     # PPT 生成
│   │   └── index.ts         # 服务入口
│   ├── package.json
│   └── tsconfig.json
│
├── config/                   # 配置模板
│   └── ai.example.env
│
├── .env.example             # 环境变量模板
├── package.json             # 根目录 package.json
├── TASKS.md                # 开发任务清单
└── TECH_DESIGN.md          # 技术设计文档
```

---

## 🎯 使用流程

### 1. 创建项目

选择创建方式：
- **💡 Idea 模式** - 输入主题创意，AI 自动生成大纲
- **📝 Outline 模式** - 直接编写或导入大纲
- **📄 Description 模式** - 上传文档，AI 提取内容

### 2. 生成大纲

填写项目信息：
- 主题
- 用途（演示汇报/培训教学/商业提案/报告分析）
- 受众
- 演讲时长
- 页数范围

AI 自动生成 PPT 大纲。

### 3. 教练问答

AI 教练会提出问题，帮助你明确内容：
- 目标受众是谁？
- 最想传达的核心信息是什么？
- 有哪些数据需要展示？

### 4. 生成页面

确认大纲后，AI 生成每一页的详细描述：
- 版式建议
- 风格建议
- 配图建议
- 演讲逐字稿

### 5. Vibe 编辑

口头修改PPT内容：
- 🎤 点击录音按钮
- 说出修改需求："更简洁"、"更专业"
- AI 自动应用修改

### 6. 导出 PPT

选择主题和选项：
- 4 种主题
- 16:9 / 4:3 比例
- 包含逐字稿
- 包含演讲备注

一键导出 PPTX 文件。

---

## 🔌 API 接口

### 基础信息

| 项目 | 值 |
|------|-----|
| Base URL | `http://localhost:4000/api` |
| 认证 | Bearer Token (JWT) |
| 响应格式 | JSON |

### 认证接口

#### POST /api/auth/register
注册新用户

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "用户名"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "用户名"
    },
    "token": "jwt_token"
  }
}
```

#### POST /api/auth/login
用户登录

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### 项目接口

#### GET /api/projects
获取项目列表

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "项目名称",
      "type": "outline",
      "status": "completed",
      "theme": "科技感",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### POST /api/projects
创建项目

**Request:**
```json
{
  "name": "项目名称",
  "type": "idea",
  "theme": "主题",
  "purpose": "presentation",
  "audience": "受众"
}
```

#### GET /api/projects/:id
获取项目详情

#### PUT /api/projects/:id
更新项目

#### DELETE /api/projects/:id
删除项目

### AI 接口

#### POST /api/ai/generate-outline
生成大纲

**Request:**
```json
{
  "theme": "产品发布会PPT",
  "purpose": "商业提案",
  "audience": "投资人",
  "duration": 20,
  "pageRange": "10-15"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "outline": [
      {
        "page": 1,
        "title": "开场",
        "coreInfo": "介绍公司愿景",
        "points": ["公司历史", "核心价值观", "团队介绍"]
      }
    ]
  }
}
```

#### POST /api/ai/coach-questions
生成教练问题

#### POST /api/ai/vibe-edit
Vibe 口头编辑

**Request:**
```json
{
  "instruction": "让内容更简洁",
  "target": {
    "type": "page",
    "id": "page_id",
    "content": "原始内容"
  }
}
```

#### POST /api/ai/generate-script
生成逐字稿

**Request:**
```json
{
  "title": "页面标题",
  "coreInfo": "核心信息",
  "points": ["要点1", "要点2"],
  "style": "tech"
}
```

#### POST /api/ai/generate-image
生成图片

**Request:**
```json
{
  "prompt": "科技感的背景图片，现代简约风格"
}
```

### 导出接口

#### POST /api/projects/:id/export/pptx
导出 PPTX

**Request:**
```json
{
  "theme": "tech",
  "format": "pptx",
  "options": {
    "includeScript": true,
    "includeNotes": true,
    "imageQuality": "high",
    "aspectRatio": "16:9"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "downloadUrl": "/exports/filename.pptx",
    "filename": "filename.pptx",
    "size": 1024000,
    "expiresAt": "2024-01-08T00:00:00Z"
  }
}
```

### 素材接口

#### POST /api/materials/upload
上传素材

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "type": "image",
    "url": "/uploads/filename.jpg",
    "filename": "filename.jpg"
  }
}
```

#### GET /api/materials
获取素材列表

#### DELETE /api/materials/:id
删除素材

### 文件解析接口

#### POST /api/files/parse
解析文件

**支持格式:**
- Markdown (.md)
- Word (.docx)
- PDF (.pdf)

---

## 🎨 主题配置

| 主题 ID | 名称 | 背景色 | 标题色 | 强调色 |
|---------|------|--------|--------|--------|
| modern | 现代极简 | #FFFFFF | #1a1a2e | #0ea5e9 |
| tech | 科技感 | #0f172a | #38bdf8 | #22d3ee |
| business | 商务蓝 | #FFFFFF | #1e40af | #3b82f6 |
| minimal | 极简白 | #FFFFFF | #000000 | #cccccc |

---

## 📐 版式布局

| 版式 ID | 名称 | 描述 |
|---------|------|------|
| left-text-right-image | 左文右图 | 左侧文字，右侧图片 |
| right-text-left-image | 左图右文 | 左侧图片，右侧文字 |
| three-cards | 三段卡片 | 三列卡片并排 |
| timeline 垂直时间线 | 时间线 | |
| comparison | 对比结构 | 左右对比布局 |
| flowchart | 流程图 | 垂直流程 |

---

## 🛠️ 开发

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
# 后端开发
cd backend && npm run dev

# 前端开发
cd frontend && npm run dev
```

### 构建生产版本

```bash
# 构建后端
cd backend && npm run build

# 构建前端
cd frontend && npm run build
```

### 运行测试

```bash
npm test
```

---

## 📦 部署

### Docker 部署

```bash
# 构建镜像
docker build -t vibeppt .

# 运行容器
docker run -p 4000:4000 -p 3000:3000 vibeppt
```

### 手动部署

1. 构建前端: `cd frontend && npm run build`
2. 启动后端: `cd backend && npm run start`
3. 配置 Nginx 反向代理

---

## 📄 许可证

MIT License

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

<div align="center">

**Built with ❤️ by VibePPT Team**

</div>
