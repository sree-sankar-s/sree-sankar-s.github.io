// Builds every page of the website into the main folder.
//   node tools/site/build.mjs            -> hidden from Google (for previews)
//   node tools/site/build.mjs --launch   -> the version to put live
// Film details: data.js. Film stories: stories.mjs. Home page: tpl.html. Other pages: further down in this file.
import fs from 'fs';
import vm from 'vm';
import path from 'path';
import STORIES from './stories.mjs';
const LAUNCH = process.argv.includes('--launch'),
  HERE = path.dirname(new URL(import.meta.url).pathname),
  ROOT = path.resolve(HERE, '../..'),
  SITE = 'https://cinedriftstudios.com/';
process.chdir(ROOT);
// Change this number when a css or js file changes, so browsers fetch the new one
const VER = 3;
// Newsletter sign-up: false = Formspree sends Sree each address. true = cds-letters emails the person to confirm first.
// Set to true only once the LETTERS_KEY secret is saved in Cloudflare and a test sign-up has worked.
const CONFIRM = true;
const PROXY = true; // true once Cloudflare sits in front of the website
const CHANGED = '2027-01-01'; // the last change to the privacy page
const MAIL = 'cinedriftstudios@gmail.com',
  REPLY = 'I usually reply within two days.',
  LETTERS = 'https://cds-letters.ssankarsree.workers.dev';
const SIGNUP = CONFIRM ? LETTERS + '/join' : 'https://formspree.io/f/xrevrgwg',
  HIDDEN = CONFIRM ? '' : '<input type="hidden" name="_subject" value="Newsletter sign-up - Cine Drift Studios">',
  SIGNUPNOTE = CONFIRM
    ? "I'll send one email to check it's you, and every email has an unsubscribe link."
    : 'Unsubscribe any time.';
// Visitor counter: put the Cloudflare Web Analytics token between the quotes to switch it on. Empty means off.
const COUNTER = '0312f8db83da45f69992c71877179b95';
const count = () =>
  LAUNCH && COUNTER
    ? `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${COUNTER}"}'></script>`
    : '';
const INDEXNOW = '3f9f50c189b9eee004ca620764b5f6f2';
const r = f => fs.readFileSync(f, 'utf8'),
  cx = vm.createContext({});
vm.runInContext(r('data.js') + ';globalThis.o={FILMS,V,PH,POSTS,newestFirst,day,url,YT,IG,TT,FB}', cx);
const { FILMS, V, PH, POSTS, newestFirst, day, url, YT, IG, TT, FB } = cx.o;
const e = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'),
  today = new Date().toISOString().slice(0, 10),
  SUB = YT + '?sub_confirmation=1';
const THEME = `try{if(localStorage.getItem('cds-theme')==='light')document.documentElement.dataset.theme='light'}catch(e){}`;
const SWITCH =
  '<button class="thm" type="button" role="switch" aria-checked="false" aria-label="Light mode" title="Light mode"><span><i></i></span></button>';
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const head = ({
  title,
  desc,
  p = '',
  img = 'img/share.jpg',
  iw = 1200,
  ih = 630,
  type = 'website',
  root = '',
  index = true,
  data,
  css = ['core.css', 'page.css'],
}) => `<title>${e(title)}</title>
<meta name="description" content="${e(desc)}">
${LAUNCH && index ? `<link rel="canonical" href="${SITE}${p}">\n<meta name="robots" content="index,follow,max-image-preview:large,max-video-preview:-1">` : `<link rel="canonical" href="${SITE}${p}">\n<meta name="robots" content="noindex">`}
<meta name="author" content="Sree Sankar"><meta name="theme-color" content="#060708"><script>${THEME}</script>
<meta property="og:type" content="${type}"><meta property="og:site_name" content="Cine Drift Studios"><meta property="og:locale" content="en_GB"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${SITE}${p}"><meta property="og:image" content="${SITE}${img}"><meta property="og:image:width" content="${iw}"><meta property="og:image:height" content="${ih}"><meta property="og:image:alt" content="${e(title)}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${root}favicon.ico" sizes="48x48"><link rel="icon" href="${root}img/icon-192.png" type="image/png" sizes="192x192"><link rel="icon" href="${root}favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${root}apple-touch-icon.png"><link rel="manifest" href="${root}site.webmanifest">
${data ? ld(data) : ''}`;
const sheets = (root, css) =>
  `<link rel="preload" href="${root}fonts/mona.woff2" as="font" type="font/woff2" crossorigin>\n` +
  css.map(c => `<link rel="stylesheet" href="${root}${c}?v=${VER}">`).join('\n');
const STUDIO = {
  '@type': 'ProfessionalService',
  '@id': SITE + '#studio',
  name: 'Cine Drift Studios',
  alternateName: ['Cinedrift Studios', 'CineDriftStudios'],
  url: SITE,
  slogan: 'Capture. Create. Drift.',
  description:
    'Drone and street filming in Watford, Hertfordshire, by Sree Sankar. Event films, aerial photos and short films, with 3D prints coming soon.',
  image: SITE + 'img/share.jpg',
  logo: SITE + 'img/icon-512.png',
  address: { '@type': 'PostalAddress', addressLocality: 'Watford', addressRegion: 'Hertfordshire', addressCountry: 'GB' },
  areaServed: ['Watford', 'Hertfordshire', 'London'].map(name => ({ '@type': 'Place', name })),
  founder: { '@type': 'Person', '@id': SITE + '#sree', name: 'Sree Sankar', jobTitle: 'Founder', image: SITE + 'img/sree.jpg' },
  sameAs: [IG, YT, TT, FB],
  email: MAIL,
  knowsAbout: ['Drone filming', 'Aerial photography', 'Street films', 'Video editing', '3D printing'],
};
const hero = (k, root, alt, first) =>
  `<picture><source media="(orientation:portrait) and (max-width:600px)" type="image/avif" srcset="${root}full/${k}-q.avif 1080w, ${root}full/${k}-p.avif 1580w" sizes="max(100vw,57vh)"><source media="(orientation:portrait)" type="image/avif" srcset="${root}full/${k}-t.avif"><source type="image/avif" srcset="${root}full/${k}-w.avif 2560w, ${root}full/${k}-x.avif 3840w" sizes="max(100vw,178vh)"><source media="(orientation:portrait)" srcset="${root}img/${k}-p.webp"><img src="${root}img/${k}.webp" alt="${alt}" width="2400" height="1350"${first ? ' fetchpriority="high"' : ''}></picture>`;
