import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';
import path from 'path';

let sqlite: any;

// Next.js statically evaluates routes at build time. We don't want to instantiate better-sqlite3
if (process.env.npm_lifecycle_event === 'build' || process.env.NEXT_PHASE === 'phase-production-build') {
  // Pass a dummy object so TypeScript/Drizzle doesn't crash during build's static analysis
  sqlite = {};
} else {
  // Only import and initialize real database connection at runtime
  const Database = require('better-sqlite3');
  const DATA_DIR = process.env.DATA_DIR || process.cwd();
  sqlite = new Database(path.join(DATA_DIR, './data/db.sqlite'));
}

const db = drizzle(sqlite, {
  schema: schema,
});

export default db;
