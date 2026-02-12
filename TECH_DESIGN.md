# VibePPT 技术设计文档

## 📋 目录
1. [系统架构](#系统架构)
2. [技术选型](#技术选型)
3. [API 接口设计](#api-接口设计)
4. [数据模型设计](#数据模型设计)
5. [前端架构](#前端架构)
6. [AI Prompt 模板](#ai-prompt-模板)
7. [用户流程](#用户流程)
8. [错误处理](#错误处理)
9. [性能要求](#性能要求)

---

## 系统架构

```
┌─────────────────────────────────────────────────────────────────┐
│                         VibePPT 系统架构                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐         │
│  │   前端      │◄──►│   后端      │◄──►│   数据库     │         │
│  │  (React)    │    │  (Node.js)  │    │  (MongoDB)   │         │
│  └─────────────┘    └─────────────┘    └─────────────┘         │
│         │                  │                  │               │
│         │                  ▼                  │               │
│         │         ┌─────────────┐             │               │
│         │         │   AI 服务    │             │               │
│         │         │ (OpenAI/Claude)           │               │
│         │         └─────────────┘             │               │
│         │                  │                  │               │
│         ▼                  ▼                  │               │
│  ┌─────────────────────────────────────────────┐              │
│  │              文件存储 (S3/本地)               │              │
│  └─────────────────────────────────────────────┘              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 技术选型

### 前端
| 技术 | 用途 |
|------|------|
| React 18 | UI 框架 |
| TypeScript | 类型安全 |
| Zustand | 状态管理 |
| TailwindCSS | 样式框架 |
| Framer Motion | 动画效果 |
| React Query | 数据获取 |
| Web Speech API | 语音识别 |

### 后端
| 技术 | 用途 |
|------|------|
| Node.js + Express | Web 框架 |
| TypeScript | 类型安全 |
| MongoDB + Mongoose | 数据库 |
| Multer | 文件上传 |
| PptxGenJS | PPT 生成 |
| Sharp | 图片处理 |

### AI 集成
**统一使用 Google Gemini 3 系列模型**

| 用途 | 模型 | 说明 |
|------|------|------|
| 文本生成 | `gemini-3.0-pro` | 高性能大语言模型，适合大纲、逐字稿、Prompt 生成 |
| 图片生成 | `gemini-2.0-flash-exp-image-generation` | 多模态模型，支持图片生成（Imagen 3） |

### 模型配置建议
```javascript
// AI 服务配置（config/ai.js）
module.exports = {
  gemini: {
    // API Key - 在环境变量中配置
    apiKey: process.env.GEMINI_API_KEY,
    
    // 文本生成模型 - gemini-3.0-pro
    text: {
      model: 'gemini-3.0-pro',
      config: {
        temperature: 0.7,
        maxOutputTokens: 8192,
        topK: 40,
        topP: 0.95
      }
    },
    
    // 图片生成模型 - gemini-2.0-flash-exp-image-generation
    image: {
      model: 'gemini-2.0-flash-exp-image-generation',
      config: {
        outputImageFormat: 'PNG',
        aspectRatio: '16:9',
        numberOfImages: 1
      }
    }
  },
  
  // API 端点
  endpoints: {
    text: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.0-pro:generateContent',
    image: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp-image-generation:predict'
  }
};
```

### 统一调用示例
```javascript
// 统一 AI 服务接口
class GeminiService {
  constructor(config) {
    this.apiKey = config.apiKey;
    this.textModel = config.text.model;
    this.imageModel = config.image.model;
  }
  
  // 文本生成
  async generateText(prompt, options = {}) {
    const response = await fetch(
      `${this.endpoints.text}?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: options.temperature || 0.7,
            maxOutputTokens: options.maxTokens || 8192
          }
        })
      }
    );
    return response.json();
  }
  
  // 图片生成
  async generateImage(prompt, options = {}) {
    const response = await fetch(
      `${this.endpoints.image}?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt,
          config: {
            outputImageFormat: options.format || 'PNG',
            aspectRatio: options.aspectRatio || '16:9'
          }
        })
      }
    );
    return response.json();
  }
}
```

---

## API 接口设计

### 基础信息
- Base URL: `/api/v1`
- 认证: Bearer Token
- 格式: JSON

### 接口列表

#### 1. 项目管理

##### 创建项目
```
POST /projects
Body: {
  "name": "项目名称",
  "type": "idea" | "outline" | "description",
  "content": "初始内容"
}
Response: {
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

##### 获取项目列表
```
GET /projects
Query: {
  "page": 1,
  "limit": 10,
  "status": "all" | "draft" | "generating" | "completed"
}
Response: {
  "success": true,
  "data": [...],
  "pagination": { "page": 1, "limit": 10, "total": 100 }
}
```

##### 获取项目详情
```
GET /projects/:id
Response: {
  "success": true,
  "data": {
    "id": "proj_xxx",
    "name": "项目名称",
    "type": "idea",
    "outline": [...],
    "pages": [...],
    "status": "draft"
  }
}
```

##### 删除项目
```
DELETE /projects/:id
Response: { "success": true }
```

#### 2. 大纲管理

##### 生成大纲
```
POST /projects/:id/outline/generate
Body: {
  "theme": "主题",
  "purpose": "用途",
  "audience": "受众",
  "duration": 10,
  "pageRange": "5-10"
}
Response: {
  "success": true,
  "data": {
    "outline": [
      {
        "page": 1,
        "title": "标题",
        "coreInfo": "核心信息",
        "points": ["要点1", "要点2"]
      }
    ]
  }
}
```

##### 更新大纲
```
PUT /projects/:id/outline
Body: {
  "outline": [...]
}
Response: { "success": true }
```

##### 确认大纲
```
POST /projects/:id/outline/confirm
Response: { "success": true }
```

#### 3. 页面管理

##### 生成页面描述
```
POST /projects/:id/pages/generate
Response: {
  "success": true,
  "data": {
    "pages": [
      {
        "page": 1,
        "title": "页面标题",
        "description": "详细描述",
        "layout": "左文右图",
        "style": "现代极简",
        "imageSuggestion": "配图建议"
      }
    ]
  }
}
```

##### 更新页面
```
PUT /projects/:id/pages/:pageId
Body: {
  "title": "标题",
  "description": "描述",
  "layout": "布局",
  "style": "风格",
  "materials": [...]
}
Response: { "success": true }
```

##### 添加素材
```
POST /projects/:id/pages/:pageId/materials
Body: {
  "type": "image" | "icon" | "chart",
  "content": "素材内容"
}
Response: { "success": true, "data": { "id": "mat_xxx" } }
```

#### 4. 素材管理

##### 上传素材
```
POST /materials/upload
Content-Type: multipart/form-data
Body: { "file": <File> }
Response: {
  "success": true,
  "data": {
    "id": "mat_xxx",
    "url": "https://...",
    "type": "image",
    "size": 1024
  }
}
```

##### 获取素材列表
```
GET /materials
Query: {
  "page": 1,
  "limit": 20,
  "type": "all" | "image" | "icon" | "chart"
}
Response: {
  "success": true,
  "data": [...]
}
```

##### 删除素材
```
DELETE /materials/:id
Response: { "success": true }
```

#### 5. AI 生成（统一使用 Gemini 3）

##### 生成素材图片
```
POST /ai/generate-image
Body: {
  "prompt": "图片描述",
  "aspectRatio": "16:9" | "4:3" | "1:1" | "3:4" | "9:16",
  "numberOfImages": 1-4,
  "model": "gemini-2.0-flash-exp-image-generation"
}
Response: {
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

##### 文本生成（大纲/逐字稿）- 使用 gemini-3.0-pro
```
POST /ai/generate-text
Body: {
  "prompt": "生成指令",
  "model": "gemini-3.0-pro",
  "config": {
    "temperature": 0.7,
    "maxOutputTokens": 8192,
    "responseMimeType": "application/json"
  }
}
Response: {
  "success": true,
  "data": {
    "text": "生成的内容",
    "usage": {
      "promptTokens": 100,
      "completionTokens": 500
    }
  }
}
```

##### Vibe 编辑（语音/文字）- 使用 gemini-3.0-pro
```
POST /ai/vibe-edit
Body: {
  "instruction": "修改指令",
  "target": {
    "type": "outline" | "page" | "description",
    "id": "xxx",
    "content": "原文"
  },
  "model": "gemini-3.0-pro"
}
Response: {
  "success": true,
  "data": {
    "result": "修改后的内容"
  }
}
```

##### 生成逐字稿
```
POST /projects/:id/script/generate
Response: {
  "success": true,
  "data": {
    "scripts": [
      {
        "page": 1,
        "opening": "开场过渡句",
        "content": "核心讲述内容",
        "pauses": ["[停顿]", "[强调]"],
        "closing": "结尾转场句"
      }
    ]
  }
}
```

##### Vibe 编辑（语音/文字）
```
POST /ai/vibe-edit
Body: {
  "instruction": "修改指令",
  "target": {
    "type": "outline" | "page" | "description",
    "id": "xxx",
    "content": "原文"
  }
}
Response: {
  "success": true,
  "data": {
    "result": "修改后的内容"
  }
}
```

#### 6. 文件解析

##### 上传并解析文件
```
POST /files/parse
Body: {
  "file": <File>,
  "type": "word" | "pdf" | "markdown" | "ppt"
}
Response: {
  "success": true,
  "data": {
    "content": "解析后的文本内容",
    "images": [...]
  }
}
```

#### 7. PPT 导出

##### 导出 PPTX
```
POST /projects/:id/export/pptx
Body: {
  "theme": "modern" | "classic" | "tech",
  "format": "pptx" | "pdf",
  "options": {
    "includeScript": true,
    "includeNotes": true,
    "imageQuality": "high" | "medium" | "low"
  }
}
Response: {
  "success": true,
  "data": {
    "downloadUrl": "https://..."
  }
}
```

##### 获取导出状态
```
GET /projects/:id/export/status
Response: {
  "success": true,
  "data": {
    "status": "pending" | "processing" | "completed" | "failed",
    "progress": 50
  }
}
```

---

## 数据模型设计

### User (用户)
```javascript
{
  _id: ObjectId,
  email: String,
  name: String,
  avatar: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Project (项目)
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  name: String,
  type: String, // idea | outline | description
  status: String, // draft | generating | completed | exporting
  
  // 基础信息
  theme: String,
  purpose: String,
  audience: String,
  duration: Number,
  pageRange: String,
  
  // 大纲
  outline: [{
    page: Number,
    title: String,
    coreInfo: String,
    points: [String],
    confirmed: Boolean
  }],
  
  // 页面
  pages: [{
    page: Number,
    title: String,
    description: String,
    layout: String,
    style: String,
    imageSuggestion: String,
    script: {
      opening: String,
      content: String,
      pauses: [String],
      closing: String
    },
    materials: [MaterialRef],
    status: String // pending | generating | completed
  }],
  
  // 导出配置
  exportConfig: {
    theme: String,
    includeScript: Boolean,
    includeNotes: Boolean
  },
  
  createdAt: Date,
  updatedAt: Date
}
```

### Material (素材)
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  projectId: ObjectId,
  pageId: ObjectId,
  
  type: String, // image | icon | chart | background
  url: String,
  localPath: String,
  
  metadata: {
    width: Number,
    height: Number,
    format: String,
    size: Number,
    aiPrompt: String
  },
  
  createdAt: Date
}
```

### File (上传文件)
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  filename: String,
  originalName: String,
  type: String, // word | pdf | markdown | ppt
  size: Number,
  path: String,
  
  parsedContent: {
    text: String,
    images: [{
      url: String,
      alt: String
    }]
  },
  
  createdAt: Date
}
```

---

## 前端架构

```
src/
├── components/
│   ├── common/           # 通用组件
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Toast.tsx
│   │   └── Loading.tsx
│   │
│   ├── layout/           # 布局组件
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── MainLayout.tsx
│   │
│   ├── project/          # 项目相关
│   │   ├── ProjectList.tsx
│   │   ├── ProjectCard.tsx
│   │   └── ProjectEditor.tsx
│   │
│   ├── outline/          # 大纲相关
│   │   ├── OutlineEditor.tsx
│   │   ├── OutlineItem.tsx
│   │   └── CoachQuestions.tsx
│   │
│   ├── page/             # 页面相关
│   │   ├── PageEditor.tsx
│   │   ├── PageCanvas.tsx
│   │   ├── MaterialPanel.tsx
│   │   └── VibeEditor.tsx
│   │
│   ├── material/         # 素材相关
│   │   ├── MaterialUpload.tsx
│   │   ├── MaterialLibrary.tsx
│   │   └── MaterialItem.tsx
│   │
│   └── export/           # 导出相关
│       ├── ExportPanel.tsx
│       └── ThemeSelector.tsx
│
├── pages/
│   ├── Home.tsx
│   ├── Create.tsx
│   ├── Editor.tsx
│   └── Preview.tsx
│
├── stores/
│   ├── projectStore.ts
│   ├── outlineStore.ts
│   ├── pageStore.ts
│   └── materialStore.ts
│
├── services/
│   ├── api.ts
│   ├── ai.ts
│   └── file.ts
│
├── hooks/
│   ├── useProject.ts
│   ├── useOutline.ts
│   └── useSpeech.ts
│
├── utils/
│   ├── validator.ts
│   └── formatter.ts
│
└── App.tsx
```

---

## AI Prompt 模板

### 统一使用 Gemini 3.0 Pro
所有文本生成任务统一使用 `gemini-3.0-pro` 模型。

### 1. 大纲生成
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

### 2. 演讲教练问答
```json
{
  "contents": [{
    "parts": [{
      "text": "你是一个严苛的演讲教练。用户要制作一份关于\"{theme}\"的 PPT，用于{purpose}，受众是{audience}。\n\n请生成 5-10 个\"可直接填空回答\"的问题，帮助用户明确演讲内容。\n\n## 要求\n- 问题要具体、可操作\n- 避免开放式问题\n- 每个问题都要有明确的答案\n\n## 输出格式\n{\n  \"questions\": [\n    {\n      \"id\": 1,\n      \"question\": \"问题内容\",\n      \"placeholder\": \"填空提示\"\n    }\n  ]\n}"
    }]
  }]
}
```

### 3. 页面描述生成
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

### 4. 逐字稿生成
```json
{
  "contents": [{
    "parts": [{
      "text": "基于以下页面内容，生成演讲逐字稿：\n\n## 页面信息\n- 标题：{title}\n- 核心信息：{coreInfo}\n- 要点：{points}\n- 风格：{style}\n\n## 要求\n1. 口语化表达\n2. 包含开场过渡句和结尾转场句\n3. 添加停顿/强调标记 [停顿] [强调]\n4. 自然流畅\n\n## 输出格式\n{\n  \"script\": {\n    \"opening\": \"开场过渡句\",\n    \"content\": \"核心讲述内容\",\n    \"pauses\": [\"[停顿]\", \"[强调]\"],\n    \"closing\": \"结尾转场句\"\n  }\n}"
    }]
  }]
}
```

### 5. Vibe 口头编辑
```json
{
  "contents": [{
    "parts": [{
      "text": "用户要求修改\"{target_type}\"，原文如下：\n\n{original_content}\n\n用户指令：\"{instruction}\"\n\n请根据指令修改内容，保持：\n1. 核心信息不变\n2. 风格一致\n3. 逻辑清晰\n\n## 输出格式\n{\n  \"modified_content\": \"修改后的完整内容\"\n}"
    }]
  }]
}
```

### 6. 图片生成 Prompt（用于 Gemini 2.0 Flash Image Generation）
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

## 用户流程

### 流程 1：Idea 路径（从想法开始）

```
1. 用户输入一句话想法
   ↓
2. AI 扩展想法成详细需求
   ↓
3. 用户确认/修改需求
   ↓
4. 进入 Agent 生成模式
   ├── 第一阶段：大纲生成
   ├── 第二阶段：问答收集
   ├── 第三阶段：结构设计
   └── 第四阶段：逐字稿生成
   ↓
5. 素材生成与编辑
   ↓
6. 预览与导出
```

### 流程 2：Outline 路径（从大纲开始）

```
1. 用户导入/编辑大纲
   ↓
2. AI 评估完整性
   ↓
3. 问答补全（如需要）
   ↓
4. 确认大纲
   ↓
5. 进入 Agent 生成模式（跳过第一阶段）
   ├── 第二阶段：问答收集
   ├── 第三阶段：结构设计
   └── 第四阶段：逐字稿生成
   ↓
6. 素材生成与编辑
   ↓
7. 预览与导出
```

### 流程 3：Description 路径（从描述开始）

```
1. 用户输入每页详细描述
   ↓
2. AI 解析并生成大纲
   ↓
3. 用户确认大纲
   ↓
4. AI 补充：版式、风格、配图建议
   ↓
5. AI 生成逐字稿
   ↓
6. 素材生成与编辑
   ↓
7. 预览与导出
```

### Vibe 编辑流程

```
1. 用户在页面上框选区域
   ↓
2. 语音/文字输入修改指令
   ↓
3. AI 解析指令
   ↓
4. 实时预览修改效果
   ↓
5. 用户确认/撤销
```

### 文件解析流程

```
1. 用户上传文件（Word/PDF/Markdown/PPT）
   ↓
2. 后端解析文件
   ├── Word/PDF → 提取文本和图片
   ├── Markdown → 解析格式和图片
   └── PPT → 提取内容和样式
   ↓
3. 预览解析结果
   ↓
4. 导入到项目
```

---

## 错误处理

### 错误码定义

| 错误码 | 说明 |
|--------|------|
| 400 | 参数错误 |
| 401 | 未认证 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 413 | 文件过大 |
| 429 | 请求过于频繁 |
| 500 | 服务器错误 |
| 1001 | AI 生成失败 |
| 1002 | 文件解析失败 |
| 1003 | PPT 导出失败 |
| 1004 | 素材生成失败 |

### 错误响应格式
```json
{
  "success": false,
  "error": {
    "code": 1001,
    "message": "AI 生成失败",
    "details": {
      "reason": "超时",
      "retryable": true
    }
  }
}
```

### 重试策略
- 自动重试：最多 3 次，间隔 2s/5s/10s
- 手动重试：用户点击重试按钮
- 降级方案：使用备用 AI 服务

### 边界情况处理

| 场景 | 处理方式 |
|------|----------|
| AI 无响应 | 显示加载动画，超时后提示重试 |
| 文件过大 | 分片上传，限制 50MB |
| 网络中断 | 本地缓存，断线重连 |
| 内容违规 | 自动过滤，提示修改 |
| 浏览器兼容 | 渐进增强，最低支持 Chrome 80 |

---

## 性能要求

### 响应时间

| 操作 | 目标时间 |
|------|----------|
| 页面加载 | < 2s |
| AI 生成 | < 30s |
| 文件上传 | < 10s |
| PPT 导出 | < 60s |
| 实时搜索 | < 500ms |

### 并发要求
- 支持 1000+ 同时在线用户
- API QPS: 100
- 文件上传并发: 10

### 资源限制

| 资源 | 限制 |
|------|------|
| 单个项目页面数 | 100 |
| 单个项目素材数 | 500 |
| 单文件大小 | 50MB |
| 每日 AI 调用次数 | 100/用户 |
| 导出文件保留 | 7天 |

### 监控指标

- API 响应时间 (P95 < 500ms)
- AI 生成成功率 (> 95%)
- 文件解析成功率 (> 98%)
- PPT 导出成功率 (> 99%)
- 用户满意度 (> 4.5/5)

---

## AI 服务配置指南（Gemini 3）

### 获取 Gemini API Key
1. 访问 Google AI Studio: https://aistudio.google.com/
2. 创建 API Key
3. 设置环境变量：`export GEMINI_API_KEY="your-key"`

### 配置文件（config/ai.js）
```javascript
module.exports = {
  gemini: {
    apiKey: process.env.GEMINI_API_KEY,
    
    // 文本生成 - gemini-3.0-pro
    text: {
      model: 'gemini-3.0-pro',
      config: {
        temperature: 0.7,
        maxOutputTokens: 8192,
        topK: 40,
        topP: 0.95
      }
    },
    
    // 图片生成 - gemini-2.0-flash-exp-image-generation
    image: {
      model: 'gemini-2.0-flash-exp-image-generation',
      config: {
        outputImageFormat: 'PNG',
        aspectRatio: '16:9',
        numberOfImages: 1
      }
    }
  },
  
  endpoints: {
    text: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.0-pro:generateContent',
    image: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp-image-generation:predict'
  }
};
```

### 环境变量配置
```bash
# .env
GEMINI_API_KEY=your-gemini-api-key-here
```

### 错误处理（Gemini 特有）

| 错误码 | 说明 | 处理方式 |
|--------|------|----------|
| 1001 | API Key 无效 | 提示用户配置 |
| 1002 | 配额超限 | 升级或等待重置 |
| 1003 | 模型不支持 | 检查模型名称 |
| 1004 | 内容违规 | 调整 Prompt |
| 1005 | 请求超时 | 重试（最多3次） |

---

## 附录

### 状态码定义

| 状态 | 说明 |
|------|------|
| draft | 草稿 |
| generating | 生成中 |
| coach_mode | 教练模式 |
| structure_mode | 结构设计模式 |
| script_mode | 逐字稿模式 |
| editing | 编辑中 |
| exporting | 导出中 |
| completed | 完成 |
| failed | 失败 |

### 枚举值

| 字段 | 可选值 |
|------|--------|
| project.type | idea, outline, description |
| project.status | draft, generating, completed, exporting |
| page.status | pending, generating, completed |
| material.type | image, icon, chart, background |
| file.type | word, pdf, markdown, ppt |
| export.theme | modern, classic, tech, minimal |

---

*文档版本: 1.0*
*创建日期: 2026-02-12*
*作者: AI Assistant*
