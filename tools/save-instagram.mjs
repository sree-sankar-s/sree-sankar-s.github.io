// Saves the newest Instagram posts into feed/, so visitors read them from this website
// and don't use up the monthly views on Behold. Run by .github/workflows/save-instagram.yml.
import fs from 'node:fs/promises';
const FEED = process.env.FEED_URL || 'https://feeds.behold.so/qHUEMg1H3WO6WfG2BtKi',
  DIR = 'feed',
  FILE = DIR + '/instagram.json',
  DAY = 864e5;
const clean = s =>
  (s || '')
    .split('\n')
    .map(l =>
      l
        .replace(/#[^\s#]+/g, '')
        .replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f\u2800\u2063]/gu, '')
        .trim(),
    )
    .find(l => /\p{L}/u.test(l)) || '';
async function get(url, as) {
  let last;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw Error('answered ' + r.status);
      if (as === 'json') return await r.json();
      if (!/^image\//.test(r.headers.get('content-type') || '')) throw Error('not a picture');
      const b = Buffer.from(await r.arrayBuffer());
      if (b.length < 2000) throw Error('picture too small');
      return b;
    } catch (e) {
      last = e;
      await new Promise(f => setTimeout(f, 3000 * (i + 1)));
    }
  }
  throw last;
}
const old = await fs
  .readFile(FILE, 'utf8')
  .then(JSON.parse)
  .catch(() => ({ posts: [] }));
const feed = await get(FEED, 'json');
const list = (feed.posts || []).filter(p => /^\d+$/.test(p.id) && /^https:\/\/www\.instagram\.com\//.test(p.permalink));
if (!list.length) throw Error('The feed came back with no posts. The saved copy stays as it is.');
await fs.mkdir(DIR, { recursive: true });
const posts = [];
for (const p of list) {
  const file = `${p.id}.jpg`;
  let size = await fs.stat(`${DIR}/${file}`).then(
    x => x.size,
    () => 0,
  );
  if (!size) {
    let pic = null;
    for (const u of [
      p.thumbnailUrl,
      p.mediaType === 'VIDEO' ? null : p.mediaUrl,
      p.sizes?.large?.mediaUrl,
      p.sizes?.medium?.mediaUrl,
    ]) {
      if (!u) continue;
      try {
        pic = await get(u, 'image');
        break;
      } catch (e) {
        console.log('picture skipped for', p.id, e.message);
      }
    }
    if (!pic) {
      console.log('left out, no picture:', p.permalink);
      continue;
    }
    await fs.writeFile(`${DIR}/${file}`, pic);
    size = pic.length;
  }
  // a cover this light is a plain black frame: keep the post, and let the website show its own picture
  const blank = size < 12000;
  if (blank) console.log('black cover:', p.permalink);
  posts.push({
    u: p.permalink,
    d: p.timestamp,
    t: clean(p.prunedCaption || p.caption) || 'New on Instagram',
    i: blank ? null : file,
  });
}
if (!posts.length) throw Error('No pictures could be saved. The saved copy stays as it is.');
const changed = JSON.stringify(posts) !== JSON.stringify(old.posts),
  stale = !(Date.now() - new Date(old.checked) < 25 * DAY);
if (changed || stale) {
  // "checked" is refreshed at least every 25 days, because GitHub switches off daily jobs after 60 quiet days
  await fs.writeFile(FILE, JSON.stringify({ checked: new Date().toISOString(), posts }, null, 1) + '\n');
  const keep = new Set(posts.map(p => p.i));
  for (const f of await fs.readdir(DIR)) if (f.endsWith('.jpg') && !keep.has(f)) await fs.unlink(`${DIR}/${f}`);
}
console.log(
  changed ? `Saved ${posts.length} posts. Newest: ${posts[0].t}` : stale ? 'No new posts. Date refreshed.' : 'No new posts.',
);
