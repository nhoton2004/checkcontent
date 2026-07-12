import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { runMigrations } from './migrations.js';

dotenv.config();

const dbPath = process.env.DATABASE_PATH || './data/content_scanner.db';

// Ensure the directory exists
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);

// Configure SQLite pragmas for safety, foreign keys, and performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.pragma('busy_timeout = 5000');

// Initialize database schema
runMigrations(db);

export default db;
