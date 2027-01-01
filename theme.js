/* The light and dark switch. Dark is the normal look. The choice is kept on the visitor's own device and used on every page. */
(() => {
  const root = document.documentElement,
    KEY = 'cds-theme',
    btns = [...document.querySelectorAll('.thm')],
    still = matchMedia('(prefers-reduced-motion: reduce)'),
    meta = document.querySelector('meta[name=theme-color]');
  const light = () => root.dataset.theme === 'light';
  function show() {
    const on = light();
    btns.forEach(b => b.setAttribute('aria-checked', on));
    if (meta) meta.content = on ? '#E9EDEF' : '#060708';
  }
  function set(on, save) {
    if (on) root.dataset.theme = 'light';
    else delete root.dataset.theme;
    if (save)
      try {
        localStorage.setItem(KEY, on ? 'light' : 'dark');
      } catch (e) {}
    show();
    dispatchEvent(new Event('themechange'));
  }
  let busy = 0;
  // five layers slide across, the light changes behind them
  function swap(on) {
    if (busy) return;
    if (still.matches || !document.body.animate) return set(on, 1);
    busy = 1;
    btns.forEach(b => b.setAttribute('aria-checked', on));
    const w = document.createElement('div'),
      c = on ? '#F7F9FA,#CBD3D7' : '#0E1113,#2B3236';
    w.className = 'thw';
    w.setAttribute('aria-hidden', 'true');
    w.innerHTML = [0, 1, 2, 3, 4]
      .map(i => `<b style="top:${i * 20}%;background:linear-gradient(${i % 2 ? 270 : 90}deg,${c})"></b>`)
      .join('');
    document.body.append(w);
    const run = (a, b, d) =>
      Promise.all(
        [...w.children].map(
          (s, i) =>
            s.animate([{ transform: `translateX(${i % 2 ? -a : a}%)` }, { transform: `translateX(${i % 2 ? -b : b}%)` }], {
              duration: d,
              delay: i * 38,
              easing: 'cubic-bezier(.7,0,.2,1)',
              fill: 'both',
            }).finished,
        ),
      );
    run(-102, 0, 360)
      .then(() => {
        set(on, 1);
        return new Promise(r => setTimeout(r, 70));
      })
      .then(() => run(0, 102, 460))
      .catch(() => {
        if (light() !== on) set(on, 1);
      })
      .then(() => {
        w.remove();
        busy = 0;
      });
  }
  btns.forEach(b => b.addEventListener('click', () => swap(!light())));
  // changed in another tab, or coming back with the browser's Back button
  const again = () => {
    let v;
    try {
      v = localStorage.getItem(KEY);
    } catch (e) {
      return;
    }
    if ((v === 'light') !== light()) set(v === 'light');
  };
  addEventListener('storage', e => {
    if (e.key === KEY) again();
  });
  addEventListener('pageshow', e => {
    if (e.persisted) again();
  });
  show();
})();