// what each main picture shows, for Google Images and for anyone who can't see it
const ALT = {
  lakes: 'Sunset sky reflected in lakes near Watford, seen from a drone',
  cassiobury: 'Cassiobury Park from above at golden hour, with paths between big trees',
  canal: 'Narrowboats moored along a green canal at Rickmansworth Aquadrome, from a drone',
  watford: 'Watford town centre and its tower from above, filmed by drone',
  railway: 'Watford Miniature Railway train on its track through the trees, from straight above',
  fireworks: 'Red and white fireworks over Cassiobury Park on Fireworks Night 2025',
  tree: "Watford's big Christmas tree lit up in white at Pondside",
  oxford: 'Crown-shaped Christmas lights hanging over Oxford Circus at night',
  road: 'Cars with headlights on a wet road in Watford at night',
  concert: 'Two singers on a lit stage in front of the crowd at Cassiobury Park',
};
// ---------- home
const tile = (o, i) =>
  `<a href="${o.u}"${o.film ? ` data-film="${o.film}"` : ' target="_blank" rel="noopener"'}><span class="pic2"><img src="img/${o.i}-m.webp" alt="" width="1000" height="${o.film ? 563 : 1000}" loading="lazy" decoding="async">${i ? '' : '<em>Newest</em>'}</span><strong>${e(o.t)}</strong><small>${day(o.d, 1)}</small></a>`;
