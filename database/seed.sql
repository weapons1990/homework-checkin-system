-- SQLite测试数据 - 日常打卡系统

-- 清空现有数据
DELETE FROM checkin_records;
DELETE FROM checkin_items;
DELETE FROM parent_student;
DELETE FROM users;

-- 插入用户数据
-- 密码都是 123456 (bcrypt加密后)
INSERT INTO users (username, password, email, role, real_name, phone) VALUES
-- 家长
('parent1', '$2b$10$Ow8mUdIvowi7S/KXPeZHlu9oeLsC48WAei2s3VwsrNBx2SwoXYQdW', 'parent1@example.com', 'parent', '王先生', '13800000001'),
('parent2', '$2b$10$Ow8mUdIvowi7S/KXPeZHlu9oeLsC48WAei2s3VwsrNBx2SwoXYQdW', 'parent2@example.com', 'parent', '李女士', '13800000002'),

-- 学生
('student1', '$2b$10$Ow8mUdIvowi7S/KXPeZHlu9oeLsC48WAei2s3VwsrNBx2SwoXYQdW', 'student1@example.com', 'student', '王小明', '13800000011'),
('student2', '$2b$10$Ow8mUdIvowi7S/KXPeZHlu9oeLsC48WAei2s3VwsrNBx2SwoXYQdW', 'student2@example.com', 'student', '李小红', '13800000012'),
('student3', '$2b$10$Ow8mUdIvowi7S/KXPeZHlu9oeLsC48WAei2s3VwsrNBx2SwoXYQdW', 'student3@example.com', 'student', '张小刚', '13800000013');

-- 插入家长学生关联
INSERT INTO parent_student (parent_id, student_id) VALUES
(1, 3), -- 王先生是王小明的家长
(2, 4), -- 李女士是李小红的家长
(1, 5); -- 王先生也是张小刚的家长

-- 插入打卡项目（王小明的打卡项目）
INSERT INTO checkin_items (title, description, points, group_name, suggested_minutes, parent_id, student_id, is_active) VALUES
('早起', '每天7点前起床', 5, '生活习惯', 5, 1, 3, 1),
('读书', '每天阅读30分钟', 10, '学习', 30, 1, 3, 1),
('运动', '每天运动1小时', 10, '运动健康', 60, 1, 3, 1),
('写作业', '按时完成作业', 15, '学习', 90, 1, 3, 1),
('整理房间', '保持房间整洁', 5, '生活习惯', 15, 1, 3, 1);

-- 插入打卡项目（李小红的打卡项目）
INSERT INTO checkin_items (title, description, points, group_name, suggested_minutes, parent_id, student_id, is_active) VALUES
('早起', '每天7点前起床', 5, '生活习惯', 5, 2, 4, 1),
('练琴', '每天练琴1小时', 15, '兴趣爱好', 60, 2, 4, 1),
('背单词', '每天背20个单词', 10, '学习', 20, 2, 4, 1),
('写日记', '每天写日记', 8, '生活习惯', 15, 2, 4, 1);

-- 插入打卡项目（张小刚的打卡项目）
INSERT INTO checkin_items (title, description, points, group_name, suggested_minutes, parent_id, student_id, is_active) VALUES
('早起', '每天7点前起床', 5, '生活习惯', 5, 1, 5, 1),
('跑步', '每天跑步30分钟', 10, '运动健康', 30, 1, 5, 1),
('做家务', '帮助家长做家务', 8, '生活习惯', 20, 1, 5, 1);

-- 插入一些打卡记录（最近7天的记录）
-- 王小明的打卡记录
INSERT INTO checkin_records (item_id, student_id, checkin_date, status, actual_minutes) VALUES
-- 今天
(1, 3, date('now'), 'checked', 5),
(2, 3, date('now'), 'checked', 35),
(3, 3, date('now'), 'unchecked', 0),
-- 昨天
(1, 3, date('now', '-1 day'), 'checked', 5),
(2, 3, date('now', '-1 day'), 'checked', 30),
(3, 3, date('now', '-1 day'), 'checked', 65),
(4, 3, date('now', '-1 day'), 'checked', 85),
-- 前天
(1, 3, date('now', '-2 days'), 'checked', 5),
(2, 3, date('now', '-2 days'), 'unchecked', 0),
(3, 3, date('now', '-2 days'), 'checked', 60);

-- 李小红的打卡记录
INSERT INTO checkin_records (item_id, student_id, checkin_date, status, actual_minutes) VALUES
-- 今天
(6, 4, date('now'), 'checked', 5),
(7, 4, date('now'), 'checked', 65),
-- 昨天
(6, 4, date('now', '-1 day'), 'checked', 5),
(7, 4, date('now', '-1 day'), 'checked', 60),
(8, 4, date('now', '-1 day'), 'checked', 22);
