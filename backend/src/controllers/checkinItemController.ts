import { Request, Response } from 'express';
import { query } from '../utils/db';

// 获取打卡项目列表
export const getCheckinItems = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '未认证'
      });
    }

    const { role, userId } = req.user;
    let items: any;

    if (role === 'parent') {
      // 家长查看自己创建的所有打卡项目
      items = await query(
        `SELECT ci.*, u.real_name as student_name
         FROM checkin_items ci
         JOIN users u ON ci.student_id = u.id
         WHERE ci.parent_id = ?
         ORDER BY ci.student_id, ci.created_at DESC`,
        [userId]
      );
    } else if (role === 'student') {
      // 学生查看自己的打卡项目
      items = await query(
        'SELECT * FROM checkin_items WHERE student_id = ? AND is_active = 1 ORDER BY created_at DESC',
        [userId]
      );
    } else {
      return res.status(403).json({
        success: false,
        message: '无权限'
      });
    }

    res.json({
      success: true,
      data: items
    });
  } catch (error) {
    console.error('获取打卡项目错误:', error);
    res.status(500).json({
      success: false,
      message: '获取打卡项目失败'
    });
  }
};

// 创建打卡项目（家长）
export const createCheckinItem = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'parent') {
      return res.status(403).json({
        success: false,
        message: '只有家长可以创建打卡项目'
      });
    }

    const { title, description, points, group_name, suggested_minutes, student_id } = req.body;

    if (!title || !student_id) {
      return res.status(400).json({
        success: false,
        message: '标题和学生ID为必填项'
      });
    }

    // 验证学生是否属于该家长
    const relation: any = await query(
      'SELECT id FROM parent_student WHERE parent_id = ? AND student_id = ?',
      [req.user.userId, student_id]
    );

    if (!Array.isArray(relation) || relation.length === 0) {
      return res.status(403).json({
        success: false,
        message: '无权为该学生创建打卡项目'
      });
    }

    const result: any = await query(
      'INSERT INTO checkin_items (title, description, points, group_name, suggested_minutes, parent_id, student_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, description || '', points || 1, group_name || '其他', suggested_minutes || 0, req.user.userId, student_id]
    );

    res.status(201).json({
      success: true,
      message: '创建成功',
      data: {
        id: result.lastInsertRowid
      }
    });
  } catch (error) {
    console.error('创建打卡项目错误:', error);
    res.status(500).json({
      success: false,
      message: '创建打卡项目失败'
    });
  }
};

// 更新打卡项目（家长）
export const updateCheckinItem = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'parent') {
      return res.status(403).json({
        success: false,
        message: '只有家长可以更新打卡项目'
      });
    }

    const { id } = req.params;
    const { title, description, points, group_name, suggested_minutes, is_active } = req.body;

    // 验证项目是否属于该家长
    const items: any = await query(
      'SELECT id FROM checkin_items WHERE id = ? AND parent_id = ?',
      [id, req.user.userId]
    );

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(404).json({
        success: false,
        message: '打卡项目不存在或无权限'
      });
    }

    await query(
      'UPDATE checkin_items SET title = ?, description = ?, points = ?, group_name = ?, suggested_minutes = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [title, description, points, group_name, suggested_minutes, is_active, id]
    );

    res.json({
      success: true,
      message: '更新成功'
    });
  } catch (error) {
    console.error('更新打卡项目错误:', error);
    res.status(500).json({
      success: false,
      message: '更新打卡项目失败'
    });
  }
};

// 删除打卡项目（家长）
export const deleteCheckinItem = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'parent') {
      return res.status(403).json({
        success: false,
        message: '只有家长可以删除打卡项目'
      });
    }

    const { id } = req.params;

    // 验证项目是否属于该家长
    const items: any = await query(
      'SELECT id FROM checkin_items WHERE id = ? AND parent_id = ?',
      [id, req.user.userId]
    );

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(404).json({
        success: false,
        message: '打卡项目不存在或无权限'
      });
    }

    await query('DELETE FROM checkin_items WHERE id = ?', [id]);

    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    console.error('删除打卡项目错误:', error);
    res.status(500).json({
      success: false,
      message: '删除打卡项目失败'
    });
  }
};

// 获取学生列表（家长）
export const getStudents = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'parent') {
      return res.status(403).json({
        success: false,
        message: '只有家长可以查看学生列表'
      });
    }

    const students: any = await query(
      `SELECT u.id, u.username, u.real_name, u.email
       FROM users u
       JOIN parent_student ps ON u.id = ps.student_id
       WHERE ps.parent_id = ?`,
      [req.user.userId]
    );

    res.json({
      success: true,
      data: students
    });
  } catch (error) {
    console.error('获取学生列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取学生列表失败'
    });
  }
};
