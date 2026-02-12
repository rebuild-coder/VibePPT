import { Router, Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { queries } from '../db/index.js';
import { PPTService, PPTOptions, ProjectData } from '../services/pptService.js';

const router = Router();

/**
 * 导出 PPTX
 */
router.post('/:id/export/pptx', async (req: Request, res: Response) => {
  try {
    const projectId = req.params.id;
    const { theme, format, options } = req.body;
    
    // 获取项目数据
    const project = queries.projects.findById(projectId);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '项目不存在' }
      });
    }
    
    // 解析 JSON 字段
    const outline = JSON.parse(project.outline || '[]');
    const pages = JSON.parse(project.pages || '[]');
    
    // 构建项目数据
    const projectData: ProjectData = {
      name: project.name,
      theme: project.theme,
      outline,
      pages
    };
    
    // 导出选项
    const exportOptions: PPTOptions = {
      theme: theme || 'modern',
      includeScript: options?.includeScript || false,
      includeNotes: options?.includeNotes || false,
      imageQuality: options?.imageQuality || 'high',
      aspectRatio: options?.aspectRatio || '16:9'
    };
    
    // 生成 PPT
    const pptService = new PPTService(exportOptions);
    const buffer = await pptService.generate(projectData, exportOptions);
    
    // 保存文件
    const exportDir = './exports';
    if (!fs.existsSync(exportDir)) {
      fs.mkdirSync(exportDir, { recursive: true });
    }
    
    const filename = `${project.name.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.pptx`;
    const filepath = path.join(exportDir, filename);
    fs.writeFileSync(filepath, buffer);
    
    res.json({
      success: true,
      data: {
        downloadUrl: `/exports/${filename}`,
        filename,
        size: buffer.length,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      }
    });
  } catch (error: any) {
    console.error('Export error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'EXPORT_FAILED', message: error.message }
    });
  }
});

/**
 * 导出带逐字稿的 PPTX
 */
router.post('/:id/export/pptx-with-script', async (req: Request, res: Response) => {
  try {
    const projectId = req.params.id;
    const { theme, options } = req.body;
    
    // 获取项目数据
    const project = queries.projects.findById(projectId);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '项目不存在' }
      });
    }
    
    const outline = JSON.parse(project.outline || '[]');
    const pages = JSON.parse(project.pages || '[]');
    
    const projectData: ProjectData = {
      name: project.name,
      theme: project.theme,
      outline,
      pages
    };
    
    const exportOptions: PPTOptions = {
      theme: theme || 'modern',
      includeScript: true,
      includeNotes: options?.includeNotes || false,
      imageQuality: options?.imageQuality || 'high',
      aspectRatio: options?.aspectRatio || '16:9'
    };
    
    // 生成带逐字稿的 PPT
    const pptService = new PPTService(exportOptions);
    const buffer = await pptService.generateWithScript(projectData, exportOptions);
    
    const exportDir = './exports';
    if (!fs.existsSync(exportDir)) {
      fs.mkdirSync(exportDir, { recursive: true });
    }
    
    const filename = `${project.name.replace(/[^a-zA-Z0-9]/g, '_')}_with_script_${Date.now()}.pptx`;
    const filepath = path.join(exportDir, filename);
    fs.writeFileSync(filepath, buffer);
    
    res.json({
      success: true,
      data: {
        downloadUrl: `/exports/${filename}`,
        filename,
        size: buffer.length,
        pagesCount: pages.length,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      }
    });
  } catch (error: any) {
    console.error('Export with script error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'EXPORT_FAILED', message: error.message }
    });
  }
});

/**
 * 预览 PPT（生成缩略图）
 */
router.post('/:id/export/preview', async (req: Request, res: Response) => {
  try {
    const projectId = req.params.id;
    const { page, theme } = req.body;
    
    const project = queries.projects.findById(projectId);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '项目不存在' }
      });
    }
    
    const pages = JSON.parse(project.pages || '[]');
    const targetPage = pages[page - 1];
    
    if (!targetPage) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '页面不存在' }
      });
    }
    
    // 返回页面数据用于前端预览
    res.json({
      success: true,
      data: {
        page: targetPage,
        theme: theme || 'modern',
        pageNumber: page,
        totalPages: pages.length
      }
    });
  } catch (error: any) {
    console.error('Preview error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'PREVIEW_FAILED', message: error.message }
    });
  }
});

/**
 * 获取导出状态
 */
router.get('/:id/export/status', async (req: Request, res: Response) => {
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
        status: project.status === 'completed' ? 'completed' : 'pending',
        progress: project.status === 'completed' ? 100 : 0
      }
    });
  } catch (error: any) {
    console.error('Status check error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

/**
 * 获取支持的主题列表
 */
router.get('/themes', (req: Request, res: Response) => {
  try {
    const themes = PPTService.getThemes();
    const layouts = PPTService.getLayouts();
    
    res.json({
      success: true,
      data: {
        themes,
        layouts
      }
    });
  } catch (error: any) {
    console.error('Get themes error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

export default router;
