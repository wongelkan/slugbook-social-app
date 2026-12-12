import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import pg from 'pg';
import dotenv from 'dotenv';

// tests always run against the separate "test" database
dotenv.config();
process.env.POSTGRES_DB = 'test';

const here = path.dirname(fileURLToPath(import.meta.url));
const sqlDir = path.join(here, '..', 'sql');

const pool = new pg.Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: process.env.POSTGRES_PORT || 5432,
  database: process.env.POSTGRES_DB,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
});

/**
 * run a .sql file one statement at a time
 * @param {string} name - file name inside sql/
 */
async function runSql(name) {
  const text = fs.readFileSync(path.join(sqlDir, name), 'utf8');
  let statement = '';
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith('--')) continue;
    statement += line + '\n';
    if (line.endsWith(';')) {
      await pool.query(statement);
      statement = '';
    }
  }
}

/**
 * rebuild the schema and reload seed data before a test
 */
export async function reset() {
  await runSql('schema.sql');
  await runSql('data.sql');
}

/**
 * close the pool after the suite
 */
export function close() {
  pool.end();
}
