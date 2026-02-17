# 多阶段构建 - 构建阶段
# 使用 slim 版本替代 alpine，兼容性更好
FROM node:18-slim AS builder

WORKDIR /app

# 复制依赖文件
COPY backend/package*.json ./
COPY backend/tsconfig.json ./

# 安装所有依赖（包括devDependencies用于构建）
RUN npm ci

# 复制源代码
COPY backend/src ./src

# 构建TypeScript
RUN npm run build

# 生产阶段
FROM node:18-slim

WORKDIR /app

# 复制依赖文件
COPY backend/package*.json ./

# 只安装生产依赖
RUN npm ci --only=production

# 从构建阶段复制编译后的代码
COPY --from=builder /app/dist ./dist

# 创建数据目录和上传目录
RUN mkdir -p /app/data /app/uploads/avatars

# 复制数据库初始化文件
COPY database ./database

# 设置环境变量
ENV NODE_ENV=production
ENV PORT=3000
ENV DB_PATH=/app/data/homework_checkin.db

# 暴露端口
EXPOSE 3000

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# 启动应用
CMD ["node", "dist/app.js"]
