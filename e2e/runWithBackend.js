#!/usr/bin/env node
/**
 * Start the Node backend (Docker only runs Postgres), wait for it, run e2e, then stop backend.
 * Usage: node runWithBackend.js
 */

import {spawn} from 'child_process';
import path from 'path';
import {fileURLToPath} from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.join(__dirname, '..', 'backend');
const BACKEND_URL = 'http://localhost:3010';
const MAX_WAIT_MS = 30000;
const POLL_MS = 500;

function waitForBackend() {
  return fetch(BACKEND_URL)
    .then(() => true)
    .catch(() => false);
}

async function pollUntilReady() {
  const deadline = Date.now() + MAX_WAIT_MS;
  while (Date.now() < deadline) {
    if (await waitForBackend()) {
      return;
    }
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
  throw new Error('Backend did not become ready in time');
}

function runVitest() {
  return new Promise((resolve, reject) => {
    const child = spawn(
        'npx',
        ['vitest', 'run', '--no-file-parallelism', '--testTimeout=20000'],
        {cwd: __dirname, stdio: 'inherit', shell: true},
    );
    child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`vitest exited ${code}`))));
    child.on('error', reject);
  });
}

async function main() {
  const backend = spawn('node', ['src/server.js'], {
    cwd: backendDir,
    env: {...process.env},
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const exit = (code) => {
    backend.kill('SIGTERM');
    process.exit(code);
  };

  backend.on('error', (err) => {
    console.error('Failed to start backend:', err);
    exit(1);
  });
  backend.stderr?.on('data', (d) => process.stderr.write(d));
  backend.stdout?.on('data', (d) => process.stdout.write(d));

  try {
    await pollUntilReady();
    await runVitest();
  } catch (err) {
    console.error(err.message);
    exit(1);
  } finally {
    backend.kill('SIGTERM');
  }
}

main();
