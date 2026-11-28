/**
 * app/src/chapter1/materials.js
 * Procedural era-authentic 1958-1971 CanvasTexture generators (offline, zero external assets).
 * Metadata: era = "1958-1971", provenance = "adaptation".
 */
import * as THREE from 'three';

export const MATERIAL_META = {
  era: '1958-1971',
  provenance: 'adaptation',
};

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeTex(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createPaperGrainTexture({ base = '#efe6d4', grainStrength = 14, seed = 101 } = {}) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  const rand = seeded(seed);
  const img = ctx.getImageData(0, 0, 256, 256);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * grainStrength * 2;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n * 0.95));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n * 0.85));
  }
  ctx.putImageData(img, 0, 0);
  // Subtle fiber strokes
  ctx.strokeStyle = 'rgba(80,66,48,0.06)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 90; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const len = 8 + rand() * 24;
    const ang = rand() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  return makeTex(c);
}

export function createWoodTexture({ base = '#a67f54', streak = '#7e5c39', seed = 202 } = {}) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 256);
  const rand = seeded(seed);
  for (let y = 0; y < 256; y += 2) {
    ctx.fillStyle = rand() > 0.5 ? streak : base;
    ctx.globalAlpha = 0.08 + rand() * 0.14;
    ctx.fillRect(0, y, 512, 1 + rand() * 3);
  }
  ctx.globalAlpha = 0.18;
  ctx.strokeStyle = streak;
  for (let i = 0; i < 40; i++) {
    const y0 = rand() * 256;
    ctx.lineWidth = 1 + rand() * 2;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(170, y0 + (rand() - 0.5) * 14, 340, y0 + (rand() - 0.5) * 14, 512, y0);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return makeTex(c);
}

export function createTerrazzoTexture({ base = '#cfc6b4', tileLine = '#a59a87', speckA = '#8c8374', speckB = '#e8e0cf', seed = 303 } = {}) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  const rand = seeded(seed);
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.45 ? speckA : speckB;
    ctx.globalAlpha = 0.15 + rand() * 0.25;
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 1.5 + rand() * 4.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.4;
  ctx.strokeStyle = tileLine;
  ctx.lineWidth = 2;
  for (let g = 0; g <= 512; g += 128) {
    ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(512, g); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return makeTex(c, { repeatX: 4, repeatY: 4 });
}

export function createBrushedMetalTexture({ base = '#aeb6ba', dark = '#868e93', seed = 404 } = {}) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  const rand = seeded(seed);
  for (let y = 0; y < 256; y++) {
    ctx.fillStyle = rand() > 0.5 ? dark : '#ffffff';
    ctx.globalAlpha = 0.03 + rand() * 0.06;
    ctx.fillRect(0, y, 256, 1);
  }
  ctx.globalAlpha = 1;
  return makeTex(c);
}

export function createLetterCardTexture({ letter = 'A', bg = '#f3ebda', ink = '#211d18', border = '#c5b89e' } = {}) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 488, 488);
  ctx.fillStyle = ink;
  ctx.font = 'bold 340px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 256, 272);
  return makeTex(c);
}

export function createSpotCardTexture({ side = 'left', bg = '#f5efe2', ink = '#1e1b18' } = {}) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = '#bfb39c';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 244, 180);
  ctx.fillStyle = ink;
  const sx = side === 'left' ? 44 : 158;
  ctx.fillRect(sx, 68, 54, 54);
  return makeTex(c);
}

