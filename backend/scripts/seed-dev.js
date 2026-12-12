/**
 * run schema.sql then data.sql against the dev database (from .env)
 * usage: from repo root: node backend/scripts/seed-dev.js
 *    or from backend: node scripts/seed-dev.js
 */
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import pg from 'pg';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, '..');
dotenv.config({path: path.join(backendRoot, '.env')});

const pool = new pg.Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: process.env.POSTGRES_PORT || 5432,
  database: process.env.POSTGRES_DB,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
});

const sqlDir = path.join(backendRoot, 'sql');

async function runFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/);
  let statement = '';
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('--')) {
      statement += ' ' + line + '\n';
      if (trimmed.endsWith(';')) {
        await pool.query(statement);
        statement = '';
      }
    }
  }
}

async function main() {
  await runFile(path.join(sqlDir, 'schema.sql'));
  await runFile(path.join(sqlDir, 'data.sql'));
  await pool.end();
  console.log('Dev database reset and seeded.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
