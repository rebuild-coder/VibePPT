import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { queries } from '../db/index.js';

const router = Router();

// 配置 multer 用于文件上传
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB
});

// 获取素材列表
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.headers['x-user-id'] as string || 'default_user';
    const { page = '1', limit = '20', type, projectId } = req.query;
    
    const materials = queries.materials.findAll(userId, {
      page: Number(page),
      limit: Number(limit),
      type: type as string,
      projectId: projectId as string
    });
    
    // 解析 metadata 字段
    const parsedMaterials = materials.map((m: any) => ({
      ...m,
      metadata: JSON.parse(m.metadata || '{}'),
      source: JSON.parse(m.source || '{}'),
      usage: JSON.parse(m.usage || '{}')
    }));
    
    res.json({
      success: true,
      data: parsedMaterials
    });
  } catch (error: any) {
    console.error('Error fetching materials:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

// 上传素材
router.post('/upload', upload.single('file'), async (req: Request, res: Response) => {
  try {
    const userId = req.headers['x-user-id'] as string || 'default_user';
    const file = req.file;
    
    if (!file) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_FILE', message: '没有上传文件' }
      });
    }
    
    const materialId = uuidv4();
    const material = {
      id: materialId,
      userId,
      projectId: req.body.projectId || null,
      pageId: req.body.pageId || null,
      type: getFileType(file.mimetype),
      category: null,
      url: `/uploads/${file.filename}`,
      localPath: file.path,
      filename: file.filename,
      originalFilename: file.originalname,
      metadata: {
        size: file.size,
        mimetype: file.mimetype
      },
      source: { type: 'upload' },
      usage: { projects: [], pages: [], count: 0 }
    };
    
    queries.materials.create(material);
    
    res.status(201).json({
      success: true,
      data: {
        id: materialId,
        type: material.type,
        url: material.url,
        filename: file.filename,
        originalFilename: file.originalname,
        size: file.size
      }
    });
  } catch (error: any) {
    console.error('Error uploading material:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

// 删除素材
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const result = queries.materials.delete(req.params.id);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '素材不存在' }
      });
    }
    
    res.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting material:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

// 辅助函数：获取文件类型
function getFileType(mimeType: string): string {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  return 'file';
}

export default router;
