#!/usr/bin/env node
/**
 * Poll backend at localhost:3010 until it responds (or timeout).
 * Used so e2e tests don't start before the Docker backend is ready.
 */

const BACKEND_URL = 'http://localhost:3010';
const MAX_WAIT_MS = 60000;
const POLL_MS = 1000;

function check() {
  return fetch(BACKEND_URL)
    .then(() => true)
    .catch(() => false);
}

async function wait() {
  const deadline = Date.now() + MAX_WAIT_MS;
  while (Date.now() < deadline) {
    if (await check()) {
      process.exit(0);
    }
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
  console.error('waitForBackend: backend did not become ready in time');
  process.exit(1);
}

wait();
