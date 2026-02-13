import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// 确保 uploads 和 exports 目录存在
const ensureDir = (dir: string) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};
ensureDir('./uploads');
ensureDir('./uploads/files');
ensureDir('./exports');

// Load environment variables
dotenv.config();

// Initialize database
import { initializeDatabase } from './db/index.js';
initializeDatabase();

// Import routes
import projectsRouter from './routes/projects.js';
import outlineRouter from './routes/outline.js';
import aiRouter from './routes/ai.js';
import materialsRouter from './routes/materials.js';
import authRouter from './routes/auth.js';
import filesRouter from './routes/files.js';
import exportRouter from './routes/export.js';

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务
app.use('/uploads', express.static('./uploads'));
app.use('/exports', express.static('./exports'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    database: 'SQLite'
  });
});

// Routes
app.use('/api/projects', projectsRouter);
app.use('/api/outline', outlineRouter);
app.use('/api/ai', aiRouter);
app.use('/api/materials', materialsRouter);
app.use('/api/auth', authRouter);
app.use('/api/files', filesRouter);
app.use('/api/export', exportRouter);

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Internal server error',
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Resource not found',
    },
  });
});

app.listen(PORT, () => {
  console.log(`🚀 VibePPT Backend running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
});

export default app;
