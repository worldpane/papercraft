// Worldpane Papercraft Craft Modes — pure-browser 2D/3D craft helpers for
// hand-cut watercolor cardstock (`cardstock`) and backlit perforated papercut
// shadowboxes (`papercut` + `MOODS.lightbox`).
// Adapted from lampooo/handcraft-3d-studio (MIT) and integrated with xikhar/papercraft (MIT).
import * as THREE from 'three';
import { rng } from '../skills/papercraft/assets/lib/paperkit-2d.js';
import { imageCard } from '../skills/papercraft/assets/lib/paperkit-3d.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

let cachedPaperGrain = null;

/** Cached 256x256 seamless cotton/rice paper fibre texture for 2D craft layers. */
export function getPaperGrainCanvas() {
  if (cachedPaperGrain) return cachedPaperGrain;
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const r = rng(2026);
  g.fillStyle = '#f2ede3';
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i++) {
    const x = r() * S, y = r() * S, rad = 12 + r() * 34;
    const grd = g.createRadialGradient(x, y, 0, x, y, rad);
    grd.addColorStop(0, r() > 0.45 ? 'rgba(255,252,244,0.16)' : 'rgba(130,104,76,0.10)');
    grd.addColorStop(1, 'rgba(240,234,220,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
  }
  g.lineCap = 'round';
  for (let i = 0; i < 420; i++) {
    const x = r() * S, y = r() * S, len = 5 + r() * 18, ang = r() * Math.PI * 2, bend = (r() - 0.5) * 4;
    g.strokeStyle = r() > 0.35 ? 'rgba(255,252,246,0.34)' : 'rgba(110,82,54,0.14)';
    g.lineWidth = 0.6 + r() * 0.9;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(
      x + Math.cos(ang) * len * 0.5 - Math.sin(ang) * bend,
      y + Math.sin(ang) * len * 0.5 + Math.cos(ang) * bend,
      x + Math.cos(ang) * len,
      y + Math.sin(ang) * len,
    );
    g.stroke();
  }
  for (let i = 0; i < 85; i++) {
    g.fillStyle = 'rgba(92,66,42,0.18)';
    g.beginPath();
    g.arc(r() * S, r() * S, 0.5 + r() * 0.9, 0, Math.PI * 2);
    g.fill();
  }
  cachedPaperGrain = c;
  return c;
}

/** Expand a transparent canvas silhouette with a warm-white hand-cut cardstock rim. */
export function cardstockRim(source, { rimPx = 6, rimColor = '#f7f0e0', steps = 16 } = {}) {
  const w = source.width || 1, h = source.height || 1;
  const out = makeCanvas(w, h);
  const octx = out.getContext('2d');
  const mask = makeCanvas(w, h);
  const mctx = mask.getContext('2d');
  mctx.drawImage(source, 0, 0);
  mctx.globalCompositeOperation = 'source-in';
  mctx.fillStyle = rimColor;
  mctx.fillRect(0, 0, w, h);
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    octx.drawImage(mask, Math.cos(a) * rimPx, Math.sin(a) * rimPx);
  }
  octx.drawImage(source, 0, 0);
  return out;
}