export function createRetinaGridTexture({ activeLetter = 'A', bg = '#272522', lit = '#e6b252', dim = '#3d3933' } = {}) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Sample crisp letter A bitmap onto 20x20 grid
  const tmp = document.createElement('canvas');
  tmp.width = 20;
  tmp.height = 20;
  const tctx = tmp.getContext('2d');
  tctx.fillStyle = '#fff';
  tctx.fillRect(0, 0, 20, 20);
  tctx.fillStyle = '#000';
  tctx.font = 'bold 17px Georgia, serif';
  tctx.textAlign = 'center';
  tctx.textBaseline = 'middle';
  tctx.fillText(activeLetter, 10, 11);
  const sample = tctx.getImageData(0, 0, 20, 20).data;

  const cell = 512 / 20;
  for (let row = 0; row < 20; row++) {
    for (let col = 0; col < 20; col++) {
      const idx = (row * 20 + col) * 4;
      const isInk = sample[idx] < 160;
      ctx.fillStyle = isInk ? lit : dim;
      ctx.beginPath();
      ctx.arc((col + 0.5) * cell, (row + 0.5) * cell, cell * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return makeTex(c);
}

export function createIbmConsolePanelTexture({
  panelBg = '#32363a',
  trim = '#bfc5c9',
  bulbOn = '#f0a63b',
  bulbOff = '#584e40',
  redBtn = '#b93f32',
  switchLight = '#e8e2d5',
  switchGray = '#8b9094',
} = {}) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = panelBg;
  ctx.fillRect(0, 0, 1024, 512);
  ctx.strokeStyle = trim;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 1004, 492);

  // Authentic 1958 engineering console nameplate (no commemorative date, cleanly centered clear of pilot bulbs, I-0061!)
  ctx.fillStyle = '#202224';
  ctx.fillRect(280, 26, 464, 42);
  ctx.fillStyle = '#e7decb';
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px "Courier New", monospace';
  ctx.fillText('OPERATOR CONSOLE · STATUS REGISTER', 512, 54);
  ctx.textAlign = 'left';

  // Rows of small round incandescent indicator bulbs (4 rows x 24 cols)
  const rand = seeded(704);
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 24; col++) {
      const cx = 64 + col * 38;
      const cy = 115 + r * 44;
      const on = rand() > 0.58;
      ctx.fillStyle = on ? bulbOn : bulbOff;
      ctx.beginPath();
      ctx.arc(cx, cy, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1b1d1f';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // Red square buttons row
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = redBtn;
    ctx.fillRect(60 + i * 56, 316, 32, 32);
    ctx.strokeStyle = '#1e1917';
    ctx.lineWidth = 3;
    ctx.strokeRect(60 + i * 56, 316, 32, 32);
  }

  // Thick white & gray plastic toggle switches
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 === 0 ? switchLight : switchGray;
    ctx.fillRect(62 + i * 64, 390, 26, 54);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(62 + i * 64, i % 3 === 0 ? 390 : 418, 26, 26);
  }
  return makeTex(c);
}

export function createPaperTapeCurveTexture({ bg = '#f4ecd9', grid = '#d3c7ad', line = '#a63f32' } = {}) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = grid;
  ctx.lineWidth = 1;
  for (let x = 24; x < 490; x += 32) {
    ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, 236); ctx.stroke();
  }
  for (let y = 32; y < 236; y += 32) {
    ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(492, y); ctx.stroke();
  }
  ctx.fillStyle = '#3c342b';
  ctx.font = 'bold 16px "Courier New", monospace';
  ctx.fillText('ACCURACY · CARDS 1 -> 50', 30, 38);
  ctx.strokeStyle = line;
  ctx.lineWidth = 5;
  ctx.beginPath();
  const pts = [
    [32, 195], [78, 175], [126, 182], [174, 152], [222, 134],
    [270, 108], [318, 92], [366, 78], [414, 68], [472, 62],
  ];
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  return makeTex(c);
}

export function createPlaqueTexture(text, { bg = '#3a3022', fg = '#f0dfa8', border = '#c9a65b' } = {}) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 112;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 112);
  ctx.strokeStyle = border;
  ctx.lineWidth = 7;
  ctx.strokeRect(8, 8, 752, 96);
  ctx.fillStyle = fg;
  let fontSize = 32;
  ctx.font = `bold ${fontSize}px "Courier New", monospace`;
  while (fontSize > 16 && ctx.measureText(text).width > 704) {
    fontSize -= 2;
    ctx.font = `bold ${fontSize}px "Courier New", monospace`;
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 384, 57, 712);
  return makeTex(c);
}

export function createSkyGradientTexture(topHex, midHex, horizonHex) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, topHex);
  g.addColorStop(0.52, midHex);
  g.addColorStop(1.0, horizonHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 512);
  return makeTex(c);
}

export function createHammertoneTexture({ base = '#3e4e59', dark = '#2a363f', light = '#566875', seed = 505 } = {}) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  const rand = seeded(seed);
  for (let i = 0; i < 1800; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 1 + rand() * 2.6;
    ctx.fillStyle = rand() > 0.5 ? dark : light;
    ctx.globalAlpha = 0.08 + rand() * 0.12;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return makeTex(c, { repeatX: 2, repeatY: 3 });
}

export function createHammertoneBumpTexture({ seed = 506 } = {}) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  const rand = seeded(seed);
  for (let i = 0; i < 2000; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 1 + rand() * 2.4;
    const v = Math.floor(95 + rand() * 75);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return makeTex(c, { repeatX: 2, repeatY: 3, srgb: false });
}

