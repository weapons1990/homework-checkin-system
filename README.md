# 学生作业打卡系统

一个完整的学生作业管理和打卡系统，支持教师发布作业、学生提交作业、统计分析等功能。

## 功能特性

### 核心功能
- ✅ 用户认证（注册、登录、JWT）
- ✅ 作业发布和管理（教师）
- ✅ 作业提交和打卡（学生）
- ✅ 统计报表（打卡率、完成情况）
- ✅ 多角色支持（学生、教师、管理员、家长）

### 用户角色
- **学生**：查看作业、提交作业、查看提交历史
- **教师**：发布作业、查看提交、统计分析
- **管理员**：用户管理、班级管理（待开发）
- **家长**：查看孩子作业情况（待开发）

## 技术栈

### 前端
- Vue 3.5
- TypeScript
- Vite 6.0
- Element Plus 2.9
- Vue Router 4.5
- Pinia 2.3
- Axios 1.7

### 后端
- Node.js
- Express
- TypeScript
- SQLite (sql.js)
- JWT
- Bcrypt

## 项目结构

```
homework-checkin-system/
├── frontend/                 # 前端项目
│   ├── src/
│   │   ├── views/           # 页面组件
│   │   ├── components/      # 公共组件
│   │   ├── api/             # API接口
│   │   ├── store/           # 状态管理
│   │   ├── router/          # 路由配置
│   │   └── utils/           # 工具函数
│   └── package.json
│
├── backend/                  # 后端项目
│   ├── src/
│   │   ├── controllers/     # 控制器
│   │   ├── models/          # 数据模型
│   │   ├── routes/          # 路由
│   │   ├── middleware/      # 中间件
│   │   ├── services/        # 业务逻辑
│   │   └── utils/           # 工具函数
│   └── package.json
│
└── database/                 # 数据库脚本
    ├── schema.sql           # 数据库结构
    └── seed.sql             # 初始数据
```

## 安装步骤

### 1. 环境要求
- Node.js >= 18.0

### 2. 克隆项目
```bash
cd D:\homework-checkin-system
```

### 3. 安装依赖

#### 后端
```bash
cd backend
npm install
```

#### 前端
```bash
cd frontend
npm install
```

### 4. 初始化数据库

系统使用SQLite数据库，首次运行时会自动创建数据库文件。

#### 创建数据库表结构
在后端目录下运行以下命令：

```bash
cd backend
node -e "const initSqlJs = require('sql.js'); const fs = require('fs'); initSqlJs().then(SQL => { const db = new SQL.Database(); const schema = fs.readFileSync('../database/schema.sql', 'utf8'); db.run(schema); fs.writeFileSync('homework_checkin.db', db.export()); console.log('数据库创建成功'); });"
```

或者手动导入：启动后端服务后，数据库会自动创建。然后使用SQLite客户端工具导入 `database/schema.sql` 和 `database/seed.sql`。

#### 导入测试数据
```bash
# 使用SQLite命令行工具
sqlite3 homework_checkin.db < ../database/seed.sql
```

### 5. 配置环境变量

在 `backend` 目录下创建 `.env` 文件：

```env
# 服务器配置
PORT=3000

# 数据库配置（SQLite）
DB_PATH=homework_checkin.db

# JWT配置
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d
```

## 运行方法

### 1. 启动后端服务

```bash
cd backend
npm run dev
```

后端服务将运行在 http://localhost:3000

### 2. 启动前端服务

```bash
cd frontend
npm run dev
```

前端服务将运行在 http://localhost:5173

### 3. 访问系统

打开浏览器访问：http://localhost:5173

## 测试账号

系统已预置以下测试账号（密码均为 `123456`）：

### 管理员
- 用户名：`admin`
- 角色：管理员

### 教师
- 用户名：`teacher1`
- 姓名：张老师
- 角色：教师

- 用户名：`teacher2`
- 姓名：李老师
- 角色：教师

### 学生
- 用户名：`student1`
- 姓名：王小明
- 角色：学生

- 用户名：`student2`
- 姓名：李小红
- 角色：学生

- 用户名：`student3`
- 姓名：张小刚
- 角色：学生

- 用户名：`student4`
- 姓名：刘小芳
- 角色：学生

### 家长
- 用户名：`parent1`
- 姓名：王先生
- 角色：家长

- 用户名：`parent2`
- 姓名：李女士
- 角色：家长

## 功能说明

### 教师端功能
1. **发布作业**
   - 填写作业标题、描述
   - 选择班级
   - 设置截止时间

2. **查看统计**
   - 总人数
   - 已提交人数
   - 迟交人数
   - 未提交人数
   - 提交率

3. **查看提交**
   - 查看学生提交内容
   - 查看提交时间
   - 查看提交状态

4. **管理作业**
   - 编辑作业
   - 删除作业

### 学生端功能
1. **查看作业**
   - 查看待完成作业列表
   - 查看作业详情
   - 查看截止时间

2. **提交作业**
   - 填写完成情况说明
   - 上传附件（待开发）
   - 查看提交状态

3. **查看历史**
   - 查看已提交作业
   - 查看提交时间
   - 查看提交状态（已提交/迟交）

## API接口

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 作业接口
- `GET /api/assignments` - 获取作业列表
- `GET /api/assignments/:id` - 获取作业详情
- `POST /api/assignments` - 创建作业（教师）
- `PUT /api/assignments/:id` - 更新作业（教师）
- `DELETE /api/assignments/:id` - 删除作业（教师）

### 提交接口
- `GET /api/submissions` - 获取提交列表
- `GET /api/submissions/:id` - 获取提交详情
- `POST /api/submissions` - 提交作业（学生）
- `GET /api/submissions/stats/:assignment_id` - 获取作业统计（教师）

## 注意事项

1. **安全性**
   - 生产环境请修改 JWT_SECRET
   - 使用强密码
   - 启用HTTPS

2. **数据库**
   - 定期备份数据库
   - 注意SQL注入防护

3. **文件上传**
   - 限制文件大小（默认10MB）
   - 限制文件类型
   - 定期清理过期文件

4. **性能优化**
   - 数据库索引优化
   - 前端资源压缩
   - SQLite定期优化（VACUUM）

## 开发计划

### 待开发功能
- [ ] 文件上传和预览
- [ ] 通知提醒功能
- [ ] 数据可视化图表
- [ ] 管理员用户管理
- [ ] 家长查看功能
- [ ] 作业评分功能
- [ ] 作业评论功能
- [ ] 移动端适配

## 构建部署

### 前端构建
```bash
cd frontend
npm run build
```

构建产物在 `frontend/dist` 目录。

### 后端构建
```bash
cd backend
npm run build
```

构建产物在 `backend/dist` 目录。

### 生产环境运行
```bash
cd backend
npm start
```

## 许可证

MIT License

## 联系方式

如有问题或建议，请提交Issue。
