import { Request, Response } from 'express';
import { query } from '../utils/db';

// 提交作业（学生）
export const submitAssignment = async (req: Request, res: Response) => {
  try {
    const { assignment_id, content, attachments } = req.body;
    const student_id = req.user?.userId;

    if (!assignment_id) {
      return res.status(400).json({
        success: false,
        message: '作业ID为必填项'
      });
    }

    // 检查是否已提交
    const existing: any = await query(
      'SELECT id, status FROM submissions WHERE assignment_id = ? AND student_id = ?',
      [assignment_id, student_id]
    );

    const now = new Date();
    const assignment: any = await query(
      'SELECT deadline FROM assignments WHERE id = ?',
      [assignment_id]
    );

    if (!Array.isArray(assignment) || assignment.length === 0) {
      return res.status(404).json({
        success: false,
        message: '作业不存在'
      });
    }

    const deadline = new Date(assignment[0].deadline);
    const status = now > deadline ? 'late' : 'submitted';

    if (Array.isArray(existing) && existing.length > 0) {
      // 更新已有提交
      await query(
        'UPDATE submissions SET content = ?, attachments = ?, status = ?, submitted_at = ? WHERE id = ?',
        [content, JSON.stringify(attachments || []), status, now, existing[0].id]
      );

      return res.json({
        success: true,
        message: '作业重新提交成功',
        data: { submissionId: existing[0].id, status }
      });
    } else {
      // 创建新提交
      const result: any = await query(
        'INSERT INTO submissions (assignment_id, student_id, content, attachments, status, submitted_at) VALUES (?, ?, ?, ?, ?, ?)',
        [assignment_id, student_id, content, JSON.stringify(attachments || []), status, now]
      );

      return res.status(201).json({
        success: true,
        message: '作业提交成功',
        data: { submissionId: result.insertId, status }
      });
    }
  } catch (error) {
    console.error('提交作业错误:', error);
    res.status(500).json({
      success: false,
      message: '提交作业失败'
    });
  }
};

// 获取提交列表
export const getSubmissions = async (req: Request, res: Response) => {
  try {
    const { assignment_id } = req.query;
    const userId = req.user?.userId;
    const userRole = req.user?.role;

    let sql = `
      SELECT s.*, u.real_name as student_name, u.username,
             a.title as assignment_title, a.deadline
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      JOIN assignments a ON s.assignment_id = a.id
    `;
    const params: any[] = [];

    if (userRole === 'student') {
      // 学生只能看到自己的提交
      sql += ' WHERE s.student_id = ?';
      params.push(userId);
    } else if (userRole === 'teacher') {
      // 教师可以看到自己班级的提交
      sql += ' WHERE a.teacher_id = ?';
      params.push(userId);
    }

    if (assignment_id) {
      sql += params.length > 0 ? ' AND s.assignment_id = ?' : ' WHERE s.assignment_id = ?';
      params.push(assignment_id);
    }

    sql += ' ORDER BY s.submitted_at DESC';

    const submissions = await query(sql, params);

    res.json({
      success: true,
      data: submissions
    });
  } catch (error) {
    console.error('获取提交列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取提交列表失败'
    });
  }
};

// 获取提交详情
export const getSubmissionById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const submissions: any = await query(
      `SELECT s.*, u.real_name as student_name, u.username,
              a.title as assignment_title, a.description as assignment_description, a.deadline
       FROM submissions s
       JOIN users u ON s.student_id = u.id
       JOIN assignments a ON s.assignment_id = a.id
       WHERE s.id = ?`,
      [id]
    );

    if (!Array.isArray(submissions) || submissions.length === 0) {
      return res.status(404).json({
        success: false,
        message: '提交记录不存在'
      });
    }

    res.json({
      success: true,
      data: submissions[0]
    });
  } catch (error) {
    console.error('获取提交详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取提交详情失败'
    });
  }
};

// 获取作业的统计信息（教师）
export const getAssignmentStats = async (req: Request, res: Response) => {
  try {
    const { assignment_id } = req.params;

    // 获取班级学生总数
    const assignment: any = await query(
      'SELECT class_id FROM assignments WHERE id = ?',
      [assignment_id]
    );

    if (!Array.isArray(assignment) || assignment.length === 0) {
      return res.status(404).json({
        success: false,
        message: '作业不存在'
      });
    }

    const classId = assignment[0].class_id;

    const totalStudents: any = await query(
      'SELECT COUNT(*) as total FROM class_students WHERE class_id = ?',
      [classId]
    );

    const submitted: any = await query(
      'SELECT COUNT(*) as count FROM submissions WHERE assignment_id = ? AND status = "submitted"',
      [assignment_id]
    );

    const late: any = await query(
      'SELECT COUNT(*) as count FROM submissions WHERE assignment_id = ? AND status = "late"',
      [assignment_id]
    );

    const total = totalStudents[0].total;
    const submittedCount = submitted[0].count;
    const lateCount = late[0].count;
    const notSubmittedCount = total - submittedCount - lateCount;

    res.json({
      success: true,
      data: {
        total,
        submitted: submittedCount,
        late: lateCount,
        notSubmitted: notSubmittedCount,
        submissionRate: total > 0 ? ((submittedCount + lateCount) / total * 100).toFixed(2) : 0
      }
    });
  } catch (error) {
    console.error('获取统计信息错误:', error);
    res.status(500).json({
      success: false,
      message: '获取统计信息失败'
    });
  }
};