export function createPatchboardTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#586772';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#9aa6ac';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 496);

  ctx.fillStyle = '#ecebe2';
  ctx.font = 'bold 14px "Courier New", monospace';
  ctx.textAlign = 'center';
  const cols = 12;
  const rows = 12;
  const padX = 48;
  const padY = 56;
  const stepX = (512 - padX * 2) / (cols - 1);
  const stepY = (512 - padY - 36) / (rows - 1);

  ctx.fillText('S-UNIT TO A-UNIT PATCH PANEL · CAL BUFFALO', 256, 28);
  for (let col = 0; col < cols; col++) {
    ctx.fillStyle = '#d8dedd';
    ctx.font = '11px "Courier New", monospace';
    ctx.fillText(String(col + 1), padX + col * stepX, 46);
  }
  const letters = 'ABCDEFGHIJKL';
  for (let row = 0; row < rows; row++) {
    const y = padY + row * stepY;
    ctx.fillStyle = '#d8dedd';
    ctx.font = '11px "Courier New", monospace';
    ctx.fillText(letters[row], 24, y + 4);
    for (let col = 0; col < cols; col++) {
      const x = padX + col * stepX;
      // Brass/nickel jack collar
      ctx.fillStyle = '#adb5b6';
      ctx.beginPath();
      ctx.arc(x, y, 8.5, 0, Math.PI * 2);
      ctx.fill();
      // Deep socket hole
      ctx.fillStyle = '#1b1f22';
      ctx.beginPath();
      ctx.arc(x, y, 4.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return makeTex(c);
}

export function createPotentiometerDialPlateTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#566570';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#9aa6ac';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 496);

  ctx.fillStyle = '#ecebe2';
  ctx.font = 'bold 14px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('MOTOR-DRIVEN WEIGHT POTENTIOMETERS (W01-W16)', 256, 28);

  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 4; col++) {
      const cx = 86 + col * 114;
      const cy = 96 + r * 110;
      // Calibrated tick arc (-135 deg to +135 deg)
      for (let t = -5; t <= 5; t++) {
        const ang = (t / 5) * (Math.PI * 0.72) - Math.PI / 2;
        const r1 = 36;
        const r2 = t === 0 ? 46 : 42;
        ctx.strokeStyle = t === 0 ? '#f0cf7b' : '#dce2e4';
        ctx.lineWidth = t === 0 ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
        ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
        ctx.stroke();
      }
      ctx.fillStyle = '#e0e5e7';
      ctx.font = '11px "Courier New", monospace';
      ctx.fillText(`W${String(r * 4 + col + 1).padStart(2, '0')}`, cx, cy + 54);
    }
  }
  return makeTex(c);
}

export function createPassiveCdSRetinaTexture() {
  // Non-emissive 20x20 grid of 400 dark metallic-charcoal CdS photocell elements behind glass
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2e2b27';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#6f6552';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 496);
  const pad = 26;
  const cell = (512 - pad * 2) / 20;
  for (let row = 0; row < 20; row++) {
    for (let col = 0; col < 20; col++) {
      const cx = pad + (col + 0.5) * cell;
      const cy = pad + (row + 0.5) * cell;
      // Ceramic/brass ring
      ctx.fillStyle = '#4f493e';
      ctx.beginPath();
      ctx.arc(cx, cy, cell * 0.4, 0, Math.PI * 2);
      ctx.fill();
      // Passive black CdS photoconductive cell dot with subtle serpentine sheen
      ctx.fillStyle = '#181817';
      ctx.beginPath();
      ctx.arc(cx, cy, cell * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#383d39';
      ctx.fillRect(cx - cell * 0.14, cy - 1, cell * 0.28, 2);
    }
  }
  return makeTex(c);
}