function createPaperBaseArtist(w = 600, h = 900, defaults = {}) {
  const main = makeCanvas(w, h);
  const ctx = main.getContext('2d');
  const scratch = makeCanvas(w, h);
  const sctx = scratch.getContext('2d');
  const pattern = sctx.createPattern(getPaperGrainCanvas(), 'repeat');

  function layer({
    drawPath,
    fill,
    holes = null,
    detail = null,
    shadowX = defaults.shadowX ?? 5,
    shadowY = defaults.shadowY ?? 7,
    shadowBlur = defaults.shadowBlur ?? 11,
    shadowColor = defaults.shadowColor ?? 'rgba(42, 22, 10, 0.34)',
    rimColor = defaults.rimColor ?? 'rgba(255, 248, 232, 0.72)',
    edgeColor = defaults.edgeColor ?? 'rgba(54, 30, 14, 0.55)',
    edgeWidth = defaults.edgeWidth ?? 1.4,
    lipWidth = defaults.lipWidth ?? 2.0,
    paperAlpha = defaults.paperAlpha ?? 0.24,
    watercolorEdge = defaults.watercolorEdge ?? false,
  }) {
    sctx.clearRect(0, 0, w, h);
    sctx.save();

    sctx.beginPath();
    drawPath(sctx);
    sctx.fillStyle = typeof fill === 'function' ? fill(sctx) : fill;
    sctx.fill();

    // Fine paper fibre texture clipped to layer silhouette
    if (paperAlpha > 0 && pattern) {
      sctx.save();
      sctx.globalCompositeOperation = 'source-atop';
      sctx.globalAlpha = paperAlpha;
      sctx.fillStyle = pattern;
      sctx.fillRect(0, 0, w, h);
      sctx.restore();
    }

    // Watercolor pigment pooling along inner silhouette edge (cardstock craft)
    if (watercolorEdge) {
      sctx.save();
      sctx.globalCompositeOperation = 'source-atop';
      sctx.beginPath();
      drawPath(sctx);
      sctx.strokeStyle = 'rgba(72, 38, 18, 0.22)';
      sctx.lineWidth = 8;
      sctx.filter = 'blur(3px)';
      sctx.stroke();
      sctx.filter = 'none';
      sctx.restore();
    }

    if (detail) {
      sctx.save();
      sctx.globalCompositeOperation = 'source-atop';
      detail(sctx);
      sctx.restore();
    }

    // Sunlit bevel lip along upper-left cut edge
    if (lipWidth > 0) {
      sctx.save();
      sctx.globalCompositeOperation = 'source-atop';
      sctx.translate(1.4, 1.4);
      sctx.beginPath();
      drawPath(sctx);
      sctx.strokeStyle = rimColor;
      sctx.lineWidth = lipWidth;
      sctx.stroke();
      sctx.restore();
    }

    // Crisp knife-cut outline
    if (edgeWidth > 0) {
      sctx.save();
      sctx.beginPath();
      drawPath(sctx);
      sctx.strokeStyle = edgeColor;
      sctx.lineWidth = edgeWidth;
      sctx.lineJoin = 'round';
      sctx.stroke();
      sctx.restore();
    }

    // True perforated cut-through holes: inner cut wall first, then alpha punch-out
    if (holes) {
      sctx.save();
      sctx.globalCompositeOperation = 'source-atop';
      sctx.translate(1.2, 1.4);
      sctx.strokeStyle = 'rgba(42, 20, 8, 0.42)';
      sctx.lineWidth = 2.2;
      holes(sctx, 'rim');
      sctx.restore();

      sctx.save();
      sctx.globalCompositeOperation = 'destination-out';
      sctx.fillStyle = '#000';
      holes(sctx, 'cut');
      sctx.restore();
    }

    sctx.restore();

    ctx.save();
    if (shadowBlur > 0 || shadowX !== 0 || shadowY !== 0) {
      ctx.shadowColor = shadowColor;
      ctx.shadowBlur = shadowBlur;
      ctx.shadowOffsetX = shadowX;
      ctx.shadowOffsetY = shadowY;
    }
    ctx.drawImage(scratch, 0, 0);
    ctx.restore();
  }

  function ink(fn) {
    ctx.save();
    fn(ctx);
    ctx.restore();
  }

  function finishCardstockRim(rimPx = 6, rimColor = '#f7f0e0') {
    const bordered = cardstockRim(main, { rimPx, rimColor });
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(bordered, 0, 0);
    return main;
  }

  return { canvas: main, ctx, layer, ink, finishCardstockRim };
}

/** Backlit laser-cut / knife-cut papercut artist (0px outer border, perforated holes). */
export function createPapercutArtist(w = 600, h = 900, overrides = {}) {
  return createPaperBaseArtist(w, h, {
    shadowX: 5,
    shadowY: 7,
    shadowBlur: 11,
    edgeWidth: 1.4,
    lipWidth: 2.0,
    paperAlpha: 0.24,
    watercolorEdge: false,
    ...overrides,
  });
}

/** Hand-cut watercolor cardstock artist (paper grain, inner pigment bleed, optional 5-6px rim). */
export function createCardstockArtist(w = 600, h = 900, overrides = {}) {
  return createPaperBaseArtist(w, h, {
    shadowX: 4,
    shadowY: 6,
    shadowBlur: 10,
    edgeWidth: 1.6,
    lipWidth: 2.0,
    paperAlpha: 0.28,
    watercolorEdge: true,
    ...overrides,
  });
}

