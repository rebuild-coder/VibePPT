import { Router, Request, Response } from 'express';
import { queries } from '../db/index.js';
import { geminiService } from '../services/geminiService.js';

const router = Router();

// 生成大纲
router.post('/:id/outline/generate', async (req: Request, res: Response) => {
  try {
    const { theme, purpose, audience, duration, pageRange } = req.body;
    const project = queries.projects.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '项目不存在' }
      });
    }
    
    // 调用 AI 生成大纲
    const aiResult = await geminiService.generateOutline({
      theme,
      purpose,
      audience,
      duration: duration || 10,
      pageRange: pageRange || '5-10'
    });
    
    // 解析 AI 返回的大纲
    const outline = typeof aiResult === 'string' 
      ? JSON.parse(aiResult).outline 
      : aiResult.outline;
    
    // 添加 confirmed 字段
    const enrichedOutline = outline.map((item: any, index: number) => ({
      ...item,
      page: index + 1,
      confirmed: false
    }));
    
    // 更新项目
    queries.projects.update(req.params.id, {
      outline: enrichedOutline,
      status: 'generating'
    });
    
    res.json({ success: true, data: { outline: enrichedOutline } });
  } catch (error: any) {
    console.error('Error generating outline:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

// 更新大纲
router.put('/:id/outline', async (req: Request, res: Response) => {
  try {
    const { outline } = req.body;
    const project = queries.projects.update(req.params.id, { outline });
    
    if (!project) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '项目不存在' }
      });
    }
    
    res.json({ success: true });
  } catch (error: any) {
    console.error('Error updating outline:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

// 确认大纲
router.post('/:id/outline/confirm', async (req: Request, res: Response) => {
  try {
    const project = queries.projects.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '项目不存在' }
      });
    }
    
    const outline = JSON.parse(project.outline || '[]');
    const confirmedOutline = outline.map((item: any) => ({
      ...item,
      confirmed: true
    }));
    
    queries.projects.update(req.params.id, {
      outline: confirmedOutline,
      status: 'coach_mode'
    });
    
    res.json({ success: true });
  } catch (error: any) {
    console.error('Error confirming outline:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

// 生成页面
router.post('/:id/pages/generate', async (req: Request, res: Response) => {
  try {
    const project = queries.projects.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '项目不存在' }
      });
    }
    
    const outline = JSON.parse(project.outline || '[]');
    const aiResult = await geminiService.generatePageDescriptions(outline);
    
    const pages = typeof aiResult === 'string'
      ? JSON.parse(aiResult).pages
      : aiResult.pages;
    
    // 格式化页面数据
    const formattedPages = pages.map((page: any, index: number) => ({
      id: `page_${Date.now()}_${index}`,
      page: index + 1,
      title: page.title,
      description: page.description || '',
      layout: page.layout || 'modern-minimal',
      style: page.style || 'modern-minimal',
      imageSuggestion: page.imageSuggestion || '',
      materials: [],
      status: 'completed'
    }));
    
    queries.projects.update(req.params.id, {
      pages: formattedPages,
      status: 'editing'
    });
    
    res.json({ success: true, data: { pages: formattedPages } });
  } catch (error: any) {
    console.error('Error generating pages:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

export default router;
