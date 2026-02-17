import { Router } from 'express';
import { register, login, getCurrentUser } from '../controllers/authController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// 注册
router.post('/register', register);

// 登录
router.post('/login', login);

// 获取当前用户信息（需要认证）
router.get('/me', authMiddleware, getCurrentUser);

export default router;
