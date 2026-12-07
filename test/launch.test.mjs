import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const root = fileURLToPath(new URL('../', import.meta.url));
const scripts = path.join(root, 'skills/opc-deploy/scripts');
const siteURL = 'https://studio.example';
const template = name => path.join(root, 'skills', name, 'scripts/site.mjs');
const node = (file, ...args) => run(process.execPath, [file, ...args], { timeout: 10000 });
const stage = (...args) => node(path.join(scripts, 'prepare-site.mjs'), ...args);
const checkSEO = (...args) => node(path.join(scripts, 'check-seo.mjs'), ...args);

async function temporary(t) {
  const dir = await fs.mkdtemp(path.join(await fs.realpath(os.tmpdir()), 'opc-launch-test-'));
  t.after(() => fs.rm(dir, { force: true, recursive: true }));
  return dir;
}

async function preview(t, script, directory) {
  const server = spawn(process.execPath, [script, 'preview', directory, '0']);
  t.after(async () => {
    if (server.exitCode === null && server.signalCode === null) {
      server.kill();
      await once(server, 'exit');
    }
  });
  const [chunk] = await once(server.stdout, 'data', { signal: AbortSignal.timeout(5000) });
  return String(chunk).trim();
}

test('every starter creates a working local preview with noindex', async t => {
  const dir = await temporary(t);
  const skills = ['atlas', 'campfire', 'gauge', 'gridline', 'journey', 'letterline', 'marketday', 'petal'];
  for (const name of skills) {
    await t.test(name, async child => {
      const project = path.join(dir, name);
      await node(template('opc-' + name), 'create', project);
      const script = path.join(project, '.opc-local/site.mjs');
      await node(script, 'check');
      const url = await preview(child, script, project);
      const response = await fetch(url);
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('X-Robots-Tag'), 'noindex');
      await response.body.cancel();
      const report = JSON.parse((await checkSEO(url)).stdout);
      assert.ok(report.checks.every(check => check.ok), JSON.stringify(report));
    });
  }
});

test('the same static build produces a noindex preview and a public candidate', async t => {
  const dir = await temporary(t);
  const source = path.join(dir, 'build');
  const local = path.join(dir, 'preview');
  const output = path.join(dir, 'public');
  await fs.mkdir(path.join(source, 'guides'), { recursive: true });
  await fs.mkdir(path.join(source, 'private'));
  const home = '<!doctype html><html><head><title></title></head><body><main><h1>Print &amp; design</h1><p>Browse the print studio.</p></main></body></html>';
  const about = "<html><head><title>About</title><meta content='The owner’s description' name='description'><link href='/about' rel='canonical'></head><body>Studio details</body></html>";
  const privatePage = '<html><head><meta name="robots" content="noindex, nofollow"></head><body>Draft</body></html>';
  await Promise.all([
    fs.writeFile(path.join(source, 'index.html'), home),
    fs.writeFile(path.join(source, 'about.html'), about),
    fs.writeFile(path.join(source, 'guides/index.html'), '<html><head></head><body><h1>Guides</h1></body></html>'),
    fs.writeFile(path.join(source, 'draft.html'), privatePage),
    fs.writeFile(path.join(source, 'workspace.html'), '<html><head></head><body>Workspace</body></html>'),
    fs.writeFile(path.join(source, 'private/index.html'), '<html><head></head><body>Private</body></html>'),
    fs.writeFile(path.join(source, 'robots.txt'), 'User-agent: *\nDisallow: /private/\n'),
    fs.writeFile(path.join(source, '.env.local'), 'FIXTURE_ONLY=local'),
  ]);
  await stage(source, local);
  assert.match(await fs.readFile(path.join(local, 'index.html'), 'utf8'), /name="robots" content="noindex"/);
  await assert.rejects(fs.access(path.join(local, 'sitemap.xml')), { code: 'ENOENT' });
  // A fresh public candidate clears the Skill's preview directive and retains authored exclusions.
  const result = JSON.parse((await stage(local, output, '--site-url', siteURL, '--clean-urls')).stdout);
  assert.equal(result.indexable, 3);
  const finalHome = await fs.readFile(path.join(output, 'index.html'), 'utf8');
  assert.match(finalHome, /<title>Print &amp; design<\/title>/);
  assert.match(finalHome, /name="description" content="Browse the print studio\."/);
  assert.match(finalHome, /rel="canonical" href="https:\/\/studio\.example\/"/);
  assert.doesNotMatch(finalHome, /noindex/);
  const finalAbout = await fs.readFile(path.join(output, 'about.html'), 'utf8');
  assert.match(finalAbout, /href="https:\/\/studio\.example\/about"/);
  assert.ok(finalAbout.includes("content='The owner’s description'"));
  const sitemap = await fs.readFile(path.join(output, 'sitemap.xml'), 'utf8');
  assert.deepEqual(Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), ([, url]) => url),
    [siteURL + '/', siteURL + '/about', siteURL + '/guides/']);
  const robots = await fs.readFile(path.join(output, 'robots.txt'), 'utf8');
  assert.ok(robots.includes('Disallow: /private/'));
  assert.ok(robots.includes('Sitemap: ' + siteURL + '/sitemap.xml'));
  assert.match(await fs.readFile(path.join(output, 'workspace.html'), 'utf8'), /noindex/);
  assert.match(await fs.readFile(path.join(output, 'draft.html'), 'utf8'), /noindex, nofollow/);
  assert.equal(await fs.readFile(path.join(source, 'index.html'), 'utf8'), home);
  await assert.rejects(fs.access(path.join(output, '.env.local')), { code: 'ENOENT' });
  await assert.rejects(stage(source, output, '--site-url', siteURL), /already exists/);
});

test('a preview drops an authored sitemap while production preserves it', async t => {
  const dir = await temporary(t);
  const input = path.join(dir, 'input');
  const local = path.join(dir, 'preview');
  const publicSite = path.join(dir, 'public');
  await fs.mkdir(input);
  await fs.writeFile(path.join(input, 'index.html'), '<html><head></head><body><h1>Studio</h1></body></html>');
  const sitemap = `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${siteURL}/</loc></url></urlset>`;
  await fs.writeFile(path.join(input, 'sitemap.xml'), sitemap);
  await fs.writeFile(path.join(input, 'robots.txt'), `User-agent: *\nDisallow:\nSitemap: ${siteURL}/sitemap.xml\n`);
  await stage(input, local);
  await stage(input, publicSite, '--site-url', siteURL);
  await assert.rejects(fs.access(path.join(local, 'sitemap.xml')), { code: 'ENOENT' });
  assert.doesNotMatch(await fs.readFile(path.join(local, 'robots.txt'), 'utf8'), /Sitemap:/);
  assert.equal(await fs.readFile(path.join(publicSite, 'sitemap.xml'), 'utf8'), sitemap);
});
