import { Request, Response } from 'express';
import { query } from '../utils/db';

// 获取打卡记录（按日期范围）
export const getCheckinRecords = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '未认证'
      });
    }

    const { start_date, end_date, student_id } = req.query;
    const { role, userId } = req.user;

    // 类型转换
    const startDate = start_date as string | undefined;
    const endDate = end_date as string | undefined;

    let targetStudentId = userId;

    // 如果是家长，可以查看指定学生的记录
    if (role === 'parent' && student_id) {
      // 验证学生是否属于该家长
      const relation: any = await query(
        'SELECT id FROM parent_student WHERE parent_id = ? AND student_id = ?',
        [userId, student_id]
      );

      if (!Array.isArray(relation) || relation.length === 0) {
        return res.status(403).json({
          success: false,
          message: '无权查看该学生的打卡记录'
        });
      }

      targetStudentId = parseInt(student_id as string);
    } else if (role !== 'student') {
      return res.status(403).json({
        success: false,
        message: '无权限'
      });
    }

    // 构建查询条件
    let sql = `
      SELECT cr.*, ci.title, ci.points
      FROM checkin_records cr
      JOIN checkin_items ci ON cr.item_id = ci.id
      WHERE cr.student_id = ?
    `;
    const params: any[] = [targetStudentId];

    if (startDate) {
      sql += ' AND cr.checkin_date >= ?';
      params.push(startDate);
    }

    if (endDate) {
      sql += ' AND cr.checkin_date <= ?';
      params.push(endDate);
    }

    sql += ' ORDER BY cr.checkin_date DESC, ci.id';

    const records: any = await query(sql, params);

    res.json({
      success: true,
      data: records
    });
  } catch (error) {
    console.error('获取打卡记录错误:', error);
    res.status(500).json({
      success: false,
      message: '获取打卡记录失败'
    });
  }
};

// 切换打卡状态（学生）
export const toggleCheckin = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: '只有学生可以打卡'
      });
    }

    const { item_id, checkin_date, actual_minutes } = req.body;

    if (!item_id || !checkin_date) {
      return res.status(400).json({
        success: false,
        message: '打卡项目ID和日期为必填项'
      });
    }

    // 验证打卡项目是否属于该学生
    const items: any = await query(
      'SELECT id FROM checkin_items WHERE id = ? AND student_id = ? AND is_active = 1',
      [item_id, req.user.userId]
    );

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(404).json({
        success: false,
        message: '打卡项目不存在或已禁用'
      });
    }

    // 查询是否已有记录
    const existing: any = await query(
      'SELECT id, status FROM checkin_records WHERE item_id = ? AND student_id = ? AND checkin_date = ?',
      [item_id, req.user.userId, checkin_date]
    );

    if (Array.isArray(existing) && existing.length > 0) {
      // 已有记录，切换状态
      const newStatus = existing[0].status === 'checked' ? 'unchecked' : 'checked';
      const minutes = newStatus === 'checked' ? (actual_minutes || 0) : 0;
      await query(
        'UPDATE checkin_records SET status = ?, actual_minutes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [newStatus, minutes, existing[0].id]
      );

      res.json({
        success: true,
        message: '打卡状态已更新',
        data: {
          status: newStatus,
          actual_minutes: minutes
        }
      });
    } else {
      // 没有记录，创建新记录（默认为checked）
      const result: any = await query(
        'INSERT INTO checkin_records (item_id, student_id, checkin_date, status, actual_minutes) VALUES (?, ?, ?, ?, ?)',
        [item_id, req.user.userId, checkin_date, 'checked', actual_minutes || 0]
      );

      res.status(201).json({
        success: true,
        message: '打卡成功',
        data: {
          id: result.lastInsertRowid,
          status: 'checked',
          actual_minutes: actual_minutes || 0
        }
      });
    }
  } catch (error) {
    console.error('打卡错误:', error);
    res.status(500).json({
      success: false,
      message: '打卡失败'
    });
  }
};

