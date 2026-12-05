import { createServer } from 'node:http';
import { mkdtemp, cp, readFile, writeFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const pricingPath = '/prints/postcards/pricing/';
export const stylesheet = '/assets/press.css';
export const originalHeadline = 'Postcard printing';
export const updatedHeadline = 'Postcards from $38';
const source = fileURLToPath(new URL('./site/', import.meta.url));

export async function updateCopy(root) {
  const filename = path.join(root, 'prints/postcards/pricing/index.html');
  const existing = await readFile(filename, 'utf8');
  const before = '>' + originalHeadline + '</h1>';
  if (existing.split(before).length !== 2) throw new Error('Expected one original headline.');
  await writeFile(filename, existing.replace(before, '>' + updatedHeadline + '</h1>'));
}

export async function preview(port = 0) {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'alder-row-preview-'));
  const root = path.join(temp, 'site');
  await cp(source, root, { recursive: true });
  const pages = new Map([
    ['/', 'index.html'],
    [pricingPath, 'prints/postcards/pricing/index.html'],
    [stylesheet, 'assets/press.css'],
    ['/quote/', 'quote/index.html'],
  ]);
  let homepageFirst = false;
  const server = createServer(async (request, response) => {
    const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
    const file = homepageFirst ? 'index.html' : pages.get(pathname);
    const noCache = { 'cache-control': 'no-store' };
    if (!file) {
      response.writeHead(404, { ...noCache, 'content-type': 'text/plain; charset=utf-8' });
      response.end('Not found');
      return;
    }
    try {
      const body = await readFile(path.join(root, file));
      const mime = file.endsWith('.css') ? 'text/css' : 'text/html';
      response.writeHead(200, { ...noCache, 'content-type': mime + '; charset=utf-8' });
      response.end(body);
    } catch {
      response.writeHead(500, noCache);
      response.end('Cannot open the fixture');
    }
  });
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(port, '127.0.0.1', resolve);
    });
  } catch (error) {
    await rm(temp, { recursive: true, force: true });
    throw error;
  }
  return {
    origin: 'http://127.0.0.1:' + server.address().port,
    applyCopyEdit: () => updateCopy(root),
    setHomepageFirst: value => { homepageFirst = value; },
    close: async () => {
      await new Promise(resolve => {
        server.close(resolve);
        server.closeAllConnections?.();
      });
      await rm(temp, { recursive: true, force: true });
    },
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [port = '4173', mode = 'files'] = process.argv.slice(2);
  if (!['files', 'homepage-first'].includes(mode)) throw new Error('Use files or homepage-first.');
  const site = await preview(Number(port));
  await site.applyCopyEdit();
  site.setHomepageFirst(mode === 'homepage-first');
  console.log(site.origin + pricingPath);
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => site.close());
}
