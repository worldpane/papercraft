# Style Engine Playbook: Native Pop-Up Papercraft Engine (`papercraft`)

Use this playbook when building **authentic photographed pop-up book papercraft dioramas** powered by the pre-bundled offline `./papercraft-engine.js` engine (adapted from `xikhar/papercraft`, MIT, bound to local `./vendor/three.module.js` and Wallpaper SDK v2).

> **CRITICAL**: `./papercraft-engine.js`, `./PAPERCRAFT-LICENSE.txt`, and `./vendor/three.module.js` are ALREADY pre-bundled beside `index.html`!
> - **Do NOT read `./papercraft-engine.js` source** — use this API reference directly.
> - **Keep `./vendor/`** (Three.js is required by `papercraft-engine.js`), preserve `PAPERCRAFT-LICENSE.txt`, and credit `xikhar/papercraft (MIT) · Three.js r181 (MIT)` in `wallpaper.json` `source`.

---

## 1. Exact Offline HTML Shell & Working Pattern (`index.html`)

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#d8cbb0;}canvas{display:block;width:100%;height:100%;touch-action:none;}</style>
</head>
<body>
<script type="module">
import * as THREE from './vendor/three.module.js';
import {
  createHarness, MOODS, P2,
  makeCard, crossCard, boxFold, prismFold, layeredCard, paperMaterial,
  createLife,
} from './papercraft-engine.js';

// 1. Derive YOUR OWN subject palette (warm cream stock, muted paper hues, contrasting accents)
const C = {
  ground: '#dfd6c8', wash: '#c9c2b6', path: '#f2e8d4',
  pine: '#466a58', hillA: '#7d9299', hillB: '#9eb0b5',
  wall: '#ede2ce', roof: '#b94c38', wood: '#7b4e31', stone: '#9a9389',
  glow: '#ffcf6a', ink: '#2d1e14',
};

// 2. Create harness: camera looks down 42-50 deg into the printed ground (ground runs past every edge!)
const H = createHarness({
  ground: C.ground,
  stock: '#f6efe0',
  view: { pitch: 46, dist: 58, target: [0, 2.0, -4], fov: 28 },
  bounds: { x0: -60, x1: 60, z0: -60, z1: 36 },
  mood: 'golden', // 'day' | 'golden' | 'dusk' | 'night'
  crossTurn: 36,  // wide enough for smooth interactive orbit
});

// 3. Paint the printed ground sheet (washes, torn paper paths/streams, clustered drifts)
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
  washes([C.wash, C.ground, '#d6ccb8']);
  const pathX = (z) => Math.sin(z * 0.14) * 4.5 + Math.sin(z * 0.27 + 1.2) * 2.2;
  torn(band(pathX, () => 1.5), C.path);
  ribbon(pathX, 0.8, P2.rgba('#faf2e0', 0.45), undefined, undefined, 0.2);
  drifts((x, y) => {
    g.strokeStyle = P2.rgba('#687d63', 0.7); g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5); g.stroke();
  });
});

// 4. Layered-collage painters (NEVER flat solid fills: combine gradient + marks + innerShade + hand-drawn details)
const rnd = P2.rng(42);
const paintWall = (P) => {
  P.gradient(P2.shade(C.wall, 0.08), P2.shade(C.wall, -0.14), 0.35);
  P.marks('brick', { color: P2.shade(C.stone, -0.35), alpha: 0.32, size: 0.09 });
  P.innerShade(P2.shade(C.wall, -0.45), { alpha: 0.32, blurPx: 8 });
  const { g, W, H: ch } = P;
  g.fillStyle = C.ink; g.fillRect(W * 0.24, ch * 0.34, W * 0.2, ch * 0.26);
  g.fillStyle = C.glow; g.fillRect(W * 0.26, ch * 0.36, W * 0.16, ch * 0.22);
};
const paintRoof = (P) => {
  P.gradient(P2.shade(C.roof, 0.12), P2.shade(C.roof, -0.18), 0.25);
  P.marks('shingle', { color: P2.shade(C.roof, -0.42), alpha: 0.48, size: 0.11 });
  P.innerShade(P2.shade(C.roof, -0.5), { alpha: 0.35, blurPx: 7 });
};
const paintPine = (P) => {
  P.gradient(P2.shade(C.pine, 0.16), P2.shade(C.pine, -0.22), 0.3);
  P.marks('dot', { color: P2.shade(C.pine, 0.35), alpha: 0.4, size: 0.05, density: 0.5 });
  P.innerShade(P2.shade(C.pine, -0.55), { alpha: 0.38, blurPx: 8 });
};

