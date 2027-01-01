// The weekly check of the live website. Run by .github/workflows/weekly-check.yml, or by hand: node tools/check.mjs
// It only reads and reports. It looks at every page in sitemap.xml: does it open, do its links and pictures work,
// does it have a title, a description and one main heading. INSIDE_ONLY=1 skips other websites.
const SITE = process.env.SITE || 'https://cinedriftstudios.com/';
const problems = [], notes = [];
const wait = ms => new Promise(r => setTimeout(r, ms));
async function get(url, method = 'GET') {
  for (let i = 0; ; i++) {
    try {
      return await fetch(url, { method, redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'CineDriftStudios-weekly-check' } });
    } catch (e) {
      if (i === 2) return { ok: false, status: 'no answer', text: async () => '' };
      await wait(3000);
    }
  }
}

const map = await (await get(SITE + 'sitemap.xml')).text();
const pages = [...map.matchAll(/<url><loc>(.*?)<\/loc>/g)].map(m => m[1].replace('https://cinedriftstudios.com/', SITE));
if (pages.length < 10) problems.push(`sitemap.xml lists only ${pages.length} pages`);
const inside = new Map(), outside = new Map(), titles = new Map();
const add = (map, url, page) => map.set(url, [...(map.get(url) || []), page]);

for (const page of pages) {
  const r = await get(page), h = await r.text(), name = page.replace(SITE, '/');
  if (!r.ok) { problems.push(`${name} doesn't open (${r.status})`); continue; }
  const title = h.match(/<title>(.*?)<\/title>/)?.[1] || '', desc = h.match(/name="description" content="([^"]*)"/)?.[1] || '';
  if (!title) problems.push(`${name} has no title`);
  if (titles.has(title)) problems.push(`${name} has the same title as ${titles.get(title)}`);
  titles.set(title, name);
  if (desc.length < 50 || desc.length > 165 || desc.endsWith('…')) problems.push(`${name} has a description of ${desc.length} characters, or one that is cut off`);
  if ((h.match(/<h1[\s>]/g) || []).length !== 1) problems.push(`${name} needs exactly one main heading`);
  if (/name="robots" content="noindex/.test(h)) problems.push(`${name} is hidden from Google`);
  for (const [, u] of h.matchAll(/(?:href|src)="([^"#]+)/g)) {
    if (/^(mailto|tel|data):/.test(u)) continue;
    const full = new URL(u.replace(/&amp;/g, '&'), page).href;
    add(full.startsWith(SITE) ? inside : outside, full, name);
  }
}
for (const [u, from] of inside) {
  const r = await get(u, 'HEAD');
  if (!r.ok) problems.push(`${u.replace(SITE, '/')} doesn't open (${r.status}). Used on ${[...new Set(from)].slice(0, 3).join(', ')}`);
}
// social networks turn robots away, so only a clear "not found" counts for other websites
for (const [u, from] of process.env.INSIDE_ONLY ? [] : outside) {
  if (/formspree|cloudflareinsights|workers\.dev/.test(u)) continue;
  const r = await get(u);
  if (r.status === 404 || r.status === 410) problems.push(`${u} is gone. Used on ${[...new Set(from)].slice(0, 3).join(', ')}`);
  else if (!r.ok) notes.push(`${new URL(u).host} didn't let the check in (${r.status})`);
}
const answer = [`Checked ${pages.length} pages, ${inside.size} links inside the website and ${outside.size} to other websites.`, '', problems.length ? `**${problems.length} to look at**` : 'Everything works.', ...problems.map(p => `- ${p}`), ...(notes.length ? ['', 'Could not be checked:', ...[...new Set(notes)].map(n => `- ${n}`)] : [])].join('\n');
console.log(answer);
if (process.env.REPORT) (await import('node:fs')).writeFileSync(process.env.REPORT, answer + '\n');
if (problems.length) process.exitCode = 1;
