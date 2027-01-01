/* Where is this? Four close-ups from the films. The picture starts zoomed in; the slider zooms it out.
   The newsletter links straight to an answer for the first picture, like /where-is-this/#b. */
const ROUNDS = [
  {
    k: 'railway',
    at: [47, 42],
    zoom: 3.3,
    clue: "Filmed by drone, from straight above. There's a good chance you've sat on it.",
    options: ['Watford Junction', 'Cassiobury Park', 'Oxhey Park', 'Vicarage Road'],
    right: 1,
    story: "It's Watford Miniature Railway, which runs through the trees in Cassiobury Park.",
    film: 'watford-miniature-railway',
  },
  {
    k: 'tree',
    at: [45, 52],
    zoom: 5,
    clue: 'Filmed on a phone, just after dark, with a crowd all around.',
    options: ['Pondside, Watford', 'Covent Garden, London', 'Watford Junction', 'Cassiobury Park'],
    right: 0,
    story: "It's Watford's Christmas tree at Pondside, on the night the lights were switched on in 2025.",
    film: 'watford-christmas-lights-2025',
  },
  {
    k: 'canal',
    at: [43, 66],
    zoom: 3.6,
    clue: 'Filmed by drone on a bright day. People live and travel in these.',
    options: ['Little Venice, London', 'Camden Lock, London', 'Rickmansworth Aquadrome', 'Cassiobury Park'],
    right: 2,
    story: "They're narrowboats, moored along the canal at Rickmansworth Aquadrome.",
    film: 'rickmansworth-aquadrome-narrowboats',
  },
  {
    k: 'oxford',
    at: [40, 24],
    zoom: 3.4,
    clue: 'Filmed by hand on a phone. Thousands of people walk under it every December.',
    options: ['Piccadilly Circus', 'Watford High Street', 'Carnaby Street', 'Oxford Circus'],
    right: 3,
    story: "It's the big crown of lights hanging over Oxford Circus in London.",
    film: 'oxford-circus-christmas-lights',
  },
];
const $ = s => document.querySelector(s);
const box = $('#game'),
  img = $('#shot'),
  slide = $('#zoom'),
  list = $('#choices'),
  say = $('#result'),
  go = $('#next'),
  watch = $('#watch');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let n = 0,
  score = 0,
  done = false,
  raf;

const draw = () => {
  const r = ROUNDS[n],
    z = r.zoom ** (1 - slide.value / 100);
  img.style.transform = `scale(${z})`;
  slide.setAttribute('aria-valuetext', slide.value < 5 ? 'Close up' : slide.value > 95 ? 'The whole picture' : `${slide.value} percent zoomed out`);
};
// ease the picture out to the full view
const zoomOut = () => {
  cancelAnimationFrame(raf);
  const from = +slide.value,
    t0 = performance.now(),
    long = calm ? 1 : 1600;
  const step = t => {
    const p = Math.min(1, (t - t0) / long),
      e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
    slide.value = from + (100 - from) * e;
    draw();
    if (p < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
};
const show = () => {
  const r = ROUNDS[n];
  done = false;
  cancelAnimationFrame(raf);
  slide.value = 0;
  img.style.transformOrigin = `${r.at[0]}% ${r.at[1]}%`;
  img.srcset = `../img/game/${r.k}-m.webp 1200w, ../img/game/${r.k}.webp 2000w`;
  img.src = `../img/game/${r.k}-m.webp`;
  img.alt = 'A close-up from one of the films';
  $('#count').textContent = `Picture ${n + 1} of ${ROUNDS.length}`;
  $('#clue').textContent = r.clue;
  list.replaceChildren(
    ...r.options.map((t, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = t;
      b.onclick = () => answer(i);
      return b;
    }),
  );
  say.replaceChildren();
  go.hidden = watch.hidden = true;
  draw();
};
const answer = i => {
  if (done) return;
  done = true;
  const r = ROUNDS[n],
    yes = i === r.right,
    last = n === ROUNDS.length - 1;
  score += yes;
  [...list.children].forEach((b, j) => {
    b.disabled = true;
    if (j === r.right) {
      b.className = 'right';
      b.append(Object.assign(document.createElement('span'), { textContent: 'Right answer' }));
    } else if (j === i) {
      b.className = 'wrong';
      b.append(Object.assign(document.createElement('span'), { textContent: 'Your answer' }));
    }
  });
  const h = document.createElement('strong'),
    p = document.createElement('p');
  h.textContent = yes ? 'Yes, well spotted.' : 'Not this time.';
  p.textContent = r.story;
  say.replaceChildren(h, p);
  img.alt = r.story;
  watch.href = `../films/${r.film}/`;
  go.textContent = last ? 'See your score' : 'Next picture';
  go.hidden = watch.hidden = false;
  zoomOut();
  // on a phone the answer sits below the picture, so bring it into view once the picture has zoomed out
  setTimeout(() => go.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }), calm ? 0 : 1900);
};
const finish = () => {
  $('#play').hidden = true;
  $('#end').hidden = false;
  $('#score').textContent = `${score} out of ${ROUNDS.length}`;
  $('#verdict').textContent = [
    'Every one of these looks different from above. Have another go, you know the answers now.',
    'One spotted. The films show you the rest.',
    'Two spotted, and not one of them was easy.',
    'Three spotted. You clearly look up when you walk around.',
    'All four. You know these places from every angle.',
  ][score];
  $('#score').focus();
};
slide.addEventListener('input', () => {
  cancelAnimationFrame(raf);
  draw();
});
go.addEventListener('click', () => {
  if (n === ROUNDS.length - 1) return finish();
  n++;
  show();
  $('#clue').focus({ preventScroll: true });
  box.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
});
$('#again').addEventListener('click', () => {
  n = score = 0;
  $('#play').hidden = false;
  $('#end').hidden = true;
  show();
});
show();
// an answer tapped in the newsletter
const sent = 'abcd'.indexOf(location.hash.slice(1, 2) || '-');
if (sent > -1) {
  addEventListener('load', () => box.scrollIntoView({ block: 'start' }));
  setTimeout(() => answer(sent), calm ? 0 : 900);
}