export function createIncandescentSensoryMonitorTexture({ activeLetter = 'A' } = {}) {
  // Rack-mounted warm frosted-glass incandescent bulb monitor panel (1960 filament bulbs)
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#23282c';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#737c80';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 496);

  ctx.fillStyle = '#dde3e0';
  ctx.font = 'bold 22px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('20x20 S-UNIT MONITOR', 256, 34);

  const tmp = document.createElement('canvas');
  tmp.width = 20;
  tmp.height = 20;
  const tctx = tmp.getContext('2d');
  tctx.fillStyle = '#fff';
  tctx.fillRect(0, 0, 20, 20);
  tctx.fillStyle = '#000';
  tctx.font = 'bold 17px Georgia, serif';
  tctx.textAlign = 'center';
  tctx.textBaseline = 'middle';
  tctx.fillText(activeLetter, 10, 11);
  const sample = tctx.getImageData(0, 0, 20, 20).data;

  const padX = 42;
  const padY = 52;
  const span = 512 - padX * 2;
  const cell = span / 20;
  for (let row = 0; row < 20; row++) {
    for (let col = 0; col < 20; col++) {
      const idx = (row * 20 + col) * 4;
      const isInk = sample[idx] < 160;
      const cx = padX + (col + 0.5) * cell;
      const cy = padY + (row + 0.5) * cell;
      // Metal bezel socket
      ctx.fillStyle = '#3c4246';
      ctx.beginPath();
      ctx.arc(cx, cy, cell * 0.42, 0, Math.PI * 2);
      ctx.fill();
      if (isInk) {
        const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, cell * 0.36);
        g.addColorStop(0, '#ffe29c');
        g.addColorStop(0.55, '#e89d34');
        g.addColorStop(1, '#7a4b15');
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = '#332f29';
      }
      ctx.beginPath();
      ctx.arc(cx, cy, cell * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return makeTex(c);
}

export function createControlBoxPlateTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#293238';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#9aa4aa';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 236);
  // Subtle inner hairline frame
  ctx.strokeStyle = 'rgba(220,214,196,0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 472, 216);

  // Corner slotted machine screw heads
  for (const [sx, sy] of [[32, 32], [480, 32], [32, 224], [480, 224]]) {
    ctx.fillStyle = '#8b9499';
    ctx.beginPath();
    ctx.arc(sx, sy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#222629';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(sx - 6, sy - 3);
    ctx.lineTo(sx + 6, sy + 3);
    ctx.stroke();
  }

  // Title placed high & clear of toggle guard silhouette (I-0032)
  ctx.fillStyle = '#efe8d4';
  ctx.font = 'bold 18px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('OPERATOR CORRECTION BOX', 256, 33);
  ctx.strokeStyle = 'rgba(220,214,196,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, 46);
  ctx.lineTo(456, 46);
  ctx.stroke();

  ctx.font = 'bold 30px "Courier New", monospace';
  ctx.fillStyle = '#dfeed8';
  ctx.fillText('RIGHT', 112, 166);
  ctx.fillStyle = '#f5cabf';
  ctx.fillText('WRONG', 322, 166);
  ctx.font = 'bold 18px "Courier New", monospace';
  ctx.fillStyle = '#ebd9ab';
  ctx.fillText('RESET', 432, 210);
  return makeTex(c);
}

export function createFactoryWindowTexture() {
  // Multi-pane steel-mullion industrial clerestory window with soft cool daylight gradient (NEVER dead white!)
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#9db7ca');
  g.addColorStop(0.65, '#c2d3de');
  g.addColorStop(1, '#d8d9d2');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle dusty glass streaks
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let i = 0; i < 18; i++) {
    ctx.fillRect(i * 30, 0, 12, 256);
  }
  // Heavy steel industrial window frame & mullions (4x2 panes)
  ctx.fillStyle = '#3c4347';
  ctx.fillRect(0, 0, 512, 16);
  ctx.fillRect(0, 240, 512, 16);
  ctx.fillRect(0, 0, 16, 256);
  ctx.fillRect(496, 0, 16, 256);
  ctx.fillRect(0, 124, 512, 10);
  for (let i = 1; i <= 3; i++) {
    ctx.fillRect(i * 128 - 5, 0, 10, 256);
  }
  return makeTex(c);
}

export function createLabChalkboardTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext('2d');

  // Rich matte dark-slate green chalkboard with soft radial vignette (ZERO blocky noise!)
  const bg = ctx.createRadialGradient(480, 290, 60, 512, 320, 620);
  bg.addColorStop(0, '#293a32');
  bg.addColorStop(0.7, '#22312a');
  bg.addColorStop(1, '#1a2620');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 640);

  // Authentic soft circular/elliptical dusty chalk-eraser clouds
  const rand = seeded(809);
  for (let i = 0; i < 48; i++) {
    const cx = 90 + rand() * 840;
    const cy = 70 + rand() * 500;
    const rx = 50 + rand() * 140;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    g.addColorStop(0, 'rgba(232, 234, 224, 0.028)');
    g.addColorStop(0.6, 'rgba(225, 228, 218, 0.012)');
    g.addColorStop(1, 'rgba(225, 228, 218, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rx, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle fine chalk dust stipple
  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = `rgba(236,234,224,${0.015 + rand() * 0.035})`;
    ctx.beginPath();
    ctx.arc(28 + rand() * 968, 28 + rand() * 584, 0.6 + rand() * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Varnished oak chalkboard frame
  ctx.strokeStyle = '#68472a';
  ctx.lineWidth = 26;
  ctx.strokeRect(13, 13, 998, 614);
  ctx.strokeStyle = '#472f1b';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, 972, 588);

  // Helper: organic per-character jittered hand-chalked text (I-0032)
  function chalkText(text, x, y, font, alpha = 0.82, angle = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.font = font;
    ctx.textBaseline = 'alphabetic';
    let cx = 0;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const dy = (rand() - 0.5) * 2.4;
      const aJitter = alpha * (0.84 + rand() * 0.22);
      ctx.fillStyle = `rgba(242, 238, 225, ${aJitter * 0.34})`;
      ctx.fillText(ch, cx - 1.1, dy + 0.9);
      ctx.fillStyle = `rgba(244, 240, 228, ${aJitter})`;
      ctx.fillText(ch, cx, dy);
      cx += ctx.measureText(ch).width + (rand() - 0.5) * 0.6;
    }
    ctx.restore();
  }

  // Helper: hand-drawn chalk arrow (organic gentle curve, not ASCII '-->')
  function chalkArrow(x1, y1, x2, y2) {
    ctx.save();
    ctx.strokeStyle = 'rgba(240, 236, 222, 0.72)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 - 5, x2, y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2 - 14, y2 - 8);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x2 - 13, y2 + 9);
    ctx.stroke();
    ctx.restore();
  }

  // All chalk content placed cleanly in the upper ~58% of the slate so easel NEVER bisects text!
  chalkText('Cornell Aeronautical Lab  —  Mark I', 68, 96, 'italic 34px Georgia, "Times New Roman", serif', 0.82, -0.006);
  // Hand-drawn chalk underline
  ctx.strokeStyle = 'rgba(240, 236, 222, 0.42)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(66, 110);
  ctx.quadraticCurveTo(320, 115, 590, 107);
  ctx.stroke();

  // Hand-chalked S -> A -> R architecture flow (authentic 1960 engineering terms)
  chalkText('S  (400 CdS)', 76, 192, 'italic 30px Georgia, serif', 0.8, 0.004);
  chalkArrow(265, 182, 345, 181);
  chalkText('A-units  (512)', 365, 192, 'italic 30px Georgia, serif', 0.8, -0.004);
  chalkArrow(576, 181, 656, 182);
  chalkText('R  (Response)', 676, 192, 'italic 30px Georgia, serif', 0.8, 0.005);

  // Authentic hand-chalked mathematical weight-update law (Greek delta + subscript, NO ASCII <- or *)
  chalkText('Δwᵢ  =  η · e · xᵢ', 92, 286, 'italic 40px Georgia, serif', 0.84, -0.005);
  chalkText('(motor-driven weight pots)', 456, 284, 'italic 24px Georgia, serif', 0.62, 0.006);

  // Small authentic hand-drawn chalk trial tally marks on upper right
  chalkText('Run #14', 820, 92, 'italic 24px Georgia, serif', 0.64, 0.012);
  ctx.strokeStyle = 'rgba(240, 236, 222, 0.58)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let g = 0; g < 2; g++) {
    const gx = 815 + g * 76;
    for (let t = 0; t < 4; t++) {
      ctx.beginPath();
      ctx.moveTo(gx + t * 13, 108);
      ctx.lineTo(gx + t * 13 - 3, 144);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(gx - 6, 138);
    ctx.lineTo(gx + 48, 112);
    ctx.stroke();
  }

  return makeTex(c);
}

