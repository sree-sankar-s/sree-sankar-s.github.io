/* The home page: the 3D scenes, the films that open as you scroll, the menu, photos, prints and the follow section.
   Shared helpers ($, $$, clamp, ease), the player and the enquiry form are in core.js. Film details are in data.js.
   Order: films, daylight in the menu, menu, sizes, 3D scenes and painting each frame, loading, email sign-up. */
const root = document.documentElement,
  hd = $('header'),
  show = $('#show'),
  filmsEl = $('#films'),
  scr = $('#scr'),
  wipe = $('#wipe'),
  bars = $$('i', wipe);
bars.forEach((b, i) => (b.style.top = i * 20 + '%'));
// ---------- films. Pictures load just before they are needed, with lighter ones for phones
// which version of a full-screen picture suits this screen: p phone, t tall tablet, w wide, x extra-large wide
const kind = v => {
  const r = devicePixelRatio || 1,
    w = innerWidth * r,
    h = innerHeight * r;
  if (h > w) return w <= 1500 && h <= 2950 ? 'p' : 't';
  if (Math.min(innerWidth, innerHeight) < 500) return 'w';
  return w <= 2650 && h <= (v.a < 1 ? 2000 : 1500) ? 'w' : 'x';
};
scr.innerHTML = V.map(
  (v, i) =>
    `<div class="f">${[0, 1, 2, 3, 4].map(j => `<div class="s ${j % 2 ? 'r' : ''}" style="top:${j * 20}%"><img alt="" style="top:${-j * 99.26}%" decoding="async"></div>`).join('')}</div>`,
).join('');
const FE = $$('.f', scr).map(f => ({ el: f, s: $$('.s', f) })),
  CE = $$('.cap'),
  dot = $('#dot'),
  amb = $('#amb'),
  lamp = $('#lamp'),
  shade = $('#shade'),
  NL = $$('#nm svg'),
  need = i => {
    const F = FE[i],
      v = V[i];
    if (!F) return;
    const n = kind(v);
    if (F.on === n || (F.on === 'x' && n === 'w')) return;
    const first = !F.on;
    F.on = n;
    const old = `img/${v.k}${innerHeight > innerWidth ? '-p' : ''}.webp`,
      set = u =>
        F.s.forEach(z => {
          z.firstElementChild.src = u;
        }),
      im = new Image();
    im.src = F.old ? old : `full/${v.k}-${n}.avif`;
    if (first) set(im.src);
    im.decode().then(
      () => {
        if (F.on === n) set(im.src);
      },
      () => {
        F.old = 1;
        if (F.on === n) set(old);
      },
    );
  };
const PO = $$('.ps'),
  WHO = $('.who'),
  CH = $$('.ch');
const RW = $$('.row'),
  LR = $$('.pr'),
  ST = $$('.step'),
  cnt = $('#cnt b');
