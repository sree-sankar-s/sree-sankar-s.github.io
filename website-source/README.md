# Source of the Cine Drift Studios website
The live website is on the `main` branch. This folder holds the files it is built from.

- `data.js`: every film, the opening order, the photo rows and the newest posts
- `_tpl.html`: the home page. `build.mjs`: every other page
- `stage.js`: the 3D logo and print (bundled into `stage.min.js` with three.js, using `c.json` for the logo shape)
- `node build.mjs --launch` builds the version for `main`; without `--launch` the pages stay hidden from Google

The previous website is on the `old-website` branch.