export function createContactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, 'rgba(14, 11, 8, 0.88)');
  g.addColorStop(0.45, 'rgba(14, 11, 8, 0.54)');
  g.addColorStop(0.78, 'rgba(14, 11, 8, 0.16)');
  g.addColorStop(1, 'rgba(14, 11, 8, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNotebookPageTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');
  // Aged warm cream ledger stock (deep enough to resist white washout under 2800K work lamp)
  ctx.fillStyle = '#cbbba0';
  ctx.fillRect(0, 0, 512, 640);
  const rand = seeded(912);
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(85,68,44,0.045)' : 'rgba(245,236,216,0.04)';
    ctx.fillRect(rand() * 512, rand() * 640, 3 + rand() * 8, 2 + rand() * 4);
  }
  ctx.strokeStyle = '#7b909e';
  ctx.lineWidth = 2.5;
  for (let y = 92; y < 608; y += 44) {
    ctx.beginPath(); ctx.moveTo(28, y); ctx.lineTo(484, y); ctx.stroke();
  }
  ctx.strokeStyle = '#a85d56';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(82, 0); ctx.lineTo(82, 640); ctx.stroke();

  ctx.fillStyle = '#181410';
  ctx.font = 'bold 26px "Courier New", monospace';
  ctx.fillText('RUN LOG · CAL BUFFALO', 96, 62);
  ctx.font = 'bold italic 24px Georgia, serif';
  ctx.fillStyle = '#1b1713';
  ctx.fillText('Card A1 : guess B — WRONG', 96, 126);
  ctx.fillText('  pot motors stepped W01-16', 96, 170);
  ctx.fillText('Card B1 : guess B — RIGHT', 96, 214);
  ctx.fillText('Card A4 : guess A — RIGHT', 96, 258);
  ctx.fillText('Card B3 : guess B — RIGHT', 96, 302);
  ctx.fillStyle = '#5a241b';
  ctx.fillText('Note: test cord pull next', 96, 390);
  return makeTex(c);
}

