import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

import { chromium, type Browser, type BrowserContext, type Page } from '@playwright/test';

const DEBUG_PORT = 9222;
const SESSION_ROOT = path.resolve(process.cwd(), 'plugins/job-applier/.runtime');
const USER_DATA_DIR = path.join(SESSION_ROOT, 'chromium-profile');
const ENDPOINT = `http://127.0.0.1:${DEBUG_PORT}`;

async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function connectExistingBrowser(): Promise<Browser | null> {
  try {
    return await chromium.connectOverCDP(ENDPOINT);
  } catch {
    return null;
  }
}

async function launchReusableBrowser(): Promise<Browser> {
  fs.mkdirSync(USER_DATA_DIR, { recursive: true });

  const executablePath = chromium.executablePath();
  spawn(
    executablePath,
    [
      `--remote-debugging-port=${DEBUG_PORT}`,
      `--user-data-dir=${USER_DATA_DIR}`,
      '--no-first-run',
      '--no-default-browser-check',
      'about:blank',
    ],
    {
      detached: true,
      stdio: 'ignore',
    }
  ).unref();

  for (let attempt = 0; attempt < 20; attempt += 1) {
    const browser = await connectExistingBrowser();
    if (browser) {
      return browser;
    }

    await sleep(500);
  }

  throw new Error('Unable to connect to reusable Playwright Chromium session');
}

export async function getReusablePage(): Promise<{
  browser: Browser;
  context: BrowserContext;
  page: Page;
  reused: boolean;
}> {
  const existingBrowser = await connectExistingBrowser();
  const browser = existingBrowser ?? (await launchReusableBrowser());

  const contexts = browser.contexts();
  const context = contexts[0] ?? (await browser.newContext());
  const pages = context.pages();
  const page = pages[0] ?? (await context.newPage());

  return {
    browser,
    context,
    page,
    reused: existingBrowser !== null,
  };
}
