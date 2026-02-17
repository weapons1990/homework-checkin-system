# 多阶段构建 - 构建阶段
# 使用 slim 版本替代 alpine，兼容性更好
FROM node:18-slim AS builder

WORKDIR /app

# 复制依赖文件
COPY package*.json ./

# 安装依赖
RUN npm ci

# 复制源代码和配置文件
COPY . .

# 构建生产版本
RUN npm run build

# 生产阶段 - Nginx
# 使用 latest 版本（NAS上已有缓存）
FROM nginx:latest

# 复制构建产物到nginx目录
COPY --from=builder /app/dist /usr/share/nginx/html

# 复制nginx配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 暴露端口
EXPOSE 80

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s \
  CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1

# 启动nginx
CMD ["nginx", "-g", "daemon off;"]
