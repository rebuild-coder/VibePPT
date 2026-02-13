import sqlite3 from 'sqlite3';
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

// 启用外键约束
const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE, (err) => {
  if (err) {
    console.error('Failed to connect to database:', err);
  } else {
    console.log('📦 Connected to SQLite database:', dbPath);
  }
});

// 启用外键
db.run('PRAGMA foreign_keys = ON');

// Promisify database operations
const dbRun = (sql: string, params: any[] = []): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

const dbGet = <T>(sql: string, params: any[] = []): Promise<T | undefined> => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row as T | undefined);
    });
  });
};

const dbAll = <T>(sql: string, params: any[] = []): Promise<T[]> => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows as T[]);
    });
  });
};

// 初始化数据库表
async function initializeDatabase() {
  console.log('📦 Initializing SQLite database...');
  
  // 用户表
  await dbRun(`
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
  await dbRun(`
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
  await dbRun(`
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
  await dbRun(`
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
  await dbRun(`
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
  await dbRun('CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id)');
  await dbRun('CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status)');
  await dbRun('CREATE INDEX IF NOT EXISTS idx_materials_user_id ON materials(user_id)');
  await dbRun('CREATE INDEX IF NOT EXISTS idx_materials_project_id ON materials(project_id)');
  await dbRun('CREATE INDEX IF NOT EXISTS idx_files_user_id ON files(user_id)');
  await dbRun('CREATE INDEX IF NOT EXISTS idx_ai_tokens_user_id ON ai_tokens(user_id)');
  
  console.log('✅ Database initialized successfully');
  console.log(`📁 Database location: ${dbPath}`);
}

// 初始化数据库
initializeDatabase().catch(console.error);

// 方便查询的封装
export const queries = {
  // 项目相关
  projects: {
    findAll: async (userId: string, options?: { page?: number; limit?: number; status?: string }) => {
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
      
      return dbAll(sql, params);
    },
    
    count: async (userId: string, status?: string): Promise<number> => {
      let sql = 'SELECT COUNT(*) as total FROM projects WHERE user_id = ?';
      const params: any[] = [userId];
      
      if (status) {
        sql += ' AND status = ?';
        params.push(status);
      }
      
      const result = await dbGet<{ total: number }>(sql, params);
      return result?.total || 0;
    },
    
    findById: async (id: string) => {
      return dbGet('SELECT * FROM projects WHERE id = ?', [id]);
    },
    
    create: async (project: any) => {
      await dbRun(`
        INSERT INTO projects (id, user_id, name, type, status, theme, purpose, audience, duration, page_range, outline, pages)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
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
      ]);
    },
    
    update: async (id: string, updates: any) => {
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
      
      if (fields.length === 0) return;
      
      fields.push("updated_at = datetime('now')");
      values.push(id);
      
      const sql = `UPDATE projects SET ${fields.join(', ')} WHERE id = ?`;
      await dbRun(sql, values);
    },
    
    delete: async (id: string) => {
      await dbRun('DELETE FROM projects WHERE id = ?', [id]);
    }
  },
  
  // 素材相关
  materials: {
    findAll: async (userId: string, options?: { page?: number; limit?: number; type?: string; projectId?: string }) => {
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
      
      return dbAll(sql, params);
    },
    
    create: async (material: any) => {
      await dbRun(`
        INSERT INTO materials (id, user_id, project_id, page_id, type, category, url, local_path, filename, original_filename, metadata, source, usage)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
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
      ]);
    },
    
    delete: async (id: string) => {
      await dbRun('DELETE FROM materials WHERE id = ?', [id]);
    }
  },
  
  // AI Token 相关
  aiTokens: {
    create: async (token: any) => {
      await dbRun(`
        INSERT INTO ai_tokens (id, user_id, project_id, type, model, prompt, input_tokens, output_tokens, response, cost, status, error)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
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
      ]);
    }
  }
};

export { db, initializeDatabase };
export default db;
