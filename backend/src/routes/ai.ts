import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { geminiService } from '../services/geminiService';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// 验证中间件
const validate = (req: Request, res: Response, next: Function) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array() });
  }
  next();
};

/**
 * POST /api/ai/generate-text
 * 生成文本内容
 */
router.post('/generate-text', 
  authMiddleware,
  [
    body('prompt').isString().notEmpty().withMessage('Prompt is required'),
    body('type').optional().isString()
  ],
  validate,
  async (req: Request, res: Response) => {
    try {
      const { prompt, type, options } = req.body;
      
      const result = await geminiService.generateText(prompt, {
        temperature: options?.temperature,
        maxTokens: options?.maxTokens
      });
      
      res.json({ data: result });
    } catch (error: any) {
      console.error('Generate text error:', error);
      res.status(500).json({ error: error.message || 'Generation failed' });
    }
  }
);

/**
 * POST /api/ai/generate-outline
 * 生成大纲
 */
router.post('/generate-outline',
  authMiddleware,
  [
    body('theme').isString().notEmpty(),
    body('purpose').isString().notEmpty(),
    body('audience').isString().notEmpty(),
    body('duration').isInt({ min: 1, max: 180 }),
    body('pageRange').isString().matches(/^\d+-\d+$/)
  ],
  validate,
  async (req: Request, res: Response) => {
    try {
      const { theme, purpose, audience, duration, pageRange } = req.body;
      
      const result = await geminiService.generateOutline({
        theme,
        purpose,
        audience,
        duration,
        pageRange
      });
      
      res.json({ data: result });
    } catch (error: any) {
      console.error('Generate outline error:', error);
      res.status(500).json({ error: error.message || 'Outline generation failed' });
    }
  }
);

/**
 * POST /api/ai/coach-questions
 * 生成教练问答问题
 */
router.post('/coach-questions',
  authMiddleware,
  [
    body('theme').isString().notEmpty(),
    body('purpose').isString().notEmpty(),
    body('audience').isString().notEmpty(),
    body('outline').isArray()
  ],
  validate,
  async (req: Request, res: Response) => {
    try {
      const { theme, purpose, audience, outline } = req.body;
      
      const result = await geminiService.generateCoachQuestions({
        theme,
        purpose,
        audience
      });
      
      res.json({ data: result });
    } catch (error: any) {
      console.error('Generate coach questions error:', error);
      res.status(500).json({ error: error.message || 'Question generation failed' });
    }
  }
);

/**
 * POST /api/ai/vibe-edit
 * Vibe 口头编辑
 */
router.post('/vibe-edit',
  authMiddleware,
  [
    body('instruction').isString().notEmpty(),
    body('target').isObject(),
    body('target.type').isString().isIn(['page', 'outline', 'title', 'point']),
    body('target.id').isString().notEmpty(),
    body('target.content').isString().notEmpty()
  ],
  validate,
  async (req: Request, res: Response) => {
    try {
      const { instruction, target } = req.body;
      
      const result = await geminiService.vibeEdit({
        instruction,
        targetType: target.type,
        originalContent: target.content
      });
      
      res.json({ data: result });
    } catch (error: any) {
      console.error('Vibe edit error:', error);
      res.status(500).json({ error: error.message || 'Vibe edit failed' });
    }
  }
);

/**
 * POST /api/ai/generate-script
 * 生成逐字稿
 */
router.post('/generate-script',
  authMiddleware,
  [
    body('title').isString().notEmpty(),
    body('coreInfo').isString().notEmpty(),
    body('points').isArray(),
    body('style').isString().notEmpty()
  ],
  validate,
  async (req: Request, res: Response) => {
    try {
      const { title, coreInfo, points, style } = req.body;
      
      const result = await geminiService.generateScript({
        title,
        coreInfo,
        points,
        style
      });
      
      res.json({ data: result });
    } catch (error: any) {
      console.error('Generate script error:', error);
      res.status(500).json({ error: error.message || 'Script generation failed' });
    }
  }
);

/**
 * POST /api/ai/generate-image
 * 生成配图
 */
router.post('/generate-image',
  authMiddleware,
  [
    body('prompt').isString().notEmpty(),
    body('size').optional().isString(),
    body('quality').optional().isString()
  ],
  validate,
  async (req: Request, res: Response) => {
    try {
      const { prompt, size, quality } = req.body;
      
      const result = await geminiService.generateImage(prompt, { size, quality });
      
      res.json({ data: result });
    } catch (error: any) {
      console.error('Generate image error:', error);
      res.status(500).json({ error: error.message || 'Image generation failed' });
    }
  }
);

/**
 * POST /api/ai/generate-page-image
 * 根据页面描述生成配图
 */
router.post('/generate-page-image',
  authMiddleware,
  [
    body('pageTitle').isString().notEmpty(),
    body('description').isString().notEmpty(),
    body('style').isString().notEmpty(),
    body('imageSuggestion').optional().isString()
  ],
  validate,
  async (req: Request, res: Response) => {
    try {
      const { pageTitle, description, style, imageSuggestion } = req.body;
      
      const result = await geminiService.generatePageImage({
        pageTitle,
        description,
        style,
        imageSuggestion
      });
      
      res.json({ data: result });
    } catch (error: any) {
      console.error('Generate page image error:', error);
      res.status(500).json({ error: error.message || 'Page image generation failed' });
    }
  }
);

/**
 * POST /api/ai/generate-page-descriptions
 * 生成页面描述
 */
router.post('/generate-page-descriptions',
  authMiddleware,
  [
    body('outline').isArray()
  ],
  validate,
  async (req: Request, res: Response) => {
    try {
      const { outline } = req.body;
      
      const result = await geminiService.generatePageDescriptions(outline);
      
      res.json({ data: result });
    } catch (error: any) {
      console.error('Generate page descriptions error:', error);
      res.status(500).json({ error: error.message || 'Page description generation failed' });
    }
  }
);

export default router;
