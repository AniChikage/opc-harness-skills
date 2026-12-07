const headToken = /<!--[\s\S]*?-->|<(?:script|style)\b[^>]*>[\s\S]*?<\/(?:script|style)\s*>|<(meta|link)\b(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi;
const namedEntities = { amp: '&', apos: "'", gt: '>', lt: '<', nbsp: ' ', quot: '"' };

function decodeEntities(text) {
  return text.replace(/&(amp|apos|gt|lt|nbsp|quot);/gi, (_, name) => namedEntities[name.toLowerCase()]);
}

export function escapeMarkup(text) {
  return text.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function attributes(tag) {
  const pairs = tag.replace(/^<\w+/, '').matchAll(/([^\s=/"'<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+)))?/g);
  return Object.fromEntries(Array.from(pairs, ([, name, double, single, bare]) => [
    name.toLowerCase(), decodeEntities(double ?? single ?? bare ?? ''),
  ]));
}

function readable(text = '') {
  return decodeEntities(text.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

export function noindex(value = '') {
  return /(?:^|[\s,:;])(?:noindex|none)(?=$|[\s,;])/i.test(value);
}

export function confirmedOrigin(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('Use the confirmed HTTPS origin, with no path, query, or fragment.');
  }
  return url.origin;
}

function splitHead(html) {
  const head = /(<head\b[^>]*>)([\s\S]*?)(<\/head\s*>|(?=<body\b)|$)/i.exec(html);
  if (head) return [html.slice(0, head.index) + head[1], head[2], (head[3] || '</head>') + html.slice(head.index + head[0].length)];
  const opening = html.match(/^(?:\s*<!doctype[^>]*>)?(?:\s*<html\b[^>]*>)?/i)[0];
  const remaining = html.slice(opening.length);
  const body = remaining.search(/<body\b/i);
  const implicit = body >= 0 ? remaining.slice(0, body) : '';
  return [opening + '\n<head>', implicit, '</head>\n' + remaining.slice(implicit.length)];
}

function readMetadata(head) {
  const tokens = [...head.matchAll(headToken)];
  const tags = tokens.filter(([, type]) => type)
    .map(([tag, type]) => ({ ...attributes(tag), type: type.toLowerCase() }));
  const meta = tags.filter(tag => tag.type === 'meta');
  const withoutBlocks = head.replace(headToken, (tag, type) => type ? tag : '');
  return {
    title: readable(withoutBlocks.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i)?.[1]),
    description: meta.find(tag => tag.name?.toLowerCase() === 'description')?.content?.trim() || '',
    canonicals: tags.filter(tag => tag.type === 'link' && tag.rel?.toLowerCase().split(/\s+/).includes('canonical'))
      .map(tag => tag.href?.trim() || ''),
    noindex: meta.some(tag => ['robots', 'googlebot'].includes(tag.name?.toLowerCase()) && noindex(tag.content)),
  };
}

export function pageMetadata(html) {
  return readMetadata(splitHead(html)[1]);
}

export function prepareHTML(html, { canonical, utility, fallback }) {
  const [before, head, after] = splitHead(html);
  let content = head.replace(headToken, (tag, type) => type && attributes(tag)['data-opc-launch'] === 'true' ? '' : tag);
  const metadata = readMetadata(content);
  const additions = [];
  const managed = 'data-opc-launch="true"';
  const hidden = !canonical || utility || metadata.noindex;
  if ((!canonical || utility) && !metadata.noindex) additions.push(`<meta name="robots" content="noindex" ${managed}>`);
  const title = metadata.title || readable(after.match(/<h1\b[^>]*>([\s\S]*?)<\/h1\s*>/i)?.[1]) || fallback;
  if (!metadata.title) {
    const tag = `<title>${escapeMarkup(title)}</title>`;
    if (/<title\b[^>]*>\s*<\/title\s*>/i.test(content)) content = content.replace(/<title\b[^>]*>\s*<\/title\s*>/i, () => tag);
    else additions.push(tag);
  }
  if (!metadata.description) {
    const main = after.match(/<main\b[^>]*>([\s\S]*?)<\/main\s*>/i)?.[1] || after;
    const description = Array.from(readable(main.match(/<p\b[^>]*>([\s\S]*?)<\/p\s*>/i)?.[1]) || title).slice(0, 160).join('');
    const tag = `<meta name="description" content="${escapeMarkup(description)}">`;
    let replaced = false;
    content = content.replace(headToken, (original, type) => {
      if (replaced || type?.toLowerCase() !== 'meta' || attributes(original).name?.toLowerCase() !== 'description') return original;
      replaced = true;
      return tag;
    });
    if (!replaced) additions.push(tag);
  }
  let indexable = !hidden;
  const canonicalTag = canonical && `<link rel="canonical" href="${escapeMarkup(canonical)}" ${managed}>`;
  if (!hidden && !metadata.canonicals.length) {
    additions.push(canonicalTag);
  } else if (!hidden) {
    let authored;
    try {
      if (metadata.canonicals.length === 1 && metadata.canonicals[0]) authored = new URL(metadata.canonicals[0], canonical).href;
    } catch {
      // Leave authored canonical metadata in place for the live check to report.
    }
    indexable = authored === canonical;
    if (indexable && metadata.canonicals[0] !== canonical) {
      content = content.replace(headToken, (tag, type) => type?.toLowerCase() === 'link' &&
        attributes(tag).rel?.toLowerCase().split(/\s+/).includes('canonical') ? canonicalTag : tag);
    }
  }
  const tags = additions.length ? '\n  ' + additions.join('\n  ') + '\n' : '';
  return { html: before + content + tags + after, indexable };
}

export function routeForHTML(file, { cleanUrls, trailingSlash }) {
  let route = '/' + file.split('/').map(segment => encodeURIComponent(segment)).join('/');
  if (/\/index\.html$/i.test(route)) route = route.slice(0, -'index.html'.length);
  else if (cleanUrls) route = route.replace(/\.html$/i, '');
  if (trailingSlash === 'always' && !/\.[^/]+$/.test(route) && !route.endsWith('/')) route += '/';
  if (trailingSlash === 'never' && route !== '/') route = route.replace(/\/$/, '');
  return route;
}

export function sitemapHints(robots) {
  return Array.from(robots.matchAll(/^[ \t]*Sitemap:[ \t]*(\S+)/gim), ([, location]) => location);
}

export function sitemapLocations(xml) {
  return Array.from(xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi), ([, location]) => decodeEntities(location));
}

export function allowsGooglebot(robots, pathname) {
  const groups = [];
  let group = { agents: [], rules: [] };
  for (const line of robots.split(/\r?\n/)) {
    const [, name, value] = line.replace(/#.*$/, '').match(/^\s*(user-agent|allow|disallow)\s*:\s*(.*?)\s*$/i) || [];
    if (!name || !value) continue;
    if (name.toLowerCase() === 'user-agent') {
      if (group.rules.length) {
        groups.push(group);
        group = { agents: [], rules: [] };
      }
      group.agents.push(value.toLowerCase());
    } else if (group.agents.length) {
      group.rules.push({ allow: name.toLowerCase() === 'allow', value });
    }
  }
  groups.push(group);
  const specific = groups.filter(item => item.agents.includes('googlebot'));
  const active = specific.length ? specific : groups.filter(item => item.agents.includes('*'));
  const matching = active.flatMap(item => item.rules).filter(({ value }) => {
    const pattern = value.replace(/[|\\{}()[\]^+?.]/g, '\\$&').replace(/\*/g, '.*').replace(/\$(?!$)/g, '\\$');
    return new RegExp('^' + pattern).test(pathname);
  });
  matching.sort((a, b) => b.value.length - a.value.length || Number(b.allow) - Number(a.allow));
  return matching[0]?.allow ?? true;
}
