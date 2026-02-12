# VibePPT API 文档

## 目录

1. [概述](#概述)
2. [认证](#认证)
3. [项目接口](#项目接口)
4. [AI 接口](#ai-接口)
5. [导出接口](#导出接口)
6. [素材接口](#素材接口)
7. [文件解析接口](#文件解析接口)
8. [错误码](#错误码)

---

## 概述

### Base URL
```
http://localhost:4000/api
```

### 认证方式
所有接口（除登录/注册外）都需要在 Header 中携带 Token：
```
Authorization: Bearer <token>
```

### 响应格式

#### 成功响应
```json
{
  "success": true,
  "data": { ... }
}
```

#### 错误响应
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "错误描述"
  }
}
```

---

## 认证

### POST /api/auth/register

注册新用户

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "用户名"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "name": "用户名",
      "createdAt": "2024-01-01T00:00:00Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Errors:**
- `VALIDATION_ERROR`: 参数验证失败
- `EMAIL_EXISTS`: 邮箱已注册

---

### POST /api/auth/login

用户登录

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "name": "用户名"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Errors:**
- `INVALID_CREDENTIALS`: 邮箱或密码错误

---

### POST /api/auth/logout

用户登出

**Response (200):**
```json
{
  "success": true
}
```

---

### GET /api/auth/me

获取当前用户信息

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "name": "用户名",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

---

## 项目接口

### GET /api/projects

获取项目列表

**Query Parameters:**
| 参数 | 类型 | 必填 | 默认值 | 描述 |
|------|------|------|--------|------|
| page | number | 否 | 1 | 页码 |
| limit | number | 否 | 20 | 每页数量 |
| status | string | 否 | - | 状态过滤 |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "产品发布会PPT",
      "type": "idea",
      "status": "completed",
      "theme": "科技感",
      "purpose": "presentation",
      "audience": "投资人",
      "duration": 20,
      "pageRange": "10-15",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ],
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 20
  }
}
```

---

### POST /api/projects

创建项目

**Request:**
```json
{
  "name": "项目名称",
  "type": "idea", // idea | outline | description
  "theme": "主题名称",
  "purpose": "presentation", // presentation | training | proposal | report | other
  "audience": "目标受众",
  "duration": 10,
  "pageRange": "5-10"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "项目名称",
    "type": "idea",
    "status": "draft",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

---

### GET /api/projects/:id

获取项目详情

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "产品发布会PPT",
    "type": "idea",
    "status": "completed",
    "theme": "科技感",
    "purpose": "presentation",
    "audience": "投资人",
    "duration": 20,
    "pageRange": "10-15",
    "outline": [
      {
        "page": 1,
        "title": "开场",
        "coreInfo": "介绍公司愿景",
        "points": ["公司历史", "核心价值观", "团队介绍"],
        "confirmed": true
      }
    ],
    "pages": [
      {
        "id": "page-uuid",
        "page": 1,
        "title": "开场",
        "description": "详细介绍...",
        "layout": "left-text-right-image",
        "style": "tech",
        "imageSuggestion": "科技感的公司logo背景",
        "script": {
          "opening": "大家好，今天我要介绍...",
          "content": "我们公司成立于...",
          "pauses": ["[停顿]", "[强调]"],
          "closing": "谢谢大家"
        },
        "materials": ["要点1", "要点2"],
        "status": "completed"
      }
    ],
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

---

### PUT /api/projects/:id

更新项目

**Request:**
```json
{
  "name": "新名称",
  "theme": "新主题",
  "purpose": "training"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "新名称"
  }
}
```

---

### DELETE /api/projects/:id

删除项目

**Response (200):**
```json
{
  "success": true
}
```

---

## AI 接口

### POST /api/ai/generate-outline

AI 生成大纲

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

**Response (200):**
```json
{
  "success": true,
  "data": {
    "outline": [
      {
        "page": 1,
        "title": "开场",
        "coreInfo": "介绍公司愿景和使命",
        "points": [
          "公司成立背景",
          "愿景声明",
          "使命宣言"
        ]
      },
      {
        "page": 2,
        "title": "市场机会",
        "coreInfo": "展示市场增长潜力",
        "points": [
          "市场规模数据",
          "增长趋势",
          "用户需求"
        ]
      }
    ]
  }
}
```

---

### POST /api/ai/coach-questions

生成教练问答问题

**Request:**
```json
{
  "theme": "产品发布会PPT",
  "purpose": "商业提案",
  "audience": "投资人",
  "outline": []
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "questions": [
      {
        "id": 1,
        "question": "你的目标受众是谁？",
        "placeholder": "例如：25-35岁的互联网从业者"
      },
      {
        "id": 2,
        "question": "你最想传达的一个核心信息是什么？",
        "placeholder": "一句话概括"
      },
      {
        "id": 3,
        "question": "有哪些关键数据需要展示？",
        "placeholder": "列出3-5个最重要的数据点"
      }
    ]
  }
}
```

---

### POST /api/ai/vibe-edit

Vibe 口头编辑

**Request:**
```json
{
  "instruction": "让内容更简洁专业",
  "target": {
    "type": "page",
    "id": "page-uuid",
    "content": "我们公司非常棒，成立于2010年，一直致力于提供最好的服务..."
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "modified_content": "公司成立于2010年，专注提供优质服务..."
  }
}
```

---

### POST /api/ai/generate-script

生成逐字稿

**Request:**
```json
{
  "title": "市场机会",
  "coreInfo": "展示市场增长潜力",
  "points": ["市场规模数据", "增长趋势", "用户需求"],
  "style": "tech"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "script": {
      "opening": "接下来，让我们看看市场机会。[停顿]",
      "content": "根据最新数据，2024年市场规模已达到500亿，年复合增长率超过30%。[强调]这意味着每年有超过150%的新用户进入市场。",
      "pauses": ["[停顿]", "[强调]"],
      "closing": "综上所述，市场前景广阔。[停顿]让我们进入下一个话题。"
    }
  }
}
```

---

### POST /api/ai/generate-image

AI 生成图片

**Request:**
```json
{
  "prompt": "科技感的背景图片，现代简约风格，蓝紫色调，适合商业演示",
  "size": "1024x1024",
  "quality": "high"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "image": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
    "url": null
  }
}
```

---

### POST /api/ai/generate-page-image

根据页面描述生成配图

**Request:**
```json
{
  "pageTitle": "市场机会",
  "description": "展示市场增长潜力和用户需求",
  "style": "tech",
  "imageSuggestion": "增长的图表和用户图标"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "image": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
  }
}
```

---

## 导出接口

### POST /api/projects/:id/export/pptx

导出 PPTX 文件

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

**Response (200):**
```json
{
  "success": true,
  "data": {
    "downloadUrl": "/exports/product_launch_20240101120000.pptx",
    "filename": "product_launch_20240101120000.pptx",
    "size": 1024000,
    "expiresAt": "2024-01-08T00:00:00Z"
  }
}
```

**可用的 theme:**
- `modern` - 现代极简
- `tech` - 科技感
- `business` - 商务蓝
- `minimal` - 极简白

---

### POST /api/projects/:id/export/pptx-with-script

导出带逐字稿的 PPTX

**Request:**
```json
{
  "theme": "tech",
  "options": {
    "includeScript": true,
    "includeNotes": true,
    "imageQuality": "high",
    "aspectRatio": "16:9"
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "downloadUrl": "/exports/product_launch_with_script_20240101120000.pptx",
    "filename": "product_launch_with_script_20240101120000.pptx",
    "size": 2048000,
    "pagesCount": 15,
    "expiresAt": "2024-01-08T00:00:00Z"
  }
}
```

---

### GET /api/projects/:id/export/status

获取导出状态

**Response (200):**
```json
{
  "success": true,
  "data": {
    "status": "completed",
    "progress": 100
  }
}
```

---

### GET /api/export/themes

获取支持的主题列表

**Response (200):**
```json
{
  "success": true,
  "data": {
    "themes": [
      {
        "id": "modern",
        "name": "现代极简",
        "preview": {
          "background": "FFFFFF",
          "titleColor": "1a1a2e",
          "accentColor": "0ea5e9"
        }
      }
    ],
    "layouts": [
      {
        "id": "left-text-right-image",
        "name": "左文右图"
      }
    ]
  }
}
```

---

## 素材接口

### POST /api/materials/upload

上传素材

**Content-Type:** `multipart/form-data`

**Form Data:**
| Field | Type | Description |
|-------|------|-------------|
| file | File | 图片文件 |
| projectId | string | 可选，关联项目 |

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "type": "image",
    "url": "/uploads/filename-1704067200000.jpg",
    "filename": "filename.jpg",
    "size": 102400,
    "metadata": {
      "width": 1920,
      "height": 1080
    }
  }
}
```

**支持的格式:** JPG, PNG, GIF, SVG

---

### GET /api/materials

获取素材列表

**Query Parameters:**
| 参数 | 类型 | 描述 |
|------|------|------|
| page | number | 页码 |
| limit | number | 每页数量 |
| type | string | 类型过滤 (image/icon/chart) |
| projectId | string | 项目过滤 |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "type": "image",
      "url": "/uploads/filename.jpg",
      "filename": "filename.jpg",
      "size": 102400,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "meta": {
    "total": 50,
    "page": 1,
    "limit": 20
  }
}
```

---

### DELETE /api/materials/:id

删除素材

**Response (200):**
```json
{
  "success": true
}
```

---

## 文件解析接口

### POST /api/files/parse

解析文件

**Content-Type:** `multipart/form-data`

**Form Data:**
| Field | Type | Description |
|-------|------|-------------|
| file | File | 文件 |
| type | string | 可选，指定类型 (markdown/word/pdf) |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "type": "markdown",
    "content": "# 标题\n\n内容...",
    "metadata": {
      "title": "文档标题",
      "sections": 10
    }
  }
}
```

