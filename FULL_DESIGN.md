# VibePPT 沉浸式 PPT 生成工具 - 完整详细设计文档

**项目名称**: VibePPT  
**项目定位**: 沉浸式 AI PPT 生成工具，支持"Vibe 口头编辑"和自然语言交互  
**AI 服务**: Gemini 3 Pro (文本) + Gemini 2.0 Flash Image (图片)  
**版本**: 1.0  
**创建日期**: 2026-02-12

---

## 目录

1. [项目概述](#1-项目概述)
2. [核心功能](#2-核心功能)
3. [技术架构](#3-技术架构)
4. [API 接口设计](#4-api-接口设计)
5. [数据模型设计](#5-数据模型设计)
6. [前端架构](#6-前端架构)
7. [AI Prompt 模板](#7-ai-prompt-模板)
8. [AI 服务配置](#8-ai-服务配置)
9. [用户流程](#9-用户流程)
10. [错误处理](#10-错误处理)
11. [性能要求](#11-性能要求)
12. [开发任务清单](#12-开发任务清单)
13. [版本规划](#13-版本规划)

---

## 1. 项目概述

### 1.1 项目背景

VibePPT 是一个创新的 AI 辅助 PPT 生成工具，主打"Vibe 口头编辑"概念。用户可以通过自然语言（语音或文字）与 AI 交互，快速生成专业演示文稿。

### 1.2 核心价值

- **沉浸式体验**: 从想法到 PPT 全流程 AI 辅助
- **自然交互**: Vibe 口头编辑，所见即所得
- **智能生成**: Agent 模式自动完成繁琐的策划工作
- **专业品质**: AI 生成内容经过专业策划和设计

### 1.3 目标用户

- 商务人士：快速制作演示文稿
- 销售人员：产品演示和提案
- 培训师：课程课件制作
- 学生：学术报告和作业

---

## 2. 核心功能

### 2.1 多路径创建

| 功能 | 说明 |
|------|------|
| **Idea 路径** | 从一句话想法开始，AI 自动扩展成完整需求 |
| **Outline 路径** | 从结构化大纲开始，AI 补全和优化 |
| **Description 路径** | 从每页详细描述开始，AI 自动版式设计 |

### 2.2 Markdown 图片解析

- 自动识别 Markdown 中的图片格式：`![alt](url)`
- 支持本地和远程图片 URL
- 图片智能裁剪和优化
- 自动下载并缓存到本地存储

### 2.3 单页素材管理

- 拖拽式素材添加
- 素材库分类管理（图片、图标、图表、背景）
- 智能素材推荐
- 素材预览和替换

### 2.4 Vibe 口头编辑

- 框选页面区域进行编辑
- 语音识别输入修改指令
- 自然语言指令处理
- 实时预览修改效果
- 一键确认或撤销

### 2.5 素材生成模块

- AI 图片生成（Gemini Image）
- 图标和插画生成
- 数据可视化图表生成
- 背景样式生成

### 2.6 文件上传解析

| 文件类型 | 处理方式 |
|----------|----------|
| Word (.docx) | 提取文本和图片 |
| PDF | 提取文本、图片和表格 |
| Markdown | 解析格式和嵌入图片 |
| PPTX | 提取内容和样式 |

### 2.7 大纲和描述调整

- 自然语言调整指令
- 实时大纲预览
- 版本历史管理
- 撤销/重做功能

### 2.8 PPTX 导出

- 多层次图层导出（可编辑）
- 精准抠图
- 多种主题模板（现代极简、科技感、手账风等）
- 演讲备注导出

### 2.9 Agent 生成模式

#### 第一阶段：初始大纲

**输入信息**：
- 主题：PPT 的核心主题
- 用途：述职、路演、培训、分析报告等
- 受众：目标听众群体
- 演讲时长：预计分钟数
- 页数范围：期望页数

**输出内容**：
- 页码
- 标题
- 核心信息
- 要点方向（3-5 条短语）

#### 第二阶段：演讲教练（问答收集）

**交互方式**：
- AI 根据大纲复杂度发起问题
- 问题为"可直接填空"的形式
- 用户回答后，AI 生成确认的大纲

**问题示例**：
1. "本次演讲最重要的 3 个信息是什么？"
2. "听众最关心什么问题？"
3. "你希望他们记住哪句话？"

#### 第三阶段：结构设计

**为每一页补充**：
- 版式建议（左文右图、三段卡片、时间线、对比结构）
- 风格建议（现代极简，科技感，手账风，品牌色系）
- 配图建议（图片类型和画面元素）
- 待补充字段（需要用户填入的具体信息）

#### 第四阶段：逐字稿生成

**生成内容**：
- 开场过渡句
- 核心讲述内容（口语化表达）
- 停顿/强调标记 [停顿] [强调]
- 结尾转场句

---

## 3. 技术架构

### 3.1 系统架构图

```
┌─────────────────────────────────────────────────────────────────────────┐
│                            VibePPT 系统架构                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐              │
│   │    前端     │◄──►│    后端     │◄──►│    数据库    │              │
│   │   React    │    │  Node.js    │    │   MongoDB   │              │
│   └─────────────┘    └─────────────┘    └─────────────┘              │
│          │                   │                   │                     │
│          │                   ▼                   │                     │
│          │          ┌─────────────┐             │                     │
│          │          │   AI 服务    │             │                     │
│          │          │ Gemini 3 Pro│             │                     │
│          │          │Gemini Image │             │                     │
│          │          └─────────────┘             │                     │
│          │                   │                   │                     │
│          ▼                   ▼                   │                     │
│   ┌─────────────────────────────────────────────────────┐              │
│   │                  文件存储 (S3/本地)                   │              │
│   └─────────────────────────────────────────────────────┘              │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### 3.2 技术栈

#### 前端技术

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 18+ | UI 框架 |
| TypeScript | 5+ | 类型安全 |
| TailwindCSS | 3+ | 样式框架 |
| Zustand | 4+ | 状态管理 |
| Framer Motion | 11+ | 动画效果 |
| React Query | 5+ | 数据获取和缓存 |
| Web Speech API | - | 语音识别 |
| Axios | 1+ | HTTP 客户端 |

#### 后端技术

| 技术 | 版本 | 用途 |
|------|------|------|
| Node.js | 20+ | 运行时 |
| Express | 4+ | Web 框架 |
| TypeScript | 5+ | 类型安全 |
| MongoDB | 7+ | 数据库 |
| Mongoose | 8+ | ODM |
| Multer | 1+ | 文件上传 |
| PptxGenJS | 3+ | PPT 生成 |
| Sharp | 0+ | 图片处理 |

#### AI 服务

| 服务 | 模型 | 用途 |
|------|------|------|
| Google Gemini | gemini-3.0-pro | 文本生成 |
| Google Gemini | gemini-2.0-flash-exp-image-generation | 图片生成 |

### 3.3 项目结构

```
VibePPT/
├── config/
│   └── ai.example.env          # AI 配置文件模板
├── src/
│   ├── components/             # React 组件
│   ├── pages/                  # 页面组件
│   ├── stores/                 # 状态管理
│   ├── services/               # API 服务
│   ├── hooks/                  # 自定义 Hooks
│   ├── utils/                  # 工具函数
│   └── App.tsx
├── server/                     # 后端代码
│   ├── controllers/            # 控制器
│   ├── models/                 # 数据模型
│   ├── routes/                 # 路由
│   ├── services/               # 业务逻辑
│   ├── middleware/             # 中间件
│   └── index.ts
├── tests/                      # 测试文件
├── package.json
└── README.md
```

---

## 4. API 接口设计

### 4.1 基础信息

- Base URL: `/api/v1`
- 认证方式: Bearer Token
- Content-Type: application/json
- 响应格式: JSON

### 4.2 错误响应格式

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "错误描述",
    "details": {
      "reason": "原因",
      "retryable": true
    }
  }
}
```

### 4.3 项目管理接口

#### 创建项目

```
POST /projects
Content-Type: application/json

Request Body:
{
  "name": "项目名称",
  "type": "idea" | "outline" | "description",
  "content": "初始内容（可选）"
}

Response:
{
  "success": true,
  "data": {
    "id": "proj_xxx",
    "name": "项目名称",
    "type": "idea",
    "status": "draft",
    "createdAt": "2026-02-12T12:00:00Z"
  }
}
```

#### 获取项目列表

```
GET /projects
Query Parameters:
- page: 1 (页码)
- limit: 10 (每页数量)
- status: "all" | "draft" | "generating" | "completed"

Response:
{
  "success": true,
  "data": [
    {
      "id": "proj_xxx",
      "name": "项目名称",
      "type": "idea",
      "status": "draft",
      "createdAt": "2026-02-12T12:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100
  }
}
```

#### 获取项目详情

```
GET /projects/:id

Response:
{
  "success": true,
  "data": {
    "id": "proj_xxx",
    "name": "项目名称",
    "type": "idea",
    "status": "draft",
    "theme": "主题",
    "purpose": "用途",
    "audience": "受众",
    "duration": 10,
    "outline": [...],
    "pages": [...],
    "exportConfig": {...},
    "createdAt": "2026-02-12T12:00:00Z",
    "updatedAt": "2026-02-12T12:00:00Z"
  }
}
```

#### 更新项目

```
PUT /projects/:id
Content-Type: application/json

Request Body:
{
  "name": "新名称",
  "theme": "新主题",
  "purpose": "新用途"
}

Response:
{
  "success": true,
  "data": {
    "id": "proj_xxx",
    "name": "新名称"
  }
}
```

#### 删除项目

```
DELETE /projects/:id

Response:
{
  "success": true
}
```

### 4.4 大纲管理接口

#### 生成大纲

```
POST /projects/:id/outline/generate
Content-Type: application/json

Request Body:
{
  "theme": "主题",
  "purpose": "用途",
  "audience": "受众",
  "duration": 10,
  "pageRange": "5-10"
}

Response:
{
  "success": true,
  "data": {
    "outline": [
      {
        "page": 1,
        "title": "标题",
        "coreInfo": "核心信息",
        "points": ["要点1", "要点2", "要点3"],
        "confirmed": false
      }
    ]
  }
}
```

#### 更新大纲

```
PUT /projects/:id/outline
Content-Type: application/json

Request Body:
{
  "outline": [
    {
      "page": 1,
      "title": "新标题",
      "coreInfo": "新核心信息",
      "points": ["要点1", "要点2"],
      "confirmed": true
    }
  ]
}

Response:
{
  "success": true
}
```

#### 确认大纲

```
POST /projects/:id/outline/confirm

Response:
{
  "success": true
}
```

### 4.5 页面管理接口

#### 生成页面描述

```
POST /projects/:id/pages/generate

Response:
{
  "success": true,
  "data": {
    "pages": [
      {
        "page": 1,
        "title": "页面标题",
        "description": "详细描述",
        "layout": "左文右图",
        "style": "现代极简",
        "imageSuggestion": "配图建议",
        "script": {
          "opening": "开场过渡句",
          "content": "核心讲述内容",
          "pauses": ["[停顿]", "[强调]"],
          "closing": "结尾转场句"
        },
        "materials": [],
        "status": "completed"
      }
    ]
  }
}
```

#### 更新页面

```
PUT /projects/:id/pages/:pageId
Content-Type: application/json

Request Body:
{
  "title": "标题",
  "description": "描述",
  "layout": "布局",
  "style": "风格",
  "materials": [...]
}

Response:
{
  "success": true
}
```

#### 添加素材到页面

```
POST /projects/:id/pages/:pageId/materials
Content-Type: application/json

Request Body:
{
  "type": "image" | "icon" | "chart",
  "content": "素材内容（URL 或 base64）"
}

Response:
{
  "success": true,
  "data": {
    "id": "mat_xxx",
    "type": "image",
    "url": "https://..."
  }
}
```

### 4.6 素材管理接口

#### 上传素材

```
POST /materials/upload
Content-Type: multipart/form-data

Request Body:
- file: <File>

Response:
{
  "success": true,
  "data": {
    "id": "mat_xxx",
    "url": "https://...",
    "type": "image",
    "width": 1920,
    "height": 1080,
    "size": 102400
  }
}
```

#### 获取素材列表

```
GET /materials
Query Parameters:
- page: 1
- limit: 20
- type: "all" | "image" | "icon" | "chart"
- projectId: "proj_xxx" (可选)

Response:
{
  "success": true,
  "data": [...],
  "pagination": {...}
}
```

#### 删除素材

```
DELETE /materials/:id

Response:
{
  "success": true
}
```

### 4.7 AI 生成接口

#### 文本生成

```
POST /ai/generate-text
Content-Type: application/json

Request Body:
{
  "prompt": "生成指令",
  "type": "outline" | "script" | "description",
  "context": {
    "theme": "主题",
    "purpose": "用途",
    "audience": "受众"
  }
}

Response:
{
  "success": true,
  "data": {
    "text": "生成的内容（JSON 格式）",
    "usage": {
      "promptTokens": 100,
      "completionTokens": 500
    }
  }
}
```

#### 图片生成

```
POST /ai/generate-image
Content-Type: application/json

Request Body:
{
  "prompt": "图片描述",
  "aspectRatio": "16:9" | "4:3" | "1:1" | "3:4" | "9:16",
  "numberOfImages": 1-4
}

Response:
{
  "success": true,
  "data": {
    "images": [
      {
        "id": "img_xxx",
        "url": "https://...",
        "prompt": "使用的 prompt"
      }
    ]
  }
}
```

#### Vibe 编辑

```
POST /ai/vibe-edit
Content-Type: application/json

Request Body:
{
  "instruction": "修改指令",
  "target": {
    "type": "outline" | "page" | "description",
    "id": "xxx",
    "content": "原文内容"
  }
}

Response:
{
  "success": true,
  "data": {
    "result": "修改后的内容",
    "changes": {
      "added": [],
      "removed": [],
      "modified": ["核心信息已更新"]
    }
  }
}
```

#### 演讲教练问答

```
POST /ai/coach-questions
Content-Type: application/json

Request Body:
{
  "theme": "主题",
  "purpose": "用途",
  "audience": "受众",
  "outline": [...]
}

Response:
{
  "success": true,
  "data": {
    "questions": [
      {
        "id": 1,
        "question": "问题内容",
        "placeholder": "填空提示"
      }
    ]
  }
}
```

### 4.8 文件解析接口

#### 解析上传文件

```
POST /files/parse
Content-Type: multipart/form-data

Request Body:
- file: <File>
- type: "auto" | "word" | "pdf" | "markdown" | "ppt"

Response:
{
  "success": true,
  "data": {
    "content": "解析后的文本内容",
    "format": "markdown",
    "images": [
      {
        "url": "https://...",
        "alt": "图片描述"
      }
    ],
    "metadata": {
      "pages": 10,
      "words": 5000
    }
  }
}
```

### 4.9 导出接口

#### 导出 PPTX

```
POST /projects/:id/export/pptx
Content-Type: application/json

Request Body:
{
  "theme": "modern" | "classic" | "tech" | "minimal",
  "format": "pptx" | "pdf",
  "options": {
    "includeScript": true,
    "includeNotes": true,
    "imageQuality": "high" | "medium" | "low",
    "aspectRatio": "16:9" | "4:3"
  }
}

Response:
{
  "success": true,
  "data": {
    "downloadUrl": "https://.../download/xxx.pptx",
    "expiresAt": "2026-02-12T18:00:00Z"
  }
}
```

#### 获取导出状态

```
GET /projects/:id/export/status

Response:
{
  "success": true,
  "data": {
    "status": "pending" | "processing" | "completed" | "failed",
    "progress": 50,
    "downloadUrl": "https://...",
    "error": null
  }
}
```

---

## 5. 数据模型设计

### 5.1 User (用户)

```javascript
{
  _id: ObjectId,
  email: String,
  name: String,
  avatar: String,
  settings: {
    theme: "light" | "dark",
    language: "zh" | "en",
    defaultAiModel: "gemini-3.0-pro"
  },
  quota: {
    dailyAiCalls: Number,
    monthlyExports: Number,
    storage: Number
  },
  createdAt: Date,
  updatedAt: Date
}
```

### 5.2 Project (项目)

```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  name: String,
  type: String,  // "idea" | "outline" | "description"
  status: String,  // "draft" | "generating" | "coach_mode" | "structure_mode" | "script_mode" | "editing" | "exporting" | "completed" | "failed"
  
  // 基础信息
  theme: String,
  purpose: String,
  audience: String,
  duration: Number,  // 分钟
  pageRange: String,  // "5-10"
  
  // 大纲
  outline: [{
    page: Number,
    title: String,
    coreInfo: String,
    points: [String],
    confirmed: Boolean
  }],
  
  // 页面详情
  pages: [{
    page: Number,
    title: String,
    description: String,
    layout: String,  // "left-text-right-image" | "three-cards" | "timeline" | "comparison" | "flowchart"
    style: String,  // "modern-minimal" | "tech" | "handwritten" | "brand-color" | "emotional"
    imageSuggestion: String,
    script: {
      opening: String,
      content: String,
      pauses: [String],
      closing: String
    },
    materials: [MaterialRef],
    status: String,  // "pending" | "generating" | "completed"
    order: Number
  }],
  
  // 导出配置
  exportConfig: {
    theme: String,
    includeScript: Boolean,
    includeNotes: Boolean,
    imageQuality: String,
    aspectRatio: String
  },
  
  // 版本历史
  versions: [{
    version: Number,
    outline: [...],
    pages: [...],
    createdAt: Date
  }],
  
  createdAt: Date,
  updatedAt: Date
}
```

### 5.3 Material (素材)

```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  projectId: ObjectId,
  pageId: ObjectId,
  
  type: String,  // "image" | "icon" | "chart" | "background"
  category: String,  // "figure" | "illustration" | "icon" | "photo" | "diagram"
  
  // 文件信息
  url: String,
  localPath: String,
  filename: String,
  originalFilename: String,
  
  // 元数据
  metadata: {
    width: Number,
    height: Number,
    format: String,  // "png" | "jpg" | "jpeg" | "svg"
    size: Number,  // bytes
    duration: Number,  // 对于动图
    aiPrompt: String,  // AI 生成时使用的 prompt
    aiModel: String  // "gemini-image"
  },
  
  // 来源
  source: {
    type: "upload" | "ai-generate" | "import" | "parse",
    fileId: ObjectId,  // 如果从文件解析
    promptId: String  // 如果 AI 生成
  },
  
  // 使用统计
  usage: {
    projects: [ObjectId],
    pages: [ObjectId],
    count: Number
  },
  
  createdAt: Date,
  updatedAt: Date
}
```

### 5.4 File (上传文件)

```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  filename: String,
  originalName: String,
  type: String,  // "word" | "pdf" | "markdown" | "ppt"
  mimeType: String,
  size: Number,
  path: String,
  
  // 解析结果
  parsedContent: {
    text: String,
    markdown: String,
    html: String,
    images: [{
      url: String,
      alt: String,
      caption: String,
      position: {
        page: Number,
        x: Number,
        y: Number
      }
    }],
    tables: [{
      headers: [String],
      rows: [[String]]
    }],
    slides: [{
      page: Number,
      title: String,
      content: String,
      notes: String
    }]
  },
  
  // 解析元数据
  parseMetadata: {
    pages: Number,
    words: Number,
    characters: Number,
    language: String
  },
  
  createdAt: Date,
  expiresAt: Date
}
```

### 5.5 AIToken (AI 调用记录)

```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  projectId: ObjectId,
  
  type: String,  // "text" | "image"
  model: String,  // "gemini-3.0-pro" | "gemini-image"
  
  // 请求信息
  prompt: String,
  inputTokens: Number,
  outputTokens: Number,
  
  // 响应信息
  response: String,
  cost: Number,
  
  // 状态
  status: String,  // "success" | "failed" | "retry"
  error: {
    code: String,
    message: String
  },
  
  createdAt: Date
}
```

---

## 6. 前端架构

### 6.1 目录结构

```
src/
├── components/
│   ├── common/              # 通用组件
│   ├── layout/              # 布局组件
│   ├── project/             # 项目相关组件
│   ├── outline/             # 大纲相关组件
│   ├── page/                # 页面相关组件
│   ├── material/            # 素材相关组件
│   ├── ai/                  # AI 相关组件
│   ├── export/              # 导出相关组件
│   └── file/                # 文件相关组件
│
├── pages/                   # 页面组件
│   ├── Home/
│   ├── Create/
│   ├── Editor/
│   ├── Preview/
│   ├── Settings/
│   └── Auth/
│
├── stores/                  # 状态管理 (Zustand)
│   ├── index.ts
│   ├── projectStore/
│   ├── outlineStore/
│   ├── pageStore/
│   ├── materialStore/
│   ├── uiStore/
│   └── aiStore/
│
├── services/                # API 服务
│   ├── api.ts
│   ├── project.ts
│   ├── outline.ts
│   ├── page.ts
│   ├── material.ts
│   ├── ai.ts
│   ├── file.ts
│   └── export.ts
│
├── hooks/                   # 自定义 Hooks
│   ├── useProject.ts
│   ├── useOutline.ts
│   ├── usePage.ts
│   ├── useSpeech.ts
│   └── useFileUpload.ts
│
├── utils/                   # 工具函数
│   ├── format.ts
│   ├── validate.ts
│   ├── parser.ts
│   ├── generator.ts
│   └── download.ts
│
├── styles/                  # 全局样式
│   ├── globals.css
│   └── variables.css
│
├── types/                   # TypeScript 类型
│   ├── project.ts
│   ├── outline.ts
│   ├── page.ts
│   ├── material.ts
│   └── common.ts
│
├── assets/                  # 静态资源
│   ├── images/
│   └── icons/
│
├── App.tsx
├── main.tsx
└── vite.config.ts
```

### 6.2 状态管理 (Zustand)

```typescript
// stores/index.ts
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface AppState {
  // 项目状态
  currentProject: Project | null;
  projects: Project[];
  
  // 大纲状态
  outline: OutlineItem[];
  
  // 页面状态
  pages: Page[];
  currentPageId: string | null;
  
  // 素材状态
  materials: Material[];
  selectedMaterials: string[];
  
  // AI 状态
  isGenerating: boolean;
  generationProgress: number;
  aiModel: 'gemini-3.0-pro' | 'gemini-image';
  
  // UI 状态
  sidebarCollapsed: boolean;
  activePanel: 'outline' | 'pages' | 'materials' | 'ai';
  theme: 'light' | 'dark';
  
  // Vibe 编辑状态
  vibeMode: boolean;
  selectionBox: SelectionBox | null;
  
  // Actions
  setCurrentProject: (project: Project) => void;
  setProjects: (projects: Project[]) => void;
  updateOutline: (outline: OutlineItem[]) => void;
  addPage: (page: Page) => void;
  updatePage: (pageId: string, updates: Partial<Page>) => void;
  setGenerating: (isGenerating: boolean) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleVibeMode: () => void;
  setSelectionBox: (box: SelectionBox | null) => void;
}

// 使用示例
export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set) => ({
        currentProject: null,
        projects: [],
        outline: [],
        pages: [],
        currentPageId: null,
        materials: [],
        selectedMaterials: [],
        isGenerating: false,
        generationProgress: 0,
        aiModel: 'gemini-3.0-pro',
        sidebarCollapsed: false,
        activePanel: 'outline',
        theme: 'light',
        vibeMode: false,
        selectionBox: null,
        
        setCurrentProject: (project) => set({ currentProject: project }),
        setProjects: (projects) => set({ projects }),
        updateOutline: (outline) => set({ outline }),
        addPage: (page) => set((state) => ({ pages: [...state.pages, page] })),
        updatePage: (pageId, updates) => set((state) => ({
          pages: state.pages.map(p => 
            p.id === pageId ? { ...p, ...updates } : p
          )
        })),
        setGenerating: (isGenerating) => set({ isGenerating }),
        setTheme: (theme) => set({ theme }),
        toggleVibeMode: () => set((state) => ({ vibeMode: !state.vibeMode })),
        setSelectionBox: (box) => set({ selectionBox: box }),
      }),
      {
        name: 'vibeppt-storage',
        partialize: (state) => ({
          theme: state.theme,
          sidebarCollapsed: state.sidebarCollapsed,
          aiModel: state.aiModel,
        }),
      }
    )
  )
);
```

---

## 7. AI Prompt 模板

### 7.1 大纲生成（使用 Gemini 3.0 Pro）

```json
{
  "contents": [{
    "parts": [{
      "text": "你是一个专业的 PPT 策划专家。请根据以下信息生成一份 PPT 大纲：\n\n## 基础信息\n- 主题：{theme}\n- 用途：{purpose}\n- 受众：{audience}\n- 演讲时长：{duration} 分钟\n- 页数范围：{pageRange} 页\n\n## 要求\n1. 每页只允许一个核心信息\n2. 每页给出 3-5 条\"要点方向\"，只用短语，不写长句\n3. 输出格式：JSON\n\n## JSON 输出格式\n{\n  \"outline\": [\n    {\n      \"page\": 1,\n      \"title\": \"标题\",\n      \"coreInfo\": \"核心信息\",\n      \"points\": [\"要点1\", \"要点2\"]\n    }\n  ]\n}"
    }]
  }],
  "generationConfig": {
    "temperature": 0.7,
    "maxOutputTokens": 2048,
    "responseMimeType": "application/json"
  }
}
```

### 7.2 演讲教练问答（使用 Gemini 3.0 Pro）

```json
{
  "contents": [{
    "parts": [{
      "text": "你是一个严苛的演讲教练。用户要制作一份关于\"{theme}\"的 PPT，用于{purpose}，受众是{audience}。\n\n请生成 5-10 个\"可直接填空回答\"的问题，帮助用户明确演讲内容。\n\n## 要求\n- 问题要具体、可操作\n- 避免开放式问题\n- 每个问题都要有明确的答案\n\n## 输出格式\n{\n  \"questions\": [\n    {\n      \"id\": 1,\n      \"question\": \"问题内容\",\n      \"placeholder\": \"填空提示\"\n    }\n  ]\n}"
    }]
  }]
}
```

### 7.3 页面描述生成（使用 Gemini 3.0 Pro）

```json
{
  "contents": [{
    "parts": [{
      "text": "基于以下大纲，生成每一页的详细描述：\n\n## 大纲\n{outline_json}\n\n## 要求\n为每一页补充：\n1. 版式建议（如：左文右图 / 三段卡片 / 时间线 / 对比结构）\n2. 风格建议（如：现代极简 / 科技感 / 手账风 / 品牌色系）\n3. 配图建议（说明图片类型与画面元素）\n4. 待补充字段\n\n## 输出格式\n{\n  \"pages\": [\n    {\n      \"page\": 1,\n      \"title\": \"页面标题\",\n      \"description\": \"详细描述\",\n      \"layout\": \"版式建议\",\n      \"style\": \"风格建议\",\n      \"imageSuggestion\": \"配图建议\",\n      \"fieldsToFill\": [\"待补充字段\"]\n    }\n  ]\n}"
    }]
  }],
  "generationConfig": {
    "temperature": 0.5,
    "maxOutputTokens": 4096
  }
}
```

### 7.4 逐字稿生成（使用 Gemini 3.0 Pro）

```json
{
  "contents": [{
    "parts": [{
      "text": "基于以下页面内容，生成演讲逐字稿：\n\n## 页面信息\n- 标题：{title}\n- 核心信息：{coreInfo}\n- 要点：{points}\n- 风格：{style}\n\n## 要求\n1. 口语化表达\n2. 包含开场过渡句和结尾转场句\n3. 添加停顿/强调标记 [停顿] [强调]\n4. 自然流畅\n\n## 输出格式\n{\n  \"script\": {\n    \"opening\": \"开场过渡句\",\n    \"content\": \"核心讲述内容\",\n    \"pauses\": [\"[停顿]\", \"[强调]\"],\n    \"closing\": \"结尾转场句\"\n  }\n}"
    }]
  }]
}
```

### 7.5 Vibe 口头编辑（使用 Gemini 3.0 Pro）

```json
{
  "contents": [{
    "parts": [{
      "text": "用户要求修改\"{target_type}\"，原文如下：\n\n{original_content}\n\n用户指令：\"{instruction}\"\n\n请根据指令修改内容，保持：\n1. 核心信息不变\n2. 风格一致\n3. 逻辑清晰\n\n## 输出格式\n{\n  \"modified_content\": \"修改后的完整内容\"\n}"
    }]
  }]
}
```

### 7.6 图片生成 Prompt（用于 Gemini 2.0 Flash Image）

```markdown
生成一张 PPT 配图，用于页面"{page_title}"。

## 页面内容
- 标题：{title}
- 核心信息：{coreInfo}
- 风格：{style}

## 要求
1. 与页面内容高度相关
2. 符合整体风格
3. 高质量、高清晰度
4. 16:9 宽高比
5. 避免文字

## 图片描述
A high-quality presentation slide illustration for "{title}", featuring {coreInfo elements}. Style: {style} with professional business aesthetic. 16:9 aspect ratio, clean and modern design, no text.
```

---

## 8. AI 服务配置

### 8.1 获取 Gemini API Key

1. 访问 Google AI Studio: https://aistudio.google.com/
2. 创建 API Key
3. 设置环境变量：`export GEMINI_API_KEY="your-key"`

### 8.2 配置文件（config/ai.example.env）

```bash
# =============================================================================
# VibePPT AI 配置文件
# =============================================================================
# AI 服务配置 - 统一使用 Google Gemini 3 系列

# Gemini API Key
# 获取地址: https://aistudio.google.com/
GEMINI_API_KEY=your-gemini-api-key-here

# =============================================================================
# 文本生成模型 (gemini-3.0-pro)
# =============================================================================
# 用途: 大纲生成、逐字稿生成、Prompt 生成、Vibe 编辑
GEMINI_TEXT_MODEL=gemini-3.0-pro

# 文本生成配置
GEMINI_TEXT_TEMPERATURE=0.7
GEMINI_TEXT_MAX_TOKENS=8192
GEMINI_TEXT_TOP_K=40
GEMINI_TEXT_TOP_P=0# =============================================================================
# 文本生成模型 (gemini-3.0-pro)
# =============================================================================
# 用途: 大纲生成、逐字稿生成、Prompt 生成、Vibe 编辑
GEMINI_TEXT_MODEL=gemini-3.0-pro

# 文本生成配置
GEMINI_TEXT_TEMPERATURE=0.7
GEMINI_TEXT_MAX_TOKENS=8192
GEMINI_TEXT_TOP_K=40
GEMINI_TEXT_TOP_P=0.95

# =============================================================================
# 图片生成模型 (gemini-2.0-flash-exp-image-generation)
# =============================================================================
# 用途: PPT 配图生成、素材图片生成
GEMINI_IMAGE_MODEL=gemini-2.0-flash-exp-image-generation

# 图片生成配置
GEMINI_IMAGE_FORMAT=PNG  # PNG 或 JPEG
GEMINI_IMAGE_ASPECT_RATIO=16:9  # 16:9, 4:3, 1:1, 3:4, 9:16
GEMINI_IMAGE_NUMBER=1  # 生成图片数量 1-4

# =============================================================================
# API 端点 (一般不需要修改)
# =============================================================================
GEMINI_TEXT_ENDPOINT=https://generativelanguage.googleapis.com/v1beta/models/gemini-3.0-pro:generateContent
GEMINI_IMAGE_ENDPOINT=https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp-image-generation:predict
```

### 8.3 服务调用示例

#### 文本生成（Node.js）

```javascript
const axios = require('axios');

class GeminiService {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.textEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_TEXT_MODEL}:generateContent`;
    this.imageEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_IMAGE_MODEL}:predict`;
  }

  async generateText(prompt, options = {}) {
    const response = await axios.post(
      `${this.textEndpoint}?key=${this.apiKey}`,
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: options.temperature || parseFloat(process.env.GEMINI_TEXT_TEMPERATURE),
          maxOutputTokens: options.maxTokens || parseInt(process.env.GEMINI_TEXT_MAX_TOKENS),
          responseMimeType: "application/json"
        }
      },
      {
        headers: { 'Content-Type': 'application/json' }
      }
    );
    return response.data;
  }

  async generateImage(prompt, options = {}) {
    const response = await axios.post(
      `${this.imageEndpoint}?key=${this.apiKey}`,
      {
        prompt: prompt,
        config: {
          outputImageFormat: options.format || process.env.GEMINI_IMAGE_FORMAT,
          aspectRatio: options.aspectRatio || process.env.GEMINI_IMAGE_ASPECT_RATIO
        }
      },
      {
        headers: { 'Content-Type': 'application/json' }
      }
    );
    return response.data;
  }
}

module.exports = new GeminiService(process.env.GEMINI_API_KEY);
```

#### Python 示例

```python
import google.generativeai as genai
import os

class GeminiService:
    def __init__(self):
        genai.configure(api_key=os.environ.get('GEMINI_API_KEY'))
        self.text_model = genai.GenerativeModel(os.environ.get('GEMINI_TEXT_MODEL', 'gemini-3.0-pro'))
        self.image_model = genai.GenerativeModel(os.environ.get('GEMINI_IMAGE_MODEL', 'gemini-2.0-flash-exp-image-generation'))
    
    async def generate_text(self, prompt, temperature=0.7, max_tokens=8192):
        response = self.text_model.generate_content(
            prompt,
            generation_config={
                "temperature": temperature,
                "max_output_tokens": max_tokens
            }
        )
        return response.text
    
    async def generate_image(self, prompt, aspect_ratio="16:9"):
        # 使用 Imagen API 生成图片
        response = self.image_model.generate_content(prompt)
        return response.images[0]

# 使用示例
gemini = GeminiService()
outline = await gemini.generate_text("生成一个关于AI的PPT大纲")
image_url = await gemini.generate_image("一张科技感的PPT配图")
```

### 8.4 错误处理

| 错误码 | 说明 | 处理方式 |
|--------|------|----------|
| 400 | 参数错误 | 检查请求参数 |
| 401 | API Key 无效 | 提示用户配置 |
| 429 | 配额超限 | 升级或等待重置 |
| 503 | 服务不可用 | 重试（最多3次） |
| 1001 | 内容违规 | 调整 Prompt |
| 1002 | 超时 | 重试或降级 |

---

## 9. 用户流程

### 9.1 Idea 路径流程

```
┌─────────────────────────────────────────────────────────────────┐
│                    Idea 路径 - 从想法开始                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. 用户输入一句话想法                                             │
│     "我想做一个关于AI的产品发布PPT"                                 │
│                          ↓                                       │
│  2. AI 扩展想法成详细需求                                          │
│     - 自动分析主题                                                │
│     - 生成用途、受众建议                                           │
│     - 建议时长和页数                                              │
│                          ↓                                       │
│  3. 用户确认/修改需求                                             │
│     - 确认主题、用途、受众                                         │
│     - 调整时长和页数                                              │
│                          ↓                                       │
│  4. 进入 Agent 生成模式                                           │
│     ┌─────────────────────────────────────────────────────┐     │
│     │ 第一阶段：大纲生成                                     │     │
│     │ - AI 根据需求生成初始大纲                              │     │
│     │ - 用户确认或修改                                       │     │
│     └─────────────────────────────────────────────────────┘     │
│                          ↓                                       │
│     ┌─────────────────────────────────────────────────────┐     │
│     │ 第二阶段：演讲教练（问答收集）                          │     │
│     │ - AI 发起问题                                         │     │
│     │ - 用户填空回答                                        │     │
│     │ - 生成确认的大纲                                      │     │
│     └─────────────────────────────────────────────────────┘     │
│                          ↓                                       │
│     ┌─────────────────────────────────────────────────────┐     │
│     │ 第三阶段：结构设计                                     │     │
│     │ - 每页补充版式建议                                    │     │
│     │ - 每页补充风格建议                                    │     │
│     │ - 每页补充配图建议                                    │     │
│     └─────────────────────────────────────────────────────┘     │
│                          ↓                                       │
│     ┌─────────────────────────────────────────────────────┐     │
│     │ 第四阶段：逐字稿生成                                   │     │
│     │ - 每页生成演讲逐字稿                                  │     │
│     │ - 包含开场、过渡、停顿标记                             │     │
│     └─────────────────────────────────────────────────────┘     │
│                          ↓                                       │
│  5. 素材生成与编辑                                                │
│     - AI 生成配图                                                │
│     - 用户添加/替换素材                                          │
│                          ↓                                       │
│  6. 预览与导出                                                   │
│     - 预览 PPT 效果                                              │
│     - 导出 PPTX 文件                                             │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 9.2 Vibe 编辑流程

```
┌─────────────────────────────────────────────────────────────────┐
│                    Vibe 口头编辑流程                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. 用户在页面上框选区域                                         │
│     - 鼠标拖动选择要修改的内容                                    │
│     - 显示选择框                                                  │
│                          ↓                                       │
│  2. 语音/文字输入修改指令                                         │
│     - 点击麦克风图标开始语音输入                                   │
│     - 或直接文字输入指令                                          │
│     - "把这段话改得更正式一些"                                     │
│                          ↓                                       │
│  3. AI 解析指令                                                   │
│     - 识别修改意图                                                │
│     - 理解上下文                                                  │
│     - 生成修改方案                                                │
│                          ↓                                       │
│  4. 实时预览修改效果                                              │
│     - 并排显示原内容和修改后内容                                   │
│     - 高亮显示差异部分                                            │
│                          ↓                                       │
│  5. 用户确认/撤销                                                 │
│     - 点击确认应用修改                                            │
│     - 或点击撤销恢复原内容                                        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 9.3 文件解析流程

```
┌─────────────────────────────────────────────────────────────────┐
│                    文件解析流程                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. 用户上传文件                                                  │
│     - 支持拖拽上传                                                │
│     - 或点击选择文件                                              │
│     - 支持 Word、PDF、Markdown、PPT                              │
│                          ↓                                       │
│  2. 后端解析文件                                                  │
│     - Word: 使用 mammoth.js 解析                                  │
│     - PDF: 使用 pdf-parse 提取文本和图片                          │
│     - Markdown: 直接解析                                          │
│     - PPT: 使用 jszip 提取内容                                    │
│                          ↓                                       │
│  3. 提取内容                                                      │
│     - 提取文本内容                                                 │
│     - 提取图片（下载并缓存）                                       │
│     - 提取表格数据                                                │
│     - 提取幻灯片结构                                              │
│                          ↓                                       │
│  4. 预览解析结果                                                  │
│     - 显示提取的文本预览                                           │
│     - 显示提取的图片缩略图                                         │
│     - 显示表格数据预览                                            │
│                          ↓                                       │
│  5. 导入到项目                                                    │
│     - 选择导入为新项目                                            │
│     - 或添加到现有项目                                            │
│     - 选择导入为大纲或页面描述                                     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 10. 错误处理

### 10.1 错误码定义

| 错误码 | HTTP 状态码 | 说明 |
|--------|-------------|------|
| 400 | 400 | 参数错误 |
| 401 | 401 | 未认证 |
| 403 | 403 | 无权限 |
| 404 | 404 | 资源不存在 |
| 413 | 413 | 文件过大 |
| 429 | 429 | 请求过于频繁 |
| 500 | 500 | 服务器错误 |
| 1001 | 500 | AI 生成失败 |
| 1002 | 500 | 文件解析失败 |
| 1003 | 500 | PPT 导出失败 |
| 1004 | 500 | 素材生成失败 |
| 1005 | 408 | 请求超时 |

### 10.2 重试策略

```javascript
// 重试配置
const retryConfig = {
  maxRetries: 3,
  backoffMs: {
    1: 1000,   // 第一次重试：1秒后
    2: 5000,   // 第二次重试：5秒后
    3: 10000   // 第三次重试：10秒后
  }
};

// 重试函数
async function withRetry(fn, config = retryConfig) {
  let lastError;
  
  for (let attempt = 1; attempt <= config.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      if (!error.retryable) {
        throw error;
      }
      
      if (attempt < config.maxRetries) {
        await sleep(config.backoffMs[attempt]);
      }
    }
  }
  
  throw lastError;
}
```

### 10.3 前端错误处理

```typescript
// useAI.ts Hook
export const useAI = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<AIError | null>(null);
  const [progress, setProgress] = useState(0);

  const generate = async (prompt: string, options?: GenerateOptions) => {
    try {
      setIsGenerating(true);
      setError(null);
      setProgress(0);

      // 模拟进度更新
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90));
      }, 1000);

      const result = await aiService.generateText(prompt, options);
      
      clearInterval(progressInterval);
      setProgress(100);
      
      return result;
    } catch (err) {
      const aiError = err as AIError;
      setError(aiError);
      
      if (aiError.code === 1001) {
        // AI 生成失败，提示重试
        showToast('AI 生成失败，请重试', 'error');
      } else if (aiError.code === 1005) {
        // 超时
        showToast('请求超时，请检查网络', 'warning');
      } else {
        showToast(aiError.message, 'error');
      }
      
      throw err;
    } finally {
      setIsGenerating(false);
    }
  };

  return { generate, isGenerating, error, progress };
};
```

### 10.4 边界情况处理

| 场景 | 处理方式 |
|------|----------|
| AI 无响应 | 显示加载动画，超时后提示重试（30秒） |
| 文件过大 | 分片上传，限制 50MB |
| 网络中断 | 本地缓存，断线重连后自动恢复 |
| 内容违规 | 自动过滤，提示修改 |
| 浏览器兼容 | 渐进增强，最低支持 Chrome 80 |
| 内存不足 | 释放缓存，提示用户刷新 |
| 并发超限 | 排队处理，显示等待时间 |

---

## 11. 性能要求

### 11.1 响应时间目标

| 操作 | 目标时间 | 最佳时间 |
|------|----------|----------|
| 页面加载 | < 2s | < 1s |
| AI 生成（文本） | < 30s | < 15s |
| AI 生成（图片） | < 60s | < 30s |
| 文件上传（10MB） | < 10s | < 5s |
| PPT 导出 | < 60s | < 30s |
| 实时搜索 | < 500ms | < 200ms |
| 页面切换 | < 300ms | < 100ms |

### 11.2 并发要求

- **同时在线用户**: 1000+
- **API QPS**: 100
- **文件上传并发**: 10
- **AI 生成并发**: 20
- **数据库连接池**: 50

### 11.3 资源限制

| 资源 | 限制 | 说明 |
|------|------|------|
| 单个项目页面数 | 100 | 超出建议新建项目 |
| 单个项目素材数 | 500 | 自动清理旧素材 |
| 单文件大小 | 50MB | PDF/Word 最大 |
| 素材文件大小 | 10MB | 图片最大 |
| 每日 AI 调用次数 | 100/用户 | 免费额度 |
| 每月导出次数 | 50/用户 | 免费额度 |
| 存储空间 | 1GB/用户 | 可扩展 |
| 导出文件保留 | 7天 | 自动清理 |

### 11.4 监控指标

- **API 响应时间**: P95 < 500ms
- **AI 生成成功率**: > 95%
- **文件解析成功率**: > 98%
- **PPT 导出成功率**: > 99%
- **用户满意度**: > 4.5/5
- **错误率**: < 1%
- **可用性**: > 99.9%

---

## 12. 开发任务清单

### 12.1 第一阶段：项目初始化

- [ ] 1.1 初始化 Git 仓库
  - 创建仓库
  - 配置 .gitignore
  - 设置分支策略

- [ ] 1.2 配置项目基础结构
  - 创建前后端项目结构
  - 配置 TypeScript
  - 配置 ESLint/Prettier

- [ ] 1.3 设置开发环境
  - 配置开发服务器
  - 设置环境变量
  - 配置热更新

### 12.2 第二阶段：后端开发

- [ ] 2.1 创建 Node.js 项目
  - 初始化 package.json
  - 安装依赖（Express, Mongoose, Multer）
  - 配置 TypeScript

- [ ] 2.2 配置 MongoDB
  - 连接数据库
  - 创建数据模型
  - 配置索引

- [ ] 2.3 实现用户认证
  - 注册接口
  - 登录接口
  - Token 验证

- [ ] 2.4 开发 API 接口
  - 项目 CRUD
  - 大纲管理
  - 页面管理
  - 素材管理

- [ ] 2.5 集成 Gemini API
  - 配置 API Key
  - 实现文本生成
  - 实现图片生成

- [ ] 2.6 实现文件解析
  - Word 解析
  - PDF 解析
  - Markdown 解析

- [ ] 2.7 实现 PPT 生成
  - 集成 PptxGenJS
  - 实现主题模板
  - 实现多图层导出

- [ ] 2.8 开发素材管理
  - 文件上传
  - 图片处理（Sharp）
  - 素材存储

### 12.3 第三阶段：前端开发

- [ ] 3.1 创建 React 项目
  - 初始化 Vite 项目
  - 配置 TailwindCSS
  - 配置路径别名

- [ ] 3.2 实现 UI 组件库
  - Button, Input, Modal
  - Toast, Loading
  - Card, Dropdown

- [ ] 3.3 开发主界面
  - 布局结构
  - 导航菜单
  - 侧边栏

- [ ] 3.4 实现创建路径选择
  - Idea 输入界面
  - Outline 输入界面
  - Description 输入界面

- [ ] 3.5 开发大纲编辑器
  - 大纲列表
  - 大纲编辑
  - 确认流程

- [ ] 3.6 开发单页编辑器
  - 页面画布
  - 拖拽编辑
  - 素材添加

- [ ] 3.7 实现素材库
  - 素材上传
  - 素材分类
  - 素材选择

- [ ] 3.8 开发 Vibe 编辑
  - 框选功能
  - 语音输入
  - 实时预览

- [ ] 3.9 实现文件上传
  - 拖拽上传
  - 解析预览
  - 导入功能

- [ ] 3.10 开发预览和导出
  - PPT 预览
  - 主题选择
  - 导出下载

### 12.4 第四阶段：测试和部署

- [ ] 4.1 单元测试
  - Jest 配置
  - 组件测试
  - API 测试

- [ ] 4.2 集成测试
  - 用户流程测试
  - API 集成测试

- [ ] 4.3 部署上线
  - CI/CD 配置
  - 服务器部署
  - 域名配置

---

## 13. 版本规划

### 13.1 版本路线图

```
v1.0 MVP (预计 4-6 周)
├── 多路径创建（Idea/Outline/Description）
├── 大纲生成和编辑
├── 页面生成和预览
├── 素材上传和管理
├── PPTX 导出
└── 基础 AI 集成（文本）

v2.0 (预计 4-6 周)
├── Vibe 口头编辑
├── AI 素材生成
├── Agent 模式（4阶段流程）
├── 文件解析（Word/PDF）
├── 主题模板
└── 演讲稿逐字稿生成

v3.0 (待规划)
├── 多用户协作
├── 高级导出选项
├── 企业定制
├── API 开放
└── 移动端支持
```

### 13.2 v1.0 MVP 功能清单

| 功能 | 优先级 | 状态 |
|------|--------|------|
| 项目创建 | P0 | 待开发 |
| 项目列表 | P0 | 待开发 |
| Idea 路径创建 | P0 | 待开发 |
| Outline 路径创建 | P1 | 待开发 |
| Description 路径创建 | P1 | 待开发 |
| 大纲编辑 | P0 | 待开发 |
| 页面预览 | P0 | 待开发 |
| 素材上传 | P0 | 待开发 |
| 素材库 | P0 | 待开发 |
| PPTX 导出 | P0 | 待开发 |
| 主题选择 | P1 | 待开发 |
| 用户认证 | P0 | 待开发 |

---

## 附录

### A. 技术参考

- React: https://react.dev/
- TypeScript: https://www.typescriptlang.org/
- Node.js: https://nodejs.org/
- MongoDB: https://www.mongodb.com/
- Gemini API: https://ai.google.dev/docs
- PptxGenJS: https://gitbrent.github.io/PptxGenJS/

### B. 设计资源

- TailwindCSS: https://tailwindcss.com/
- Framer Motion: https://www.framer.com/motion/
- Zustand: https://github.com/pmndrs/zustand

### C. 第三方服务

- Google AI Studio: https://aistudio.google.com/
- MongoDB Atlas: https://www.mongodb.com/atlas

---

## 文档信息

**版本**: 1.0  
**创建日期**: 2026-02-12  
**最后更新**: 2026-02-12  
**作者**: AI Assistant

**AI 服务配置**:
- 文本生成: gemini-3.0-pro
- 图片生成: gemini-2.0-flash-exp-image-generation

---

*文档结束 - VibePPT 完整详细设计*