const DIALOGS = `<dialog class="d-film" aria-label="Film player"><button class="x" data-close>Close</button><div class="player"></div><div class="bar"><b></b><a href="${SUB}" target="_blank" rel="noopener" class="b">Subscribe</a><button class="t" data-share="now">Share</button><button class="t" data-next>Next film</button></div></dialog>
<dialog class="d-list" aria-labelledby="dl"><button class="x" data-close>Close</button><h2 id="dl">All films</h2><ul>${newestFirst()
  .map(
    k =>
      `<li><a href="${url(k)}" data-film="${k}"><img src="img/${k}-n.webp" srcset="img/${k}-n.webp 640w, img/${k}-m.webp 1080w" sizes="(max-width:860px) 92vw, 320px" alt="" loading="lazy" width="560" height="315"><span>${e(FILMS[k].t)}</span><small>${e(FILMS[k].w)}</small></a></li>`,
  )
  .join('')}</ul></dialog>
<dialog class="d-hire" aria-labelledby="dh"><button class="x" data-close>Close</button><h2 id="dh">Tell me what you have in mind</h2><p>I'm Sree. I film with a drone and an iPhone 17 Pro Max, and I'm based in Watford. You can ask about 3D prints here too. ${REPLY}</p>
<form action="https://formspree.io/f/xrevrgwg" method="POST"><input type="hidden" name="_subject" value="New enquiry - Cine Drift Studios"><label>Your name<input name="name" autocomplete="name" required></label><label>Your email<input name="email" type="email" autocomplete="email" required></label><label class="wide">What would you like, and where?<textarea name="message" rows="4" required></textarea></label><label>When, if you know (optional)<input name="when" placeholder="A date, a month or not sure yet" autocomplete="off"></label><label>What is it for? (optional)<select name="for"><option value="">Choose one</option>${['An event', 'A business or venue', 'A property or place', 'A personal film', 'Aerial photos', 'A 3D print', 'Something else'].map(x => `<option>${x}</option>`).join('')}</select></label><label class="wide">How did you find me? (optional)<select name="found"><option value="">Choose one</option>${['Google or another search', 'Instagram', 'YouTube', 'TikTok', 'Facebook', 'Someone told me', 'I saw you filming', 'Somewhere else'].map(x => `<option>${x}</option>`).join('')}</select></label><input class="hp" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true"><button type="submit">Send message</button><p class="say" role="status"></p><p class="small">Prefer email? Write to <a href="mailto:${MAIL}">${MAIL}</a>. I only use your details to reply to you. <a href="privacy/">Privacy</a></p></form></dialog>`;
const fill = {
  HEAD: head({
    title: 'Cine Drift Studios: drone filming and street films, Watford',
    desc: 'Drone and street films by Sree Sankar in Watford, Hertfordshire. Watch the films, follow what comes next, or ask for one of your own. 3D prints coming soon.',
    data: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': SITE + '#site',
          url: SITE,
          name: 'Cine Drift Studios',
          alternateName: ['Cinedrift Studios', 'CineDriftStudios', 'cinedriftstudios.com'],
          inLanguage: 'en-GB',
          publisher: { '@id': SITE + '#studio' },
        },
        STUDIO,
      ],
    },
  }),
  BLOCK: r('tools/site/block.txt'),
  LINE: r('tools/site/line.txt'),
  NAME: r('tools/site/name.txt'),
  DIALOGS,
  IG,
  YT,
  TT,
  FB,
  MAIL,
  REPLY,
  SIGNUP,
  HIDDEN,
  SIGNUPNOTE,
  VER,
  SWITCH,
  CAPS: V.map(
    v =>
      `<div class="cap"><h2 class="m" style="--k:0"><span>${e(v.h)}</span></h2><div class="m" style="--k:1"><p>${e(v.p)}</p></div><div class="m" style="--k:2"><div class="act"><a class="b" href="${url(v.k)}" data-film="${v.k}">Play the film</a><button class="t" data-share="${v.k}">Share</button></div></div></div>`,
  ).join(''),
  TICKS: V.map(
    (v, i) => `<li><button aria-label="${e(v.h)}" data-film-go="${i}"></button>${i ? '' : '<span id="dot"></span>'}</li>`,
  ).join(''),
  ROWS: [
    [0, 1, 2, 3, 4, 5, 6],
    [6, 7, 8, 9, 1, 0, 2],
    [8, 5, 1, 4, 7, 0, 2],
  ]
    .map(
      (row, n) =>
        `<div class="row">${row
          .map(i => {
            const [k, a] = PH[i],
              f = FILMS[k],
              t = e(f ? f.t : 'Live, up close');
            return `<a href="${f ? url(k) : IG}"${f ? ` data-film="${k}"` : ' target="_blank" rel="noopener"'} data-t="${t}" aria-label="${t}" style="--a:${a}"><img src="img/${k}-m.webp" srcset="img/${k}-n.webp 640w, img/${k}-m.webp 1080w, img/${k}-l.webp 1600w" sizes="(max-width:860px) 352px, 700px" width="1000" height="600" alt="${n ? '' : e(ALT[k])}" loading="lazy" decoding="async"></a>`;
          })
          .join('')}</div>`,
    )
    .join(''),
  IGROW: POSTS.map(tile).join(''),
  YTROW: newestFirst()
    .map((k, i) => tile({ u: url(k), film: k, i: k, t: FILMS[k].t, d: FILMS[k].d }, i))
    .join(''),
};
let home = r('tools/site/tpl.html');
for (const k in fill) home = home.split(`@${k}@`).join(fill[k]);
home = home.replace(/@URL:(\w+)@/g, (m, k) => url(k)).replace(/@T:(\w+)@/g, (m, k) => e(FILMS[k].t));
if (/@[A-Z]+(:\w+)?@/.test(home)) throw Error('left over: ' + home.match(/@[A-Z]+(:\w+)?@/)[0]);
home = home.replace('</body>', () => count() + '</body>');
fs.writeFileSync('index.html', home);
// ---------- every other page
const shell = (o, body) => {
  const root = o.abs || '../'.repeat(o.p.split('/').length - 1);
  const css = ['core.css', 'page.css', ...(o.css || [])];
  fs.mkdirSync(path.dirname(o.f || o.p + 'index.html'), { recursive: true });
  fs.writeFileSync(
    o.f || o.p + 'index.html',
    `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${head({ ...o, root })}
${sheets(root, css)}
</head>
<body${o.cls ? ` class="${o.cls}"` : ''}${o.c ? ` style="--c:${o.c}"` : ''}>
<div class="cut" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => `<i style="--i:${i}"></i>`).join('')}</div>
<a class="skip" href="#main">Skip to the page</a>
<header class="top"><a href="${root || './'}"><img class="lgn" src="${root}img/logo.svg" width="1658" height="156" alt="Cine Drift Studios, home"><img class="lgd" src="${root}img/logo-day.svg" width="1658" height="156" alt="Cine Drift Studios, home"></a><nav aria-label="Main"><a href="${root}films/">Films</a><a href="${root}#photos">Photos</a><a href="${root}#prints">3D prints</a><a href="${root}#follow">Follow</a><a href="${root}#contact">Contact</a></nav>${SWITCH}</header>
<main id="main">
${body(root)}
</main>
<footer><p>Cine Drift Studios. Capture. Create. Drift.</p><div><a href="${IG}" target="_blank" rel="noopener">Instagram</a><a href="${SUB}" target="_blank" rel="noopener">YouTube</a><a href="${TT}" target="_blank" rel="noopener">TikTok</a><a href="${FB}" target="_blank" rel="noopener">Facebook</a><a href="${root}films/">All films</a><a href="${root}drone-filming-watford/">Drone filming in Watford</a><a href="${root}event-filming-watford/">Event filming</a><a href="${root}aerial-photos-watford/">Aerial photos</a><a href="mailto:${MAIL}">Email me</a><a href="${root}privacy/">Privacy</a></div></footer>
<script src="${root}theme.js?v=${VER}"></script><script src="${root}page.js?v=${VER}"></script>${(o.js || []).map(f => `<script src="${root}${f}?v=${VER}"></script>`).join('')}
${count()}</body>
</html>
`,
  );
};
const card = (k, root) =>
  `<a class="card" href="${root}${url(k)}"><span><img src="${root}img/${k}-m.webp" srcset="${root}img/${k}-m.webp 1080w, ${root}img/${k}-l.webp 1600w" sizes="(max-width:860px) 92vw, 33vw" alt="" width="1000" height="600" loading="lazy" decoding="async"></span><strong>${e(FILMS[k].t)}</strong><small>${e(FILMS[k].w)}</small></a>`;
const TI = {
  lakes: 'Sunset over the lakes, drone film',
  cassiobury: 'Cassiobury Park drone film',
  canal: 'Rickmansworth Aquadrome drone film',
  watford: 'Watford drone film: town from above',
  railway: 'Watford Miniature Railway film',
  fireworks: 'Cassiobury Park fireworks 2025',
  tree: 'Watford Christmas lights 2025 film',
  oxford: 'Oxford Circus Christmas lights film',
  road: 'Night lights on a wet road, film',
};
const all = newestFirst(),
  drone = k => /^DJI/.test(FILMS[k].cam);
const crumbs = L => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Cine Drift Studios', ''], ...L].map(([name, p], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: SITE + p,
  })),
});
const trail = (root, L) =>
  `<nav class="trail" aria-label="Where you are"><a href="${root || './'}">Home</a>${L.map(([t, p]) => (p ? `<a href="${root}${p}">${e(t)}</a>` : `<span aria-current="page">${e(t)}</span>`)).join('')}</nav>`;
