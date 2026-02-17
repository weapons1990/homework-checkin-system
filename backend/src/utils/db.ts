import initSqlJs, { Database } from 'sql.js';
import { config } from '../config';
import fs from 'fs';
import path from 'path';

let db: Database;
let SQL: any;

export const initDB = async () => {
  // 初始化sql.js
  SQL = await initSqlJs();

  // 如果是绝对路径直接使用，否则拼接
  const dbPath = path.isAbsolute(config.db.path)
    ? config.db.path
    : path.join(process.cwd(), config.db.path);
  let isNewDB = false;

  // 如果数据库文件存在，加载它
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    // 创建新数据库
    db = new SQL.Database();
    isNewDB = true;
  }

  // 启用外键约束
  db.run('PRAGMA foreign_keys = ON');

  // 检查数据库是否为空（没有表）
  const tables = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name='users'");
  const hasUsers = tables.length > 0 && tables[0].values.length > 0;

  // 如果是新数据库或没有users表，初始化表结构和数据
  if (isNewDB || !hasUsers) {
    console.log('初始化数据库表结构...');

    // 读取并执行schema.sql
    // 尝试多个可能的路径
    const possibleSchemaPaths = [
      path.join(process.cwd(), '..', 'database', 'schema.sql'),  // 开发环境
      path.join(process.cwd(), 'database', 'schema.sql'),        // Docker环境
      path.join(__dirname, '..', '..', 'database', 'schema.sql') // 备用路径
    ];
    const schemaPath = possibleSchemaPaths.find(p => fs.existsSync(p));
    if (schemaPath) {
      const schema = fs.readFileSync(schemaPath, 'utf8');
      db.exec(schema);
      console.log('✓ 表结构创建成功');
    } else {
      console.warn('警告: 未找到 schema.sql 文件');
    }

    // 读取并执行seed.sql
    // 尝试多个可能的路径
    const possibleSeedPaths = [
      path.join(process.cwd(), '..', 'database', 'seed.sql'),  // 开发环境
      path.join(process.cwd(), 'database', 'seed.sql'),        // Docker环境
      path.join(__dirname, '..', '..', 'database', 'seed.sql') // 备用路径
    ];
    const seedPath = possibleSeedPaths.find(p => fs.existsSync(p));
    if (seedPath) {
      const seed = fs.readFileSync(seedPath, 'utf8');
      db.exec(seed);
      console.log('✓ 测试数据导入成功');
    } else {
      console.warn('警告: 未找到 seed.sql 文件');
    }

    // 保存数据库
    saveDB();
  }

  console.log('SQLite数据库已连接');
  return db;
};

export const getDB = () => {
  if (!db) {
    throw new Error('数据库未初始化，请先调用 initDB()');
  }
  return db;
};

export const saveDB = () => {
  // 如果是绝对路径直接使用，否则拼接
  const dbPath = path.isAbsolute(config.db.path)
    ? config.db.path
    : path.join(process.cwd(), config.db.path);
  const data = db.export();
  fs.writeFileSync(dbPath, data);
};

export const query = (sql: string, params?: any[]) => {
  const database = getDB();

  try {
    // 判断是SELECT还是其他操作
    const isSelect = sql.trim().toUpperCase().startsWith('SELECT');

    if (isSelect) {
      const stmt = database.prepare(sql);
      if (params) {
        stmt.bind(params);
      }
      const results = [];
      while (stmt.step()) {
        results.push(stmt.getAsObject());
      }
      stmt.free();
      return results;
    } else {
      database.run(sql, params);
      // 保存数据库到文件
      saveDB();

      // 返回类似于better-sqlite3的结果格式
      return {
        changes: database.getRowsModified(),
        lastInsertRowid: database.exec('SELECT last_insert_rowid() as id')[0]?.values[0]?.[0] || 0
      };
    }
  } catch (error) {
    console.error('数据库查询错误:', error);
    throw error;
  }
};
