import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../utils/db';
import { generateToken } from '../utils/jwt';

// 用户注册
export const register = async (req: Request, res: Response) => {
  try {
    const { username, password, email, role, real_name, phone } = req.body;

    // 验证必填字段
    if (!username || !password || !role) {
      return res.status(400).json({
        success: false,
        message: '用户名、密码和角色为必填项'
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

    // 插入新用户
    const result: any = await query(
      'INSERT INTO users (username, password, email, role, real_name, phone) VALUES (?, ?, ?, ?, ?, ?)',
      [username, hashedPassword, email, role, real_name, phone]
    );

    res.status(201).json({
      success: true,
      message: '注册成功',
      data: {
        userId: result.insertId,
        username,
        role
      }
    });
  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json({
      success: false,
      message: '注册失败'
    });
  }
};

// 用户登录
export const login = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    // 验证必填字段
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: '用户名和密码为必填项'
      });
    }

    // 查询用户
    const users: any = await query(
      'SELECT id, username, password, role, real_name, email, phone, avatar FROM users WHERE username = ?',
      [username]
    );

    if (!Array.isArray(users) || users.length === 0) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }

    const user = users[0];

    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }

    // 生成JWT token
    const token = generateToken({
      userId: user.id,
      username: user.username,
      role: user.role
    });

    res.json({
      success: true,
      message: '登录成功',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
          real_name: user.real_name,
          email: user.email,
          phone: user.phone,
          avatar: user.avatar
        }
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({
      success: false,
      message: '登录失败'
    });
  }
};

// 获取当前用户信息
export const getCurrentUser = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '未认证'
      });
    }

    const users: any = await query(
      'SELECT id, username, role, real_name, email, phone, avatar FROM users WHERE id = ?',
      [req.user.userId]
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