export function createIndustrialConcreteTexture({ base = '#777a75', seed = 707 } = {}) {
  // Unified weathered Buffalo converted-aircraft-factory troweled concrete (ZERO bright white glare, ZERO banding)
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  const rand = seeded(seed);
  // Large soft troweled clouds for natural industrial wear
  for (let i = 0; i < 65; i++) {
    const cx = rand() * 512;
    const cy = rand() * 512;
    const r = 36 + rand() * 96;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    const dark = rand() > 0.45;
    g.addColorStop(0, dark ? 'rgba(54, 56, 52, 0.08)' : 'rgba(182, 184, 176, 0.06)');
    g.addColorStop(1, 'rgba(120, 122, 118, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fine mineral aggregate speckle
  for (let i = 0; i < 4500; i++) {
    const v = Math.floor(84 + rand() * 68);
    ctx.fillStyle = `rgba(${v},${v + 1},${v - 2},0.14)`;
    ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }
  // Subtle concrete slab control joints
  ctx.strokeStyle = 'rgba(42, 44, 42, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 256); ctx.lineTo(512, 256);
  ctx.moveTo(256, 0); ctx.lineTo(256, 512);
  ctx.stroke();

  const tex = makeTex(c, { repeatX: 5, repeatY: 4 });
  tex.anisotropy = 8;
  return tex;
}

export function createPaintedFactoryWallTexture({ base = '#c8c5ba', seed = 709 } = {}) {
  // Subtle low-relief painted industrial cinderblock/brick courses (Style Bible §1)
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  const rand = seeded(seed);
  const rowH = 32;
  const brickW = 96;
  for (let row = 0; row < 512 / rowH; row++) {
    const y = row * rowH;
    const offset = (row % 2) * (brickW / 2);
    for (let x = -brickW; x < 512 + brickW; x += brickW) {
      const shade = Math.floor((rand() - 0.5) * 10);
      ctx.fillStyle = `rgba(${196 + shade}, ${193 + shade}, ${182 + shade}, 0.28)`;
      ctx.fillRect(x + offset + 2, y + 2, brickW - 4, rowH - 4);
    }
    ctx.strokeStyle = 'rgba(92, 90, 82, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y); ctx.lineTo(512, y);
    ctx.stroke();
    for (let x = -brickW; x < 512 + brickW; x += brickW) {
      ctx.beginPath();
      ctx.moveTo(x + offset, y); ctx.lineTo(x + offset, y + rowH);
      ctx.stroke();
    }
  }
  // Soft plaster/paint sheen variation
  for (let i = 0; i < 40; i++) {
    const cx = rand() * 512;
    const cy = rand() * 512;
    const r = 40 + rand() * 100;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    g.addColorStop(0, rand() > 0.5 ? 'rgba(90,88,80,0.035)' : 'rgba(240,236,225,0.035)');
    g.addColorStop(1, 'rgba(200,196,184,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = makeTex(c, { repeatX: 4, repeatY: 2 });
  tex.anisotropy = 8;
  return tex;
}


export function createLiveRetinaMonitor() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const tex = makeTex(c);

  function renderGrid(grid, headerText = '20x20 S-UNIT MONITOR') {
    ctx.fillStyle = '#23282c';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#737c80';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 496);

    ctx.fillStyle = '#dde3e0';
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(headerText, 256, 34);

    const padX = 42;
    const padY = 54;
    const span = 512 - padX * 2;
    const cell = span / 20;
    for (let row = 0; row < 20; row++) {
      for (let col = 0; col < 20; col++) {
        const val = grid ? grid[row * 20 + col] : 0;
        const cx = padX + (col + 0.5) * cell;
        const cy = padY + (row + 0.5) * cell;
        ctx.fillStyle = '#3c4246';
        ctx.beginPath();
        ctx.arc(cx, cy, cell * 0.42, 0, Math.PI * 2);
        ctx.fill();
        if (val > 0.35) {
          const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, cell * 0.37);
          g.addColorStop(0, '#ffe4a3');
          g.addColorStop(0.55, '#e89d34');
          g.addColorStop(1, '#7a4b15');
          ctx.fillStyle = g;
        } else {
          ctx.fillStyle = '#312d27';
        }
        ctx.beginPath();
        ctx.arc(cx, cy, cell * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    tex.needsUpdate = true;
  }

  renderGrid(null);
  return { canvas: c, texture: tex, renderGrid };
}

export function createLiveEaselCard() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const tex = makeTex(c);

  function renderCard({ letter = null, style = 'empty', grid = null, variant = 0 } = {}) {
    const isPostal = style === 'handwritten';
    ctx.fillStyle = isPostal ? '#d8c59e' : '#dfd2b5';
    ctx.fillRect(0, 0, 512, 512);
    const rand = seeded(3001 + variant * 31);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(95,78,52,0.035)' : 'rgba(255,248,232,0.04)';
      ctx.fillRect(rand() * 512, rand() * 512, 3, 3);
    }
    ctx.strokeStyle = isPostal ? '#9a8056' : '#b7a17f';
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, 476, 476);

    if (!letter) {
      // Authentic 1960 CAL optical alignment backing plate (removes anachronistic game-UI text!)
      ctx.strokeStyle = 'rgba(104, 90, 68, 0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(256, 72); ctx.lineTo(256, 440);
      ctx.moveTo(72, 256); ctx.lineTo(440, 256);
      ctx.stroke();
      ctx.strokeRect(106, 106, 300, 300);
      ctx.fillStyle = '#6c5d47';
      ctx.font = 'bold 17px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CAL · OPTICAL TARGET FRAME', 256, 456);
      tex.needsUpdate = true;
      return;
    }

    if (isPostal && grid) {
      // Vintage postmark stamp corner + real handwritten glyph traced directly from the 20x20 grid!
      ctx.strokeStyle = 'rgba(130, 52, 42, 0.55)';
      ctx.lineWidth = 3;
      ctx.strokeRect(388, 36, 84, 96);
      ctx.fillStyle = 'rgba(130, 52, 42, 0.65)';
      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('U.S. MAIL', 430, 74);
      ctx.fillText('4¢ · 1960', 430, 102);

      // Render smooth fountain-pen ink strokes directly tracing active neighbors in the real 20x20 handwritten grid
      const pad = 62;
      const cell = (512 - pad * 2) / 20;
      ctx.strokeStyle = '#24293d';
      ctx.fillStyle = '#24293d';
      ctx.lineWidth = cell * 1.18;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let r = 0; r < 20; r++) {
        for (let col = 0; col < 20; col++) {
          if (grid[r * 20 + col] <= 0.35) continue;
          const cx = pad + (col + 0.5) * cell;
          const cy = pad + (r + 0.5) * cell;
          ctx.beginPath();
          ctx.arc(cx, cy, cell * 0.58, 0, Math.PI * 2);
          ctx.fill();
          for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
            const nr = r + dr;
            const nc = col + dc;
            if (nr >= 0 && nr < 20 && nc >= 0 && nc < 20 && grid[nr * 20 + nc] > 0.35) {
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(pad + (nc + 0.5) * cell, pad + (nr + 0.5) * cell);
              ctx.stroke();
            }
          }
        }
      }
      ctx.fillStyle = '#5a4a35';
      ctx.font = 'bold 18px "Courier New", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`POSTAL HANDWRITTEN: "${letter}"`, 38, 474);
    } else {
      ctx.fillStyle = '#1c1814';
      ctx.font = 'bold 310px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(letter, 256, 266);
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#6c5d49';
      ctx.font = 'bold 16px "Courier New", monospace';
      ctx.fillText(`CAL BLOCK CARD · ${letter}-${String((variant % 12) + 1).padStart(2, '0')}`, 256, 474);
    }
    tex.needsUpdate = true;
  }

  renderCard({ letter: null, style: 'empty' });
  return { canvas: c, texture: tex, renderCard };
}