// ---------- the sun over Watford, worked out from today's date
function sun(d) {
  const r = Math.PI / 180,
    lat = 51.656,
    lng = -0.396,
    J = d / 864e5 + 2440587.5 - 2451545,
    n = Math.round(J - 0.0009 + lng / 360),
    Js = n + 0.0009 - lng / 360,
    M = (357.5291 + 0.98560028 * Js) * r,
    C = (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)) * r,
    L = M + C + (102.9372 + 180) * r,
    Jt = Js + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L),
    dc = Math.asin(Math.sin(L) * Math.sin(23.4397 * r)),
    w = Math.acos((Math.sin(-0.833 * r) - Math.sin(lat * r) * Math.sin(dc)) / (Math.cos(lat * r) * Math.cos(dc))) / r / 360,
    toD = j => new Date((j + 2451545 - 2440587.5) * 864e5);
  return [toD(Jt - w), toD(Jt + w)];
}
{
  const hm = d => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' }),
    noon = o => {
      const d = new Date();
      d.setUTCHours(12, 0, 0, 0);
      return +d + o * 864e5;
    },
    tick = () => {
      const now = Date.now(),
        [r, s] = sun(noon(0)),
        up = now > r && now < s,
        next = now < r ? r : now < s ? s : sun(noon(1))[0];
      $('#sl').textContent = (up ? 'Sunset' : 'Sunrise') + ' in Watford';
      $('#st').textContent = hm(next);
      const a = $('#arc'),
        p = up ? a.getPointAtLength((a.getTotalLength() * (now - r)) / (s - r)) : { x: now < r ? 6 : 170, y: 72 };
      $('#sd').setAttribute('cx', p.x);
      $('#sd').setAttribute('cy', p.y);
    };
  tick();
  setInterval(tick, 6e4);
  // point at the sun: today's daylight plays from dawn to dusk
  const box = $('.sun'),
    arc = $('#arc'),
    dot = $('#sd'),
    sl = $('#sl'),
    st = $('#st');
  let run = 0;
  window.dayRun = () => {
    if (run || calm) return;
    run = 1;
    const [r, s] = sun(noon(0)),
      t0 = performance.now(),
      Ln = arc.getTotalLength();
    sl.textContent = 'Daylight today';
    const f = t => {
      const k = clamp((t - t0) / 1700),
        e = ease(k),
        q = arc.getPointAtLength(Ln * e);
      dot.setAttribute('cx', q.x);
      dot.setAttribute('cy', q.y);
      const m = Math.round(((s - r) / 6e4) * e);
      st.textContent = `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
      if (k < 1) requestAnimationFrame(f);
      else
        setTimeout(() => {
          run = 0;
          tick();
        }, 1700);
    };
    requestAnimationFrame(f);
  };
  box.addEventListener('pointerenter', dayRun);
}
// ---------- getting around: five layers slide across, the page changes behind them
const OPEN = 1.75,
  STEP = 1.05,
  ys = () => innerHeight,
  topOf = e => e.getBoundingClientRect().top + scrollY;
function yOf(id, film, end) {
  if (id === 'top') return 0;
  if (id === 'films') return topOf(show) + (OPEN + 0.02 + (film || 0) * STEP) * ys();
  const e = $('#' + id),
    t = topOf(e);
  return end
    ? t + e.offsetHeight - 2 * ys() + ys() * 0.98
    : t +
        (id === 'prints'
          ? ys() * 0.12
          : id === 'photos'
            ? ys() * 0.25
            : id === 'me'
              ? mob
                ? -62
                : ys() * 0.35
              : id === 'follow'
                ? ys() * 0.04
                : 0);
}
let busy = 0;
const land = (id, k) => {
  try {
    history.replaceState(null, '', id === 'top' ? location.pathname : '#' + id);
  } catch (e) {}
  if (k) {
    const e = id === 'top' ? $('.brand') : $('#' + id);
    e.tabIndex < 0 && (e.tabIndex = -1);
    e.focus({ preventScroll: true });
  }
};
function go(id, o = {}) {
  menu(0);
  const y = yOf(id, o.film, o.end),
    jump = () => {
      scrollTo({ top: y, behavior: 'instant' });
      cur = y;
      paint(performance.now(), 1);
      land(id, o.key);
    };
  if (calm) {
    jump();
    return;
  }
  if (busy) return;
  if (o.soft && Math.abs(y - scrollY) < ys() * 1.6) {
    scrollTo({ top: y, behavior: 'smooth' });
    return;
  }
  busy = 1;
  wipe.style.visibility = 'visible';
  const T = (i, a, b) =>
    bars[i].animate([{ transform: `translateX(${a}%)` }, { transform: `translateX(${b}%)` }], {
      duration: 520,
      delay: i * 48,
      easing: 'cubic-bezier(.7,0,.2,1)',
      fill: 'both',
    });
  Promise.all(bars.map((b, i) => T(i, i % 2 ? 102 : -102, 0).finished))
    .then(() => {
      jump();
      return new Promise(r => setTimeout(r, 60));
    })
    .then(() => Promise.all(bars.map((b, i) => T(i, 0, i % 2 ? -102 : 102).finished)))
    .then(() => {
      wipe.style.visibility = 'hidden';
      busy = 0;
    });
}
// ---------- menu: leans towards the pointer, and each drawing takes a turn on its own
const MI = $$('.mi'),
  PS = $$('.mw svg'),
  mark = $('.mark'),
  prog = $('.prog'),
  fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
MI.forEach((m, i) => {
  m.style.setProperty('--m', i);
  $$('li', m).forEach((l, n) => l.style.setProperty('--n', n));
});
let hx = 0,
  hy = 0,
  inHd = 0;
if (fine && !calm) {
  hd.addEventListener('pointermove', e => {
    inHd = 1;
    hx = e.clientX;
    hy = e.clientY;
    hd.style.setProperty('--hx', hx + 'px');
    hd.style.setProperty('--hy', hy + 'px');
  });
  hd.addEventListener('pointerleave', () => (inHd = 0));
}
const lean = PS.map(() => [0, 0]);
function leanAll() {
  PS.forEach((p, i) => {
    let a = 0,
      b = 0;
    if (inHd && !mob) {
      const r = MI[i].getBoundingClientRect(),
        dx = hx - (r.left + 45),
        dy = hy - (r.top + 55),
        f = Math.max(0, 1 - Math.hypot(dx, dy) / 330);
      a = clamp(dx / 150, -1, 1) * f;
      b = clamp(dy / 110, -1, 1) * f;
    }
    const L = lean[i];
    if (!a && !b && Math.abs(L[0]) + Math.abs(L[1]) < 0.002) return;
    L[0] += (a - L[0]) * 0.12;
    L[1] += (b - L[1]) * 0.12;
    p.style.setProperty('--ry', L[0] * 26 + 'deg');
    p.style.setProperty('--rx', -L[1] * 20 + 'deg');
    p.style.setProperty('--dx', L[0] * 6 + 'px');
    p.style.setProperty('--dy', L[1] * 5 + 'px');
  });
}
let turn = 0,
  idle = 0;
function take() {
  clearTimeout(idle);
  if (calm) return;
  const free = !document.hidden && !inHd && !busy && (mob ? hd.classList.contains('menu') : !hd.classList.contains('small'));
  if (free && turn < 24) {
    const k = turn++ % (MI.length + 1);
    if (k === MI.length) mob || dayRun();
    else {
      MI[k].classList.add('play');
      setTimeout(() => MI[k].classList.remove('play'), k === MI.length - 1 ? 900 : 2400);
    }
    idle = setTimeout(take, k === MI.length ? 6000 : 2700);
  } else idle = setTimeout(take, 1500);
}
idle = setTimeout(take, 4200);
function markAt() {
  const n = $('.mi.now .wd');
  if (!n || mob) {
    mark.style.opacity = 0;
    return;
  }
  const r = n.getBoundingClientRect();
  mark.style.opacity = 1;
  mark.style.transform = `translate(${(markAt.x = markAt.x === undefined || calm ? r.left : mix(markAt.x, r.left, 0.16))}px,${r.bottom + (hd.classList.contains('small') ? 6 : 5)}px) scaleX(${(markAt.w = markAt.w === undefined || calm ? r.width : mix(markAt.w, r.width, 0.16)) / 100})`;
}
const tog = $('.tog');
function menu(v) {
  if (v && !calm) {
    hd.classList.remove('redraw', 'draw');
    void hd.offsetWidth;
    hd.classList.add('redraw');
    turn = 0;
    clearTimeout(idle);
    idle = setTimeout(take, 1900);
  }
  hd.classList.toggle('menu', !!v);
  tog.setAttribute('aria-expanded', !!v);
  tog.setAttribute('aria-label', v ? 'Close menu' : 'Menu');
  root.classList.toggle('locked', !!v);
  $('main').inert = !!v;
}
tog.onclick = () => menu(!hd.classList.contains('menu'));
document.addEventListener('click', e => {
  const f = e.target.closest('[data-film-go]'),
    g = e.target.closest('[data-go]');
  if (f) {
    e.preventDefault();
    if (e.detail) f.blur();
    go('films', { film: +f.dataset.filmGo, soft: !!f.closest('#reel'), key: !e.detail && !f.closest('#reel') });
  } else if (g) {
    e.preventDefault();
    if (e.detail) g.blur();
    go(g.dataset.go, { end: 'end' in g.dataset, key: !e.detail });
  } else if (e.target.closest('nav [data-open]')) menu(0);
});
addEventListener('keydown', e => {
  if (e.key === 'Escape' && hd.classList.contains('menu')) {
    menu(0);
    tog.focus();
  }
  if ($('dialog[open]') || e.target.closest('input,textarea')) return;
  const s = (scrollY - topOf(show)) / ys();
  if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && s < OPEN + N * STEP) {
    const i = Math.round((s - OPEN) / STEP) + (e.key === 'ArrowRight' ? 1 : -1);
    if (i >= 0 && i < N) {
      e.preventDefault();
      go('films', { film: i, soft: 1 });
    }
  }
});
// ---------- one loop paints everything
var mob = false;
let Q = 1,
  slow = [],
  W = 1,
  H = 1,
  cur = scrollY,
  last = 0,
  t0 = 0,
  mx = 0,
  my = 0,
  sx = 0,
  sy = 0,
  G = null,
  on = -1,
  M = {};
try {
  G = STAGE.stage($('#c'));
} catch (e) {
  root.classList.add('no3');
}
// light and dark: the 3D stage changes with the page (theme.js does the rest)
const dayNow = () => {
  if (G) G.day(root.dataset.theme === 'light');
};
if (root.dataset.theme === 'light') dayNow();
addEventListener('themechange', () => {
  dayNow();
  paint(performance.now(), 1);
});
function size() {
  W = root.clientWidth;
  H = innerHeight;
  mob = W <= 860;
  G && G.size(W, H, devicePixelRatio, Q);
  FE.forEach((F, i) => F.on && need(i));
  const o = e => {
    const t = topOf(e);
    return { t, h: e.offsetHeight };
  };
  M = { show: o(show), ph: o($('#photos')), pr: o($('#prints')), me: o($('#me')), fo: o($('#follow')), ct: o($('#contact')) };
  const sl = (id, p) => {
    const r = $(id).getBoundingClientRect(),
      q = $(id).closest(p).getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top - q.top + r.height / 2, h: Math.min(r.height, r.width * 1.05) };
  };
  M.s1 = sl('#s1', '.pin');
  M.s2 = sl('#s2', '.pin');
  M.s3 = sl('#s3', 'section');
  M.rw = RW.map(r => r.scrollWidth);
  M.lr = LR.map(r => ({ w: r.scrollWidth, t: topOf(r.parentElement) }));
}
addEventListener('resize', () => {
  size();
  paint(performance.now(), 1);
});
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') {
    mx = e.clientX / W - 0.5;
    my = e.clientY / H - 0.5;
  }
});
const out = t => 1 - Math.pow(1 - t, 3),
  lerpC = (a, b, t) => {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
      A = p(a),
      B = p(b);
    return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], t))).join()})`;
  };
const rect = v => {
  if (v.a >= 1) {
    if (mob) {
      const h = Math.min(H * 0.6, W * 1.05);
      return [0, 66, W, h];
    }
    return [0, 0, W, H];
  }
  if (mob) return [0, 0, W, H];
  const h = H,
    w = h * Math.max(v.a, 0.6);
  return [Math.min(W - w, W * 0.9 - w), 0, w, h];
};
function paint(t, force) {
  const s = (cur - M.show.t) / H,
    sm = cur > H * 0.12;
  hd.classList.toggle('small', sm);
  if (sm !== paint.sm) {
    paint.sm = sm;
    if (sm) {
      hd.classList.remove('draw');
      MI.forEach(m => m.classList.remove('play'));
    }
  }
  const inShow = s < OPEN + N * STEP + 0.4;
  let lensAt = null;
  const intro = calm ? 1 : clamp((t - t0) / 2300);
  // which 3D scene is in view
  const pr = (cur - M.pr.t) / H,
    ct = (cur - M.ct.t) / H;
  if (G) {
    if (s < OPEN)
      lensAt = G.draw({
        mode: 'c',
        slot: M.s1,
        intro,
        fly: calm ? (s > 0.7 ? 1 : 0) : clamp((s - 0.12) / 1.35),
        phone: mob,
        px: sx,
        py: sy,
        t: calm ? 0 : t,
      });
    else if (pr > -1 && pr < M.pr.h / H)
      G.draw({
        mode: 't',
        slot: { ...M.s2, y: M.s2.y - Math.min(0, pr) * H - Math.max(0, pr - (M.pr.h / H - 1)) * H },
        grow: clamp((pr + 0.25) / 2.7, 0.012, 1),
        phone: mob,
        px: sx,
        py: sy,
        t: calm ? 0 : t,
      });
    else if (ct > -1.1)
      G.draw({
        mode: 'c',
        slot: { ...M.s3, y: M.s3.y - ct * H },
        intro: calm ? 1 : clamp((ct + 0.5) / 0.45),
        fly: 0,
        phone: mob,
        px: sx,
        py: sy,
        t: calm ? 0 : t,
      });
  }
  if (inShow || force) {
    const q = clamp((s - 0.12) / 1.35),
      op = $('.open');
    // the name leaves in layers
    op.style.visibility = q > 0.42 ? 'hidden' : '';
    op.style.opacity = 1 - clamp((q - 0.2) / 0.18);
    NL.forEach((l, i) => {
      const a = 1 - out(clamp(intro * 2.1 - 0.25 - i * 0.16)),
        b = clamp((q - 0.02 - i * 0.02) / 0.34);
      l.style.transform = `translate(${(i % 2 ? 1 : -1) * b * b * 70}%,${a * 105}%)`;
    });
    const vis = q > 0.2;
    filmsEl.style.visibility = vis ? 'visible' : 'hidden';
    if (vis) {
      const f = clamp((s - OPEN) / STEP, 0, N - 1),
        i = Math.min(N - 2, Math.floor(f)),
        p = clamp((f - i - 0.42) / 0.5);
      // the lens opens on to the first film
      if (lensAt && s < OPEN && lensAt.r < Math.hypot(W, H)) {
        filmsEl.style.clipPath = `circle(${lensAt.r + 1}px at ${lensAt.x}px ${lensAt.y}px)`;
      } else filmsEl.style.clipPath = G || q > 0.6 ? 'none' : 'circle(0)';
      lamp.style.opacity = 1 - clamp((q - 0.42) / 0.34);
      lamp.style.visibility = q >= 0.8 ? 'hidden' : '';
      const A = rect(V[i]),
        B = rect(V[i + 1]),
        m = ease(p),
        z0 = i || !mob ? 1 : ease(clamp((q - 0.72) / 0.28)),
        R = A.map((v, k) => mix(mix([0, 0, W, H][k], v, z0), B[k], m));
      scr.style.transform = `translate(${R[0]}px,${R[1]}px) scale(${1 + 0.12 * (1 - clamp(q * 1.1 - 0.1))})`;
      scr.style.width = R[2] + 'px';
      scr.style.height = R[3] + 'px';
      amb.style.background = `radial-gradient(70% 90% at ${((R[0] + R[2] / 2) / W) * 100}% 55%,${lerpC(V[i].c, V[i + 1].c, m)},transparent)`;
      need(i);
      need(i + 1);
      need(i + 2);
      FE.forEach((F, j) => {
        const show = j === i || (j === i + 1 && p > 0);
        F.el.style.visibility = show ? 'visible' : 'hidden';
        if (!show) return;
        F.el.style.zIndex = j;
        F.s.forEach((z, k) => {
          const d = k % 2 ? 1 : -1,
            o = j === i + 1 ? ease(clamp(p * 1.7 - k * 0.17)) : 1;
          z.style.transform = `translateX(${(1 - o) * d * 101}%)`;
          z.style.setProperty('--e', o > 0 && o < 1 ? 1 : 0);
        });
      });
      const wide = mix(V[i].a >= 1 ? 1 : 0, V[i + 1].a >= 1 ? 1 : 0, m);
      shade.style.opacity = mob ? 1 : mix(0.35, 1, wide);
      const n = q < 0.9 ? -1 : p < 0.3 ? i : p > 0.72 ? i + 1 : -1;
      if (n !== on) {
        on = n;
        CE.forEach((c, j) => c.classList.toggle('on', j === n));
      }
      dot.style.left = (f / (N - 1)) * 100 + '%';
      $('#reel').style.opacity = q < 0.92 ? 0 : 1;
      $('#reel').style.visibility = q < 0.92 ? 'hidden' : '';
    }
    // back at the top: switch the film pictures off too, or the last one stays on screen
    else {
      filmsEl.style.clipPath = 'circle(0)';
      FE.forEach(F => (F.el.style.visibility = 'hidden'));
      if (on >= 0) {
        on = -1;
        CE.forEach(c => c.classList.remove('on'));
      }
    }
  }
  const ph = (cur - M.ph.t) / H;
  if (ph > -1.1 && ph < M.ph.h / H) {
    const k = clamp((ph + 1) / (M.ph.h / H));
    RW.forEach((r, i) => {
      const free = Math.max(0, M.rw[i] - W);
      r.style.transform = `translateX(${-(i % 2 ? 1 - k : k) * free}px)`;
    });
  }
  // the portrait closes up out of five layers
  const me = (cur - M.me.t) / H;
  if (me > -1.1 && me < M.me.h / H) {
    const q = clamp((me + (mob ? 0.95 : 0.72)) / (mob ? 0.7 : 0.85));
    PO.forEach((z, k) => {
      const d = k % 2 ? 1 : -1,
        o = ease(clamp(q * 1.6 - k * 0.15));
      z.style.transform = `translateX(${(1 - o) * d * 101}%)`;
      z.style.setProperty('--e', o > 0 && o < 1 ? 1 : 0);
    });
    WHO.classList.toggle('on', me > (mob ? -0.55 : -0.12));
  }
  const fo = (cur - M.fo.t) / H;
  if (fo > -1.1 && fo < M.fo.h / H) {
    const q = 1 - out(clamp((fo + 1) / 0.8));
    CH.forEach(
      (c, i) => (c.style.transform = mob || calm ? '' : i === 1 ? `translateY(${q * 26}%)` : `translateX(${(i - 1) * q * 40}%)`),
    );
  }
  {
    const lt = (cur - M.lr[0].t) / H;
    if (lt > -1.1 && lt < 1.4) {
      const k = ease(clamp((lt + 0.5) / 1.05));
      LR.forEach((r, i) => {
        r.style.transform = mob || calm ? '' : `translateX(${-(i % 2 ? 1 - k : k) * Math.max(0, M.lr[i].w - W)}px)`;
      });
    }
  }
  if (pr > -1) {
    const g = clamp((pr + 0.25) / 2.7, 0.012, 1),
      L = Math.min(14, Math.floor(g * 14) + 1);
    if (cnt.textContent != L) cnt.textContent = L;
    const n = pr < -0.35 ? -1 : pr < 0.75 ? 0 : pr < 2.1 ? 1 : 2;
    ST.forEach((e, i) => e.classList.toggle('on', i === n));
  }
  const at =
    ct >= -0.4
      ? 'contact'
      : fo > -0.4
        ? 'follow'
        : pr > -0.4
          ? 'prints'
          : me > -0.4
            ? 'me'
            : ph > -0.4
              ? 'photos'
              : s > 1.3
                ? 'films'
                : '';
  $$('.mi').forEach(e => e.classList.toggle('now', e.dataset.s === at));
}
function frame(t) {
  requestAnimationFrame(frame);
  if ($('dialog[open]') || document.hidden) return;
  if (!t0) t0 = t;
  const gap = t - last,
    dt = Math.min(60, gap) || 16;
  last = t;
  if (G && Q > 0.7 && t - t0 > 4000 && !busy && gap < 90) {
    slow.push(gap);
    if (slow.length > 90) {
      const a = slow.sort((x, y) => x - y)[45];
      slow = [];
      if (a > 24) {
        if (!G.easy) {
          G.easy = 1;
          G.lite();
        } else {
          Q = Math.max(0.7, Q * 0.88);
          G.size(W, H, devicePixelRatio, Q);
        }
      }
    }
  }
  cur = calm ? scrollY : cur + (scrollY - cur) * (1 - Math.exp(-dt / 110));
  if (Math.abs(cur - scrollY) < 0.3) cur = scrollY;
  sx += (mx - sx) * 0.06;
  sy += (my - sy) * 0.06;
  paint(t);
  leanAll();
  markAt();
  prog.style.transform = `scaleX(${cur > H * 0.12 ? clamp(cur / (root.scrollHeight - H)) : 0})`;
}
// ---------- email sign-up. Goes to Formspree, or to the cds-letters program (which emails the person to confirm first).
// Which one is set by CONFIRM in tools/site/build.mjs
$('#mail').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target,
    s = $('.say2', f);
  if (!LIVE) {
    s.textContent = 'This is a preview, so nothing was sent.';
    return;
  }
  s.textContent = 'Sending…';
  const confirm = f.action.includes('workers.dev');
  try {
    const r = await fetch(
      f.action,
      confirm
        ? {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: f.email.value, website: f._gotcha.value }),
          }
        : { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } },
    );
    if (!r.ok) throw r.status;
    f.reset();
    s.textContent = confirm
      ? 'Nearly there. Check your inbox and press the button in my email.'
      : "You're on the list.";
  } catch (x) {
    s.textContent =
      x === 429
        ? 'That was a few tries in a row. Please wait a minute.'
        : "That didn't send. Check your connection and try again.";
  }
});
// on the real address, the newest videos and Instagram posts load by themselves
if (LIVE) {
  const l = document.createElement('script');
  l.src = 'live.js';
  document.body.append(l);
}
size();
document.fonts.ready.then(size);
const OLD = { work: 'films', about: 'me', social: 'follow', tech: 'me', hire: 'contact' };
addEventListener('load', () => {
  size();
  need(0);
  need(1);
  let i = 2;
  const rest = () => {
    if (i < N) {
      need(i++);
      setTimeout(rest, 900);
    }
  };
  setTimeout(rest, 3500);
  byHash();
});
function byHash() {
  let h = location.hash.slice(1);
  if (h === 'hire' && !D.hire.open) open_(D.hire);
  h = OLD[h] || h;
  if (['films', 'photos', 'me', 'prints', 'follow', 'contact'].includes(h)) {
    scrollTo({ top: yOf(h), behavior: 'instant' });
    cur = scrollY;
  }
}
addEventListener('hashchange', byHash);
setTimeout(size, 900);
requestAnimationFrame(frame);
