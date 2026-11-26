import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type Page } from '@playwright/test';

/**
 * ShopSphere rate-limits its auth API (login, logout, register, password-new together):
 * 10 requests per minute per IP, shared across accounts, then 429 "Too Many Attempts."
 *
 * Two layers keep tests from tripping it:
 * 1. waitForAuthSlot() — called by page objects *before* submitting an auth form, so the
 *    expect() timers in specs only start once the request can actually go through.
 *    Attempts are counted in a lock-protected file, so every worker and browser project shares one budget.
 * 2. retryOn429() — installed by an automatic fixture as a safety net: if a 429 still
 *    happens, wait for Retry-After and replay the request before the page sees it.
 */

/** The site's window is 60 s; the extra seconds cover the delay between reserving a slot and the request arriving. */
const WINDOW_MS = 63_000;
/** One below the site's limit, to leave room for clock skew. Override with AUTH_RATE_LIMIT. */
const MAX_PER_WINDOW = Number(process.env.AUTH_RATE_LIMIT ?? 9);
const MAX_RETRIES = 3;
const STATE_FILE = path.join(os.tmpdir(), 'shopsphere-auth-rate-limit.json');
const LOCK_DIR = `${STATE_FILE}.lock`;
const STALE_LOCK_MS = 10_000;

export const AUTH_API = /\/api\/ecom\/auth\//;

/**
 * Real-time pause for the rate limiter. This is not a test wait (CLAUDE.md bans waitForTimeout in specs):
 * the duration is derived from the server's limit window, never guessed.
 */
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Give the current test extra time for a limiter pause, so the pause doesn't eat its budget. */
function extendTestTimeout(ms: number): void {
  try {
    const info = test.info();
    if (info.timeout > 0) info.setTimeout(info.timeout + ms);
  } catch {
    // Called outside a running test; nothing to extend.
  }
}

async function withLock<T>(fn: () => T): Promise<T> {
  for (;;) {
    try {
      fs.mkdirSync(LOCK_DIR); // atomic: fails if another worker holds the lock
      break;
    } catch {
      try {
        if (Date.now() - fs.statSync(LOCK_DIR).mtimeMs > STALE_LOCK_MS) fs.rmSync(LOCK_DIR, { recursive: true, force: true });
      } catch {
        // Lock was released between the two calls; retry.
      }
      await sleep(50);
    }
  }
  try {
    return fn();
  } finally {
    fs.rmSync(LOCK_DIR, { recursive: true, force: true });
  }
}

function readAttempts(now: number): number[] {
  try {
    const all: number[] = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    return all.filter((t) => now - t < WINDOW_MS);
  } catch {
    return [];
  }
}

/**
 * Wait until `count` auth requests fit in the shared window, then reserve them.
 * Use count = 2 for a double-click submit.
 */
export async function waitForAuthSlot(count = 1): Promise<void> {
  for (;;) {
    const waitMs = await withLock(() => {
      const now = Date.now();
      const attempts = readAttempts(now);
      if (attempts.length + count <= MAX_PER_WINDOW) {
        fs.writeFileSync(STATE_FILE, JSON.stringify([...attempts, ...Array<number>(count).fill(now)]));
        return 0;
      }
      // Oldest attempts that must expire before `count` new ones fit.
      const freeAt = attempts[attempts.length + count - MAX_PER_WINDOW - 1] + WINDOW_MS;
      return Math.max(freeAt - now, 100);
    });
    if (waitMs === 0) return;
    extendTestTimeout(waitMs);
    await sleep(waitMs);
  }
}

/** Replay auth API requests that come back 429, after the server's Retry-After. */
export async function retryOn429(page: Page): Promise<void> {
  await page.route(AUTH_API, async (route) => {
    try {
      let response = await route.fetch();
      for (let attempt = 1; attempt <= MAX_RETRIES && response.status() === 429; attempt++) {
        const waitMs = (Number(response.headers()['retry-after']) || 60) * 1000 + 500;
        extendTestTimeout(waitMs);
        await sleep(waitMs);
        await waitForAuthSlot();
        response = await route.fetch();
      }
      await route.fulfill({ response });
    } catch (error) {
      // The test (and its page) can end while a retry is pending; there is nothing left to answer.
      if (page.isClosed() || /Test ended|Target .* closed/.test(String(error))) return;
      throw error;
    }
  });
}
