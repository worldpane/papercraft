# Worldpane Offline Adapter: Native Pop-Up Papercraft Engine (`papercraft`)

This document is **only the Worldpane offline-runtime adapter** for the full upstream `xikhar/papercraft` (MIT) skill, extended with pure-browser `Craft.*` modes (hand-cut watercolor cardstock & backlit perforated papercut shadowbox, adapted from `lampooo/handcraft-3d-studio`, MIT). We preserve the **complete, uncompressed upstream craft skill and progressive references** rather than summarizing them away.

> **READ FIRST (Mandatory)**: Before designing or writing any papercraft scene, call `read_file` on:
> 1. **`skill/references/archetypes/papercraft/SKILL.md`** — the full 12 laws of papercraft (100–250 piece full-bleed world density, layered cut-paper illustrations, cut edges, matte lighting & colored soft shadows, macro tilt-shift lens, subject-derived palettes, hinge motion, living life).
> 2. Read the deep upstream craft references progressively as needed for your world:
>    - `skill/references/archetypes/papercraft/procedural-art.md` — **`P.layer`, `P.parts`, `drawnPiece`, `P.rim`** layered cut-paper illustration craft (the #1 visual quality jump over flat gradients).
>    - `skill/references/archetypes/papercraft/worlds.md` — full-bleed edge-to-edge world density, grouping, clearings, diorama layering, and open-built walkable structures.
>    - `skill/references/archetypes/papercraft/look.md` — lighting angles, shadow tinting, focus band (`focusHeight`), and silhouette checks.
>    - `skill/references/archetypes/papercraft/structures.md` — `boxFold`, `prismFold`, `crossCard`, `layeredCard`, `makeCard`, and custom folded structures.
>    - `skill/references/archetypes/papercraft/palettes.md` — deriving authentic paper palettes for any subject.
>    - `skill/references/archetypes/papercraft/mechanisms.md` — hinges, bridges, decks, terraces, and `WalkField`.
>    - `skill/references/archetypes/papercraft/motion.md` — springy overshoot/settle, idle sway, and `createLife`.
>    - `skill/references/archetypes/papercraft/three-js.md` — Three.js + `paperkit-3d` + `harness` internals.
>    - `skill/references/archetypes/papercraft/paper-ui.md` — tactile papercraft controls for interactive mode.
>    - `skill/references/archetypes/papercraft/sound.md` — optional WebAudio paper sounds (strictly muted in ordinary desktop mode; interactive mode only).
>    - `skill/references/archetypes/papercraft/image-gen.md` — optional image-generation workflow (only if `generate_image_asset` is available in this session).

---

## Worldpane Offline Runtime & SDK v2 Mapping (What Replaces Upstream CDN / CLI)

1. **Pre-bundled offline files already in workspace root**:
   - `./papercraft-engine.js` (bundles `paperkit-2d`, `paperkit-3d`, `harness`, `craft-modes`, `paper-life`, `paper-motion`, `paper-sound`, bound to local `./vendor/three.module.js` and Wallpaper SDK v2 pause/resume/resize lifecycle).
   - `./PAPERCRAFT-LICENSE.txt` (preserve as-is; credit `xikhar/papercraft (MIT) · lampooo/handcraft-3d-studio (MIT) · Three.js r181 (MIT)` in `wallpaper.json` `source`).
   - `./vendor/three.module.js` (**keep `./vendor/`** — required by `./papercraft-engine.js`).
   - **Do NOT read `./papercraft-engine.js` source** — import its exports directly.
2. **Exact ES Module imports & upstream module mapping** (replaces upstream `import ... from './lib/...'` and Three.js CDN):
   ```js
   import * as THREE from './vendor/three.module.js';
   import {
     createHarness, MOODS, Craft, P2, P3, Motion, Sound,
     makeCard, crossCard, boxFold, prismFold, layeredCard, imageCard,
     paperMaterial, paperTextures, createLife,
   } from './papercraft-engine.js';
   ```
   - **Module namespace mapping**: upstream `./lib/paperkit-2d.js` exports live on **`P2.*`** (e.g., `P2.drawnPiece`, `P2.rng`, `P2.shade`, `P2.rgba`, `P2.shape`, `P2.roughen`, `P2.validateOutline`); `./lib/paperkit-3d.js` exports live on **`P3.*`** (plus top-level `makeCard, crossCard, boxFold, prismFold, layeredCard, imageCard, paperMaterial, paperTextures`); `./lib/paper-motion.js` → **`Motion.*`**; `./lib/paper-sound.js` → **`Sound.*`**; `./lib/paper-life.js` → **`createLife`**; craft sub-styles live on **`Craft.*`**.
   - **Exact argument signatures that avoid trial-and-error**:
     - `boxFold({ w, d, wallH, roofH, overhang, paper: H.paper, seed, paints: { front, gable, roof } })`
     - `prismFold(footprintPts, { h, roof, roofH, paper: H.paper, seed, paints: { wall, roof } })` *(note: `paints` keys are `wall` and `roof`, NOT `side`/`top`)*
     - `createLife({ scene: H.scene, camera: H.camera, heroHeight, seed, wind, box, groundY })` returns `{ group, fallers, motes, flyers, flock, puffs, mist, cloudShadows, bursts, critter, update(dt), reset(), setNight(k), time }` *(call `life.update(dt)` inside `H.onStep`, NOT `step(dt)`)*
     - `H = createHarness({ ground, stock, view: { pitch, dist, target, fov }, bounds: { x0, x1, z0, z1 }, mood, moods, crossTurn })` returns `{ scene, camera, renderer, paper, printGround, popup, stack, lamp, glowing, fold, setOpen, mixMood, onStep, onTap, pick, start, ... }`.
3. **Optional Craft Sub-Modes (`Craft.*` + `MOODS.lightbox`)** — choose only when the user's subject calls for hand-cut cardstock stickers or a backlit perforated paper-carving shadowbox (for classic pop-up dioramas, keep standard `makeCard` / `boxFold` / `prismFold`):
   - **Backlit Paper-Carving Shadowbox (`MOODS.lightbox` + `Craft.createPapercutArtist`)**:
     - Pass `mood: 'lightbox'` (or `H.mixMood('lightbox')`) to switch into warm-amber backlit lighting with elevated paper translucency (`uPaperTrans`) and deep teak shadow framing.
     - Paint razor-sharp perforated art with `const a = Craft.createPapercutArtist(w, h); a.layer({ drawPath, fill, holes: (g, mode) => { Craft.cutLatticeWindow(g, ... , { mode }); Craft.cutFloralMedallion(g, cx, cy, r, 6, mode); Craft.cutCloudScroll(g, cx, cy, s, mode); } });`.
     - Mount with `Craft.cutoutCard(a, { height, paper: H.paper, thickness: 0.06 })` — builds a laminated 3D cutout card with alpha-tested `customDepthMaterial`, casting **real perforated filigree shadows** across the stage floor and front sheets.
     - Add warm internal glow layers between depth planes with `const glow = Craft.backlight(H.scene, x, y, z, { color: '#ffbd59', intensity: 3.2, distance: 18 })` (breathe gently in `H.onStep` via `glow.userData.baseIntensity`).
   - **Hand-Cut Watercolor Cardstock (`Craft.createCardstockArtist` + `finishCardstockRim`)**:
     - Paint layered watercolor-bleed paper art with `const a = Craft.createCardstockArtist(w, h); a.layer({ drawPath, fill, detail }); a.finishCardstockRim(6, '#f7f0e0');` (or wrap any transparent canvas with `Craft.cardstockRim(canvas, { rimPx: 6, rimColor: '#f7f0e0' })`) and mount with `Craft.cutoutCard(a, { height, paper: H.paper })`.
4. **Inspection & Verification (replaces upstream Python / Playwright / `capture.py` / `measure.py` / `ffmpeg`)**:
   - Ignore upstream CLI commands (`capture.py`, `measure.py`, `ab_sheet.py`, `paper_textures.py`, `ffmpeg`) — they do not exist in this sandbox.
   - Use **`render_preview`** (including `timeOfDay`, `parameters`, `delayMs`), **`test_interaction`**, and **`consult_reviewer`** directly.
5. **Desktop Wallpaper Three-State Contract (`skill/references/interaction-design.md` & `skill/references/artwork.md`)**:
   - **Ordinary desktop mode**: 100% clean full-bleed viewport (zero floating UI/buttons/labels, strictly silent audio), alive with subtle `createLife` + breeze motion; tapping real in-scene objects via `H.onTap` triggers tactile `H.fold` / light / prop responses persisted in `window.wallpaper.state`.
   - **Interactive mode**: reveal high-contrast `[data-wallpaper-controls]` only while interactive, supporting genuine exploration / sandbox customization (persisted via `window.wallpaper.setState` so everything stays on the desktop after `Esc`).
   - **Offline-only**: zero external URLs or CDNs; every piece, texture, and shader runs 100% locally.
