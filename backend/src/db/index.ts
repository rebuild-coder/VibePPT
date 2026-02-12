import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../../data/vibeppt.db');

// 确保 data 目录存在
import fs from 'fs';
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);

// 启用外键约束
db.pragma('foreign_keys = ON');

// 初始化数据库表
function initializeDatabase() {
  console.log('📦 Initializing SQLite database...');
  
  // 用户表
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      avatar TEXT,
      settings TEXT DEFAULT '{}',
      quota TEXT DEFAULT '{}',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);
  
  // 项目表
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT DEFAULT 'idea',
      status TEXT DEFAULT 'draft',
      theme TEXT,
      purpose TEXT,
      audience TEXT,
      duration INTEGER,
      page_range TEXT,
      outline TEXT DEFAULT '[]',
      pages TEXT DEFAULT '[]',
      export_config TEXT DEFAULT '{}',
      versions TEXT DEFAULT '[]',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
  
  // 素材表
  db.exec(`
    CREATE TABLE IF NOT EXISTS materials (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      project_id TEXT,
      page_id TEXT,
      type TEXT NOT NULL,
      category TEXT,
      url TEXT NOT NULL,
      local_path TEXT,
      filename TEXT,
      original_filename TEXT,
      metadata TEXT DEFAULT '{}',
      source TEXT DEFAULT '{}',
      usage TEXT DEFAULT '{}',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    )
  `);
  
  // 文件表
  db.exec(`
    CREATE TABLE IF NOT EXISTS files (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      filename TEXT NOT NULL,
      original_name TEXT,
      type TEXT,
      mime_type TEXT,
      size INTEGER,
      path TEXT NOT NULL,
      parsed_content TEXT DEFAULT '{}',
      parse_metadata TEXT DEFAULT '{}',
      created_at TEXT DEFAULT (datetime('now')),
      expires_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
  
  // AI 调用记录表
  db.exec(`
    CREATE TABLE IF NOT EXISTS ai_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      project_id TEXT,
      type TEXT NOT NULL,
      model TEXT NOT NULL,
      prompt TEXT,
      input_tokens INTEGER,
      output_tokens INTEGER,
      response TEXT,
      cost REAL,
      status TEXT DEFAULT 'success',
      error TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    )
  `);
  
  // 创建索引
  db.exec(`CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_materials_user_id ON materials(user_id)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_materials_project_id ON materials(project_id)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_files_user_id ON files(user_id)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_ai_tokens_user_id ON ai_tokens(user_id)`);
  
  console.log('✅ Database initialized successfully');
  console.log(`📁 Database location: ${dbPath}`);
}

export { db, initializeDatabase, dbPath };

// 方便查询的封装
export const queries = {
  // 项目相关
  projects: {
    findAll: (userId: string, options?: { page?: number; limit?: number; status?: string }) => {
      const page = options?.page || 1;
      const limit = options?.limit || 10;
      const offset = (page - 1) * limit;
      
      let sql = 'SELECT * FROM projects WHERE user_id = ?';
      const params: any[] = [userId];
      
      if (options?.status) {
        sql += ' AND status = ?';
        params.push(options.status);
      }
      
      sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
      params.push(limit, offset);
      
      const stmt = db.prepare(sql);
      return stmt.all(...params);
    },
    
    count: (userId: string, status?: string) => {
      let sql = 'SELECT COUNT(*) as total FROM projects WHERE user_id = ?';
      const params: any[] = [userId];
      
      if (status) {
        sql += ' AND status = ?';
        params.push(status);
      }
      
      const stmt = db.prepare(sql);
      return stmt.get(...params)?.total || 0;
    },
    
    findById: (id: string) => {
      const stmt = db.prepare('SELECT * FROM projects WHERE id = ?');
      return stmt.get(id);
    },
    
    create: (project: any) => {
      const stmt = db.prepare(`
        INSERT INTO projects (id, user_id, name, type, status, theme, purpose, audience, duration, page_range, outline, pages)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      return stmt.run(
        project.id,
        project.userId,
        project.name,
        project.type,
        project.status,
        project.theme,
        project.purpose,
        project.audience,
        project.duration,
        project.pageRange,
        JSON.stringify(project.outline || []),
        JSON.stringify(project.pages || [])
      );
    },
    
    update: (id: string, updates: any) => {
      const fields: string[] = [];
      const values: any[] = [];
      
      Object.entries(updates).forEach(([key, value]) => {
        const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
        if (['outline', 'pages', 'export_config', 'versions'].includes(snakeKey)) {
          fields.push(`${snakeKey} = ?`);
          values.push(JSON.stringify(value));
        } else {
          fields.push(`${snakeKey} = ?`);
          values.push(value);
        }
      });
      
      if (fields.length === 0) return null;
      
      fields.push("updated_at = datetime('now')");
      values.push(id);
      
      const sql = `UPDATE projects SET ${fields.join(', ')} WHERE id = ?`;
      const stmt = db.prepare(sql);
      return stmt.run(...values);
    },
    
    delete: (id: string) => {
      const stmt = db.prepare('DELETE FROM projects WHERE id = ?');
      return stmt.run(id);
    }
  },
  
  // 素材相关
  materials: {
    findAll: (userId: string, options?: { page?: number; limit?: number; type?: string; projectId?: string }) => {
      const page = options?.page || 1;
      const limit = options?.limit || 20;
      const offset = (page - 1) * limit;
      
      let sql = 'SELECT * FROM materials WHERE user_id = ?';
      const params: any[] = [userId];
      
      if (options?.type && options.type !== 'all') {
        sql += ' AND type = ?';
        params.push(options.type);
      }
      
      if (options?.projectId) {
        sql += ' AND project_id = ?';
        params.push(options.projectId);
      }
      
      sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
      params.push(limit, offset);
      
      const stmt = db.prepare(sql);
      return stmt.all(...params);
    },
    
    create: (material: any) => {
      const stmt = db.prepare(`
        INSERT INTO materials (id, user_id, project_id, page_id, type, category, url, local_path, filename, original_filename, metadata, source, usage)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      return stmt.run(
        material.id,
        material.userId,
        material.projectId,
        material.pageId,
        material.type,
        material.category,
        material.url,
        material.localPath,
        material.filename,
        material.originalFilename,
        JSON.stringify(material.metadata || {}),
        JSON.stringify(material.source || {}),
        JSON.stringify(material.usage || {})
      );
    },
    
    delete: (id: string) => {
      const stmt = db.prepare('DELETE FROM materials WHERE id = ?');
      return stmt.run(id);
    }
  },
  
  // AI Token 相关
  aiTokens: {
    create: (token: any) => {
      const stmt = db.prepare(`
        INSERT INTO ai_tokens (id, user_id, project_id, type, model, prompt, input_tokens, output_tokens, response, cost, status, error)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      return stmt.run(
        token.id,
        token.userId,
        token.projectId,
        token.type,
        token.model,
        token.prompt,
        token.inputTokens,
        token.outputTokens,
        token.response,
        token.cost,
        token.status,
        token.error ? JSON.stringify(token.error) : null
      );
    }
  }
};

export default db;
