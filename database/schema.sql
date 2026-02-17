-- SQLite数据库结构 - 日常打卡系统

-- 用户表
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  email TEXT UNIQUE,
  role TEXT NOT NULL CHECK(role IN ('student', 'parent')),
  real_name TEXT,
  phone TEXT,
  avatar TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_role ON users(role);

-- 家长学生关联表
CREATE TABLE IF NOT EXISTS parent_student (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  parent_id INTEGER NOT NULL,
  student_id INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parent_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(parent_id, student_id)
);

CREATE INDEX idx_parent_student_parent ON parent_student(parent_id);
CREATE INDEX idx_parent_student_student ON parent_student(student_id);

-- 打卡项目表
CREATE TABLE IF NOT EXISTS checkin_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  points INTEGER DEFAULT 1,
  group_name TEXT DEFAULT '其他',
  suggested_minutes INTEGER DEFAULT 0,
  parent_id INTEGER NOT NULL,
  student_id INTEGER NOT NULL,
  is_active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parent_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_checkin_items_parent ON checkin_items(parent_id);
CREATE INDEX idx_checkin_items_student ON checkin_items(student_id);
CREATE INDEX idx_checkin_items_active ON checkin_items(is_active);

-- 打卡记录表
CREATE TABLE IF NOT EXISTS checkin_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id INTEGER NOT NULL,
  student_id INTEGER NOT NULL,
  checkin_date DATE NOT NULL,
  status TEXT DEFAULT 'unchecked' CHECK(status IN ('checked', 'unchecked')),
  actual_minutes INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (item_id) REFERENCES checkin_items(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(item_id, student_id, checkin_date)
);

CREATE INDEX idx_checkin_records_item ON checkin_records(item_id);
CREATE INDEX idx_checkin_records_student ON checkin_records(student_id);
CREATE INDEX idx_checkin_records_date ON checkin_records(checkin_date);
CREATE INDEX idx_checkin_records_status ON checkin_records(status);
