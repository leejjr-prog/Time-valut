# Time Vault — Prismatic Reverie

A personal collection of 25 favorites across Cars, Anime, Movies, Manga & Comics, Games and Novels. Both novels share first place.

## Run locally

With Node.js 22 installed, run `npm ci` and then `npm run dev -- --port 3000`. Open http://localhost:3000. For static hosting, run `npm run build` and serve the contents of `docs`.

## Explore

- Scroll, swipe vertically or press up and down to reveal or rewind. Click Scroll to reveal for automatic playback.
- Switch favorites with the horizontal arrows. Drag the revealed Bugatti Chiron to see eight illustrated angles.
- Turn on sound before revealing a favorite to hear a synthesized cue.
- Use Edit vault to change a title, key details, note or artwork. Save favorite stores changes in this browser on this device. Choose Restore original and save to revert that entry. Clearing site data removes local edits.

## Project

The starting collection lives in `src/data.js`. Artwork is stored locally in `public`. The car cover uses a Three.js mesh with a CSS fallback. The vehicles use rendered studio images. The other chapters use perspective, clipping and GSAP to animate illustrated artwork. All artwork is illustrative.

With the server running on port 3000 and Chromium installed at /usr/bin/chromium, run `npm test` for navigation and editing checks. Run `node scratch/test.cjs` for WebGL and mobile captures.

## GitHub Pages

[Open Time Vault](https://leejjr-prog.github.io/Time-valut/)

Pages serves the root of `main`. Edit files in `src/` and `public/`, then run `npm run build` and commit both the updated `docs/` directory and generated root `index.html`. The root entry loads its assets from `docs/`, which can also be hosted independently.

To check a deployed copy, run `VAULT_URL=https://leejjr-prog.github.io/Time-valut/ npm test` with Chromium installed.