const mins = n => {
  const m = /PT(?:(\d+)M)?(?:(\d+)S)?/.exec(n),
    a = +m[1] || 0,
    b = +m[2] || 0;
  return [a && `${a} minute${a > 1 ? 's' : ''}`, b && `${b} seconds`].filter(Boolean).join(' ');
};
// the film's picture shows at once; page.js brings in YouTube's player after the page has finished loading, or as soon as someone taps play
const still = (k, root) => {
  const f = FILMS[k];
  return `<a class="play" href="https://www.youtube.com/watch?v=${f.id}" data-yt="${f.id}" data-t="${e(f.t)}" target="_blank" rel="noopener">${f.short ? `<img src="${root}img/${k}-${k === 'road' ? 'p' : 't'}.webp" alt="" width="900" height="1600" fetchpriority="high">` : `<img src="${root}img/${k}-m.webp" srcset="${root}img/${k}-n.webp 640w, ${root}img/${k}-m.webp 1080w, ${root}img/${k}-l.webp 1600w, ${root}img/${k}.webp 2400w" sizes="min(100vw,139vh)" alt="" width="1600" height="900" fetchpriority="high">`}<span><i aria-hidden="true"></i>Play the film</span></a>`;
};
for (const k of all) {
  const f = FILMS[k],
    S = STORIES[k],
    p = url(k),
    near = [...all.filter(x => x !== k && drone(x) === drone(k)), ...all.filter(x => drone(x) !== drone(k))].slice(0, 3),
    desc = f.about.join(' ');
  shell(
    {
      p,
      cls: f.short ? 'tall' : '',
      c: f.c,
      title: TI[k] + ' | Cine Drift Studios',
      desc: S.desc,
      type: 'video.other',
      img: `img/og-${k}.jpg`,
      data: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'VideoObject',
            '@id': SITE + p + '#video',
            name: f.t,
            description: desc,
            thumbnailUrl: [SITE + `img/og-${k}.jpg`],
            uploadDate: f.d,
            duration: f.n,
            embedUrl: 'https://www.youtube.com/embed/' + f.id,
            url: SITE + p,
            inLanguage: 'en-GB',
            creator: { '@type': 'Person', name: 'Sree Sankar' },
            publisher: {
              '@type': 'Organization',
              name: 'Cine Drift Studios',
              logo: { '@type': 'ImageObject', url: SITE + 'img/icon-512.png' },
            },
            ...(f.place ? { contentLocation: { '@type': 'Place', name: f.place } } : {}),
          },
          crumbs([
            ['Films', 'films/'],
            [f.t, p],
          ]),
        ],
      },
    },
    root => `${trail(root, [['Films', 'films/'], [f.t]])}
<article>
<div class="film"><div class="frame">${still(k, root)}</div>
<div class="say"><div><h1>${e(f.t)}</h1>${f.about.map(x => `<p>${e(x)}</p>`).join('')}<div class="act"><a class="b" href="${SUB}" target="_blank" rel="noopener">Subscribe on YouTube</a><button class="t" data-share>Share</button></div></div>
<dl>${f.place ? `<div><dt>Where</dt><dd>${e(f.place)}</dd></div>` : ''}<div><dt>Length</dt><dd>${mins(f.n)}</dd></div><div><dt>Sound</dt><dd>${e(S.hear)}</dd></div><div><dt>Filmed with</dt><dd>${e(f.cam)}</dd></div><div><dt>Edited in</dt><dd>DaVinci Resolve and CapCut</dd></div><div><dt>Published</dt><dd><time datetime="${f.d.slice(0, 10)}">${day(f.d, 1)}</time></dd></div></dl></div></div>
<section class="two"><h2>About this film</h2><div>${S.more.map(x => `<p>${e(x)}</p>`).join('')}<h3>What to look out for</h3><ul>${S.look.map(x => `<li>${e(x)}</li>`).join('')}</ul></div></section>
</article>
<section class="more"><h2>More films</h2><div class="cards">${near.map(x => card(x, root)).join('')}</div><p class="act"><a class="t" href="${root}films/">See all nine films</a></p></section>
<section class="ask"><h2>${drone(k) ? 'Have a place in mind?' : 'Want your event filmed like this?'}</h2><p>I film places, events and stories by drone and on the street, around Watford, Hertfordshire and London.</p><div class="act"><a class="b" href="${root}#hire">Tell me about it</a><a class="t" href="${root}${drone(k) ? 'drone-filming-watford/' : 'event-filming-watford/'}">How filming works</a></div></section>`,
  );
}
// ---------- all films
{
  const group = (t, p, L, root) =>
    `<section class="more"><h2>${t}</h2><p class="lead">${p}</p><div class="cards${L.length === 5 ? ' five' : ''}">${L.map(k => card(k, root)).join('')}</div></section>`;
  shell(
    {
      p: 'films/',
      title: 'All films: Watford by drone and on the street | Cine Drift Studios',
      desc: 'Nine short films by Sree Sankar: Watford, Cassiobury Park and Rickmansworth from the air, and events and streets after dark on an iPhone.',
      img: 'img/share.jpg',
      data: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            '@id': SITE + 'films/#page',
            name: 'All films',
            url: SITE + 'films/',
            inLanguage: 'en-GB',
            isPartOf: { '@id': SITE + '#site' },
          },
          {
            '@type': 'ItemList',
            itemListElement: all.map((k, i) => ({ '@type': 'ListItem', position: i + 1, name: FILMS[k].t, url: SITE + url(k) })),
          },
          crumbs([['Films', 'films/']]),
        ],
      },
    },
    root => `${trail(root, [['Films']])}
<section class="text lead1"><h1>All films</h1><p>Nine short films so far, most of them from Watford and the places around it. Some are from the air, some are from the middle of a crowd.</p></section>
${group('From the sky', 'Filmed with a DJI Mini 4 Pro.', all.filter(drone), root)}
${group(
  'On the street',
  'Filmed by hand on an iPhone 17 Pro Max.',
  all.filter(k => !drone(k)),
  root,
)}
<section class="ask"><h2>Where should I film next?</h2><p>Tell me about a place, an event or a story, and I'll tell you how I'd film it.</p><div class="act"><a class="b" href="${root}#hire">Send me a message</a><a class="t" href="${SUB}" target="_blank" rel="noopener">Subscribe on YouTube</a></div></section>`,
  );
}
// ---------- services. One function so the three pages stay alike
const service = (p, name, type, description) => ({
  '@type': 'Service',
  '@id': SITE + p + '#service',
  name,
  serviceType: type,
  description,
  provider: STUDIO,
  areaServed: [
    'Watford',
    'Rickmansworth',
    'Bushey',
    'Croxley Green',
    'Abbots Langley',
    'Hemel Hempstead',
    'St Albans',
    'Hertfordshire',
    'London',
  ].map(name => ({ '@type': 'Place', name })),
  url: SITE + p,
});
const contact = root =>
  `<section class="ask"><h2>Tell me about it</h2><p>A few lines is enough: the place, the date and what it's for. ${REPLY}</p><div class="act"><a class="b" href="${root}#hire">Send me a message</a><a class="t" href="mailto:${MAIL}">${MAIL}</a></div></section>`;