**支持的格式:**
- Markdown (.md)
- Word (.docx)
- PDF (.pdf)

---

## 错误码

| 错误码 | HTTP 状态码 | 描述 |
|--------|-------------|------|
| `VALIDATION_ERROR` | 400 | 参数验证失败 |
| `NOT_FOUND` | 404 | 资源不存在 |
| `UNAUTHORIZED` | 401 | 未授权 |
| `FORBIDDEN` | 403 | 禁止访问 |
| `INTERNAL_ERROR` | 500 | 服务器内部错误 |
| `EMAIL_EXISTS` | 400 | 邮箱已注册 |
| `INVALID_CREDENTIALS` | 401 | 邮箱或密码错误 |
| `EXPORT_FAILED` | 500 | 导出失败 |
| `GENERATION_FAILED` | 500 | AI 生成失败 |
| `FILE_TOO_LARGE` | 413 | 文件过大 |
| `UNSUPPORTED_FORMAT` | 400 | 不支持的文件格式 |

---

## 速率限制

| 接口类型 | 限制 |
|----------|------|
| 普通 API | 100 次/分钟 |
| AI 生成接口 | 20 次/分钟 |
| 文件上传 | 10 次/分钟 |

---

## 附录

### 主题配置

```javascript
const THEMES = {
  modern: {
    name: '现代极简',
    background: 'FFFFFF',
    titleColor: '1a1a2e',
    textColor: '333333',
    accentColor: '0ea5e9'
  },
  tech: {
    name: '科技感',
    background: '0f172a',
    titleColor: '38bdf8',
    textColor: 'e2e8f0',
    accentColor: '22d3ee'
  },
  business: {
    name: '商务蓝',
    background: 'FFFFFF',
    titleColor: '1e40af',
    textColor: '374151',
    accentColor: '3b82f6'
  },
  minimal: {
    name: '极简白',
    background: 'FFFFFF',
    titleColor: '000000',
    textColor: '666666',
    accentColor: 'cccccc'
  }
};
```

### 版式配置

```javascript
const LAYOUTS = {
  'left-text-right-image': { name: '左文右图', cols: 2, ratios: [40, 60] },
  'right-text-left-image': { name: '左图右文', cols: 2, ratios: [60, 40] },
  'three-cards': { name: '三段卡片', cols: 3, ratios: [33, 33, 34] },
  'timeline': { name: '时间线', type: 'vertical' },
  'comparison': { name: '对比结构', type: 'comparison' },
  'flowchart': { name: '流程图', type: 'flowchart' }
};
```

---

*文档版本: 1.0*  
*最后更新: 2024-01-01*
