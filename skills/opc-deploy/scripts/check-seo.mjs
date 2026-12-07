import { parseArgs } from 'node:util';
import { allowsGooglebot, confirmedOrigin, noindex, pageMetadata, sitemapHints, sitemapLocations } from './seo.mjs';

const usage = 'Usage: node scripts/check-seo.mjs PAGE_URL [--site-url CONFIRMED_HTTPS_ORIGIN]';
const sitemapPattern = /<(?:urlset|sitemapindex)\b/i;

async function read(url) {
  const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(10000) });
  return {
    status: response.status,
    html: response.headers.get('content-type')?.toLowerCase().includes('text/html'),
    noindex: noindex(response.headers.get('x-robots-tag') || ''),
    text: await response.text(),
  };
}

function sameOriginSitemaps(hints, origin) {
  return hints.flatMap(hint => {
    try {
      const url = new URL(hint);
      if (url.origin === origin && !url.username && !url.password) return [url.href];
    } catch {
      // Ignore malformed sitemap declarations.
    }
    return [];
  });
}

async function listsPage(hints, expected, origin) {
  const queue = sameOriginSitemaps(hints, origin).map(url => ({ url, index: true }));
  const checked = new Set();
  for (const { url, index } of queue) {
    if (checked.has(url)) continue;
    if (checked.size === 20) break;
    checked.add(url);
    const response = await read(url);
    if (response.status !== 200 || response.html || !sitemapPattern.test(response.text)) continue;
    const locations = sitemapLocations(response.text);
    if (/<urlset\b/i.test(response.text) && locations.includes(expected)) return true;
    if (index && /<sitemapindex\b/i.test(response.text)) {
      queue.push(...sameOriginSitemaps(locations, origin).slice(0, 20).map(url => ({ url, index: false })));
    }
  }
  return false;
}

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { 'site-url': { type: 'string' }, help: { type: 'boolean' } },
  });
  if (values.help || positionals.length !== 1) {
    console.log(usage);
    process.exitCode = values.help ? 0 : 2;
    return;
  }
  const url = new URL(positionals[0]);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('Use a page URL without credentials, a query, or a fragment.');
  }
  const origin = values['site-url'] === undefined ? null : confirmedOrigin(values['site-url']);
  if (origin && url.origin !== origin) throw new Error('Read back the page on the confirmed production origin.');
  const [page, robots] = await Promise.all([read(url), read(new URL('/robots.txt', url))]);
  const metadata = pageMetadata(page.text);
  const excluded = page.noindex || metadata.noindex;
  const hints = robots.status === 200 && !robots.html ? sitemapHints(robots.text) : [];
  const checks = [
    { name: 'page', ok: page.status === 200 && Boolean(page.html), detail: `HTTP ${page.status}, expected directly served HTML` },
    { name: 'indexing', ok: origin ? !excluded : excluded, detail: origin ? 'Public page allows indexing' : 'Preview carries noindex' },
  ];
  if (origin) {
    checks.push(
      { name: 'metadata', ok: Boolean(metadata.title && metadata.description), detail: 'Page has a title and description' },
      { name: 'canonical', ok: metadata.canonicals.length === 1 && metadata.canonicals[0] === url.href, detail: `Expected ${url.href}` },
      { name: 'robots', ok: robots.status === 200 && !robots.html && hints.length > 0 && allowsGooglebot(robots.text, url.pathname), detail: 'Crawl rules allow the page and declare a sitemap' },
      { name: 'sitemap', ok: await listsPage(hints, url.href, origin), detail: 'A declared sitemap includes the canonical URL' },
    );
  } else {
    const sitemap = await read(new URL('/sitemap.xml', url));
    checks.push({ name: 'preview-sitemap', ok: !hints.length && !(sitemap.status === 200 && sitemapPattern.test(sitemap.text)), detail: 'Preview has no public sitemap' });
  }
  console.log(JSON.stringify({ url: url.href, checks }, null, 2));
  if (checks.some(check => !check.ok)) process.exitCode = 1;
}

main().catch(error => { console.error(error.message); process.exitCode = 2; });