// 5. Layered backdrop hills via H.stack (parallel curved paper sails stepped in value)
const hillShape = (w, h, lean = 0.1) => {
  const pts = [[w / 2, 0]];
  for (let i = 1; i < 24; i++) {
    const t = i / 24, x = w / 2 - t * w;
    pts.push([x, h * Math.pow(Math.sin(t * Math.PI), 0.85) * (0.94 + 0.06 * Math.sin(t * 9 + lean))]);
  }
  pts.push([-w / 2, 0]);
  return pts;
};
H.stack(0, -24, [
  { pts: hillShape(46, 11, 0.2), paint: (P) => P.gradient(C.hillB, P2.shade(C.hillB, -0.18), 0.3), d: 0 },
  { pts: hillShape(38, 7.5, 1.4), paint: (P) => P.gradient(C.hillA, P2.shade(C.hillA, -0.18), 0.3), d: 5 },
]);

// 6. Folded 3D building via boxFold + hinged popup
const lodgeNode = boxFold({ w: 6.5, d: 4.8, wallH: 4.2, roofH: 2.8, paper: H.paper, seed: 11, paints: { front: paintWall, gable: paintWall, roof: paintRoof } });
const lodgeHandle = H.popup(null, null, { node: lodgeNode, height: 7.0, x: 5.5, z: -4.5, yaw: -0.22, level: true });
const lamp = H.lamp(5.5, 3.0, -2.0, 2.2);

// 7. Dense groups of crossed trees, bushes & rocks
const pinePts = (w, h) => P2.roughen([[w * 0.12, 0], [w * 0.5, h * 0.22], [w * 0.34, h * 0.48], [w * 0.42, h * 0.52], [0, h], [-w * 0.42, h * 0.52], [-w * 0.34, h * 0.48], [-w * 0.5, h * 0.22], [-w * 0.12, 0]], rnd);
for (const [tx, tz, s] of [[-11, -7, 1.1], [-9, -11, 1.25], [13, -8, 1.0], [15, -2, 0.9], [-14, 1, 1.15], [12, 5, 1.05]]) {
  H.popup(pinePts(4.8 * s, 8.2 * s), paintPine, { x: tx, z: tz, cross: true, sway: 0.45 });
}

// 8. Living paper creatures / weather via createLife
const life = createLife({ scene: H.scene, camera: H.camera, seed: 9, box: { w: 42, d: 34, h: 12 } });
life.birds?.({ count: 4, color: '#f5ead6' });
H.onStep((t, dt) => { life.step(dt); });

// 9. Three-state interaction + wallpaper.state persistence + parameters
const wp = window.wallpaper;
let state = Object.assign({ lit: true, mood: 'golden' }, wp?.state || {});
const applyMood = () => {
  H.mixMood(state.mood);
  if (lamp) lamp.intensity = state.lit ? 3.5 : 0.4;
};
H.onTap(() => {
  state.lit = !state.lit;
  H.fold(lodgeHandle, false, 0);
  setTimeout(() => H.fold(lodgeHandle, true, 0), 220);
  applyMood();
  wp?.setState?.(state);
});
wp?.onParameters?.((p) => { if (p.mood && MOODS[p.mood]) { state.mood = p.mood; applyMood(); } });

