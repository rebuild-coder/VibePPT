import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { queries } from '../db/index.js';

const router = Router();

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// 注册
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, name, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_PARAMS', message: '邮箱和密码不能为空' }
      });
    }
    
    // 检查用户是否已存在
    // TODO: 实现用户查询
    // const existingUser = queries.users.findByEmail(email);
    // if (existingUser) {
    //   return res.status(400).json({
    //     success: false,
    //     error: { code: 'EMAIL_EXISTS', message: '邮箱已被注册' }
    //   });
    // }
    
    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // 创建用户
    const userId = uuidv4();
    // TODO: 创建用户记录
    // queries.users.create({
    //   id: userId,
    //   email,
    //   name,
    //   password: hashedPassword
    // });
    
    // 生成 token
    const token = jwt.sign(
      { userId, email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
    
    res.status(201).json({
      success: true,
      data: {
        user: {
          id: userId,
          email,
          name
        },
        token
      }
    });
  } catch (error: any) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

// 登录
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_PARAMS', message: '邮箱和密码不能为空' }
      });
    }
    
    // TODO: 查询用户
    // const user = queries.users.findByEmail(email);
    // if (!user) {
    //   return res.status(401).json({
    //     success: false,
    //     error: { code: 'INVALID_CREDENTIALS', message: '邮箱或密码错误' }
    //   });
    // }
    
    // 验证密码
    // const validPassword = await bcrypt.compare(password, user.password);
    // if (!validPassword) {
    //   return res.status(401).json({
    //     success: false,
    //     error: { code: 'INVALID_CREDENTIALS', message: '邮箱或密码错误' }
    //   });
    // }
    
    // 模拟登录成功（临时）
    const userId = uuidv4();
    const token = jwt.sign(
      { userId, email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
    
    res.json({
      success: true,
      data: {
        user: {
          id: userId,
          email,
          name: email.split('@')[0]
        },
        token
      }
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

// 获取当前用户信息
router.get('/me', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: '未登录' }
      });
    }
    
    const token = authHeader.split(' ')[1];
    
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      
      // TODO: 查询用户
      // const user = queries.users.findById(decoded.userId);
      // if (!user) {
      //   return res.status(404).json({
      //     success: false,
      //     error: { code: 'NOT_FOUND', message: '用户不存在' }
      //   });
      // }
      
      // 临时返回
      res.json({
        success: true,
        data: {
          id: decoded.userId,
          email: decoded.email,
          name: decoded.email?.split('@')[0]
        }
      });
    } catch (jwtError) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: 'Token 无效或已过期' }
      });
    }
  } catch (error: any) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

// 刷新 Token
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: '未登录' }
      });
    }
    
    const token = authHeader.split(' ')[1];
    
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      
      const newToken = jwt.sign(
        { userId: decoded.userId, email: decoded.email },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );
      
      res.json({
        success: true,
        data: { token: newToken }
      });
    } catch (jwtError) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: 'Token 无效或已过期' }
      });
    }
  } catch (error: any) {
    console.error('Refresh error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

// 退出登录 (客户端清除 token 即可)
router.post('/logout', (req: Request, res: Response) => {
  res.json({ success: true, message: '已退出登录' });
});

export default router;
