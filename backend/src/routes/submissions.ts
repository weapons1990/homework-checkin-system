import { Router } from 'express';
import {
  submitAssignment,
  getSubmissions,
  getSubmissionById,
  getAssignmentStats
} from '../controllers/submissionController';
import { authMiddleware } from '../middleware/auth';
import { roleCheck } from '../middleware/roleCheck';

const router = Router();

// 所有路由都需要认证
router.use(authMiddleware);

// 提交作业（学生）
router.post('/', roleCheck('student'), submitAssignment);

// 获取提交列表
router.get('/', getSubmissions);

// 获取提交详情
router.get('/:id', getSubmissionById);

// 获取作业统计信息（教师）
router.get('/stats/:assignment_id', roleCheck('teacher', 'admin'), getAssignmentStats);

export default router;