export function createLiveRunLog() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');
  const tex = makeTex(c);

  function updateLog({ lines = [], printedAcc = 50, handwrittenAcc = null, unpluggedCount = 0 } = {}) {
    ctx.fillStyle = '#cbbba0';
    ctx.fillRect(0, 0, 512, 640);
    ctx.strokeStyle = '#7b909e';
    ctx.lineWidth = 2.5;
    for (let y = 92; y < 608; y += 44) {
      ctx.beginPath(); ctx.moveTo(28, y); ctx.lineTo(484, y); ctx.stroke();
    }
    ctx.strokeStyle = '#a85d56';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(76, 0); ctx.lineTo(76, 640); ctx.stroke();

    ctx.fillStyle = '#181410';
    ctx.font = 'bold 24px "Courier New", monospace';
    ctx.fillText('RUN LOG · CAL BUFFALO', 90, 56);
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillStyle = '#2d4534';
    ctx.fillText(`PRINTED ACC : ${printedAcc.toFixed(0)}%`, 90, 122);
    ctx.fillStyle = unpluggedCount > 0 ? '#7d281f' : '#2f3d47';
    ctx.fillText(`PATCH CORDS : ${8 - unpluggedCount}/8 PLUGGED`, 90, 166);
    if (handwrittenAcc !== null) {
      ctx.fillStyle = '#6e2e20';
      ctx.fillText(`POSTAL HAND : ${handwrittenAcc.toFixed(0)}%`, 90, 210);
    }

    ctx.font = 'bold italic 21px Georgia, serif';
    ctx.fillStyle = '#1d1914';
    const tail = lines.slice(-7);
    tail.forEach((line, idx) => {
      ctx.fillText(line.slice(0, 31), 90, 266 + idx * 44);
    });
    tex.needsUpdate = true;
  }

  updateLog({ lines: ['Ready: place printed A or B'], printedAcc: 50, unpluggedCount: 0 });
  return { canvas: c, texture: tex, updateLog };
}