H.start();
applyMood();
</script>
</body>
</html>
```

---

## 2. Engine API Quick Reference (`./papercraft-engine.js`)

- **`createHarness(opts)`**:
  - `ground` (hex ground sheet base color), `stock` (paper cream tint, default `'#f7f0e2'`), `view: { pitch, dist, target, fov }` (`pitch` 42–52°, `fov` 24–32°), `bounds: { x0, x1, z0, z1 }`, `mood: 'day' | 'golden' | 'dusk' | 'night'`, `moods`, `crossTurn: 36`.
  - Returns `H`: `H.scene`, `H.camera`, `H.paper`, `H.printGround(draw)`, `H.popup(pts, paint, opts)`, `H.stack(x, z, layers)`, `H.lamp(x, y, z, k)`, `H.glowing(group)`, `H.fold(handle, open, delay)`, `H.setOpen(open)`, `H.mixMood(a, b, k)`, `H.onStep((t, dt) => ...)`, `H.onTap(({ clientX, clientY, x, y, interactive, hits }) => ...)`, `H.pick(cx, cy, objs)`, `H.start()`.
- **`H.popup(pts, paint, opts)`**:
  - `x`, `z`, `yaw` (omit for smart auto-facing), `cross: true | 'full' | 'half' | 'quarter'`, `sway` (`0..1` gentle wind), `scale`, `node` (`boxFold(...)`, `prismFold(...)`, or custom `THREE.Group` with `height`), `level: true` (upright building), `res` (`0.6..1.0`). Returns hinge handle for `H.fold(handle, ...)`.
- **3D Folded Structures**:
  - `boxFold({ w, d, wallH, roofH, overhang, paper: H.paper, seed, paints: { front, gable, roof } })` — 3D folded paper cottage/building with overhanging eaves and `g.userData.ridge`.
  - `prismFold(footprintPts, { h, paper: H.paper, seed, paints: { side, top } })` — polygonal folded tower / lighthouse / windmill drum.
  - `makeCard(pts, { paint, paper: H.paper, thickness: 0.08, seed })` — single thick cut cardstock piece (windmill blades, signage, figures, doors).
  - `crossCard(pts, { paint, paper: H.paper, seed })` — 90° slotted paper cross (trees, towers, lanterns).
  - `layeredCard([{ pts, paint, z }], { paper: H.paper, seed })` — multi-layer cutout bushes/hedges/rocks.
- **2D Layered Print Painter (`P` inside `paint(P)` & `P2`)**:
  - `P.gradient(topHex, botHex, split)`, `P.marks(kind, { color, alpha, size, density })` (`'brick'`, `'shingle'`, `'plank'`, `'dot'`, `'stripe'`), `P.innerShade(hex, { alpha, blurPx })`, `P.layer(fn, { shadow, lip })`, and direct 2D canvas drawing on `P.g` (`P.W`, `P.H`).
  - Shapes: `P2.shape.mound(rnd, { w, h, lobes, depth })`, `P2.shape.rect(w, h)`, `P2.roughen(pts, rnd)`, `P2.shade(hex, delta)`, `P2.rgba(hex, a)`.

---

## 3. Papercraft Quality Bar, Short-Prompt Expansion & Hard Anti-Bloat Redlines

1. **Always expand short prompts into a rich storybook diorama (never literal/barren)**: Even if the user types only 4–8 words (e.g., `"热气球峡谷"`), you MUST invent grounded story architecture in the midground using the engine's real 3D folders — **at least 2–3 `boxFold` / `prismFold` hero structures** (e.g., clifftop launch lodge, lookout tower, arched footbridge over a torn-paper river, cozy cottages, station, or lighthouse) anchored along a painted path/stream on `H.printGround`. **NEVER leave the midground as bare flat dirt with only tiny scattered props.**
2. **Use the engine's real builders — NEVER bypass them with crude flat strips**:
   - Import and use `boxFold`, `prismFold`, `makeCard`, `crossCard`, `layeredCard`, and `paperMaterial` from `./papercraft-engine.js` instead of reinventing low-detail `ExtrudeGeometry` cutouts or flat custom `paperMat`.
   - **`H.stack` hills are STRICTLY for smooth receding background silhouettes (`z <= -16`)**: use gentle organic hills/mesas (`hillShape` curves) stepped softly in atmospheric value. **NEVER build boxy right-angle stair-step walls, and NEVER place long horizontal `H.stack` walls across the foreground/midground (`z > -12`) that slice the world into flat cardboard fences.**
3. **Sculpt volumetric 3D hero subjects (NO thin cross-card shortcuts for round/solid heroes)**:
   - Round or iconic heroes (hot-air balloons, trains, boats, lanterns, windmills, animals) must have genuine 3D origami volume — e.g., hot-air balloons MUST use a **faceted 10–14 segment `LatheGeometry` / origami gore envelope** (with striped printed paper texture & crisp folds), woven gondola basket, 4 suspension ropes, and **warm burner flame glow positioned INSIDE the throat between basket and envelope (NEVER dangling as a sphere underneath the basket!)**.
4. **Ground fills every pixel edge + lush handcrafted clusters**: Keep `pitch` around `38–48°` so the printed ground sheet runs past all 4 screen edges with curved torn-paper streams/paths, meadows, and **40–80+ varied pieces** (slotted pines, multi-lobed `P2.shape.mound` bushes in lush greens/warm florals, boulders, fences, foreground framing foliage near bottom corners). Avoid ugly jagged dark-brown cross-scraps on bare dirt.
5. **Zero flat fills, clean controls & visual self-critique**: Paint every wall, roof, and sail with `P.gradient` + `P.marks` + `P.innerShade` + glowing cut-out windows; style `[data-wallpaper-controls]` as crisp high-contrast dark frosted pills (never unreadable dark text over dark ground); wire `H.onTap` to bounce clicked landmarks and toggle warm lights / golden-dusk-night chapters (persisted via `window.wallpaper.setState`). On every `render_preview`, brutally inspect for cardboard-wall artifacts, bare ground, or flat heroes and rebuild decisively if found.
