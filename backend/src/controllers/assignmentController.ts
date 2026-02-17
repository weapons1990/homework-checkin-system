import { Request, Response } from 'express';
import { query } from '../utils/db';

// 创建作业（教师）
export const createAssignment = async (req: Request, res: Response) => {
  try {
    const { title, description, class_id, deadline } = req.body;
    const teacher_id = req.user?.userId;

    if (!title || !class_id || !deadline) {
      return res.status(400).json({
        success: false,
        message: '标题、班级和截止时间为必填项'
      });
    }

    const result: any = await query(
      'INSERT INTO assignments (title, description, class_id, teacher_id, deadline) VALUES (?, ?, ?, ?, ?)',
      [title, description, class_id, teacher_id, deadline]
    );

    res.status(201).json({
      success: true,
      message: '作业创建成功',
      data: { assignmentId: result.insertId }
    });
  } catch (error) {
    console.error('创建作业错误:', error);
    res.status(500).json({
      success: false,
      message: '创建作业失败'
    });
  }
};

// 获取作业列表
export const getAssignments = async (req: Request, res: Response) => {
  try {
    const { class_id } = req.query;
    const userId = req.user?.userId;
    const userRole = req.user?.role;

    let sql = `
      SELECT a.*, c.name as class_name, u.real_name as teacher_name
      FROM assignments a
      JOIN classes c ON a.class_id = c.id
      JOIN users u ON a.teacher_id = u.id
    `;
    const params: any[] = [];

    if (userRole === 'student') {
      // 学生只能看到自己班级的作业
      sql += ` WHERE a.class_id IN (SELECT class_id FROM class_students WHERE student_id = ?)`;
      params.push(userId);
    } else if (userRole === 'teacher') {
      // 教师可以看到自己发布的作业
      sql += ` WHERE a.teacher_id = ?`;
      params.push(userId);
    }

    if (class_id) {
      sql += params.length > 0 ? ' AND a.class_id = ?' : ' WHERE a.class_id = ?';
      params.push(class_id);
    }

    sql += ' ORDER BY a.created_at DESC';

    const assignments = await query(sql, params);

    res.json({
      success: true,
      data: assignments
    });
  } catch (error) {
    console.error('获取作业列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取作业列表失败'
    });
  }
};

// 获取作业详情
export const getAssignmentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const assignments: any = await query(
      `SELECT a.*, c.name as class_name, u.real_name as teacher_name
       FROM assignments a
       JOIN classes c ON a.class_id = c.id
       JOIN users u ON a.teacher_id = u.id
       WHERE a.id = ?`,
      [id]
    );

    if (!Array.isArray(assignments) || assignments.length === 0) {
      return res.status(404).json({
        success: false,
        message: '作业不存在'
      });
    }

    res.json({
      success: true,
      data: assignments[0]
    });
  } catch (error) {
    console.error('获取作业详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取作业详情失败'
    });
  }
};

// 更新作业（教师）
export const updateAssignment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, deadline } = req.body;
    const teacher_id = req.user?.userId;

    // 验证作业是否属于当前教师
    const assignments: any = await query(
      'SELECT id FROM assignments WHERE id = ? AND teacher_id = ?',
      [id, teacher_id]
    );

    if (!Array.isArray(assignments) || assignments.length === 0) {
      return res.status(403).json({
        success: false,
        message: '无权限修改此作业'
      });
    }

    await query(
      'UPDATE assignments SET title = ?, description = ?, deadline = ? WHERE id = ?',
      [title, description, deadline, id]
    );

    res.json({
      success: true,
      message: '作业更新成功'
    });
  } catch (error) {
    console.error('更新作业错误:', error);
    res.status(500).json({
      success: false,
      message: '更新作业失败'
    });
  }
};

// 删除作业（教师）
export const deleteAssignment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const teacher_id = req.user?.userId;

    // 验证作业是否属于当前教师
    const assignments: any = await query(
      'SELECT id FROM assignments WHERE id = ? AND teacher_id = ?',
      [id, teacher_id]
    );

    if (!Array.isArray(assignments) || assignments.length === 0) {
      return res.status(403).json({
        success: false,
        message: '无权限删除此作业'
      });
    }

    await query('DELETE FROM assignments WHERE id = ?', [id]);

    res.json({
      success: true,
      message: '作业删除成功'
    });
  } catch (error) {
    console.error('删除作业错误:', error);
    res.status(500).json({
      success: false,
      message: '删除作业失败'
    });
  }
};
