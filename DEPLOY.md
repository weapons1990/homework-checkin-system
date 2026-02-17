# 飞牛NAS部署指南

## 部署包信息
- 文件: `homework-checkin-system.tar.gz` (70KB)
- 位置: `D:\homework-checkin-system.tar.gz`

## 部署步骤

### 1. 上传到NAS
通过NAS Web界面或SCP上传压缩包:
```bash
scp /d/homework-checkin-system.tar.gz admin@your-nas-ip:/volume1/docker/
```

### 2. SSH登录NAS并解压
```bash
ssh admin@your-nas-ip
cd /volume1/docker
tar -xzf homework-checkin-system.tar.gz
cd homework-checkin-system
```

### 3. 检查配置
查看并确认JWT密钥已设置:
```bash
cat .env
```

### 4. 构建并启动服务
```bash
# 构建镜像
docker compose build

# 启动服务
docker compose up -d

# 查看状态
docker compose ps

# 查看日志
docker compose logs -f
```

### 5. 访问系统
浏览器访问: `http://your-nas-ip:8080`

## 常用命令

### 查看日志
```bash
docker compose logs -f backend
docker compose logs -f frontend
```

### 重启服务
```bash
docker compose restart
```

### 停止服务
```bash
docker compose down
```

### 更新部署
```bash
docker compose down
docker compose build
docker compose up -d
```

## 数据备份

### 备份数据库
```bash
docker run --rm \
  -v homework-checkin-system_backend-data:/data \
  -v /volume1/backup:/backup \
  alpine tar czf /backup/database-$(date +%Y%m%d).tar.gz -C /data .
```

### 备份上传文件
```bash
docker run --rm \
  -v homework-checkin-system_backend-uploads:/uploads \
  -v /volume1/backup:/backup \
  alpine tar czf /backup/uploads-$(date +%Y%m%d).tar.gz -C /uploads .
```

## 故障排查

### 检查容器状态
```bash
docker compose ps
docker ps -a
```

### 检查端口占用
```bash
netstat -tulpn | grep 8080
```

### 进入容器调试
```bash
docker exec -it homework-backend sh
docker exec -it homework-frontend sh
```

### 查看数据卷
```bash
docker volume ls | grep homework
docker volume inspect homework-checkin-system_backend-data
```

## 安全建议
1. 修改.env中的JWT_SECRET为更强的密钥
2. 配置NAS防火墙规则
3. 启用HTTPS访问
4. 定期备份数据