shell(
  {
    p: 'event-filming-watford/',
    title: 'Event filming Watford: short event films | Cine Drift Studios',
    desc: 'Event filming in Watford and Hertfordshire. Short films of fairs, parades, concerts and community days, filmed from inside the crowd by Sree Sankar.',
    img: 'img/og-tree.jpg',
    data: {
      '@context': 'https://schema.org',
      '@graph': [
        service(
          'event-filming-watford/',
          'Event filming',
          'Event filming',
          'Short films of public events, community days, concerts and launches in Watford, Hertfordshire and London.',
        ),
        crumbs([['Event filming in Watford', 'event-filming-watford/']]),
      ],
    },
  },
  root => `<section class="open">${hero('tree', root, 'The Watford Christmas tree lit up at Pondside after dark', 1)}<h1>Event filming in Watford</h1><p>A short film of the day, made from inside the crowd. For fairs, parades, concerts, launches and community days.</p><div class="act"><a class="b" href="${root}#hire">Tell me about your event</a><a class="t" href="${root}${url('tree')}">Watch the Christmas lights film</a></div></section>
<section class="two"><h2>What it looks like</h2><div><h3><a href="${root}${url('tree')}">Watford Christmas lights, 2025</a></h3><p>The marching bands, Santa on his sleigh, the countdown and the tree coming on. The whole evening in about two and a half minutes.</p><h3><a href="${root}${url('fireworks')}">Fireworks Night at Cassiobury Park, 2025</a></h3><p>It starts at the funfair, moves to the live music and ends with the display. Filmed on a phone from where everyone else was standing.</p></div></section>
<section class="two"><h2>What you get</h2><div><h3>One finished film</h3><p>Edited, coloured and set to music, with the sound of the day where it helps.</p><h3>Wide, upright or both</h3><p>Wide for a website or a big screen. Upright for Instagram, TikTok and YouTube Shorts.</p><h3>A price before you decide</h3><p>It depends on how long the event is and how much you want made from it. I'll tell you before anything is agreed.</p></div></section>
<section class="two"><h2>On the day</h2><ol><li><h3>We plan the moments</h3><p>You tell me what matters most: the opening, the big act, the faces. I note the times so none of them are missed.</p></li><li><h3>I film from the ground</h3><p>I use an iPhone 17 Pro Max, so I can move through a crowd without getting in anyone's way.</p></li><li><h3>The drone, if it's allowed</h3><p>Drones can't fly over crowds. Sometimes there's a good shot of the place before people arrive, and I'll check that first.</p></li><li><h3>I edit it</h3><p>You see it before it goes anywhere, and you tell me if something should change.</p></li></ol></section>
<section class="two"><h2>Good to ask</h2><div><h3>Will people be in the film?</h3><p>At a public event, yes. It helps to put up a sign saying that filming is taking place, and to tell me about anyone who shouldn't be shown.</p><h3>Can you film after dark?</h3><p>Yes. Both films above were made in the evening.</p><h3>Where do you go?</h3><p>Watford, Rickmansworth, Bushey, Hemel Hempstead, St Albans and the rest of Hertfordshire, and into London.</p></div></section>
<section class="more"><h2>Filmed at events and on the street</h2><div class="cards">${['tree', 'fireworks', 'oxford'].map(x => card(x, root)).join('')}</div></section>
${contact(root)}`,
);
shell(
  {
    p: 'aerial-photos-watford/',
    title: 'Aerial photos Watford: drone photography | Cine Drift Studios',
    desc: 'Aerial photos of Watford and Hertfordshire, taken by drone. Parks, buildings, canals and whole streets from above, for a website, a post or a wall.',
    img: 'img/og-cassiobury.jpg',
    data: {
      '@context': 'https://schema.org',
      '@graph': [
        service(
          'aerial-photos-watford/',
          'Aerial photos',
          'Aerial photography',
          'Still pictures taken by drone in Watford, Hertfordshire and London, for websites, social media and prints.',
        ),
        crumbs([['Aerial photos in Watford', 'aerial-photos-watford/']]),
      ],
    },
  },
  root => `<section class="open">${hero('cassiobury', root, 'Cassiobury Park in Watford from above at golden hour', 1)}<h1>Aerial photos in Watford</h1><p>Single pictures from above, taken by drone. For a website, a post or a print on the wall.</p><div class="act"><a class="b" href="${root}#hire">Ask for a photo</a><a class="t" href="${root}#photos">See the photos</a></div></section>
<section class="two"><h2>What works well from above</h2><div><h3>Parks and green places</h3><p>Paths, lakes and tree lines make shapes you never see from the ground, like the ones in <a href="${root}${url('cassiobury')}">Cassiobury Park</a>.</p><h3>Water</h3><p>Canals and lakes look best early or late, when the sky shows in them. <a href="${root}${url('lakes')}">This sunset</a> is a good example.</p><h3>Streets and buildings</h3><p>A venue, a shop or a whole street with the town around it, like <a href="${root}${url('watford')}">Watford from above</a>.</p></div></section>
<section class="two"><h2>How it works</h2><ol><li><h3>Send me the place</h3><p>An address or a pin on a map, and what the picture is for.</p></li><li><h3>I check if I can fly there</h3><p>Some places need permission and some aren't possible. I'll tell you before you spend anything.</p></li><li><h3>We pick the light</h3><p>Early morning and the last hour of sun usually give the best picture. If the weather turns, we move the day.</p></li><li><h3>You get the finished pictures</h3><p>Coloured and ready to use, in the size and shape you need.</p></li></ol></section>
<section class="two"><h2>Good to ask</h2><div><h3>What does it cost?</h3><p>It depends on the place and how many pictures you want. Send me the idea and I'll reply with a price before anything is agreed.</p><h3>What do you use?</h3><p>A DJI Mini 4 Pro. It weighs under 249 g, and I'm registered with the CAA, with a Flyer ID and Operator ID.</p><h3>Can you photograph my house?</h3><p>Often, yes. I keep the picture on your home and away from the neighbours' gardens as much as I can.</p><h3>Can I have a film as well?</h3><p>Yes. It can be done on the same visit. See <a href="${root}drone-filming-watford/">drone filming in Watford</a>.</p></div></section>
<section class="more"><h2>Seen from above</h2><div class="cards">${['cassiobury', 'canal', 'watford'].map(x => card(x, root)).join('')}</div></section>
${contact(root)}`,
);
shell(
  {
    p: 'drone-filming-watford/',
    title: 'Drone filming Watford: aerial video and photos | Cine Drift Studios',
    desc: 'Drone filming, aerial video and aerial photos in Watford, Hertfordshire and London, by Sree Sankar. See the films, how it works, and ask for a price.',
    data: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': SITE + 'drone-filming-watford/#service',
          name: 'Drone filming and street films',
          serviceType: 'Drone filming',
          description: 'Drone filming, aerial video, aerial photos and street films around Watford, Hertfordshire and London.',
          provider: STUDIO,
          areaServed: [
            'Watford',
            'Rickmansworth',
            'Bushey',
            'Croxley Green',
            'Abbots Langley',
            'Hemel Hempstead',
            'St Albans',
            'Hertfordshire',
            'London',
          ].map(name => ({ '@type': 'Place', name })),
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Filming',
            itemListElement: ['Drone filming', 'Aerial photos', 'Event films', 'Short films for social media'].map(name => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Service', name },
            })),
          },
          url: SITE + 'drone-filming-watford/',
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Cine Drift Studios', item: SITE },
            { '@type': 'ListItem', position: 2, name: 'Drone filming in Watford', item: SITE + 'drone-filming-watford/' },
          ],
        },
      ],
    },
  },
  root => `<section class="open">${hero('watford', root, 'Watford seen from above, filmed by drone', 1)}<h1>Drone filming in Watford</h1><p>I'm Sree. I make aerial videos, aerial photos and street films around Watford, Hertfordshire and London.</p><div class="act"><a class="b" href="${root}#hire">Tell me what you have in mind</a><a class="t" href="${root}films/">Watch the films first</a></div></section>
<section class="two"><h2>What I film</h2><div><h3>Places</h3><p>Parks, canals, streets and whole towns from above, like <a href="${root}${url('watford')}">Watford</a>, <a href="${root}${url('cassiobury')}">Cassiobury Park</a> and <a href="${root}${url('canal')}">Rickmansworth Aquadrome</a>.</p><h3><a href="${root}event-filming-watford/">Events</a></h3><p>The crowd, the lights and the big moment, like <a href="${root}${url('fireworks')}">Fireworks Night at Cassiobury</a> and <a href="${root}${url('tree')}">the Watford Christmas lights</a>.</p><h3><a href="${root}aerial-photos-watford/">Aerial photos</a></h3><p>Single pictures from above, for a website, a post or a print on the wall.</p><h3>Short films for your feed</h3><p>Upright cuts made for Instagram, TikTok and YouTube Shorts, or wide ones for a website or a big screen.</p></div></section>
<section class="two"><h2>Where I film</h2><div><p>I live in Watford, so most of my films start here: <a href="${root}${url('cassiobury')}">Cassiobury Park</a>, <a href="${root}${url('railway')}">the miniature railway</a> and the town centre. I can also film in Rickmansworth, Bushey, Croxley Green, Abbots Langley, Hemel Hempstead, St Albans and the rest of Hertfordshire, and I travel into London for street films like <a href="${root}${url('oxford')}">Christmas at Oxford Circus</a>.</p></div></section>
<section class="two"><h2>How it works</h2><ol><li><h3>Tell me about it</h3><p>The place, the date and what the film is for. A few lines is enough.</p></li><li><h3>I check the sky</h3><p>Drones can't fly everywhere, and rain or strong wind can stop a flight. I look at the place first and tell you early what is possible.</p></li><li><h3>We film</h3><p>From the air, from the ground, or both on the same day.</p></li><li><h3>I edit and colour it</h3><p>Pacing, music and colour, finished in DaVinci Resolve and CapCut.</p></li></ol></section>
<section class="two"><h2>What I film with</h2><div><h3>DJI Mini 4 Pro</h3><p>A small drone, under 249 g, that films in 4K and can turn its camera upright for phone screens.</p><h3>iPhone 17 Pro Max</h3><p>For street films and events, where a small camera fits in anywhere.</p><h3>Registered to fly</h3><p>Registered with the CAA, with a Flyer ID and Operator ID.</p></div></section>
<section class="two"><h2>Good to ask</h2><div><h3>What does it cost?</h3><p>It depends on the place, the time it takes and the edit. Send me the idea and I'll reply with a price before anything is agreed.</p><h3>Can you film anywhere?</h3><p>No. Some places, such as those close to an airport, need permission first, and some aren't possible at all. If the drone can't go up, there is often a good film to make from the ground.</p><h3>Do you need permission to film in a Watford park?</h3><p>For council land, such as a park, ask the council first. <a href="https://www.watford.gov.uk/business/filming-watford" target="_blank" rel="noopener">Watford Borough Council</a> has a form for it, and there is usually a fee, so it helps to start early.</p><h3>Can you film at night?</h3><p>Yes, from the ground. My films of <a href="${root}${url('fireworks')}">the Cassiobury fireworks</a> and <a href="${root}${url('road')}">a wet road at night</a> were made on an iPhone after dark.</p><h3>What do I get at the end?</h3><p>A finished film, edited and coloured, in the shape you need: wide, upright or both. If you only want photos, tell me and I'll plan for that.</p><h3>What if the weather is bad?</h3><p>We pick a spare day at the start, so a wet morning doesn't end the film.</p></div></section>
<section class="more"><h2>Filmed nearby</h2><div class="cards">${['railway', 'fireworks', 'canal'].map(x => card(x, root)).join('')}</div></section>
${contact(root)}`,
);
shell(
  {
    p: 'privacy/',
    title: 'Privacy | Cine Drift Studios',
    desc: 'What this website does with your details, why, and how long it keeps them, in plain words.',
  },
  root => `<section class="text"><h1>Privacy</h1><p>This website is run by one person: Sree Sankar, trading as Cine Drift Studios, in Watford. I'm the one responsible for your details. You can write to me at <a href="mailto:${MAIL}">${MAIL}</a>.</p>
<h2>When you send a message</h2><p>I get your name, your email address, what you wrote, and the optional answers if you gave them. I use them only to reply to you and, if we go ahead, to do the work.</p><p>The legal reason is that you asked me to get in touch, either about work you might want from me or because it's in both our interests that I answer. The form is delivered by Formspree, which keeps a copy so the message can reach me.</p><p>If we don't end up working together, I delete your message within 12 months. If we do, I keep what the tax rules ask me to keep, for as long as they ask.</p>
${CONFIRM ? `<h2>When you sign up for emails</h2><p>I keep your email address so I can send you the newsletter: new films, 3D prints and news from the studio. The legal reason is your consent: nothing is saved until you press the button in the email that asks you to confirm.</p><p>Every email has an unsubscribe link, and you can also just write to me. I keep your address until you unsubscribe. Resend sends the emails and holds the list. I don't sell it or share it with anyone else.</p>` : `<h2>When you sign up for emails</h2><p>I keep your email address so I can send you the newsletter: new films, 3D prints and news from the studio. The legal reason is your consent, which you give by signing up.</p><p>You can unsubscribe any time by writing to me. I keep your address until you do. Formspree passes your address to me and keeps a copy. I don't sell it or share it with anyone else.</p>`}
<h2>When you watch a film</h2><p>Films play through YouTube, using its privacy-enhanced player. On a film page the player loads shortly after the page does, so YouTube sees that you visited, and its own privacy rules apply.</p>
<h2>Instagram and YouTube posts</h2><p>My latest Instagram posts are saved on this website once a day, so Instagram isn't told that you looked at them. If that copy is ever missing, they come through a service called Behold instead. The list of videos comes from YouTube, and your browser remembers it for 12 hours. Nothing about you is saved with it.</p>
<h2>Counting visits</h2><p>This website has no adverts. It counts visits with Cloudflare Web Analytics, so I can see how many people come and which pages they like. It uses no cookies, and I can't see who you are. Your browser remembers if you chose light mode, and that stays on your own device.</p><p>${PROXY ? 'The website is hosted on GitHub Pages and protected by Cloudflare. Both keep' : 'The website is hosted on GitHub Pages, which keeps'} basic records, such as internet addresses, to run ${PROXY ? 'their services' : 'its service'} safely. My reason for this is to keep the website working and to know if it's useful.</p>
<h2>Where your details go</h2><p>Formspree, ${CONFIRM ? 'Resend, ' : ''}GitHub, Cloudflare and Google are American companies, so your details may be handled in the United States. Each of them sets out how it protects them in its own terms.</p>
<h2>Your right to object</h2><p><strong>You can ask me to stop using your details at any time.</strong> Write to <a href="mailto:${MAIL}">${MAIL}</a> and I'll stop, unless the law says I have to keep them.</p>
<h2>Your other rights</h2><p>You can ask what I hold about you, ask for a copy, and ask me to correct it, delete it or stop using it for a while. You can take back your consent whenever you like. It's free, and I'll answer within one month.</p><p>If you're not happy with my answer, you can complain to the Information Commissioner's Office at <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener">ico.org.uk</a>.</p>
<p class="small">Last changed on ${day(CHANGED, 1)}.</p></section>`,
);
shell(
  {
    p: 'where-is-this/',
    title: 'Where is this? Watford picture puzzle | Cine Drift Studios',
    desc: 'Four close-ups from films made in and around Watford. Slide to zoom out, pick the place, and see how many you know.',
    img: 'img/og-railway.jpg',
    css: ['game.css'],
    js: ['game.js'],
  },
  root => `<section class="intro"><h1>Where is this?</h1><p>Four close-ups from the films. Slide to zoom out, then pick the place. See how many you know.</p></section>
<section id="game" aria-label="Picture puzzle"><noscript><p>The game needs JavaScript. You can still <a href="${root}films/">watch all nine films</a>.</p></noscript>
<div id="play"><div><div class="view"><img id="shot" src="${root}img/game/railway-m.webp" alt="A close-up from one of the films" width="1200" height="900" sizes="(max-width:860px) 100vw, 56vw" fetchpriority="high"></div><label class="zoom"><span>Zoom out</span><input id="zoom" type="range" min="0" max="100" value="0" step="1"></label></div>
<div><p id="count"></p><h2 id="clue" tabindex="-1">Which place is this?</h2><div id="choices" role="group" aria-label="Pick the place"></div><div id="result" role="status"></div><div class="act"><button class="b" id="next" type="button" hidden>Next picture</button><a class="t" id="watch" href="${root}films/" hidden>Watch this film</a></div></div></div>
<div id="end" hidden><h2 id="score" tabindex="-1">Your score</h2><p id="verdict"></p><div class="act"><button class="b" data-share>Share</button><button class="t" id="again" type="button">Play again</button><a class="t" href="${root}films/">Watch the films</a></div></div></section>
<section class="ask"><h2>Get the next one by email</h2><p>New films, the stories behind them and an early look at what's next. Only when there's something worth sharing.</p><div class="act"><a class="b" href="${root}#follow">Sign up</a></div></section>`,
);
shell(
  {
    p: '404.html',
    f: '404.html',
    abs: '/',
    index: false,
    title: 'Page not found | Cine Drift Studios',
    desc: 'This page does not exist.',
  },
  root =>
    `<section class="open">${hero('road', root, '')}<h1>This road doesn't go anywhere</h1><p>The page you were looking for isn't here. The films are.</p><div class="act"><a class="b" href="${root}#films">Watch the films</a><a class="t" href="${root}">Back to the start</a></div></section>`,
);
// newsletters anyone can open: each finished letter sits in tools/site/newsletters
const LETTERS_OUT = fs.readdirSync('tools/site/newsletters').map(f => f.replace('.html', ''));
for (const n of LETTERS_OUT) {
  fs.mkdirSync(`newsletter/${n}`, { recursive: true });
  const t = r(`tools/site/newsletters/${n}.html`).replace('@COUNT@', count());
  fs.writeFileSync(`newsletter/${n}/index.html`, LAUNCH ? t : t.replace('</title>', '</title><meta name="robots" content="noindex">'));
}
// an old address that Google still knows: send people to the About me part of the home page
fs.writeFileSync(
  'about-us.html',
  `<!DOCTYPE html>\n<html lang="en-GB"><head><meta charset="utf-8"><title>About me | Cine Drift Studios</title><link rel="canonical" href="${SITE}"><meta http-equiv="refresh" content="0; url=/#me"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><p><a href="/#me">About me has moved to the home page.</a></p></body></html>\n`,
);
const pages = [
  '',
  'films/',
  ...all.map(url),
  'drone-filming-watford/',
  'event-filming-watford/',
  'aerial-photos-watford/',
  'where-is-this/',
  ...LETTERS_OUT.map(n => `newsletter/${n}/`),
  'privacy/',
];
const film = p => all.find(k => url(k) === p),
  x = v => e(v).replace(/>/g, '&gt;').replace(/'/g, '&apos;'),
  secs = n => {
    const m = /PT(?:(\d+)M)?(?:(\d+)S)?/.exec(n);
    return (+m[1] || 0) * 60 + (+m[2] || 0);
  };
const extra = p => {
  const k = film(p);
  if (k) {
    const f = FILMS[k];
    return `<image:image><image:loc>${SITE}img/${k}-l.webp</image:loc></image:image><video:video><video:thumbnail_loc>${SITE}img/og-${k}.jpg</video:thumbnail_loc><video:title>${x(f.t)}</video:title><video:description>${x(STORIES[k].desc)}</video:description><video:player_loc>https://www.youtube.com/embed/${f.id}</video:player_loc>${f.n ? `<video:duration>${secs(f.n)}</video:duration>` : ''}<video:publication_date>${f.d}</video:publication_date><video:family_friendly>yes</video:family_friendly></video:video>`;
  }
  return p === ''
    ? ['railway', 'cassiobury', 'fireworks', 'canal', 'tree', 'lakes', 'watford', 'oxford']
        .map(k => `<image:image><image:loc>${SITE}img/${k}-l.webp</image:loc></image:image>`)
        .join('')
    : '';
};
fs.writeFileSync(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${pages.map(p => `  <url><loc>${SITE}${p}</loc><lastmod>${today}</lastmod>${extra(p)}</url>`).join('\n')}\n</urlset>\n`,
);
fs.writeFileSync(INDEXNOW + '.txt', INDEXNOW);
fs.writeFileSync(
  'robots.txt',
  LAUNCH ? `User-agent: *\nAllow: /\nDisallow: /tools/\n\nSitemap: ${SITE}sitemap.xml\n` : 'User-agent: *\nDisallow: /\n',
);
fs.writeFileSync(
  'site.webmanifest',
  JSON.stringify(
    {
      name: 'Cine Drift Studios',
      short_name: 'Cine Drift Studios',
      start_url: './',
      display: 'browser',
      background_color: '#060708',
      theme_color: '#060708',
      icons: [192, 512].map(s => ({ src: `img/icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })),
    },
    null,
    1,
  ),
);
console.log((LAUNCH ? 'launch' : 'preview') + ' build:', pages.length + 1, 'pages');
