/**
 * app/src/chapter1/s1-ibm704.js
 * S1: July 7, 1958 — U.S. Weather Bureau, Washington, D.C. (IBM 704 Software Simulation).
 * STRICT ERA RED LINE: 1958 IBM 704 mainframe simulation ONLY (zero Mark I optical gear!).
 * Runs real createLeftRightSim() (T1) — zero hardcoded accuracy curves!
 * Includes Beat 3 next-day NYT & Oklahoma newspaper headline explosion (Q-001, Q-003).
 */
import * as THREE from 'three';
import { createLeftRightSim } from '../sim/perceptron.js';
import { DampedSpring1D } from '../runtime/physics.js';
import {
  createPaperGrainTexture,
  createTerrazzoTexture,
  createWoodTexture,
  createIbm704ConsoleTexture,
  createPlaqueTexture,
  createContactShadowTexture,
} from './materials.js';
import {
  makeCanvasTex,
  addAoPlane,
  buildArchivalWindow,
  addBraidedCable,
  createNewspaperTexture,
  setHudContent,
  updateHoverTooltip,
  hideHoverTooltip,
} from './scene-kit.js';

export const S1_META = { era: '1958', provenance: 'book', pdf_page: 'p19-21' };

function createLiveFanfoldTape() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d');
  const tex = makeCanvasTex(c);

  function render(history, convergedAt) {
    ctx.fillStyle = '#ede3cb';
    ctx.fillRect(0, 0, 512, 320);
    // Green-bar 1958 IBM tractor-feed fanfold stripes
    for (let y = 44; y < 300; y += 36) {
      ctx.fillStyle = 'rgba(124, 162, 134, 0.16)';
      ctx.fillRect(28, y, 456, 18);
    }
    // Tractor-feed sprocket holes
    ctx.fillStyle = '#5c5548';
    for (let y = 20; y < 310; y += 26) {
      ctx.beginPath(); ctx.arc(14, y, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(498, y, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = '#1f1c17';
    ctx.font = 'bold 17px "Courier New", monospace';
    ctx.fillText(`IBM 704 PERCEPTRON LOG · CARDS: ${history.length}`, 36, 30);

    // Axes
    ctx.strokeStyle = '#4e483e';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 52, 420, 210);
    ctx.fillStyle = '#5c5548';
    ctx.font = '13px "Courier New", monospace';
    ctx.fillText('100%', 52, 68);
    ctx.fillText(' 50%', 52, 160);
    ctx.fillText('  0%', 52, 256);

    if (history.length > 0) {
      ctx.strokeStyle = '#a2382b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      const maxX = Math.max(50, history.length);
      for (let i = 0; i < history.length; i++) {
        const win = history.slice(Math.max(0, i - 9), i + 1);
        const acc = win.filter((h) => h.correct).length / win.length;
        const px = 56 + ((i + 1) / maxX) * 404;
        const py = 256 - acc * 196;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      const recent = history.slice(-10);
      const recentAcc = Math.round((recent.filter((h) => h.correct).length / recent.length) * 100);
      ctx.fillStyle = recentAcc >= 90 ? '#245832' : '#7a2c22';
      ctx.font = 'bold 18px "Courier New", monospace';
      ctx.fillText(
        `RECENT 10-CARD ACC: ${recentAcc}%${convergedAt ? ` (90%+ AT #${convergedAt})` : ''}`,
        38,
        296
      );
    } else {
      ctx.fillStyle = '#4e483e';
      ctx.font = 'bold 15px "Courier New", monospace';
      ctx.fillText('U.S. WEATHER BUREAU · IBM 704 RUN LOG', 62, 144);
      ctx.fillStyle = '#5c5548';
      ctx.font = '14px "Courier New", monospace';
      ctx.fillText('STATUS: READY — AWAITING PUNCH CARDS', 66, 174);
    }
    tex.needsUpdate = true;
  }

  render([], null);
  return { texture: tex, render };
}

function createSquareCardTexture(side) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#efe7d2';
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = '#9a8e75';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 240, 176);
  ctx.fillStyle = '#1b1815';
  // Drawn square on left or right half
  ctx.fillRect(side === 0 ? 40 : 156, 56, 60, 60);
  ctx.font = 'bold 18px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(side === 0 ? 'LEFT SQUARE' : 'RIGHT SQUARE', 128, 162);
  return makeCanvasTex(c);
}

export function createS1Ibm704Scene(runtime) {
  const { scene, camera, renderer } = runtime;
  const disposables = [];
  const track = (t) => { disposables.push(t); return t; };

  // Authentic 1958 IBM 704 perceptron simulation (T1!) — hydrated cleanly from Code World Model across Tab revisits!
  const savedS1 = !runtime.isCapture ? runtime.world?.getSceneSnapshot('S1') : null;
  const sim = savedS1?.sim || createLeftRightSim({ seed: runtime.seed || 19580707 });
  let beat = savedS1?.beat || 's1.b01';
  let manualFed = savedS1?.manualFed || 0;
  let leftFed = savedS1?.leftFed || 0;
  let rightFed = savedS1?.rightFed || 0;
  let batchRunning = false;
  let batchAccum = 0;
  const leverSpring = new DampedSpring1D({ value: -0.35, target: -0.35, stiffness: 150, damping: 16, mass: 0.65 });
  let headlinesShown = Boolean(savedS1?.headlinesShown);

  function persistS1() {
    if (runtime.isCapture || !runtime.world) return;
    runtime.world.saveSceneSnapshot('S1', { sim, beat, manualFed, leftFed, rightFed, headlinesShown });
  }

  const CAMS = {
    's1.b01': { fov: 44, pos: [0.12, 1.54, 2.66], lookAt: [0.05, 1.10, -0.35] },
    's1.b02': { fov: 42, pos: [0.36, 1.48, 2.28], lookAt: [0.18, 1.06, -0.35] },
    's1.b03': { fov: 39, pos: [-0.04, 1.66, 1.24], lookAt: [0.0, 0.84, 0.16] },
  };
  const camPos = new THREE.Vector3(...CAMS['s1.b01'].pos);
  const camLook = new THREE.Vector3(...CAMS['s1.b01'].lookAt);
  const camPosT = camPos.clone();
  const camLookT = camLook.clone();
  let camFovT = CAMS['s1.b01'].fov;

  renderer.toneMappingExposure = 1.39;
  scene.background = new THREE.Color(0xcdd2d3);
  scene.fog = new THREE.Fog(0xcdd2d3, 10, 24);

  // Cool federal computer-room skylight + focused warm tungsten work-table pool (breaks flat lighting, I-0071!)
  scene.add(new THREE.HemisphereLight(0xd8e6f4, 0x5c5750, 1.08));
  const ceilingKey = new THREE.DirectionalLight(0xffefd6, 2.15);
  ceilingKey.position.set(2.2, 5.0, 3.2);
  ceilingKey.castShadow = true;
  ceilingKey.shadow.mapSize.set(2048, 2048);
  scene.add(ceilingKey);
  const silverRim = new THREE.PointLight(0xcde2f6, 3.8, 8.5, 1.25);
  silverRim.position.set(-1.9, 2.5, 1.5);
  scene.add(silverRim);
  const deskWarmPool = new THREE.PointLight(0xffd494, 3.6, 4.2, 1.4);
  deskWarmPool.position.set(0.15, 1.92, 0.35);
  scene.add(deskWarmPool);

  const floorTex = track(createTerrazzoTexture({ base: '#9da3a1', tileLine: '#7a807e', speckA: '#6e7371', speckB: '#c5cac8' }));
  const wallTex = track(createPaperGrainTexture({ base: '#cfd3d0', grainStrength: 9 }));
  const woodTex = track(createWoodTexture({ base: '#9e6d3d', streak: '#664320', seed: 704 }));
  const ibmTex = track(createIbm704ConsoleTexture());
  const plaqueIbm = track(createPlaqueTexture('IBM 704 · DATA PROCESSING SYSTEM', { bg: '#2c353d', fg: '#efe8d4', border: '#a8b1b5' }));
  const leftCardTex = track(createSquareCardTexture(0));
  const rightCardTex = track(createSquareCardTexture(1));
  const nytTex = track(createNewspaperTexture({
    masthead: 'THE NEW YORK TIMES',
    date: 'JULY 8, 1958',
    headline: 'NEW NAVY DEVICE LEARNS BY DOING',
    sublines: [
      'Embryo of an electronic computer',
      'expected to walk, talk, see, write,',
      'reproduce itself & be conscious...',
      '',
      'Sunday edition: "so much like a',
      'human being without life."',
    ],
  }));
  const okTex = track(createNewspaperTexture({
    masthead: 'TULSA / OKLAHOMA PRESS',
    date: 'JULY 1958',
    headline: 'FRANKENSTEIN MONSTER DESIGNED BY NAVY THAT THINKS.',
    sublines: [
      'Navy computer simulates brain',
      'after 50 white punch cards...',
      '',
      '(Actual task: left vs right square)',
    ],
    bg: '#e5d8bc',
  }));
  const aoTex = track(createContactShadowTexture());
  const liveTape = createLiveFanfoldTape();
  track(liveTape.texture);

  const silverMat = new THREE.MeshStandardMaterial({ color: 0xb9c2c7, roughness: 0.34, metalness: 0.56 });
  const darkSlateMat = new THREE.MeshStandardMaterial({ color: 0x39434b, roughness: 0.52, metalness: 0.35 });
  const deskMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xb5392a, roughness: 0.42 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd0d6d9, roughness: 0.25, metalness: 0.82 });

  const root = new THREE.Group();
  scene.add(root);

  // Weather Bureau 1958 federal computer room architecture: terrazzo floor, dado molding, multi-pane transom windows
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.6), new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 }));
  backWall.position.set(0, 2.3, -2.4);
  backWall.receiveShadow = true;
  root.add(backWall);
  const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(12, 0.14, 0.06), darkSlateMat);
  baseTrim.position.set(0, 0.07, -2.37);
  root.add(baseTrim);
  const dadoRail = new THREE.Mesh(new THREE.BoxGeometry(12, 0.05, 0.05), darkSlateMat);
  dadoRail.position.set(0, 1.38, -2.38);
  root.add(dadoRail);
  for (const wx of [-2.45, 0.05, 2.55]) {
    const win = buildArchivalWindow({ width: 1.95, height: 0.76, cols: 4, rows: 2, frameColor: 0x454f56, topSky: '#8ba5b8', bottomSky: '#c7d3d7' });
    win.position.set(wx, 2.52, -2.36);
    win.userData.disposableTextures.forEach(track);
    root.add(win);
  }

  // === IBM 704 MAINFRAME CONSOLE + TAPE DRIVES (1958 silver-sheen steel, beveled trim, round bulbs, 727 reels) ===
  const ibmGroup = new THREE.Group();
  ibmGroup.position.set(0.05, 0, -1.15);
  addAoPlane(root, aoTex, 0.05, 0, -1.15, 3.8, 1.4, 0.88);

  const mainPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.10, 0.78), darkSlateMat);
  mainPlinth.position.y = 0.05;
  ibmGroup.add(mainPlinth);
  const mainCab = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.80, 0.82), silverMat);
  mainCab.position.y = 1.00;
  mainCab.castShadow = true;
  mainCab.receiveShadow = true;
  ibmGroup.add(mainCab);
  const topBezel = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.055, 0.85), darkSlateMat);
  topBezel.position.y = 1.91;
  ibmGroup.add(topBezel);
  for (const sx of [-1.24, 1.24]) {
    const sideTrim = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.80, 0.85), darkSlateMat);
    sideTrim.position.set(sx, 1.00, 0);
    ibmGroup.add(sideTrim);
  }
  const ibmHeader = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.14), new THREE.MeshStandardMaterial({ map: plaqueIbm, roughness: 0.45 }));
  ibmHeader.position.set(0, 1.76, 0.416);
  ibmGroup.add(ibmHeader);
  const ibmPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 0.96),
    new THREE.MeshStandardMaterial({ map: ibmTex, roughness: 0.44, metalness: 0.22 })
  );
  ibmPanel.position.set(0, 1.18, 0.416);
  ibmGroup.add(ibmPanel);

  // Live IBM 704 round pilot indicator bulbs (LEFT guess vs RIGHT guess) flanking console header with zero text collision!
  const pilotMats = [0, 1].map(() => new THREE.MeshStandardMaterial({ color: 0x5c564a, emissive: 0x000000, emissiveIntensity: 0, roughness: 0.35 }));
  for (let i = 0; i < 2; i++) {
    const px = i === 0 ? -0.82 : 0.82;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.010, 8, 20), chromeMat);
    ring.position.set(px, 1.56, 0.418);
    ibmGroup.add(ring);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 18, 14), pilotMats[i]);
    bulb.position.set(px, 1.56, 0.42);
    ibmGroup.add(bulb);
  }

  // Flanking IBM 727 magnetic tape drive bays (plinth kickplates, vacuum columns, read/write head guide, louver vents & beveled glass!)
  const tapeReels = [];
  const glassDoorMat = new THREE.MeshStandardMaterial({ color: 0x3b4d5a, roughness: 0.12, metalness: 0.35, transparent: true, opacity: 0.24 });
  const kickMat = new THREE.MeshStandardMaterial({ color: 0x1d2226, roughness: 0.72, metalness: 0.2 });
  for (const tx of [-1.72, 1.72]) {
    const tapePlinth = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.10, 0.74), kickMat);
    tapePlinth.position.set(tx, 0.05, -0.05);
    ibmGroup.add(tapePlinth);
    const tapeCab = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.76, 0.72), darkSlateMat);
    tapeCab.position.set(tx, 0.96, -0.05);
    tapeCab.castShadow = true;
    ibmGroup.add(tapeCab);
    const tapeTopTrim = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.045, 0.74), silverMat);
    tapeTopTrim.position.set(tx, 1.855, -0.05);
    ibmGroup.add(tapeTopTrim);
    const tapeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.62, 0.03), silverMat);
    tapeTrim.position.set(tx, 1.40, 0.305);
    ibmGroup.add(tapeTrim);
    const tapeRecess = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.035), new THREE.MeshStandardMaterial({ color: 0x1e242a, roughness: 0.75 }));
    tapeRecess.position.set(tx, 1.40, 0.312);
    ibmGroup.add(tapeRecess);
    // Magnetic tape head bridge & twin vertical vacuum columns visible beneath reels!
    const headBridge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.03), chromeMat);
    headBridge.position.set(tx, 1.24, 0.335);
    ibmGroup.add(headBridge);
    for (const vx of [-0.17, 0.17]) {
      const vacCol = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.02), new THREE.MeshStandardMaterial({ color: 0x2a323a, roughness: 0.6 }));
      vacCol.position.set(tx + vx, 0.84, 0.312);
      ibmGroup.add(vacCol);
      const tapeLoop = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.34, 0.025), new THREE.MeshStandardMaterial({ color: 0x5c422c, roughness: 0.45 }));
      tapeLoop.position.set(tx + vx, 0.86, 0.318);
      ibmGroup.add(tapeLoop);
    }
    // Lower cabinet cooling ventilation louvers
    for (let lv = 0; lv < 5; lv++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.016, 0.018), kickMat);
      louver.position.set(tx, 0.24 + lv * 0.055, 0.314);
      ibmGroup.add(louver);
    }
    for (const rx of [-0.16, 0.16]) {
      const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.036, 24), chromeMat);
      reel.rotation.x = Math.PI / 2;
      reel.position.set(tx + rx, 1.46, 0.338);
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.042, 0.022), darkSlateMat);
      reel.add(spoke);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.046, 14), redMat);
      reel.add(hub);
      ibmGroup.add(reel);
      tapeReels.push(reel);
    }
    const tapeGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.54), glassDoorMat);
    tapeGlass.position.set(tx, 1.40, 0.365);
    ibmGroup.add(tapeGlass);
  }
  root.add(ibmGroup);
  runtime.registerObject('s1.ibm704_console', ibmGroup, S1_META);

  // Authentic 1958 braided floor/desk signal cables routed smoothly behind back table edge (zero dangling U-loops!)
  const s1DeskCables = [
    addBraidedCable(root, [[0.14, 0.84, -0.14], [0.14, 0.82, -0.32], [0.12, 0.42, -0.44], [0.08, 0.04, -0.58], [0.05, 0.04, -0.78]], 0.011, 0x232527),
    addBraidedCable(root, [[0.46, 0.83, 0.14], [0.46, 0.822, -0.32], [0.42, 0.44, -0.44], [0.36, 0.04, -0.58], [0.32, 0.04, -0.78]], 0.009, 0x2a2c2e),
  ];

  // === FOREGROUND OPERATOR TABLE: CARD READER + LEFT/RIGHT STACKS + BATCH LEVER + LIVE FANFOLD TAPE ===
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.07, 1.0), deskMat);
  table.position.set(0, 0.78, 0.18);
  table.castShadow = true;
  table.receiveShadow = true;
  root.add(table);
  for (const [lx, lz] of [[-1.02, -0.24], [1.02, -0.24], [-1.02, 0.58], [1.02, 0.58]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.75, 0.07), darkSlateMat);
    leg.position.set(lx, 0.375, lz);
    root.add(leg);
    addAoPlane(root, aoTex, lx, 0, lz, 0.38, 0.38, 0.85);
  }

  // Left-Square white card stack (clickable!)
  const leftStack = new THREE.Group();
  leftStack.position.set(-0.74, 0.816, 0.24);
  leftStack.rotation.y = 0.08;
  addAoPlane(root, aoTex, -0.74, 0.816, 0.24, 0.38, 0.30, 0.82);
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0xd3c8ae, roughness: 0.9 });
  const leftTop = new THREE.MeshStandardMaterial({ map: leftCardTex, roughness: 0.9 });
  for (let i = 0; i < 4; i++) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.012, 0.21), [edgeMat, edgeMat, leftTop, edgeMat, edgeMat, edgeMat]);
    c.position.y = 0.006 + i * 0.013;
    c.castShadow = true;
    leftStack.add(c);
  }
  const stackHitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  // Generous clickable hit pads covering card stacks + front desk approach margin (I-0053, CM-002!)
  const leftHit = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.44), stackHitMat);
  leftHit.position.set(-0.04, 0.08, 0.06);
  leftStack.add(leftHit);
  root.add(leftStack);
  runtime.registerObject('s1.card_stack_left', leftStack, S1_META);

  // Right-Square white card stack (clickable!)
  const rightStack = new THREE.Group();
  rightStack.position.set(-0.34, 0.816, 0.24);
  rightStack.rotation.y = -0.06;
  addAoPlane(root, aoTex, -0.34, 0.816, 0.24, 0.38, 0.30, 0.82);
  const rightTop = new THREE.MeshStandardMaterial({ map: rightCardTex, roughness: 0.9 });
  for (let i = 0; i < 4; i++) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.012, 0.21), [edgeMat, edgeMat, rightTop, edgeMat, edgeMat, edgeMat]);
    c.position.y = 0.006 + i * 0.013;
    c.castShadow = true;
    rightStack.add(c);
  }
  const rightHit = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.44), stackHitMat);
  rightHit.position.set(0.02, 0.08, 0.06);
  rightStack.add(rightHit);
  root.add(rightStack);
  runtime.registerObject('s1.card_stack_right', rightStack, S1_META);

  // IBM 714 Card Reader Unit (beveled industrial hopper + angled feed tray + chrome badge!)
  const readerGroup = new THREE.Group();
  readerGroup.position.set(0.14, 0.816, 0.02);
  addAoPlane(root, aoTex, 0.14, 0.816, 0.02, 0.56, 0.44, 0.85);
  const readerPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.024, 0.36), darkSlateMat);
  readerPlinth.position.y = 0.012;
  readerGroup.add(readerPlinth);
  const readerBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.145, 0.34), silverMat);
  readerBody.position.y = 0.095;
  readerBody.castShadow = true;
  readerGroup.add(readerBody);
  const readerCap = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.018, 0.35), darkSlateMat);
  readerCap.position.y = 0.172;
  readerGroup.add(readerCap);
  const feedTray = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.012, 0.14), chromeMat);
  feedTray.position.set(0, 0.188, 0.09);
  feedTray.rotation.x = 0.18;
  readerGroup.add(feedTray);
  const slotLip = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.028, 0.036), new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.7 }));
  slotLip.position.set(0, 0.188, 0.02);
  readerGroup.add(slotLip);
  const ibm714Badge = track(createPlaqueTexture('IBM 714 CARD READER', { bg: '#262f36', fg: '#e9e1cc', border: '#a8b1b5', width: 256, height: 64 }));
  const readerPlaque = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.048), new THREE.MeshStandardMaterial({ map: ibm714Badge, roughness: 0.4 }));
  readerPlaque.position.set(0, 0.105, 0.172);
  readerGroup.add(readerPlaque);
  const readerHit = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.28, 0.46), stackHitMat);
  readerHit.position.set(0, 0.12, 0.05);
  readerGroup.add(readerHit);
  root.add(readerGroup);
  runtime.registerObject('s1.card_reader_slot', readerGroup, S1_META);

  // Mechanical Batch Feed Lever (moved clearly forward & free of printout, generous hitbox, I-0039/I-0053)
  const leverGroup = new THREE.Group();
  leverGroup.position.set(0.46, 0.816, 0.24);
  const leverBase = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.20), darkSlateMat);
  leverBase.position.y = 0.04;
  leverGroup.add(leverBase);
  const leverPivot = new THREE.Group();
  leverPivot.position.set(0, 0.08, 0);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 12), chromeMat);
  rod.position.y = 0.12;
  leverPivot.add(rod);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 12), redMat);
  ball.position.y = 0.24;
  leverPivot.add(ball);
  leverPivot.rotation.x = leverSpring.value;
  leverGroup.add(leverPivot);
  const leverHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.44, 0.38),
    stackHitMat
  );
  leverHit.position.set(0, 0.18, 0.04);
  leverGroup.add(leverHit);
  root.add(leverGroup);
  runtime.registerObject('s1.batch_lever', leverGroup, { era: '1958', provenance: 'adaptation' });

  // Animated flying punch card sliding into IBM 704 card reader slot on every feed!
  const flyCardMat = new THREE.MeshStandardMaterial({ map: leftCardTex, roughness: 0.9 });
  const flyingCard = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.010, 0.20), [edgeMat, edgeMat, flyCardMat, edgeMat, edgeMat, edgeMat]);
  flyingCard.visible = false;
  root.add(flyingCard);
  let flyProgress = 1;
  const flyStart = new THREE.Vector3(-0.74, 0.88, 0.24);
  const flyEnd = new THREE.Vector3(0.14, 0.99, 0.06);

  // Live Fanfold Paper Accuracy Curve Printout mounted on grounded dark-steel desktop printer tray (zero floating sheet!)
  const tapeGroup = new THREE.Group();
  tapeGroup.position.set(0.92, 0.816, -0.02);
  tapeGroup.rotation.y = -0.24;
  const trayBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.022, 0.28), darkSlateMat);
  trayBase.position.set(0, 0.011, 0.02);
  trayBase.castShadow = true;
  tapeGroup.add(trayBase);
  const trayLip = new THREE.Mesh(new THREE.BoxGeometry(0.57, 0.032, 0.024), silverMat);
  trayLip.position.set(0, 0.028, 0.13);
  tapeGroup.add(trayLip);
  const trayBackLeg = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.24, 0.018), darkSlateMat);
  trayBackLeg.position.set(0, 0.13, -0.07);
  trayBackLeg.rotation.x = 0.26;
  tapeGroup.add(trayBackLeg);
  const tapeBacking = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.38, 0.014), darkSlateMat);
  tapeBacking.position.set(0, 0.185, 0.02);
  tapeBacking.rotation.x = -0.34;
  tapeBacking.castShadow = true;
  tapeGroup.add(tapeBacking);
  const tapeStand = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 0.008), new THREE.MeshStandardMaterial({ map: liveTape.texture, roughness: 0.9 }));
  tapeStand.position.set(0, 0.188, 0.032);
  tapeStand.rotation.x = -0.34;
  tapeStand.castShadow = true;
  tapeGroup.add(tapeStand);
  addAoPlane(root, aoTex, 0.92, 0.816, -0.02, 0.62, 0.36, 0.78);
  root.add(tapeGroup);
  runtime.registerObject('s1.paper_tape_curve', tapeGroup, { era: '1958', provenance: 'adaptation' });

  // Single tiny white sample card shown beside the next-day July 8 newspapers (pure contrast, ZERO clipping!)
  const newsSampleCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.010, 0.17),
    [edgeMat, edgeMat, leftTop, edgeMat, edgeMat, edgeMat]
  );
  newsSampleCard.position.set(-0.68, 0.828, 0.12);
  newsSampleCard.rotation.y = 0.22;
  newsSampleCard.visible = false;
  root.add(newsSampleCard);

  // Next-day July 8, 1958 Headlines (completely unobstructed on cleared tabletop, clickable for close-up!)
  const nytClip = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.012, 0.56),
    new THREE.MeshStandardMaterial({ map: nytTex, roughness: 0.92 })
  );
  nytClip.position.set(-0.22, 0.828, 0.20);
  nytClip.rotation.y = 0.07;
  nytClip.visible = false;
  root.add(nytClip);
  runtime.registerObject('s1.nyt_clipping', nytClip, S1_META);

  const okClip = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.012, 0.56),
    new THREE.MeshStandardMaterial({ map: okTex, roughness: 0.92 })
  );
  okClip.position.set(0.32, 0.832, 0.18);
  okClip.rotation.y = -0.07;
  okClip.visible = false;
  root.add(okClip);
  runtime.registerObject('s1.oklahoma_headline', okClip, S1_META);
  let inspectedNews = null; // null | 'nyt' | 'ok'
  let leverHint = '';

  function setPilotBulb(pred) {
    for (let i = 0; i < 2; i++) {
      const lit = pred === i;
      pilotMats[i].color.setHex(lit ? 0xffcb70 : 0x5c564a);
      pilotMats[i].emissive.setHex(lit ? 0xf29f2e : 0x000000);
      pilotMats[i].emissiveIntensity = lit ? 0.88 : 0;
    }
  }

  function applyBeat(nextBeat, instant = false) {
    beat = nextBeat;
    runtime.activeBeatId = nextBeat;
    const c = CAMS[nextBeat] || CAMS['s1.b01'];
    camPosT.set(...c.pos);
    camLookT.set(...c.lookAt);
    camFovT = c.fov;
    if (instant || runtime.isCapture) {
      camPos.copy(camPosT);
      camLook.copy(camLookT);
      camera.fov = camFovT;
      camera.updateProjectionMatrix();
      camera.position.copy(camPos);
      camera.lookAt(camLook);
    }
    const isNews = nextBeat === 's1.b03';
    inspectedNews = null;
    nytClip.visible = isNews;
    okClip.visible = isNews;
    newsSampleCard.visible = isNews;
    readerGroup.visible = !isNews;
    leftStack.visible = !isNews;
    rightStack.visible = !isNews;
    leverGroup.visible = !isNews;
    tapeGroup.visible = !isNews;
    for (const c of s1DeskCables) c.visible = !isNews;
    if (isNews && !headlinesShown) {
      headlinesShown = true;
      runtime.audio.play('paper_slide');
      runtime.emit('signal', { signal: 's1_headline_transition_done' });
      runtime.shell?.markCompleted('S1', { cardsFed: sim.history.length, convergedAt: sim.firstConvergedAt });
    }
    updateHud();
  }

  function inspectNewspaper(which) {
    hideHoverTooltip();
    if (inspectedNews === which) {
      inspectedNews = null;
      camPosT.set(...CAMS['s1.b03'].pos);
      camLookT.set(...CAMS['s1.b03'].lookAt);
      camFovT = CAMS['s1.b03'].fov;
    } else {
      inspectedNews = which;
      runtime.audio.play('paper_slide');
      if (which === 'nyt') {
        camPosT.set(-0.22, 1.46, 0.52);
        camLookT.set(-0.22, 0.83, 0.20);
        camFovT = 32;
      } else {
        camPosT.set(0.32, 1.46, 0.50);
        camLookT.set(0.32, 0.83, 0.18);
        camFovT = 32;
      }
    }
    updateHud();
  }

  function updateHud() {
    const n = sim.history.length;
    const acc = Math.round(sim.getRecentAccuracy(10) * 100);
    const last = sim.history[n - 1];
    const lastDesc = last
      ? `第 ${n} 张（${last.side === 0 ? '左' : '右'}方块）-> 机器猜${last.pred === 0 ? '左' : '右'}（${last.correct ? '对' : '错'}）`
      : '尚未喂卡';

    if (beat === 's1.b01') {
      const canBatch = manualFed >= 4 && leftFed > 0 && rightFed > 0;
      setHudContent({
        badge: 'S1 · 1958-07-07 华盛顿美国气象局 · IBM 704 感知机模拟（1/3 手动喂卡）',
        subtitle: leverHint || '1958 年 7 月 7 日，华盛顿美国气象局。把桌左“左/右方块白卡”送入运行感知机的 IBM 704（先交替手动喂满 4 张）。',
        status: `${lastDesc} | 手动喂卡 ${manualFed}/4 | 近10张准确率 ${n ? acc : 50}%`,
        buttons: [
          { act: 'feed_left', label: '[1] 喂左方块卡', cls: 'wb-primary' },
          { act: 'feed_right', label: '[2] 喂右方块卡', cls: 'wb-primary' },
          { act: 'batch_50', label: `[3] 拉下批量扳手（需先手喂 ${Math.min(4, manualFed)}/4）`, cls: '', disabled: !canBatch },
        ],
      });
    } else if (beat === 's1.b02') {
      setHudContent({
        badge: 'S1 · 1958-07-07 华盛顿 · IBM 704（2/3 批量喂满约 50 张）',
        subtitle: '拉下桌前红色批量进卡扳手喂满约五十张白卡。Rosenblatt 把这套从错中学习的系统叫作感知机。',
        status: `${lastDesc} | 已喂 ${n} 张 | 近10张准确率 ${acc}%${sim.firstConvergedAt ? `（第 ${sim.firstConvergedAt} 张达 ≥90%）` : ''}`,
        buttons: [
          { act: 'batch_50', label: '[3 / 点击红扳手] 拉下批量扳手喂至收敛', cls: n < 45 ? 'wb-primary' : '' },
          { act: 'feed_left', label: '[1] 再喂左卡' },
          { act: 'feed_right', label: '[2] 再喂右卡' },
          ...(n >= 45 ? [{ act: 'show_headlines', label: '[4] 看次日（7月8日）报纸头条 →', cls: 'wb-accent' }] : []),
        ],
      });
    } else {
      const newsSub = inspectedNews === 'nyt'
        ? '1958-07-08《纽约时报》头版：“NEW NAVY DEVICE LEARNS BY DOING”——宣称它将来会行走、说话、书写、自我复制并拥有意识（so much like a human being without life.）。'
        : inspectedNews === 'ok'
          ? '1958-07-08 俄克拉荷马/塔尔萨报纸头版大黑体：“FRANKENSTEIN MONSTER DESIGNED BY NAVY THAT THINKS.”'
          : '桌左那张小小的左右方块卡就是它刚学会的全部。次日清晨，两份报纸已将它吹作会走会说、甚至“会思考的弗兰肯斯坦怪物”（点击任意报纸可俯身细读）。';
      setHudContent({
        badge: 'S1 · 1958-07-08 次日清晨 · 头条狂热膨胀（3/3）',
        subtitle: newsSub,
        status: `实测仅识别左右方块（第 ${sim.firstConvergedAt || n} 张达 ${acc}%） | 点击桌面两份报纸俯身近读或按 [Enter] 前往 S2`,
        buttons: [
          { act: 'zoom_nyt', label: `[1] ${inspectedNews === 'nyt' ? '退回桌景' : '俯身细读《纽约时报》'}` },
          { act: 'zoom_ok', label: `[2] ${inspectedNews === 'ok' ? '退回桌景' : '俯身细读俄克拉荷马头条'}` },
          { act: 'back_machine', label: '[3] 回到 IBM 704 机台与曲线' },
          { act: 'goto_s2', label: '[Enter] 前往 1958 下半年华盛顿咖啡桌（S2）→', cls: 'wb-primary' },
        ],
      });
    }
  }

  function feedSingle(side) {
    hideHoverTooltip();
    leverHint = '';
    const res = sim.step(side);
    manualFed += 1;
    if (side === 0) leftFed += 1;
    else rightFed += 1;
    // Launch physical 3D white card sliding into IBM 704 card reader slot!
    flyCardMat.map = side === 0 ? leftCardTex : rightCardTex;
    flyCardMat.needsUpdate = true;
    flyStart.set(side === 0 ? -0.74 : -0.34, 0.88, 0.24);
    flyingCard.position.copy(flyStart);
    flyingCard.visible = !runtime.isCapture;
    flyProgress = 0;
    setPilotBulb(res.pred);
    liveTape.render(sim.history, sim.firstConvergedAt);
    runtime.world?.dispatch('s1.feed_card', {
      manual: true,
      cards_fed: sim.history.length,
      manual_cards_fed: manualFed,
      recent_acc: sim.getRecentAccuracy(10),
      converged: Boolean(sim.firstConvergedAt),
      converged_at_card: sim.firstConvergedAt,
    });
    persistS1();
    runtime.audio.play('card_place');
    runtime.audio.play('relay_click');
    if (beat === 's1.b01' && manualFed >= 4 && leftFed > 0 && rightFed > 0) {
      runtime.emit('signal', { signal: 's1_manual_cards_fed', count: manualFed });
      applyBeat('s1.b02');
      persistS1();
    } else {
      updateHud();
    }
    return { ok: true, res };
  }

  function pullBatchLever({ force = false } = {}) {
    hideHoverTooltip();
    if (!force && beat === 's1.b01' && (manualFed < 4 || leftFed === 0 || rightFed === 0)) {
      // Strict CWM precondition check + physical lever rattle feedback!
      runtime.world?.dispatch('s1.pull_batch_lever');
      leverSpring.impulse(2.4);
      leverHint = `请先交替手动喂满 4 张左/右方块卡（当前 ${manualFed}/4），感受它从乱猜起步，再拉动批量进卡扳手！`;
      runtime.audio.play('relay_click');
      updateHud();
      return { ok: false, reason: 'manual_cards_required' };
    }
    leverHint = '';
    leverSpring.target = 0.48;
    leverSpring.impulse(1.8);
    runtime.audio.play('lever_pull');
    runtime.audio.play('punch_feed');
    // Feed real perceptron steps cleanly until >= 52 cards AND >=90% recent accuracy (capped at 72 cards)
    if (runtime.isCapture || runtime.shell?.settings?.reducedMotion) {
      let guard = 0;
      while ((sim.history.length < 52 || sim.getRecentAccuracy(10) < 0.9) && sim.history.length < 72 && guard++ < 80) {
        sim.step();
      }
      const last = sim.history[sim.history.length - 1];
      if (last) setPilotBulb(last.pred);
      liveTape.render(sim.history, sim.firstConvergedAt);
      if (force && manualFed < 4) {
        runtime.world?.dispatch('s1.feed_card', { manual: true, manual_cards_fed: 4, cards_fed: sim.history.length, recent_acc: sim.getRecentAccuracy(10), converged: true, converged_at_card: sim.firstConvergedAt || sim.history.length });
      }
      runtime.world?.dispatch('s1.pull_batch_lever', { cards_fed: sim.history.length, recent_acc: sim.getRecentAccuracy(10), converged: true, converged_at_card: sim.firstConvergedAt || sim.history.length });
      persistS1();
      runtime.emit('signal', { signal: 's1_perceptron_converged', total: sim.history.length, convergedAt: sim.firstConvergedAt });
      applyBeat('s1.b02');
      return { ok: true, total: sim.history.length };
    }
    batchRunning = true;
    batchAccum = 0;
    if (beat === 's1.b01') applyBeat('s1.b02');
    else updateHud();
    persistS1();
    return { ok: true, started: true };
  }

  const wbEl = document.getElementById('workbench-bar');
  function onUiClick(e) {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.getAttribute('data-act');
    if (act === 'feed_left') feedSingle(0);
    else if (act === 'feed_right') feedSingle(1);
    else if (act === 'batch_50') pullBatchLever();
    else if (act === 'show_headlines') applyBeat('s1.b03');
    else if (act === 'zoom_nyt') inspectNewspaper('nyt');
    else if (act === 'zoom_ok') inspectNewspaper('ok');
    else if (act === 'back_machine') { inspectedNews = null; applyBeat('s1.b02'); }
    else if (act === 'goto_s2') runtime.shell?.gotoScene('S2');
  }
  if (wbEl) wbEl.addEventListener('click', onUiClick);

  if (sim.history.length > 0) {
    liveTape.render(sim.history, sim.firstConvergedAt);
    const last = sim.history[sim.history.length - 1];
    if (last) setPilotBulb(last.pred);
  }
  applyBeat(beat, true);
  renderer.render(scene, camera);

  return {
    initialBeat: 's1.b01',
    gotoBeat(beatId) {
      if (beatId === 's1.b02' && sim.history.length < 50) {
        while (sim.history.length < 55) sim.step();
        liveTape.render(sim.history, sim.firstConvergedAt);
        setPilotBulb(sim.history[sim.history.length - 1].pred);
      }
      if (beatId === 's1.b03' && sim.history.length < 50) {
        while (sim.history.length < 55) sim.step();
        liveTape.render(sim.history, sim.firstConvergedAt);
      }
      applyBeat(beatId, true);
      renderer.render(scene, camera);
    },
    onObjectClick(semanticId) {
      if (semanticId === 's1.card_stack_left') feedSingle(0);
      else if (semanticId === 's1.card_stack_right') feedSingle(1);
      else if (semanticId === 's1.card_reader_slot') feedSingle(sim.history.length % 2);
      else if (semanticId === 's1.batch_lever') pullBatchLever();
      else if (semanticId === 's1.paper_tape_curve' && sim.history.length >= 45) applyBeat('s1.b03');
      else if (semanticId === 's1.nyt_clipping') inspectNewspaper('nyt');
      else if (semanticId === 's1.oklahoma_headline') inspectNewspaper('ok');
      else if (semanticId === 's1.ibm704_console' && beat !== 's1.b03') feedSingle(sim.history.length % 2);
    },
    onObjectHover(semanticId, _hit, ev) {
      renderer.domElement.style.cursor = semanticId ? 'pointer' : 'default';
      if (semanticId === 's1.card_stack_left') updateHoverTooltip('左方块白卡叠（点击送入 IBM 704 读卡槽）', ev);
      else if (semanticId === 's1.card_stack_right') updateHoverTooltip('右方块白卡叠（点击送入 IBM 704 读卡槽）', ev);
      else if (semanticId === 's1.batch_lever') updateHoverTooltip('红色批量进卡扳手（手喂满 4 张后点击拉动，喂满约 55 张）', ev);
      else if (semanticId === 's1.paper_tape_curve') updateHoverTooltip('折页打印纸带：实时记录感知机最近 10 张准确率', ev);
      else if (semanticId === 's1.nyt_clipping') updateHoverTooltip('1958-07-08《纽约时报》头版（点击俯身近读）', ev);
      else if (semanticId === 's1.oklahoma_headline') updateHoverTooltip('1958-07-08 俄克拉荷马报纸头版（点击俯身近读）', ev);
      else hideHoverTooltip();
    },
    onKeyDown(e) {
      if (beat === 's1.b03') {
        if (e.key === '1') inspectNewspaper('nyt');
        else if (e.key === '2') inspectNewspaper('ok');
        else if (e.key === 'Escape' && inspectedNews) inspectNewspaper(inspectedNews);
        else if (e.key === ' ') { e.preventDefault(); runtime.shell?.gotoScene('S2'); }
        return;
      }
      if (e.key === '1') feedSingle(0);
      else if (e.key === '2') feedSingle(1);
      else if (e.key === '3') pullBatchLever();
      else if (e.key === '4' && sim.history.length >= 45) applyBeat('s1.b03');
    },
    doAction(action) {
      if (action?.type === 'feed_left') return feedSingle(0);
      if (action?.type === 'feed_right') return feedSingle(1);
      if (action?.type === 'batch_50') return pullBatchLever({ force: true });
      if (action?.type === 'show_headlines') { applyBeat('s1.b03'); return { ok: true }; }
      return { ok: false };
    },
    update(dt) {
      const a = Math.min(1, dt * 4.5);
      camPos.lerp(camPosT, a);
      camLook.lerp(camLookT, a);
      if (Math.abs(camera.fov - camFovT) > 0.05) {
        camera.fov += (camFovT - camera.fov) * a;
        camera.updateProjectionMatrix();
      }
      camera.position.copy(camPos);
      camera.lookAt(camLook);
      leverPivot.rotation.x = leverSpring.step(dt);

      // Animate IBM 704 magnetic tape reels spinning & physical white punch card sliding into reader!
      const reelSpeed = batchRunning ? 5.2 : (flyProgress < 1 ? 2.4 : 0.45);
      for (let i = 0; i < tapeReels.length; i++) {
        tapeReels[i].rotation.y += dt * reelSpeed * (i % 2 === 0 ? 1 : -1);
      }
      if (flyProgress < 1) {
        flyProgress = Math.min(1, flyProgress + dt * 3.8);
        flyingCard.position.lerpVectors(flyStart, flyEnd, flyProgress);
        flyingCard.position.y += Math.sin(flyProgress * Math.PI) * 0.14;
        if (flyProgress >= 1) flyingCard.visible = false;
      }

      if (batchRunning) {
        batchAccum += dt;
        const needMore = () => (sim.history.length < 52 || sim.getRecentAccuracy(10) < 0.9) && sim.history.length < 72;
        while (batchAccum >= 0.032 && needMore()) {
          batchAccum -= 0.032;
          const stepRes = sim.step();
          setPilotBulb(stepRes.pred);
          liveTape.render(sim.history, sim.firstConvergedAt);
        }
        if (!needMore()) {
          batchRunning = false;
          leverSpring.target = -0.35;
          runtime.world?.dispatch('s1.pull_batch_lever', {
            cards_fed: sim.history.length,
            recent_acc: sim.getRecentAccuracy(10),
            converged: true,
            converged_at_card: sim.firstConvergedAt || sim.history.length,
          });
          persistS1();
          runtime.emit('signal', { signal: 's1_perceptron_converged', total: sim.history.length, convergedAt: sim.firstConvergedAt });
          updateHud();
        } else {
          updateHud();
        }
      }
    },
    getState() {
      return {
        beat,
        cardsFed: sim.history.length,
        recentAccuracy: Number(sim.getRecentAccuracy(10).toFixed(4)),
        firstConvergedAt: sim.firstConvergedAt,
        headlinesShown,
      };
    },
    dispose() {
      persistS1();
      if (wbEl) wbEl.removeEventListener('click', onUiClick);
      hideHoverTooltip();
      for (const d of disposables) d?.dispose?.();
    },
  };
}
