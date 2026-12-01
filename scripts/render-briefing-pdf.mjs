import { createServer } from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { base } from '../site.config.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = resolve(root, 'dist');
const output = join(dist, 'briefing', 'briefing.pdf');
const contentTypes = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.ico', 'image/x-icon'],
  ['.jpeg', 'image/jpeg'],
  ['.jpg', 'image/jpeg'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.webp', 'image/webp'],
  ['.woff', 'font/woff'],
  ['.woff2', 'font/woff2'],
]);

const server = createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
  } catch {
    response.writeHead(400).end('Bad request');
    return;
  }

  const prefix = `${base.replace(/\/$/, '')}/`;
  if (!pathname.startsWith(prefix)) {
    response.writeHead(404).end('Not found');
    return;
  }

  const requested = pathname.slice(prefix.length);
  let file = resolve(dist, requested || 'index.html');
  if (file !== dist && !file.startsWith(`${dist}${sep}`)) {
    response.writeHead(403).end('Forbidden');
    return;
  }

  try {
    if (statSync(file).isDirectory()) file = join(file, 'index.html');
    const body = readFileSync(file);
    response.writeHead(200, {
      'Content-Length': body.length,
      'Content-Type': contentTypes.get(extname(file).toLowerCase()) ?? 'application/octet-stream',
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
      response.writeHead(404).end('Not found');
      return;
    }
    console.error(`render-briefing-pdf: cannot serve ${relative(dist, file)}: ${error.message}`);
    response.writeHead(500).end('Internal server error');
  }
});

await new Promise((resolveListen, rejectListen) => {
  server.once('error', rejectListen);
  server.listen(0, '127.0.0.1', resolveListen);
});

const address = server.address();
const url = `http://127.0.0.1:${address.port}${base}/briefing/`;
let browser;

try {
  browser = await chromium.launch();
  const page = await browser.newPage({ colorScheme: 'light', viewport: { width: 1280, height: 900 } });
  const failedResponses = [];
  page.on('response', (response) => {
    if (!response.ok() && response.url().startsWith(`http://127.0.0.1:${address.port}${base}/`)) {
      failedResponses.push(`${response.status()} ${response.url()}`);
    }
  });
  await page.addInitScript(() => localStorage.setItem('starlight-theme', 'light'));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    document.querySelectorAll('img[loading="lazy"]').forEach((image) => image.setAttribute('loading', 'eager'));
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((resolveScroll) => setTimeout(resolveScroll, 40));
    }
    window.scrollTo(0, 0);
    await Promise.all([...document.images].map((image) => image.complete
      ? Promise.resolve()
      : new Promise((resolveImage) => { image.onload = image.onerror = resolveImage; })));
    await document.fonts.ready;
  });

  if (failedResponses.length) {
    throw new Error(`page resources failed to load:\n${failedResponses.join('\n')}`);
  }

  await page.emulateMedia({ media: 'print', colorScheme: 'light' });
  await page.pdf({
    path: output,
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: false,
    margin: { top: '14mm', bottom: '14mm', left: '12mm', right: '12mm' },
  });
  console.log(`render-briefing-pdf: wrote ${relative(root, output)}`);
} finally {
  if (browser) await browser.close();
  await new Promise((resolveClose, rejectClose) => {
    server.close((error) => error ? rejectClose(error) : resolveClose());
  });
}
