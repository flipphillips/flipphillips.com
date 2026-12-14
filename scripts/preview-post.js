#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const PORT = process.env.PORT || 4321;
const BASE_URL = `http://localhost:${PORT}`;

function resolveTargetUrl(fileArg) {
  if (!fileArg) return BASE_URL;

  const absPath = path.resolve(fileArg);
  if (!fs.existsSync(absPath)) return BASE_URL;

  const ext = path.extname(absPath).toLowerCase();
  if (ext !== '.md' && ext !== '.mdx') return BASE_URL;

  // Check if file is under src/content/posts/
  const normalized = absPath.replace(/\\/g, '/');
  if (normalized.includes('/src/content/posts/')) {
    const content = fs.readFileSync(absPath, 'utf8');
    const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    let slug = null;
    if (fmMatch) {
      const slugMatch = fmMatch[1].match(/^slug:\s*["']?([^"'\r\n]+?)["']?\s*$/m);
      if (slugMatch) slug = slugMatch[1].trim();
    }
    if (!slug) {
      slug = path.basename(absPath, ext);
    }
    return `${BASE_URL}/folklore/${slug}`;
  }

  // Fallback for standalone pages under src/pages/
  const pagesIdx = normalized.indexOf('/src/pages/');
  if (pagesIdx !== -1) {
    const rel = normalized.slice(pagesIdx + '/src/pages/'.length);
    const route = rel.replace(/\/index\.(md|mdx|astro)$/, '').replace(/\.(md|mdx|astro)$/, '');
    return `${BASE_URL}/${route}`;
  }

  return BASE_URL;
}

async function isServerUp() {
  try {
    const res = await fetch(BASE_URL, { signal: AbortSignal.timeout(500) });
    return res.ok || res.status < 500;
  } catch {
    return false;
  }
}

function openBrowser(url) {
  const platform = process.platform;
  if (platform === 'darwin') {
    spawn('open', [url], { stdio: 'ignore', detached: true }).unref();
  } else if (platform === 'win32') {
    spawn('cmd', ['/c', 'start', '', url], { stdio: 'ignore', detached: true }).unref();
  } else {
    spawn('xdg-open', [url], { stdio: 'ignore', detached: true }).unref();
  }
}

async function main() {
  const targetUrl = resolveTargetUrl(process.argv[2]);

  if (await isServerUp()) {
    console.log(`Astro dev server is already running — opening ${targetUrl}`);
    openBrowser(targetUrl);
    return;
  }

  console.log(`Starting Astro dev server and opening ${targetUrl}...`);
  const dev = spawn('npx', ['astro', 'dev', '--port', String(PORT)], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  const forwardSignal = (sig) => {
    if (!dev.killed) dev.kill(sig);
  };
  process.on('SIGINT', () => forwardSignal('SIGINT'));
  process.on('SIGTERM', () => forwardSignal('SIGTERM'));

  // Poll until Astro dev server responds, then open the target URL
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (dev.exitCode !== null) return;
    if (await isServerUp()) {
      openBrowser(targetUrl);
      return;
    }
    await new Promise((r) => setTimeout(r, 300));
  }
}

main();
