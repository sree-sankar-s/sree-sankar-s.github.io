/* Every page except the home page: sharing, and the film player. */

// Share: the phone's own share sheet, or copy the link
document.addEventListener('click', async e => {
  const button = e.target.closest('[data-share]');
  if (!button) return;
  const url = document.querySelector('link[rel=canonical]').href;
  const title = document.title;
  try {
    if (navigator.share) {
      await navigator.share({ title, url });
      return;
    }
    await navigator.clipboard.writeText(url);
    button.textContent = 'Link copied';
  } catch (err) {
    if (err.name === 'AbortError') return;
    button.textContent = 'Copy failed';
  }
  setTimeout(() => (button.textContent = 'Share'), 2200);
});

// Away from the real address (previews) YouTube can't play inside the page, so the picture stays a link to YouTube
const live = /(^|\.)cinedriftstudios\.com$|\.github\.io$/.test(location.hostname);

/* The film player. The page shows the film's own picture first, which is light and quick.
   YouTube's player comes in on top when someone taps play, or by itself once the page has
   finished loading and been quiet for a moment (Google only lists a film if the player is
   really on the page). On slow connections, or with data saving on, it waits for the tap. */
const still = document.querySelector('.play[data-yt]');
if (still && live) {
  const net = navigator.connection || {};
  const slow = net.saveData || /2g|3g/.test(net.effectiveType || '');
  let frame;

  // put the player behind the picture, then show it once it has loaded
  const bring = play => {
    if (frame) frame.remove();
    frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${still.dataset.yt}?rel=0&playsinline=1${play ? '&autoplay=1' : ''}`;
    frame.title = still.dataset.t;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allowFullscreen = true;
    frame.addEventListener(
      'load',
      () => {
        const focus = play || document.activeElement === still;
        still.remove();
        frame.classList.add('on');
        if (focus) frame.focus();
      },
      { once: true },
    );
    still.after(frame);
  };

  still.addEventListener(
    'click',
    e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      still.classList.add('wait');
      bring(true);
    },
    { once: true },
  );

  if (!slow) {
    const later = () =>
      setTimeout(() => {
        if (!frame) bring(false);
      }, 3500);
    if (document.readyState === 'complete') later();
    else addEventListener('load', later, { once: true });
  }
}

// In previews the folders need their file name
if (!live) {
  document.querySelectorAll('a[href]').forEach(a => {
    const m = a.getAttribute('href').match(/^((?:\.\.?\/)*(?:[\w-]+\/)*)(#.*)?$/);
    if (m && m[1]) a.setAttribute('href', m[1] + 'index.html' + (m[2] || ''));
  });
}
