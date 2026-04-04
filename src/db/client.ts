import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';

import * as schema from '@/db/schema';

const sqlitePath = process.env.DATABASE_URL ?? './local.db';

export const sqlite = new Database(sqlitePath);
export const db = drizzle(sqlite, { schema });
