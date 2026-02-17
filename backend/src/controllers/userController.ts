import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../utils/db';
import path from 'path';
import fs from 'fs';

// 获取当前用户信息
export const getCurrentUser = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '未认证'
      });
    }

    const userId = req.user.userId;

    const users: any = await query(
      'SELECT id, username, email, role, real_name, phone, avatar, created_at FROM users WHERE id = ?',
      [userId]
    );

    if (!Array.isArray(users) || users.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    res.json({
      success: true,
      data: users[0]
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({
      success: false,
      message: '获取用户信息失败'
    });
  }
};

// 更新用户资料
export const updateProfile = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '未认证'
      });
    }

    const userId = req.user.userId;
    const { username, real_name, phone, email } = req.body;

    // 验证必填字段
    if (!real_name) {
      return res.status(400).json({
        success: false,
        message: '真实姓名为必填项'
      });
    }

    // 如果修改了用户名，检查用户名是否已存在
    if (username) {
      const existingUser: any = await query(
        'SELECT id FROM users WHERE username = ? AND id != ?',
        [username, userId]
      );

      if (Array.isArray(existingUser) && existingUser.length > 0) {
        return res.status(400).json({
          success: false,
          message: '用户名已存在'
        });
      }

      // 更新用户信息（包含用户名）
      await query(
        'UPDATE users SET username = ?, real_name = ?, phone = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [username, real_name, phone || null, email || null, userId]
      );
    } else {
      // 更新用户信息（不包含用户名）
      await query(
        'UPDATE users SET real_name = ?, phone = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [real_name, phone || null, email || null, userId]
      );
    }

    // 获取更新后的用户信息
    const users: any = await query(
      'SELECT id, username, email, role, real_name, phone, avatar, created_at FROM users WHERE id = ?',
      [userId]
    );

    res.json({
      success: true,
      message: '资料更新成功',
      data: users[0]
    });
  } catch (error) {
    console.error('更新用户资料错误:', error);
    res.status(500).json({
      success: false,
      message: '更新资料失败'
    });
  }
};

// 修改密码
export const changePassword = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '未认证'
      });
    }

    const userId = req.user.userId;
    const { old_password, new_password } = req.body;

    // 验证必填字段
    if (!old_password || !new_password) {
      return res.status(400).json({
        success: false,
        message: '旧密码和新密码为必填项'
      });
    }

    // 验证新密码长度
    if (new_password.length < 6) {
      return res.status(400).json({
        success: false,
        message: '新密码长度不能少于6位'
      });
    }

    // 获取用户当前密码
    const users: any = await query(
      'SELECT password FROM users WHERE id = ?',
      [userId]
    );

    if (!Array.isArray(users) || users.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    // 验证旧密码
    const isPasswordValid = await bcrypt.compare(old_password, users[0].password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: '旧密码不正确'
      });
    }

    // 加密新密码
    const hashedPassword = await bcrypt.hash(new_password, 10);

    // 更新密码
    await query(
      'UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [hashedPassword, userId]
    );

    res.json({
      success: true,
      message: '密码修改成功'
    });
  } catch (error) {
    console.error('修改密码错误:', error);
    res.status(500).json({
      success: false,
      message: '修改密码失败'
    });
  }
};

