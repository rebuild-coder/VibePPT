import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import fs from 'fs';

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
app.use('/api/projects', require('./routes/projects'));
app.use('/api/outline', require('./routes/outline'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/materials', require('./routes/materials'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/files', require('./routes/files'));
app.use('/api/export', require('./routes/export'));

// TODO: Routes (待开发)
// app.use('/api/pages', require('./routes/pages'));
// app.use('/api/export', require('./routes/export'));
// app.use('/api/files', require('./routes/files'));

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
