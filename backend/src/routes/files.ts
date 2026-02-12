import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import { queries } from '../db/index.js';

const router = Router();

// 配置 multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = './uploads/files';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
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

// 解析上传的文件
router.post('/parse', upload.single('file'), async (req: Request, res: Response) => {
  try {
    const userId = req.headers['x-user-id'] as string || 'default_user';
    const file = req.file;
    const parseType = req.body.type || 'auto';
    
    if (!file) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_FILE', message: '没有上传文件' }
      });
    }
    
    // 解析文件类型
    const fileType = detectFileType(file.mimetype, file.originalname);
    
    // 解析内容
    let parsedContent: any = {
      text: '',
      markdown: '',
      images: [],
      tables: []
    };
    
    try {
      switch (fileType) {
        case 'markdown':
          parsedContent = await parseMarkdown(file.path);
          break;
        case 'word':
        case 'pdf':
          // 临时返回简单解析结果
          parsedContent = await parseTextFile(file.path);
          break;
        default:
          parsedContent = await parseTextFile(file.path);
      }
    } catch (parseError: any) {
      console.error('Parse error:', parseError);
      parsedContent = {
        text: '文件解析失败',
        error: parseError.message
      };
    }
    
    // 保存文件记录
    const fileId = uuidv4();
    // TODO: 保存到数据库
    // queries.files.create({
    //   id: fileId,
    //   userId,
    //   filename: file.filename,
    //   originalName: file.originalname,
    //   type: fileType,
    //   mimeType: file.mimetype,
    //   size: file.size,
    //   path: file.path,
    //   parsedContent
    // });
    
    res.json({
      success: true,
      data: {
        id: fileId,
        filename: file.filename,
        originalName: file.originalname,
        type: fileType,
        format: fileType === 'markdown' ? 'markdown' : 'text',
        content: parsedContent.text || parsedContent.markdown || '',
        images: parsedContent.images || [],
        metadata: {
          size: file.size,
          pages: parsedContent.pages || 1
        }
      }
    });
  } catch (error: any) {
    console.error('Parse file error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'PARSE_ERROR', message: error.message }
    });
  }
});

// 批量解析
router.post('/parse-batch', upload.array('files', 10), async (req: Request, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[];
    
    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_FILES', message: '没有上传文件' }
      });
    }
    
    const results = await Promise.all(
      files.map(async (file) => {
        try {
          const fileType = detectFileType(file.mimetype, file.originalname);
          let content = await parseTextFile(file.path);
          
          return {
            filename: file.originalname,
            type: fileType,
            content
          };
        } catch (err: any) {
          return {
            filename: file.originalname,
            error: err.message
          };
        }
      })
    );
    
    res.json({
      success: true,
      data: { files: results }
    });
  } catch (error: any) {
    console.error('Batch parse error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'PARSE_ERROR', message: error.message }
    });
  }
});

// 辅助函数：检测文件类型
function detectFileType(mimeType: string, filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  
  if (ext === '.md' || mimeType === 'text/markdown') {
    return 'markdown';
  }
  if (ext === '.docx' || mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return 'word';
  }
  if (ext === '.pdf' || mimeType === 'application/pdf') {
    return 'pdf';
  }
  if (ext === '.pptx' || mimeType === 'application/vnd.openxmlformats-officedocument.presentationml.presentation') {
    return 'ppt';
  }
  if (ext === '.txt' || mimeType === 'text/plain') {
    return 'text';
  }
  
  return 'unknown';
}

// 解析 Markdown 文件
async function parseMarkdown(filePath: string): Promise<any> {
  const content = fs.readFileSync(filePath, 'utf-8');
  
  // 提取图片
  const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
  const images: any[] = [];
  let match;
  
  while ((match = imageRegex.exec(content)) !== null) {
    images.push({
      alt: match[1],
      url: match[2]
    });
  }
  
  return {
    markdown: content,
    text: content,
    images
  };
}

// 解析文本文件（临时实现）
async function parseTextFile(filePath: string): Promise<any> {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return {
      text: content,
      markdown: content,
      pages: Math.ceil(content.length / 1000)
    };
  } catch (error: any) {
    throw new Error(`无法读取文件: ${error.message}`);
  }
}

export default router;
