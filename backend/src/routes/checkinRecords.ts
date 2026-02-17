import express from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  getCheckinRecords,
  toggleCheckin,
  getCheckinStats,
  getCheckinTable
} from '../controllers/checkinRecordController';

const router = express.Router();

// 所有路由都需要认证
router.use(authMiddleware);

// 获取打卡表格数据（学生）
router.get('/table', getCheckinTable);

// 获取打卡记录
router.get('/', getCheckinRecords);

// 获取打卡统计
router.get('/stats', getCheckinStats);

// 切换打卡状态（学生）
router.post('/toggle', toggleCheckin);

export default router;