// 获取打卡统计
export const getCheckinStats = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '未认证'
      });
    }

    const { start_date, end_date, student_id } = req.query;
    const { role, userId } = req.user;

    // 类型转换
    const startDate = start_date as string | undefined;
    const endDate = end_date as string | undefined;

    let targetStudentId = userId;

    // 如果是家长，可以查看指定学生的统计
    if (role === 'parent' && student_id) {
      const relation: any = await query(
        'SELECT id FROM parent_student WHERE parent_id = ? AND student_id = ?',
        [userId, student_id]
      );

      if (!Array.isArray(relation) || relation.length === 0) {
        return res.status(403).json({
          success: false,
          message: '无权查看该学生的统计'
        });
      }

      targetStudentId = parseInt(student_id as string);
    } else if (role !== 'student') {
      return res.status(403).json({
        success: false,
        message: '无权限'
      });
    }

    // 计算总积分
    let sql = `
      SELECT SUM(ci.points) as total_points
      FROM checkin_records cr
      JOIN checkin_items ci ON cr.item_id = ci.id
      WHERE cr.student_id = ? AND cr.status = 'checked'
    `;
    const params: any[] = [targetStudentId];

    if (startDate) {
      sql += ' AND cr.checkin_date >= ?';
      params.push(startDate);
    }

    if (endDate) {
      sql += ' AND cr.checkin_date <= ?';
      params.push(endDate);
    }

    const pointsResult: any = await query(sql, params);
    const totalPoints = pointsResult[0]?.total_points || 0;

    // 计算打卡次数
    const countSql = `
      SELECT COUNT(*) as total_checkins
      FROM checkin_records
      WHERE student_id = ? AND status = 'checked'
      ${startDate ? 'AND checkin_date >= ?' : ''}
      ${endDate ? 'AND checkin_date <= ?' : ''}
    `;
    const countResult: any = await query(countSql, params);
    const totalCheckins = countResult[0]?.total_checkins || 0;

    // 按项目统计
    const itemStatsSql = `
      SELECT
        ci.id,
        ci.title,
        ci.points,
        COUNT(CASE WHEN cr.status = 'checked' THEN 1 END) as checked_count,
        SUM(CASE WHEN cr.status = 'checked' THEN ci.points ELSE 0 END) as earned_points
      FROM checkin_items ci
      LEFT JOIN checkin_records cr ON ci.id = cr.item_id
        AND cr.student_id = ?
        ${startDate ? 'AND cr.checkin_date >= ?' : ''}
        ${endDate ? 'AND cr.checkin_date <= ?' : ''}
      WHERE ci.student_id = ? AND ci.is_active = 1
      GROUP BY ci.id, ci.title, ci.points
      ORDER BY ci.id
    `;
    const itemStatsParams: any[] = [targetStudentId];
    if (startDate) itemStatsParams.push(startDate);
    if (endDate) itemStatsParams.push(endDate);
    itemStatsParams.push(targetStudentId);

    const itemStats: any = await query(itemStatsSql, itemStatsParams);

    res.json({
      success: true,
      data: {
        total_points: totalPoints,
        total_checkins: totalCheckins,
        item_stats: itemStats
      }
    });
  } catch (error) {
    console.error('获取打卡统计错误:', error);
    res.status(500).json({
      success: false,
      message: '获取打卡统计失败'
    });
  }
};

// 获取打卡表格数据（用于表格界面）
export const getCheckinTable = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: '只有学生可以查看打卡表格'
      });
    }

    const { start_date, end_date } = req.query;

    // 类型转换
    const startDate = start_date as string | undefined;
    const endDate = end_date as string | undefined;

    // 获取学生的所有活跃打卡项目
    const items: any = await query(
      'SELECT id, title, description, points, group_name, suggested_minutes FROM checkin_items WHERE student_id = ? AND is_active = 1 ORDER BY group_name, id',
      [req.user.userId]
    );

    // 获取指定日期范围的打卡记录
    let recordsSql = `
      SELECT item_id, checkin_date, status, actual_minutes
      FROM checkin_records
      WHERE student_id = ?
    `;
    const params: any[] = [req.user.userId];

    if (startDate) {
      recordsSql += ' AND checkin_date >= ?';
      params.push(startDate);
    }

    if (endDate) {
      recordsSql += ' AND checkin_date <= ?';
      params.push(endDate);
    }

    const records: any = await query(recordsSql, params);

    // 将记录转换为 Map 结构，方便前端查询
    const recordsMap: any = {};
    records.forEach((record: any) => {
      const key = `${record.item_id}_${record.checkin_date}`;
      recordsMap[key] = {
        status: record.status,
        actual_minutes: record.actual_minutes || 0
      };
    });

    res.json({
      success: true,
      data: {
        items,
        records: recordsMap
      }
    });
  } catch (error) {
    console.error('获取打卡表格错误:', error);
    res.status(500).json({
      success: false,
      message: '获取打卡表格失败'
    });
  }
};
