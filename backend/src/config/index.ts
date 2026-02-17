import dotenv from 'dotenv';

dotenv.config();

interface Config {
  port: number | string;
  db: {
    path: string;
  };
  jwt: {
    secret: string;
    expiresIn: string;
  };
  upload: {
    maxSize: number;
    allowedTypes: string[];
  };
}

export const config: Config = {
  port: process.env.PORT || 3000,

  // 数据库配置
  db: {
    path: process.env.DB_PATH || 'homework_checkin.db'
  },

  // JWT配置
  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  },

  // 文件上传配置
  upload: {
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'application/msword']
  }
};