// 上传头像
export const uploadAvatar = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '未认证'
      });
    }

    const userId = req.user.userId;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: '请选择要上传的图片'
      });
    }

    // 获取用户当前头像
    const users: any = await query(
      'SELECT avatar FROM users WHERE id = ?',
      [userId]
    );

    // 删除旧头像文件（如果存在且不是默认头像）
    if (users[0]?.avatar && !users[0].avatar.includes('default')) {
      const oldAvatarPath = path.join(process.cwd(), users[0].avatar);
      if (fs.existsSync(oldAvatarPath)) {
        fs.unlinkSync(oldAvatarPath);
      }
    }

    // 构建新头像URL
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    // 更新用户头像
    await query(
      'UPDATE users SET avatar = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [avatarUrl, userId]
    );

    // 获取更新后的用户信息
    const updatedUsers: any = await query(
      'SELECT id, username, email, role, real_name, phone, avatar, created_at FROM users WHERE id = ?',
      [userId]
    );

    res.json({
      success: true,
      message: '头像上传成功',
      data: updatedUsers[0]
    });
  } catch (error) {
    console.error('上传头像错误:', error);
    // 如果出错，删除已上传的文件
    if (req.file) {
      const filePath = path.join(process.cwd(), 'uploads', 'avatars', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    res.status(500).json({
      success: false,
      message: '上传头像失败'
    });
  }
};

// 家长创建学生账号
export const createStudent = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '未认证'
      });
    }

    const parentId = req.user.userId;
    const parentRole = req.user.role;

    // 验证权限：只有家长可以创建学生
    if (parentRole !== 'parent') {
      return res.status(403).json({
        success: false,
        message: '只有家长可以创建学生账号'
      });
    }

    const { username, password, real_name, phone } = req.body;

    // 验证必填字段
    if (!username || !password || !real_name) {
      return res.status(400).json({
        success: false,
        message: '用户名、密码和真实姓名为必填项'
      });
    }

    // 验证密码长度
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: '密码长度不能少于6位'
      });
    }

    // 检查用户名是否已存在
    const existingUser: any = await query(
      'SELECT id FROM users WHERE username = ?',
      [username]
    );

    if (Array.isArray(existingUser) && existingUser.length > 0) {
      return res.status(400).json({
        success: false,
        message: '用户名已存在'
      });
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建学生账号
    const result: any = await query(
      'INSERT INTO users (username, password, role, real_name, phone) VALUES (?, ?, ?, ?, ?)',
      [username, hashedPassword, 'student', real_name, phone || null]
    );

    const studentId = result.lastInsertRowid;

    // 创建家长-学生关联
    await query(
      'INSERT INTO parent_student (parent_id, student_id) VALUES (?, ?)',
      [parentId, studentId]
    );

    res.status(201).json({
      success: true,
      message: '学生账号创建成功',
      data: {
        id: studentId,
        username,
        real_name,
        role: 'student'
      }
    });
  } catch (error) {
    console.error('创建学生账号错误:', error);
    res.status(500).json({
      success: false,
      message: '创建学生账号失败'
    });
  }
};

// 关联现有学生到家长
export const linkStudent = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '未认证'
      });
    }

    const parentId = req.user.userId;
    const parentRole = req.user.role;

    // 验证权限：只有家长可以关联学生
    if (parentRole !== 'parent') {
      return res.status(403).json({
        success: false,
        message: '只有家长可以关联学生'
      });
    }

    const { student_id, username } = req.body;

    if (!student_id && !username) {
      return res.status(400).json({
        success: false,
        message: '请提供学生ID或用户名'
      });
    }

    let studentId = student_id;

    // 如果提供了用户名，先查找学生ID
    if (username && !student_id) {
      const students: any = await query(
        'SELECT id, role FROM users WHERE username = ?',
        [username]
      );

      if (!Array.isArray(students) || students.length === 0) {
        return res.status(404).json({
          success: false,
          message: '找不到该用户名的学生'
        });
      }

      if (students[0].role !== 'student') {
        return res.status(400).json({
          success: false,
          message: '该用户不是学生'
        });
      }

      studentId = students[0].id;
    } else {
      // 验证学生是否存在
      const students: any = await query(
        'SELECT id, role FROM users WHERE id = ?',
        [studentId]
      );

      if (!Array.isArray(students) || students.length === 0) {
        return res.status(404).json({
          success: false,
          message: '学生不存在'
        });
      }

      if (students[0].role !== 'student') {
        return res.status(400).json({
          success: false,
          message: '该用户不是学生'
        });
      }
    }

    // 检查是否已经关联
    const existing: any = await query(
      'SELECT id FROM parent_student WHERE parent_id = ? AND student_id = ?',
      [parentId, studentId]
    );

    if (Array.isArray(existing) && existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: '该学生已经关联到您的账号'
      });
    }

    // 创建关联
    await query(
      'INSERT INTO parent_student (parent_id, student_id) VALUES (?, ?)',
      [parentId, studentId]
    );

    res.json({
      success: true,
      message: '学生关联成功'
    });
  } catch (error) {
    console.error('关联学生错误:', error);
    res.status(500).json({
      success: false,
      message: '关联学生失败'
    });
  }
};
