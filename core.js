/* The player, the film list, sharing and the enquiry form. Film details are in data.js. */
const LIVE = /(^|\.)cinedriftstudios\.com$|\.github\.io$/.test(location.hostname);
const FORM = 'https://formspree.io/f/xrevrgwg';
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, t) => a + (b - a) * t,
  ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const D = { film: $('.d-film'), list: $('.d-list'), hire: $('.d-hire') };
const open_ = d => {
  d.showModal();
  document.documentElement.classList.add('locked');
};
$$('dialog').forEach(d => {
  d.addEventListener('close', () => {
    if (!$('dialog[open]')) document.documentElement.classList.remove('locked');
    if (d === D.film) $('.player').innerHTML = '';
  });
  d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('[data-close]')) d.close();
  });
});
let now = '';
function play(k) {
  const f = FILMS[k];
  now = k;
  $('.d-film .bar b').textContent = f.t;
  $('.player').className = 'player' + (f.short ? ' tall' : '');
  $('.player').innerHTML =
    `<iframe src="https://www.youtube-nocookie.com/embed/${f.id}?autoplay=1&rel=0&playsinline=1" title="${f.t.replace(/[&"<>]/g, '')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  if (!D.film.open) open_(D.film);
}
// share: the phone's own share sheet, or copy the link
async function share(k, b) {
  const f = FILMS[k === 'now' ? now : k],
    u = f.slug ? 'https://cinedriftstudios.com/films/' + f.slug + '/' : ytUrl(k === 'now' ? now : k);
  try {
    if (navigator.share) {
      await navigator.share({ title: f.t + ', by Cine Drift Studios', url: u });
      return;
    }
    await navigator.clipboard.writeText(u);
    b.textContent = 'Link copied';
  } catch (e) {
    if (e.name === 'AbortError') return;
    b.textContent = 'Copy failed';
  }
  setTimeout(() => (b.textContent = 'Share'), 2200);
}
document.addEventListener('click', e => {
  const s = e.target.closest('[data-share]');
  if (s) share(s.dataset.share, s);
  if (e.target.closest('[data-next]')) {
    const K = Object.keys(FILMS);
    play(K[(K.indexOf(now) + 1) % K.length]);
  }
});
document.addEventListener('click', e => {
  const a = e.target.closest('[data-film],[data-open]');
  if (!a) return;
  if (a.dataset.open) {
    e.preventDefault();
    open_(D[a.dataset.open]);
    return;
  }
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  if (LIVE) {
    e.preventDefault();
    play(a.dataset.film);
  }
});
// away from the real address the film pages and the player can't run, so the films open on YouTube
const away = () => {
  if (!LIVE)
    $$('[data-film]').forEach(a => {
      a.href = ytUrl(a.dataset.film);
      a.target = '_blank';
      a.rel = 'noopener';
    });
  if (!LIVE)
    $$('a[href$="/"]').forEach(a => {
      const h = a.getAttribute('href');
      if (!/^http/.test(h)) a.setAttribute('href', h + 'index.html');
    });
};
away();
$('.d-hire form').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target,
    s = $('.say', f);
  if (!LIVE) {
    s.textContent = 'This is a preview, so nothing was sent.';
    return;
  }
  s.textContent = 'Sending…';
  try {
    const r = await fetch(FORM, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } });
    if (!r.ok) throw 0;
    f.reset();
    s.textContent = "Sent. I'll reply by email.";
  } catch {
    s.textContent = "That didn't send. Check your connection and try again.";
  }
});
