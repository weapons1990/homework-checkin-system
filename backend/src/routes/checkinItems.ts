import express from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  getCheckinItems,
  createCheckinItem,
  updateCheckinItem,
  deleteCheckinItem,
  getStudents
} from '../controllers/checkinItemController';

const router = express.Router();

// 所有路由都需要认证
router.use(authMiddleware);

// 获取打卡项目列表
router.get('/', getCheckinItems);

// 获取学生列表（家长）
router.get('/students', getStudents);

// 创建打卡项目（家长）
router.post('/', createCheckinItem);

// 更新打卡项目（家长）
router.put('/:id', updateCheckinItem);

// 删除打卡项目（家长）
router.delete('/:id', deleteCheckinItem);

export default router;
