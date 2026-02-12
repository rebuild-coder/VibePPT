# VibePPT - Immersive AI PPT Generator

<div align="center">

[![Vite](https://img.shields.io/badge/Vite-4.5-purple?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-18-blue?style=for-the-badge&logo=react)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20-green?style=for-the-badge&logo=node.js)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![SQLite](https://img.shields.io/badge/SQLite-3-blue?style=for-the-badge&logo=sqlite)](https://www.sqlite.org/)
[![Gemini](https://img.shields.io/badge/Google-Gemini-blue?style=for-the-badge&logo=google)](https://gemini.google.com/)

**An AI-powered PPT creation tool with "Vibe Voice Editing"**

[English](./README.md) | [中文](./README.zh.md)

</div>

---

## ✨ Features

- 🤖 **AI-Powered** - Smart generation based on Google Gemini 3 Pro
- 🎤 **Vibe Voice Editing** - Voice input, AI automatically modifies PPT content
- 📋 **Multi-Path Creation** - Idea / Outline / Description modes
- 🎨 **4 Themes** - Modern / Tech / Business / Minimal
- 📐 **6 Layouts** - Left-Text-Right-Image / Three-Cards / Timeline / Comparison / Flowchart
- 📝 **Script Generation** - AI generates full speech script
- 🖼️ **Image Generation** - Gemini Image for illustrations
- 📦 **One-Click Export** - Export to PPTX format

---

## 🚀 Quick Start

### Requirements

- Node.js 18+
- npm or yarn
- Google Gemini API Key

### Install Dependencies

```bash
# Install all dependencies
npm install

# Or install separately
cd frontend && npm install
cd ../backend && npm install
```

### Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit configuration
vim .env
```

`.env.example`:
```env
# Server
PORT=4000
NODE_ENV=development

# Database
DB_PATH=./data/vibeppt.db

# AI Services
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_TEXT_MODEL=gemini-3.0-pro
GEMINI_IMAGE_MODEL=gemini-2.0-flash-exp-image-generation

# JWT Auth
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10mb
```

### Start Services

```bash
# Start backend (port 4000)
cd backend
npm run dev

# Start frontend (port 3000)
cd frontend
npm run dev
```

Visit http://localhost:3000

---

## 📁 Project Structure

```
VibePPT/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── ai/          # AI components
│   │   │   ├── coach/       # Coach panel
│   │   │   ├── common/      # Common components
│   │   │   ├── editor/      # Editor components
│   │   │   ├── export/      # Export components
│   │   │   ├── layout/      # Layout components
│   │   │   └── material/    # Material library
│   │   ├── hooks/           # Custom hooks
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── stores/          # Zustand state
│   │   ├── styles/         # Styles
│   │   └── types/           # TypeScript types
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── backend/                  # Node.js backend
│   ├── src/
│   │   ├── db/              # Database
│   │   │   └── index.ts     # SQLite connection
│   │   ├── middleware/      # Middleware
│   │   │   └── auth.ts      # JWT auth
│   │   ├── routes/          # API routes
│   │   │   ├── ai.ts        # AI endpoints
│   │   │   ├── auth.ts      # Auth endpoints
│   │   │   ├── export.ts    # Export endpoints
│   │   │   ├── files.ts     # File parsing
│   │   │   ├── materials.ts # Material management
│   │   │   ├── outline.ts   # Outline management
│   │   │   └── projects.ts  # Project management
│   │   ├── services/        # Business logic
│   │   │   ├── geminiService.ts  # Gemini AI
│   │   │   └── pptService.ts     # PPT generation
│   │   └── index.ts         # Entry point
│   ├── package.json
│   └── tsconfig.json
│
├── config/                   # Config templates
│   └── ai.example.env
│
├── .env.example             # Environment template
├── package.json             # Root package.json
├── TASKS.md                # Development tasks
└── TECH_DESIGN.md          # Technical design
```

---

## 🎯 Workflow

### 1. Create Project

Choose creation mode:
- **💡 Idea Mode** - Input theme idea, AI generates outline
- **📝 Outline Mode** - Write or import outline directly
- **📄 Description Mode** - Upload document, AI extracts content

### 2. Generate Outline

Fill project info:
- Theme
- Purpose (Presentation/Training/Proposal/Report)
- Audience
- Duration
- Page range

AI generates PPT outline automatically.

### 3. Coach Q&A

AI coach asks questions to clarify content:
- Who is the target audience?
- What's the core message?
- What data needs to be shown?

### 4. Generate Pages

Confirm outline, AI generates page details:
- Layout suggestion
- Style suggestion
- Image suggestion
- Speech script

### 5. Vibe Editing

Voice editing for PPT:
- 🎤 Click record button
- Say modification: "More concise", "More professional"
- AI applies changes

### 6. Export PPT

Select theme and options:
- 4 themes
- 16:9 / 4:3 ratio
- Include script
- Include notes

Export PPTX file.

---

## 🔌 API Reference

### Base Info

| Item | Value |
|------|-------|
| Base URL | `http://localhost:4000/api` |
| Auth | Bearer Token (JWT) |
| Format | JSON |

### Authentication

#### POST /api/auth/register
Register new user

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "Username"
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
      "name": "Username"
    },
    "token": "jwt_token"
  }
}
```

#### POST /api/auth/login
User login

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Projects

#### GET /api/projects
List projects

#### POST /api/projects
Create project

**Request:**
```json
{
  "name": "Project Name",
  "type": "idea",
  "theme": "Theme",
  "purpose": "presentation",
  "audience": "Audience"
}
```

#### GET /api/projects/:id
Get project details

#### PUT /api/projects/:id
Update project

#### DELETE /api/projects/:id
Delete project

### AI

#### POST /api/ai/generate-outline
Generate outline

**Request:**
```json
{
  "theme": "Product Launch PPT",
  "purpose": "Business Proposal",
  "audience": "Investors",
  "duration": 20,
  "pageRange": "10-15"
}
```

#### POST /api/ai/coach-questions
Generate coach questions

#### POST /api/ai/vibe-edit
Vibe voice editing

**Request:**
```json
{
  "instruction": "Make it more concise",
  "target": {
    "type": "page",
    "id": "page_id",
    "content": "Original content"
  }
}
```

#### POST /api/ai/generate-script
Generate speech script

#### POST /api/ai/generate-image
Generate image

### Export

#### POST /api/projects/:id/export/pptx
Export PPTX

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

---

## 🎨 Themes

| Theme ID | Name | Background | Title | Accent |
|----------|------|------------|-------|--------|
| modern | Modern Minimal | #FFFFFF | #1a1a2e | #0ea5e9 |
| tech | Tech | #0f172a | #38bdf8 | #22d3ee |
| business | Business Blue | #FFFFFF | #1e40af | #3b82f6 |
| minimal | Minimal White | #FFFFFF | #000000 | #cccccc |

---

## 📐 Layouts

| Layout ID | Name | Description |
|-----------|------|-------------|
| left-text-right-image | Left Text Right Image | Text on left, image on right |
| right-text-left-image | Left Image Right Text | Image on left, text on right |
| three-cards | Three Cards | Three column cards |
| timeline | Timeline | Vertical timeline |
| comparison | Comparison | Side-by-side comparison |
| flowchart | Flowchart | Vertical flowchart |

---

## 🛠️ Development

```bash
# Install
npm install

# Dev backend
cd backend && npm run dev

# Dev frontend
cd frontend && npm run dev

# Build
cd backend && npm run build
cd frontend && npm run build
```

---

## 📄 License

MIT License

---

<div align="center">

**Built with ❤️ by VibePPT Team**

</div>
