import express from 'express';
import { authMiddleware } from '../middleware/auth';
import { uploadAvatar as uploadMiddleware } from '../middleware/upload';
import {
  getCurrentUser,
  updateProfile,
  changePassword,
  uploadAvatar,
  createStudent,
  linkStudent
} from '../controllers/userController';

const router = express.Router();

// 所有路由都需要认证
router.use(authMiddleware);

// 获取当前用户信息
router.get('/profile', getCurrentUser);

// 更新用户资料
router.put('/profile', updateProfile);

// 修改密码
router.put('/password', changePassword);

// 上传头像
router.post('/avatar', uploadMiddleware.single('avatar'), uploadAvatar);

// 家长创建学生账号
router.post('/students', createStudent);

// 家长关联现有学生
router.post('/students/link', linkStudent);

export default router;
