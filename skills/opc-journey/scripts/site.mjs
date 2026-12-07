// Portable first-run utility shipped inside every OPC website Skill. Requires only Node.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };

async function resolveAsset(root, pathname) {
  const segments = decodeURIComponent(pathname).split('/');
  if (segments.some(s => s.startsWith('.') || s.includes('\\') || s.includes('\0'))) return null;
  const candidate = path.join(root, ...segments);
  try {
    let file = await fs.realpath(candidate);
    if ((await fs.stat(file)).isDirectory()) file = await fs.realpath(path.join(file, 'index.html'));
    if (!file.startsWith(root + path.sep) || !(await fs.stat(file)).isFile()) return null;
    return file;
  } catch (error) {
    if (['ENOENT', 'ENOTDIR', 'ELOOP'].includes(error.code)) return null;
    throw error;
  }
}

async function listSources(dir) {
  const result = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const source = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...await listSources(source));
    else if (entry.isFile() && /\.(?:html|css)$/i.test(entry.name)) result.push(source);
  }
  return result;
}

async function audit(root) {
  const missing = new Set();
  const files = await listSources(root);
  for (const file of files) {
    const rel = path.relative(root, file).split(path.sep).join('/');
    const text = await fs.readFile(file, 'utf8');
    const pattern = file.endsWith('.css') ? /url\(\s*["']?([^)'"]+)["']?\s*\)/gi : /\s(?:href|src)\s*=\s*["']([^"']+)["']/gi;
    for (const [, value] of text.matchAll(pattern)) {
      if (value.startsWith('#')) continue;
      const url = new URL(value.trim(), 'http://local.invalid/' + rel);
      if (url.origin !== 'http://local.invalid') continue;
      if (!await resolveAsset(root, url.pathname)) missing.add(rel + ' -> ' + url.pathname);
    }
  }
  const report = { pages: files.filter(f => f.endsWith('.html')).length, missing: [...missing].sort() };
  console.log(JSON.stringify(report, null, 2));
  if (missing.size || !report.pages) process.exitCode = 1;
}

async function createProject(source, destination, packageRoot) {
  if (!destination) throw new Error('Pass the path to a new folder in your projects directory.');
  const target = path.resolve(destination);
  const parent = await fs.realpath(path.dirname(target));
  const final = path.join(parent, path.basename(target));
  if (final === packageRoot || final.startsWith(packageRoot + path.sep)) throw new Error('Choose a project folder outside this Skill or source project.');
  try { await fs.lstat(final); throw new Error('That folder already exists. Pick a new project folder.'); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const temp = await fs.mkdtemp(path.join(parent, '.opc-project-'));
  try {
    const project = path.join(temp, 'site');
    await fs.cp(source, project, { recursive: true });
    await fs.mkdir(path.join(project, '.opc-local'), { recursive: true });
    await fs.copyFile(fileURLToPath(import.meta.url), path.join(project, '.opc-local', 'site.mjs'));
    await fs.rename(project, final);
    console.log(JSON.stringify({ project: final, check: 'node .opc-local/site.mjs check', preview: 'node .opc-local/site.mjs preview' }, null, 2));
  } finally { await fs.rm(temp, { recursive: true, force: true }); }
}

async function main() {
  const [mode, directory, portText = '4173'] = process.argv.slice(2);
  const here = path.dirname(fileURLToPath(import.meta.url));
  const original = path.resolve(here, '..', path.basename(here) === '.opc-local' ? '.' : 'template');
  if (mode === 'create') return createProject(await fs.realpath(original), directory, await fs.realpath(path.resolve(here, '..')));
  if (!['check', 'preview'].includes(mode)) throw new Error('Usage: site.mjs create NEW_FOLDER | check [site-directory] | preview [site-directory] [port]');
  const root = await fs.realpath(directory || original);
  if (!await resolveAsset(root, '/index.html')) throw new Error('Choose the site directory containing index.html.');
  if (mode === 'check') return audit(root);
  const port = Number(portText);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('Choose an available local port.');
  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Robots-Tag', 'noindex');
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
      const asset = await resolveAsset(root, new URL(req.url, 'http://localhost').pathname);
      if (!asset) { res.writeHead(404).end('File not found'); return; }
      const data = await fs.readFile(asset);
      res.writeHead(200, { 'content-type': types[path.extname(asset)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(req.method === 'HEAD' ? undefined : data);
    } catch { res.writeHead(400).end('Invalid local path'); }
  });
  server.on('error', error => { console.error(error.message); process.exitCode = 1; });
  server.listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + server.address().port + '/'));
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