/** Teardrop cutout path primitive. */
export function pathTeardrop(g, cx, cy, rx, ry, rot = 0) {
  g.save();
  g.translate(cx, cy);
  g.rotate(rot);
  g.beginPath();
  g.moveTo(0, -ry);
  g.bezierCurveTo(rx, -ry * 0.25, rx * 0.9, ry * 0.85, 0, ry);
  g.bezierCurveTo(-rx * 0.9, ry * 0.85, -rx, -ry * 0.25, 0, -ry);
  g.closePath();
  g.restore();
}

/** Perforated floral medallion cutout (pass mode = 'cut' or 'rim' inside layer holes()). */
export function cutFloralMedallion(g, cx, cy, R, petals = 6, mode = 'cut') {
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    const px = cx + Math.cos(a) * R * 0.56;
    const py = cy + Math.sin(a) * R * 0.56;
    pathTeardrop(g, px, py, R * 0.23, R * 0.36, a + Math.PI / 2);
    if (mode === 'cut') g.fill();
    else g.stroke();
  }
  g.beginPath();
  g.arc(cx, cy, R * 0.16, 0, Math.PI * 2);
  if (mode === 'cut') g.fill();
  else g.stroke();
}

/** Perforated cloud-scroll cutout (pass mode = 'cut' or 'rim' inside layer holes()). */
export function cutCloudScroll(g, cx, cy, scale = 1, mode = 'cut') {
  g.save();
  g.translate(cx, cy);
  g.scale(scale, scale);
  g.beginPath();
  g.moveTo(-26, 4);
  g.bezierCurveTo(-30, -10, -10, -16, -2, -6);
  g.bezierCurveTo(6, -18, 28, -14, 28, 2);
  g.bezierCurveTo(28, 12, 12, 14, 4, 7);
  g.bezierCurveTo(-4, 14, -22, 14, -26, 4);
  g.closePath();
  if (mode === 'cut') g.fill();
  else g.stroke();
  g.restore();
}

/** Perforated architectural / lattice window cutouts (supports rectangular or arched heads). */
export function cutLatticeWindow(g, x, y, w, h, { cols = 3, rows = 4, bar = 6, arch = false, mode = 'cut' } = {}) {
  const cellW = (w - bar * (cols - 1)) / cols;
  const cellH = (h - bar * (rows - 1)) / rows;
  if (cellW <= 1 || cellH <= 1) return;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = x + c * (cellW + bar);
      const cy = y + r * (cellH + bar);
      g.beginPath();
      if (arch && r === 0) {
        const rad = Math.min(cellW * 0.5, cellH * 0.55);
        g.moveTo(cx, cy + cellH);
        g.lineTo(cx, cy + rad);
        g.quadraticCurveTo(cx, cy, cx + cellW * 0.5, cy);
        g.quadraticCurveTo(cx + cellW, cy, cx + cellW, cy + rad);
        g.lineTo(cx + cellW, cy + cellH);
        g.closePath();
      } else {
        g.rect(cx, cy, cellW, cellH);
      }
      if (mode === 'cut') g.fill();
      else g.stroke();
    }
  }
}

/**
 * Mount a Craft artist canvas (cardstock or perforated papercut) as a laminated 3D card
 * with real paper thickness and alpha-tested customDepthMaterial for lacy cast shadows.
 */
export function cutoutCard(source, {
  height = 4,
  paper = null,
  thickness = 0.06,
  back = 'kraft',
  alphaTest = 0.42,
  tooth = 0.32,
  contact = 0.14,
  rim = 0,
  maxPx = 1024,
  cross = false,
  ...rest
} = {}) {
  const img = source && source.canvas ? source.canvas : source;
  if (!img) throw new Error('papercraft Craft.cutoutCard: pass a canvas or artist ({ canvas })');
  return imageCard(img, {
    height,
    paper,
    thickness,
    back,
    alphaTest,
    tooth,
    contact,
    rim,
    maxPx,
    cross,
    ...rest,
  });
}

/** Add a warm amber interior backlight PointLight for shadowbox / lightbox layers. */
export function backlight(scene, x, y, z, {
  color = '#ffbd59',
  intensity = 3.2,
  distance = 18,
  decay = 1.35,
} = {}) {
  const light = new THREE.PointLight(color, intensity, distance, decay);
  light.position.set(x, y, z);
  light.userData.baseIntensity = intensity;
  if (scene && typeof scene.add === 'function') scene.add(light);
  return light;
}
