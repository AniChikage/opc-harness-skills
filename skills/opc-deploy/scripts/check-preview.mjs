// Check a buyer-selected inner page and one of its actual assets on their preview.
const args = process.argv.slice(2);
async function main() {
  if (args.length !== 4 || args[0] === '--help') {
    console.log('Usage: node scripts/check-preview.mjs ORIGIN /inner-route/ "text unique to this page" /asset.css');
    process.exitCode = args[0] === '--help' ? 0 : 2;
    return;
  }
  const [base, route, marker, asset] = args;
  const origin = new URL(base);
  if (!['https:', 'http:'].includes(origin.protocol) || origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash || !marker.trim())
    throw new Error('Use your preview origin and a nonempty text marker.');
  const checks = [];
  for (const [kind, value] of [['page', route], ['asset', asset]]) {
    const url = new URL(value, origin);
    if (!value.startsWith('/') || url.origin !== origin.origin) throw new Error('Use paths on the selected site.');
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(12000) });
    const type = (response.headers.get('content-type') || '').toLowerCase();
    let detail;
    if (response.status !== 200) detail = 'Expected direct HTTP 200; check the route or preview protection.';
    else if (kind === 'page' && !type.includes('html')) detail = 'The page returned a different content type.';
    else if (kind === 'page' && !(await response.text()).includes(marker)) detail = 'Expected text is missing; check the inner route and any homepage fallback.';
    else if (kind === 'asset' && (type.includes('html') || !type)) detail = 'The asset returned HTML or an unknown content type; check the asset root and rewrite rule.';
    else if (kind === 'asset' && url.pathname.endsWith('.css') && !type.includes('text/css')) detail = 'CSS needs a stylesheet response.';
    else if (kind === 'asset' && /\.m?js$/.test(url.pathname) && !/(java|ecma)script/.test(type)) detail = 'JavaScript needs an executable script MIME type.';
    await response.body?.cancel().catch(() => {});
    checks.push({ kind, path: url.pathname, status: response.status, contentType: type, ok: !detail, detail });
  }
  console.log(JSON.stringify({ origin: origin.origin, checks }, null, 2));
  if (checks.some(c => !c.ok)) process.exitCode = 1;
}
main().catch(error => { console.error(error.message); process.exitCode = 2; });