export function createPostalBundleTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#cbb38a';
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = '#8b714d';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 364);
  // Vintage red-brown 4c stamp
  ctx.fillStyle = '#8f3a2e';
  ctx.fillRect(392, 28, 86, 98);
  ctx.strokeStyle = '#efe5ce';
  ctx.lineWidth = 3;
  ctx.strokeRect(398, 34, 74, 86);
  ctx.fillStyle = '#efe5ce';
  ctx.font = 'bold 16px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('US POST', 435, 72);
  ctx.fillText('4¢', 435, 102);
  // Postmark waves
  ctx.strokeStyle = 'rgba(35,32,28,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(338, 76, 36, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#24201c';
  ctx.font = 'bold 14px "Courier New", monospace';
  ctx.fillText('BUFFALO', 338, 72);
  ctx.fillText('1960', 338, 92);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#23283d';
  ctx.font = 'italic bold 34px Georgia, serif';
  ctx.fillText('Handwritten Mail', 44, 210);
  ctx.font = 'bold 22px "Courier New", monospace';
  ctx.fillStyle = '#4a3d2d';
  ctx.fillText('POSTAL TEST DECK (A / B)', 44, 266);
  ctx.fillText('IRREGULAR STROKES', 44, 304);
  return makeTex(c);
}

export function createNeurodynamicsBookTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');
  // 1962 Spartan Books cloth hardcover (deep archival burgundy-ochre cloth with gold stamped title)
  ctx.fillStyle = '#4d2b26';
  ctx.fillRect(0, 0, 512, 640);
  const rand = seeded(1962);
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,236,200,0.03)' : 'rgba(18,8,6,0.05)';
    ctx.fillRect(rand() * 512, rand() * 640, 2, 6);
  }
  // Spine crease
  ctx.fillStyle = 'rgba(20,10,8,0.45)';
  ctx.fillRect(0, 0, 38, 640);
  ctx.strokeStyle = '#cfa963';
  ctx.lineWidth = 5;
  ctx.strokeRect(56, 46, 412, 548);
  ctx.lineWidth = 2;
  ctx.strokeRect(66, 56, 392, 528);

  ctx.fillStyle = '#e7cc8c';
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('PRINCIPLES OF', 262, 168);
  ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText('NEURODYNAMICS', 262, 224);
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillStyle = '#d8be85';
  ctx.fillText('Perceptrons and the Theory of', 262, 294);
  ctx.fillText('Brain Mechanisms', 262, 328);

  ctx.strokeStyle = '#cfa963';
  ctx.beginPath();
  ctx.moveTo(140, 384);
  ctx.lineTo(384, 384);
  ctx.stroke();

  ctx.fillStyle = '#efe0b8';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('FRANK ROSENBLATT', 262, 456);
  ctx.font = 'bold 22px "Courier New", monospace';
  ctx.fillStyle = '#d1b57b';
  ctx.fillText('SPARTAN BOOKS · 1962', 262, 534);
  return makeTex(c);
}

export function createIbm704ConsoleTexture(opts = {}) {
  return createIbmConsolePanelTexture(opts);
}

export function createWaterTexture({ base = '#466f84', crest = '#c4dde8', seed = 1971 } = {}) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1024, 1024);
  const rand = seeded(seed);

  // Subtle broad bay depth variations (seamless X/Y wrap, zero horizontal banding!)
  for (let i = 0; i < 90; i++) {
    const x = rand() * 1024;
    const y = rand() * 1024;
    const r = 48 + rand() * 110;
    const light = rand() > 0.46;
    for (const ox of [-1024, 0, 1024]) {
      for (const oy of [-1024, 0, 1024]) {
        const px = x + ox;
        const py = y + oy;
        if (px + r < 0 || px - r > 1024 || py + r < 0 || py - r > 1024) continue;
        const g = ctx.createRadialGradient(px, py, 2, px, py, r);
        g.addColorStop(0, light ? 'rgba(130, 170, 188, 0.11)' : 'rgba(28, 52, 66, 0.12)');
        g.addColorStop(1, 'rgba(70, 111, 132, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Fine multi-frequency summer bay wavelets (high-detail isotropic ripples — eliminates wide blurred stripes!)
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 1024;
    const y = rand() * 1024;
    const rx = 5 + rand() * 16;
    const ry = 0.8 + rand() * 2.1;
    const ang = (rand() - 0.5) * 0.42;
    const isCrest = rand() > 0.46;
    ctx.fillStyle = isCrest ? 'rgba(196, 222, 234, 0.18)' : 'rgba(24, 48, 62, 0.22)';
    for (const ox of [-1024, 0, 1024]) {
      for (const oy of [-1024, 0, 1024]) {
        const px = x + ox;
        const py = y + oy;
        if (px + rx < 0 || px - rx > 1024 || py + ry + 6 < 0 || py - ry - 6 > 1024) continue;
        ctx.beginPath();
        ctx.ellipse(px, py, rx, ry, ang, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Crisp sunlit micro-shimmer facets scattered organically across calm Chesapeake water
  ctx.fillStyle = crest;
  ctx.globalAlpha = 0.30;
  for (let i = 0; i < 680; i++) {
    const x = rand() * 1024;
    const y = rand() * 1024;
    const rx = 2 + rand() * 6.5;
    const ry = 0.5 + rand() * 1.1;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (rand() - 0.5) * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return makeTex(c, { repeatX: 14, repeatY: 11 });
}
