import express from 'express';
import cors from 'cors';
import { config } from './config';
import { initDB } from './utils/db';
import { errorHandler } from './middleware/errorHandler';

// 导入路由
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import checkinItemRoutes from './routes/checkinItems';
import checkinRecordRoutes from './routes/checkinRecords';

const app = express();

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件
app.use('/uploads', express.static('uploads'));

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: '服务运行正常' });
});

// API路由
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/checkin-items', checkinItemRoutes);
app.use('/api/checkin-records', checkinRecordRoutes);

// 错误处理
app.use(errorHandler);

// 启动服务器
const startServer = async () => {
  try {
    // 初始化数据库
    await initDB();
    console.log('✓ 数据库连接成功');

    // 启动服务器
    app.listen(config.port, () => {
      console.log(`✓ 服务器运行在 http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error('启动失败:', error);
    process.exit(1);
  }
};

startServer();

export default app;
