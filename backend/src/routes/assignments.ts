import { Router } from 'express';
import {
  createAssignment,
  getAssignments,
  getAssignmentById,
  updateAssignment,
  deleteAssignment
} from '../controllers/assignmentController';
import { authMiddleware } from '../middleware/auth';
import { roleCheck } from '../middleware/roleCheck';

const router = Router();

// 所有路由都需要认证
router.use(authMiddleware);

// 创建作业（仅教师）
router.post('/', roleCheck('teacher', 'admin'), createAssignment);

// 获取作业列表
router.get('/', getAssignments);

// 获取作业详情
router.get('/:id', getAssignmentById);

// 更新作业（仅教师）
router.put('/:id', roleCheck('teacher', 'admin'), updateAssignment);

// 删除作业（仅教师）
router.delete('/:id', roleCheck('teacher', 'admin'), deleteAssignment);

export default router;
