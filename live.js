/* Runs only on the real web address, when someone gets near the Follow section. Fetches the newest Instagram posts and YouTube videos and puts them into the page's own design. If a feed fails, what is already on the page stays. */
(() => {
  const KEY = 'AIzaSyCZd7Jyr2eeOUmyeolQR8NYjn0bv_OmMPg',
    UP = 'UU6l3wzastMgl7lh3vwUYHwg',
    FEED = 'https://feeds.behold.so/qHUEMg1H3WO6WfG2BtKi',
    HOURS = 12;
  // each visitor's browser remembers the feeds for 12 hours, so the free plan's monthly limit goes further
  const read = async (name, u) => {
    try {
      const o = JSON.parse(localStorage.getItem(name));
      if (o && Date.now() - o.at < HOURS * 36e5) return o.v;
    } catch (e) {}
    const r = await fetch(u);
    if (!r.ok) throw 0;
    const v = await r.json();
    try {
      localStorage.setItem(name, JSON.stringify({ at: Date.now(), v }));
    } catch (e) {}
    return v;
  };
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
  const el = (t, o) => Object.assign(document.createElement(t), o);
  const tile = (p, first) => {
    const a = el('a', { href: p.u }),
      b = el('span', { className: 'pic2' }),
      im = el('img', { alt: '', src: p.i, loading: 'lazy', decoding: 'async' });
    if (p.alt)
      im.onerror = () => {
        im.onerror = null;
        im.src = p.alt;
      };
    b.append(im);
    if (first) b.append(el('em', { textContent: 'Newest' }));
    a.append(b, el('strong', { textContent: p.t }), el('small', { textContent: day(p.d, 1) }));
    if (p.film) a.dataset.film = p.film;
    else {
      a.target = '_blank';
      a.rel = 'noopener';
    }
    return a;
  };
  // newest in the middle of the stack, the next two at the sides
  const stack = (box, order, L) =>
    $$('.deck a', $(box)).forEach((a, i) => {
      const p = L[order.indexOf(i)];
      if (!p) return;
      const im = $('img', a);
      im.onerror = p.alt
        ? () => {
            im.onerror = null;
            im.src = p.alt;
          }
        : null;
      im.removeAttribute('srcset');
      im.src = p.deck || p.i;
      a.href = p.u;
      a.setAttribute('aria-label', p.t);
      if (p.film) a.dataset.film = p.film;
      $('span', a).textContent = order[0] === i ? 'Newest' : '';
    });
  // Instagram: GitHub saves a copy in feed/ every day, so visitors use none of Behold's monthly views. Behold is only asked if that copy is missing or has gone stale
  async function saved() {
    const r = await fetch('feed/instagram.json', { cache: 'no-cache' });
    if (!r.ok) throw 0;
    const o = await r.json();
    if (!(Date.now() - new Date(o.checked) < 45 * 864e5) || !o.posts.length) throw 0;
    return o.posts.map(p => {
      const i = p.i ? 'feed/' + p.i : 'img/share.jpg';
      return { u: p.u, d: p.d, t: p.t, i, deck: i };
    });
  }
  async function direct() {
    const f = await read('cds-ig', FEED);
    return f.posts.map(p => {
      const q = p.sizes && p.sizes.medium && p.sizes.medium.mediaUrl;
      return {
        u: p.permalink,
        d: p.timestamp,
        t: clean(p.prunedCaption || p.caption) || 'New on Instagram',
        i: q || p.thumbnailUrl || p.mediaUrl,
        deck: p.thumbnailUrl || q,
        alt: q,
      };
    });
  }
  // posts with a clean picture of their own in POSTS (data.js) use it, because some Instagram covers are black or sideways
  async function insta() {
    const L = (await saved().catch(direct))
      .filter(p => /^https:\/\/www\.instagram\.com\//.test(p.u))
      .map(p => {
        const k = POSTS.find(x => x.u === p.u);
        return k ? { ...p, t: k.t, i: `img/${k.i}-m.webp`, deck: `img/${k.i}-m.webp`, alt: null } : p;
      });
    if (!L.length) return;
    $('#igr').replaceChildren(...L.map((p, i) => tile(p, !i)));
    stack('#igm', [1, 0, 2], L);
  }
  async function tube() {
    const v = await read(
      'cds-yt',
      'https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=15&playlistId=' +
        UP +
        '&key=' +
        KEY,
    );
    const L = v.items
      .map(x => {
        const s = x.snippet,
          id = x.contentDetails.videoId,
          t = s.thumbnails,
          known = Object.keys(FILMS).find(k => FILMS[k].id === id),
          k = known || 'yt_' + id,
          big = (t.maxres || t.standard || t.high || t.medium || t.default).url;
        if (!known) FILMS[k] = { id, t: clean(s.title.split('|')[0]) || 'New film' };
        return {
          film: k,
          u: known ? url(k) : ytUrl(k),
          d: x.contentDetails.videoPublishedAt || s.publishedAt,
          t: FILMS[k].t,
          i: known ? `img/${k}-m.webp` : COVERS[id] ? `img/${COVERS[id]}-m.webp` : big,
        };
      })
      .sort((a, b) => new Date(b.d) - new Date(a.d));
    if (!L.length) return;
    $('#ytr').replaceChildren(...L.map((p, i) => tile(p, !i)));
    stack('#ytm', [2, 0, 1], L);
  }
  const io = new IntersectionObserver(
    e => {
      if (!e.some(x => x.isIntersecting)) return;
      io.disconnect();
      Promise.allSettled([insta(), tube()]).then(size);
    },
    { rootMargin: '1500px 0px' },
  );
  io.observe($('#follow'));
})();
