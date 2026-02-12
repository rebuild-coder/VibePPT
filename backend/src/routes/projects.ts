import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { queries } from '../db/index.js';

const router = Router();

// 获取项目列表
router.get('/', async (req: Request, res: Response) => {
  try {
    // 临时：使用固定用户ID，后续改为认证
    const userId = req.headers['x-user-id'] as string || 'default_user';
    const { page = '1', limit = '10', status } = req.query;
    
    const projects = queries.projects.findAll(userId, {
      page: Number(page),
      limit: Number(limit),
      status: status as string
    });
    
    const total = queries.projects.count(userId, status as string);
    
    // 解析 JSON 字段
    const parsedProjects = projects.map((p: any) => ({
      ...p,
      outline: JSON.parse(p.outline || '[]'),
      pages: JSON.parse(p.pages || '[]'),
      export_config: JSON.parse(p.export_config || '{}'),
      versions: JSON.parse(p.versions || '[]')
    }));
    
    res.json({
      success: true,
      data: parsedProjects,
      pagination: { 
        page: Number(page), 
        limit: Number(limit), 
        total 
      }
    });
  } catch (error: any) {
    console.error('Error fetching projects:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

// 创建项目
router.post('/', async (req: Request, res: Response) => {
  try {
    const userId = req.headers['x-user-id'] as string || 'default_user';
    const { name, type, content, theme, purpose, audience, duration, pageRange } = req.body;
    
    const projectId = uuidv4();
    const project = {
      id: projectId,
      userId,
      name: name || '未命名项目',
      type: type || 'idea',
      theme,
      purpose,
      audience,
      duration,
      pageRange,
      outline: [],
      pages: [],
      status: 'draft'
    };
    
    queries.projects.create(project);
    
    res.status(201).json({ 
      success: true, 
      data: {
        ...project,
        outline: [],
        pages: []
      }
    });
  } catch (error: any) {
    console.error('Error creating project:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

// 获取单个项目
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const project = queries.projects.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '项目不存在' }
      });
    }
    
    res.json({
      success: true,
      data: {
        ...project,
        outline: JSON.parse(project.outline || '[]'),
        pages: JSON.parse(project.pages || '[]'),
        export_config: JSON.parse(project.export_config || '{}'),
        versions: JSON.parse(project.versions || '[]')
      }
    });
  } catch (error: any) {
    console.error('Error fetching project:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

// 更新项目
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { name, theme, purpose, audience, duration, pageRange, exportConfig } = req.body;
    
    const updates: any = {};
    if (name) updates.name = name;
    if (theme) updates.theme = theme;
    if (purpose) updates.purpose = purpose;
    if (audience) updates.audience = audience;
    if (duration) updates.duration = duration;
    if (pageRange) updates.pageRange = pageRange;
    if (exportConfig) updates.exportConfig = exportConfig;
    
    const result = queries.projects.update(req.params.id, updates);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '项目不存在' }
      });
    }
    
    res.json({ success: true, data: { id: req.params.id, ...updates } });
  } catch (error: any) {
    console.error('Error updating project:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

// 删除项目
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const result = queries.projects.delete(req.params.id);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '项目不存在' }
      });
    }
    
    res.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting project:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

export default router;
