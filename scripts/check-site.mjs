// Build-time check over dist/: fails on a broken internal link or anchor, and on private-content leaks.
// Run after the site and briefing PDF builds (npm run build does). Exit 1 on any finding.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { base } from '../site.config.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
// SITE_DIST points the same checks at another copy of the built site, for example a mirror of the deployed one.
const dist = process.env.SITE_DIST ? resolve(process.env.SITE_DIST) : join(root, 'dist');
if (!existsSync(dist)) { console.error('check-site: no dist/ (run astro build first)'); process.exit(2); }

const findings = [];
const fail = (where, what) => findings.push(`${where}: ${what}`);

const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const htmlFiles = walk(dist).filter((f) => f.endsWith('.html'));

const members = JSON.parse(readFileSync(join(root, 'src/data/members.json'), 'utf8'));
const status = JSON.parse(readFileSync(join(root, 'src/data/status.json'), 'utf8'));
const results = JSON.parse(readFileSync(join(root, 'src/data/results.json'), 'utf8'));
const allowedPrivate = readFileSync(join(root, 'src/data/ecosystem-allowed.md'), 'utf8');

// ---- 1. Internal links and anchors
const idsOf = new Map();
const ids = (file) => {
  if (!idsOf.has(file)) {
    idsOf.set(file, new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idsOf.get(file);
};
const prefix = base.replace(/\/$/, '');
const underBase = (path) => path === prefix || path.startsWith(`${prefix}/`);
const target = (from, href) => {
  const [path, fragment] = href.split('#');
  const rooted = path.startsWith('/') && prefix && underBase(path) ? path.slice(prefix.length) || '/' : path;
  const at = path === '' ? from : rooted.startsWith('/') ? join(dist, rooted) : resolve(dirname(from), rooted);
  const candidates = path === '' ? [from] : [at, `${at}.html`, join(at, 'index.html')];
  const file = candidates.find((c) => existsSync(c) && statSync(c).isFile());
  return { file, fragment };
};
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const where = relative(dist, file);
  for (const [, attr, raw] of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
    const href = raw.replace(/&amp;/g, '&');
    if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(href) || href === '') continue;
    // A root-absolute link outside the base works on a local server and 404s once the site is served under its base.
    if (prefix && href.startsWith('/') && !underBase(href.split(/[?#]/)[0])) { fail(where, `${attr} ${href} ignores the site base ${prefix}`); continue; }
    const { file: found, fragment } = target(file, href.split('?')[0]);
    if (!found) { fail(where, `broken ${attr} ${href}`); continue; }
    if (fragment && found.endsWith('.html') && !ids(found).has(decodeURIComponent(fragment))) {
      fail(where, `broken anchor ${href}`);
    }
  }
}

// ---- 2. Private-content leaks, over the visible text of every page and over the data the site ships
const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ')
  .replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x?[0-9a-f]+;/gi, ' ');
const sources = [
  ...htmlFiles.map((f) => [relative(dist, f), text(readFileSync(f, 'utf8'))]),
  ['src/data/status.json', JSON.stringify(status)],
  ...walk(join(root, 'src/content/docs')).map((f) => [relative(root, f), readFileSync(f, 'utf8')]),
];
const briefingPdf = join(dist, 'briefing', 'briefing.pdf');
if (!existsSync(briefingPdf)) {
  fail('briefing/briefing.pdf', 'the generated briefing PDF is missing');
} else {
  const loadingTask = getDocument({ data: new Uint8Array(readFileSync(briefingPdf)) });
  const document = await loadingTask.promise;
  const pdfText = [];
  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    pdfText.push(content.items.map((item) => item.str).join(' '));
  }
  await loadingTask.destroy();
  const content = pdfText.join('\n');
  sources.push(['briefing/briefing.pdf', content]);
  if (!content.includes('Briefing updated 1 December 2026')) {
    fail('briefing/briefing.pdf', 'does not contain the current briefing date');
  }
  if (!content.includes('paid additional use began')) {
    fail('briefing/briefing.pdf', 'does not contain the reported day-one experiment result');
  }
}
const rules = [
  ['absolute dollar amount', /(?:US\$|USD\s?|\$)\s?\d/i],
  ['absolute AIU amount', /\d[\d,.]*\s*(?:AIU|AI Units)\b/i],
  ['secret-looking string', /(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|glpat-[A-Za-z0-9_-]{10,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*KEY|(?:password|passwd|secret|token)\s*[:=]\s*\S{6,})/i],
  ['local path or host', /(?:\/home\/\w+|127\.0\.0\.1|localhost:\d|\.config\/rsr|registry_local|wiki_local|rsr-registry-local)/i],
  ['internal tool or DB name', /(?:kpi_v1|rsr-source-tables|REPO_AUTOMATION|PGPASSWORD)/i],
];
for (const [where, body] of sources) {
  for (const [name, re] of rules) {
    const m = re.exec(body);
    if (m) fail(where, `${name}: "${m[0].slice(0, 40)}"`);
  }
  // A long hex string is a public commit id only when the text says so; otherwise it may be a digest or a key.
  for (const m of body.matchAll(/[0-9a-f]{40,}/gi)) {
    const before = body.slice(Math.max(0, m.index - 60), m.index);
    if (!/\b(at|commit|revision|sha)\b/i.test(before) && !/github\.com\S*$/.test(before)) {
      fail(where, `long hex string not stated as a commit: "${m[0].slice(0, 12)}..."`);
    }
  }
  // GitLab is where the private members live: only URLs that the Ecosystem page itself states may appear.
  for (const [url] of body.matchAll(/https?:\/\/gitlab\.com\/[^\s)"'<>]+/g)) {
    if (!allowedPrivate.includes(url.replace(/[.,;]+$/, ''))) fail(where, `private-host URL not on the Ecosystem page: ${url}`);
  }
}
// Private members publish counts, export times and rule names only: no revision, no ref, no remote, no repo link.
for (const m of members.filter((x) => x.visibility === 'private')) {
  const s = status.members.find((x) => x.id === m.id);
  const extra = Object.keys(s ?? {}).filter((k) => !['id', 'exported', 'scopes', 'edges', 'lastExport'].includes(k));
  if (extra.length) fail('src/data/status.json', `private member ${m.id} carries ${extra.join(', ')}`);
  const extraMember = Object.keys(m).filter((k) => !['id', 'name', 'role', 'visibility', 'rules', 'summary'].includes(k));
  if (extraMember.length) fail('src/data/members.json', `private member ${m.id} carries ${extraMember.join(', ')}`);
}

// ---- 3. The figures on the site are the figures on the business-case page
const page = readFileSync(join(root, 'src/content/docs/results/north-star-business-case.md'), 'utf8');
for (const needle of [
  `${results.a4.unsupported.control}%`, `${results.a4.unsupported.treatment}%`,
  `${results.a4.retention.control}%`, `${results.a4.retention.treatment}%`,
  `about ${results.costShare.ai}%`, `about ${results.costShare.operator}%`,
]) {
  if (!page.includes(needle)) fail('src/data/results.json', `"${needle}" is not on the North-Star business case page`);
}

// ---- 4. Every member's own card, on both pages that carry the cards, shows its export time to the second (UTC)
const exportTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const badTime = new Set();
for (const s of status.members.filter((x) => x.exported)) {
  if (!exportTime.test(s.lastExport ?? '')) {
    badTime.add(s.id);
    fail('src/data/status.json', `${s.id} lastExport "${s.lastExport}" is not a UTC time with seconds (YYYY-MM-DDTHH:MM:SSZ)`);
  }
}
// Named here, not found by their text, so a page that loses its cards or its export lines still fails.
for (const page of ['index.html', 'ecosystem/index.html']) {
  const file = join(dist, page);
  if (!existsSync(file)) { fail(page, 'the page that carries the member cards is missing'); continue; }
  // A card is <article data-member-id="...">: each time is looked for inside its own member's card only.
  const cards = new Map();
  for (const [, id, inner] of readFileSync(file, 'utf8').matchAll(/<article\b[^>]*\bdata-member-id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)) {
    if (cards.has(id)) fail(page, `the ${id} card appears twice`);
    cards.set(id, inner);
  }
  for (const m of members) {
    const inner = cards.get(m.id);
    if (inner === undefined) { fail(page, `the ${m.id} card is missing`); continue; }
    const s = status.members.find((x) => x.id === m.id);
    if (!s?.exported || badTime.has(m.id)) continue;
    const shown = `${s.lastExport.slice(0, 10)} ${s.lastExport.slice(11, 19)} UTC`;
    // Safe to build from the value: exportTime admits only digits, '-', ':', 'T' and 'Z'.
    if (!new RegExp(`<time datetime="${s.lastExport}"[^>]*>${shown}</time>`).test(inner)) fail(page, `the ${m.id} card does not show its export time "${shown}"`);
  }
}

// ---- 5. The Direction page, the home page's direction block and the first briefing slide show the update time of src/data/direction.json
const direction = JSON.parse(readFileSync(join(root, 'src/data/direction.json'), 'utf8'));
for (const page of ['index.html', 'direction/index.html', 'briefing/slides/index.html']) {
  const file = join(dist, page);
  if (!existsSync(file)) { fail(page, 'the page that carries the direction is missing'); continue; }
  if (!readFileSync(file, 'utf8').includes(`<time datetime="${direction.updated}"`)) fail(page, `does not show the direction's update time "${direction.updated}"`);
}

if (findings.length) {
  console.error(`check-site: ${findings.length} finding(s)`);
  for (const f of findings) console.error(`  ${f}`);
  process.exit(1);
}
console.log(`check-site: ${htmlFiles.length} pages, links and anchors resolve, no leaks found`);
