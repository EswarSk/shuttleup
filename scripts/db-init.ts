import fs from 'node:fs';
import path from 'node:path';

import Database from 'better-sqlite3';

const dbPath = process.env.DATABASE_URL ?? './local.db';
const migrationDir = path.resolve(process.cwd(), 'drizzle');

function ensureParentDir(filePath: string) {
  const parent = path.dirname(filePath);
  fs.mkdirSync(parent, { recursive: true });
}

function readMigrationFiles(): string[] {
  if (!fs.existsSync(migrationDir)) {
    throw new Error(`Migration directory not found: ${migrationDir}`);
  }

  return fs
    .readdirSync(migrationDir)
    .filter((file) => file.endsWith('.sql'))
    .sort();
}

function main() {
  ensureParentDir(dbPath);

  const sqlite = new Database(dbPath);
  sqlite.pragma('foreign_keys = ON');

  const migrationFiles = readMigrationFiles();

  for (const file of migrationFiles) {
    const sql = fs.readFileSync(path.join(migrationDir, file), 'utf8');
    sqlite.exec(sql);
  }

  sqlite.close();
  console.log(`Initialized database at ${dbPath}`);
}

main();
