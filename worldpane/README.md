# Worldpane Adaptation (`worldpane` branch)

This branch maintains the offline **AI Live Wallpaper (Worldpane)** adaptation of [xikhar/papercraft](https://github.com/xikhar/papercraft) (MIT).

## Branch Model
- `main`: Clean upstream mirror of `xikhar/papercraft`. Never commit Worldpane changes here.
- `worldpane`: Additive adaptation under `worldpane/` only (zero edits to upstream `skills/papercraft/assets/lib/*` for clean `git merge main`).

## What Is Adapted
- Wallpaper SDK v2 harness (`worldpane/harness.js`): native `window.wallpaper.loop`, `contentReady()`, `onTap`, settled initial pop-up boot so fast cover captures never see flat cards, and `maxPixelRatio` clamping
- Single-file minified ESM bundle (`papercraft-engine.js`) externalizing `three` to `./vendor/three.module.js` (zero bare specifiers, zero importmaps, zero CDN URLs)

## Build Offline Artifact
```bash
node worldpane/build-engine.mjs --out dist
```
Outputs:
- `dist/papercraft-engine.js` (~150 KB minified ESM importing `./vendor/three.module.js`)
- `dist/PAPERCRAFT-LICENSE.txt` (verbatim upstream MIT license)
- `dist/papercraft.md` (concise API playbook for AI Creation Workbench)
