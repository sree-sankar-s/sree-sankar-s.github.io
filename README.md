# Cine Drift Studios

The website at [cinedriftstudios.com](https://cinedriftstudios.com). Plain HTML, CSS and JavaScript, hosted on GitHub Pages.

## To change something

1. Film details are in `data.js`. The longer film stories are in `tools/site/stories.mjs`.
2. The home page is `tools/site/tpl.html`. Every other page is in `tools/site/build.mjs`.
3. Run `node tools/site/build.mjs --launch`. It writes all the pages and the sitemap. Don't edit the finished `.html` files by hand, because the next run replaces them.
4. If a `.css` or `.js` file changed, raise `VER` in `build.mjs` by one.

## What runs by itself

| When | What |
| --- | --- |
| Every day | Saves the newest Instagram posts into `feed/` |
| Every Monday | Checks links, titles, speed and accessibility. Opens an issue only if something is wrong |
| After each change | Tells Bing and others that pages have changed |

The 3D scenes come from `tools/site/stage.js`, packed with esbuild into `stage.min.js`.
