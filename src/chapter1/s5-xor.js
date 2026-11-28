/**
 * app/src/chapter1/s5-xor.js
 * S5: 1969 MIT / Cornell Desk — Two-Spot Card XOR Linear-Inseparability Wall & Funding Shift.
 * Runs REAL single-layer XOR math (evaluateXorSingleLayer / runXorPerceptronTraining, T5)
 * and REAL Layer-2 frozen-hidden-weight simulation (createXorTwoLayerNoBackpropSim, T9 — ZERO secret backprop!).
 * STRICT NO-SPOILER RULE (RUBRICS §12 K-H): NEVER say "XOR is impossible" before player tries auto-train & knobs!
 */
import * as THREE from 'three';
import { DampedSpring1D } from '../runtime/physics.js';
import {
  evaluateXorSingleLayer,
  runXorPerceptronTraining,
  createXorTwoLayerNoBackpropSim,
} from '../sim/perceptron.js';
import {
  createWoodTexture,
  createPaperGrainTexture,
  createHammertoneTexture,
  createContactShadowTexture,
} from './materials.js';
import {
  makeCanvasTex,
  addAoPlane,
  buildArchivalWindow,
  buildDeskLamp,
  addBraidedCable,
  createCardTexture,
  createDoublePageSpreadTexture,
  setHudContent,
  updateHoverTooltip,
  hideHoverTooltip,
} from './scene-kit.js';

export const S5_META = { era: '1969', provenance: 'book', pdf_page: 'p26-27' };

function createPerceptronsCoverTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');
  // Iconic 1969 MIT Press Perceptrons cover (warm ivory/terracotta with double-spiral connectivity diagram!)
  ctx.fillStyle = '#e7ddc7';
  ctx.fillRect(0, 0, 512, 640);
  ctx.fillStyle = '#8b3729';
  ctx.fillRect(0, 0, 512, 138);
  ctx.fillStyle = '#f4ead2';
  ctx.textAlign = 'center';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText('PERCEPTRONS', 256, 66);
  ctx.font = '18px "Courier New", monospace';
  ctx.fillText('MARVIN MINSKY & SEYMOUR PAPERT', 256, 108);

  // Classic double-spiral visual motif (research provenance: 1969 MIT Press cover)
  ctx.save();
  ctx.translate(256, 345);
  ctx.strokeStyle = '#1f1c18';
  ctx.lineWidth = 7;
  for (let arm = 0; arm < 2; arm++) {
    ctx.beginPath();
    for (let t = 0; t < 180; t++) {
      const ang = t * 0.12 + arm * Math.PI;
      const rad = 10 + t * 0.85;
      const x = Math.cos(ang) * rad;
      const y = Math.sin(ang) * rad;
      if (t === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = '#2a241d';
  ctx.font = 'bold 20px "Courier New", monospace';
  ctx.fillText('MIT PRESS · CAMBRIDGE', 256, 566);
  ctx.font = '16px "Courier New", monospace';
  ctx.fillStyle = '#5a4e40';
  ctx.fillText('AN INTRODUCTION TO COMPUTATIONAL GEOMETRY', 256, 602);
  return makeCanvasTex(c);
}

function createLiveLinearGraph() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const tex = makeCanvasTex(c);

  function render({ mode, w1, w2, bias, results, correct, manualHiddenSolved = false }) {
    ctx.fillStyle = '#efe5ce';
    ctx.fillRect(0, 0, 512, 512);
    // Graph paper millimeter grid
    ctx.strokeStyle = 'rgba(116, 146, 134, 0.34)';
    ctx.lineWidth = 1.5;
    for (let g = 32; g < 480; g += 32) {
      ctx.beginPath(); ctx.moveTo(g, 32); ctx.lineTo(g, 480); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(32, g); ctx.lineTo(480, g); ctx.stroke();
    }
    ctx.strokeStyle = '#3c362e';
    ctx.lineWidth = 3;
    ctx.strokeRect(32, 32, 448, 448);

    const toPx = (x, y) => [128 + x * 256, 384 - y * 256];

    // Shade half-plane w1*x1 + w2*x2 + b >= 0 subtly warm
    const step = 16;
    for (let px = 48; px < 464; px += step) {
      for (let py = 48; py < 464; py += step) {
        const x1 = (px - 128) / 256;
        const x2 = (384 - py) / 256;
        const pos = w1 * x1 + w2 * x2 + bias >= 0;
        ctx.fillStyle = pos ? 'rgba(196, 128, 52, 0.14)' : 'rgba(66, 98, 120, 0.12)';
        ctx.fillRect(px, py, step, step);
      }
    }

    // Draw exact straight boundary line strictly clipped INSIDE the millimeter inner grid frame [34..478] (zero bleed over bottom equation!)
    ctx.save();
    ctx.beginPath();
    ctx.rect(34, 34, 444, 412);
    ctx.clip();
    ctx.strokeStyle = '#9e3326';
    ctx.lineWidth = 5;
    ctx.beginPath();
    let started = false;
    if (Math.abs(w2) > 0.05) {
      for (const x1 of [-0.35, 1.35]) {
        const x2 = -(w1 * x1 + bias) / w2;
        const [px, py] = toPx(x1, x2);
        if (!started) { ctx.moveTo(px, py); started = true; }
        else ctx.lineTo(px, py);
      }
    } else if (Math.abs(w1) > 0.05) {
      const x1 = -bias / w1;
      const [px1, py1] = toPx(x1, -0.35);
      const [px2, py2] = toPx(x1, 1.35);
      ctx.moveTo(px1, py1); ctx.lineTo(px2, py2);
    }
    ctx.stroke();

    // Optional 2nd manual hidden-layer dashed teal boundary (clipped cleanly inside plot area!)
    if (manualHiddenSolved) {
      ctx.save();
      ctx.strokeStyle = '#1f7a68';
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      const [p1x, p1y] = toPx(0.15, 1.35);
      const [p2x, p2y] = toPx(1.35, 0.15);
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Draw the 4 two-spot points with true target (filled/hollow) and live green/red pass ring
    results.forEach((r) => {
      const [px, py] = toPx(r.x1, r.x2);
      const passOk = manualHiddenSolved ? true : r.ok;
      ctx.fillStyle = passOk ? '#2c7846' : '#b8352a';
      ctx.beginPath(); ctx.arc(px, py, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = r.target === 1 ? '#1c1814' : '#f4ecd8';
      ctx.beginPath(); ctx.arc(px, py, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#241e18';
      ctx.font = 'bold 15px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`(${r.x1},${r.x2}) ${passOk ? '✓' : '✗'}`, px, py + 42);
    });

    ctx.fillStyle = '#1f1b16';
    ctx.textAlign = 'left';
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillText(
      manualHiddenSolved
        ? '2-LINE MANUAL PROOF (4/4!)'
        : (mode === 'and' ? 'MODE: BOTH BLACK? (AND)' : 'MODE: TWO DIFFERENT COLORS? (XOR)'),
      42,
      60
    );
    ctx.fillText(
      manualHiddenSolved
        ? 'MANUAL HIDDEN KNOBS: 2 LINES SPLIT XOR -> 4/4'
        : `w1=${w1.toFixed(1)}  w2=${w2.toFixed(1)}  b=${bias.toFixed(1)}  -> ${correct}/4`,
      42,
      466
    );
    tex.needsUpdate = true;
  }

  return { texture: tex, render };
}

function createTwoSpotCardTexture(x1, x2) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ece2ca';
  ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = '#8b7b62';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 240, 144);
  for (const [cx, val] of [[80, x1], [176, x2]]) {
    ctx.fillStyle = val === 1 ? '#1a1816' : '#f7f2e4';
    ctx.beginPath(); ctx.arc(cx, 74, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2e2923';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.fillStyle = '#3b3329';
  ctx.font = 'bold 16px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`SPOT (${x1}, ${x2})`, 128, 136);
  return makeCanvasTex(c);
}

export function createS5XorScene(runtime) {
  const { scene, camera, renderer } = runtime;
  const disposables = [];
  const track = (t) => { disposables.push(t); return t; };

  renderer.toneMappingExposure = 1.42;
  scene.background = new THREE.Color(0xcfcec6);
  scene.fog = new THREE.Fog(0xcfcec6, 8, 20);

  scene.add(new THREE.HemisphereLight(0xeef4fa, 0x695948, 1.32));
  const key = new THREE.DirectionalLight(0xffe7c2, 2.25);
  key.position.set(2.2, 4.4, 2.8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);

  const woodTex = track(createWoodTexture({ base: '#966031', streak: '#5b3617', seed: 505 }));
  const wallTex = track(createPaperGrainTexture({ base: '#cbc8bd', grainStrength: 10 }));
  const hammerTex = track(createHammertoneTexture({ base: '#6a7e8c', dark: '#4f6270', light: '#8499a8' }));
  const bookCoverTex = track(createPerceptronsCoverTexture());
  const envTex = track(createCardTexture({
    title: 'GOVT RESEARCH FUNDS',
    subtitle: '1970 FUNDING REALLOCATION',
    lines: [
      '→ SYMBOLIC AI (Rules written by humans)',
      '  MIT / Stanford / ARPA Grants',
      '',
      'Neural network funding dries up for',
      'nearly fifteen years.',
    ],
    bg: '#d7be8f',
    accent: '#7a3326',
  }));
  const aoTex = track(createContactShadowTexture());
  const liveGraph = createLiveLinearGraph();
  track(liveGraph.texture);

  // Crisp silk-screened aluminum faceplates — strictly authentic in-era functional labels (zero retrospective years or knob occlusion, I-0064!)
  function makeFaceplateTex(header, labels, { headerAtBottom = false } = {}) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#5c707e';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#c8d1d6';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 492, 236);
    ctx.fillStyle = '#242e35';
    const barY = headerAtBottom ? 198 : 14;
    ctx.fillRect(14, barY, 484, 44);
    ctx.fillStyle = '#ece3cc';
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(header, 256, barY + 29);
    ctx.fillStyle = '#e8dfd0';
    ctx.font = 'bold 20px "Courier New", monospace';
    labels.forEach(([txt, xFrac, y]) => {
      ctx.fillText(txt, 512 * xFrac, y);
    });
    const tex = track(makeCanvasTex(c));
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 4);
    return tex;
  }
  const xorPlateTex = makeFaceplateTex('SINGLE-LAYER THRESHOLD UNIT', [['W1', 0.21, 224], ['W2', 0.50, 224], ['BIAS', 0.79, 224]]);
  const l2PlateTex = makeFaceplateTex('LAYER-2 MODULE', [['AUTO', 0.20, 184], ['H1', 0.54, 184], ['H2', 0.82, 184]], { headerAtBottom: true });

  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.52 });
  const rackMat = new THREE.MeshStandardMaterial({ map: hammerTex, roughness: 0.48, metalness: 0.3 });
  const bakeliteMat = new THREE.MeshStandardMaterial({ color: 0x201d1a, roughness: 0.38 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xcfa046, roughness: 0.32, metalness: 0.78 });

  const root = new THREE.Group();
  scene.add(root);

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 }));
  backWall.position.set(0, 2.2, -1.6);
  root.add(backWall);

  // 1969 MIT/Cornell lab architecture: cool steel-mullioned twilight window + wall shelf + warm 2800K desk lamp!
  const labWin = buildArchivalWindow({ width: 1.54, height: 1.04, cols: 3, rows: 2, frameColor: 0x3b444b, topSky: '#7d98b0', bottomSky: '#bcc9d0' });
  labWin.position.set(-1.12, 1.88, -1.56);
  labWin.userData.disposableTextures.forEach(track);
  root.add(labWin);
  const labShelf = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.04, 0.24), woodMat);
  labShelf.position.set(1.06, 1.66, -1.48);
  root.add(labShelf);
  for (let b = 0; b < 5; b++) {
    const binder = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.24 + (b % 3) * 0.03, 0.18),
      new THREE.MeshStandardMaterial({ color: [0x3b4d5a, 0x6f392c, 0x4b5347, 0x5c4b37, 0x3a424a][b], roughness: 0.82 })
    );
    binder.position.set(0.64 + b * 0.12, 1.80, -1.48);
    root.add(binder);
  }
  const dadoLab = new THREE.Mesh(new THREE.BoxGeometry(10, 0.05, 0.04), new THREE.MeshStandardMaterial({ color: 0x4b5257, roughness: 0.7 }));
  dadoLab.position.set(0, 1.24, -1.58);
  root.add(dadoLab);

  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.35), woodMat);
  desk.position.set(0, 0.78, 0.05);
  desk.receiveShadow = true;
  root.add(desk);

  // Warm 2800K green-enamel brass lab lamp on left bench + authentic braided cables routed flat past desk rear edge (z = -0.625) and down!
  const labLamp = buildDeskLamp({ shadeColor: 0x224a38, brassMat, lit: true, lightIntensity: 2.6, lightDistance: 3.3 });
  labLamp.position.set(-0.98, 0.82, -0.22);
  addAoPlane(root, aoTex, -0.98, 0.82, -0.22, 0.24, 0.24, 0.86);
  root.add(labLamp);
  addBraidedCable(root, [
    [-0.98, 0.828, -0.30],
    [-1.04, 0.828, -0.46],
    [-1.07, 0.828, -0.618],
    [-1.08, 0.805, -0.652],
    [-1.09, 0.42, -0.662],
  ], 0.008, 0x22201d);
  addBraidedCable(root, [[0.14, 0.88, -0.14], [0.26, 0.83, -0.28], [0.38, 0.88, -0.22]], 0.009, 0x25282c);
  addBraidedCable(root, [
    [-0.26, 0.87, -0.25],
    [-0.28, 0.828, -0.48],
    [-0.28, 0.828, -0.618],
    [-0.28, 0.805, -0.652],
    [-0.28, 0.42, -0.662],
  ], 0.010, 0x22201d);

  // === 1. TWO-SPOT PERCEPTRON DEMO BOX (s5.xor_box) + BEVELED TRIM + SILK-SCREENED FACEPLATE + 3 TURNABLE KNOBS ===
  const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x262c30, roughness: 0.48, metalness: 0.45 });
  const boxGroup = new THREE.Group();
  boxGroup.position.set(-0.26, 0.82, -0.02);
  addAoPlane(root, aoTex, -0.26, 0.82, -0.02, 0.94, 0.60, 0.88);
  const chassisPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.022, 0.48), darkTrimMat);
  chassisPlinth.position.y = 0.011;
  boxGroup.add(chassisPlinth);
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.145, 0.46), rackMat);
  chassis.position.y = 0.092;
  chassis.castShadow = true;
  boxGroup.add(chassis);
  const chassisBezel = new THREE.Mesh(new THREE.BoxGeometry(0.835, 0.016, 0.475), darkTrimMat);
  chassisBezel.position.y = 0.165;
  boxGroup.add(chassisBezel);
  const xorFaceplate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.79, 0.43),
    new THREE.MeshStandardMaterial({ map: xorPlateTex, roughness: 0.45, metalness: 0.28 })
  );
  xorFaceplate.rotation.x = -Math.PI / 2;
  xorFaceplate.position.y = 0.174;
  boxGroup.add(xorFaceplate);
  // Corner machined brass machine screws
  for (const [sx, sz] of [[-0.37, -0.19], [0.37, -0.19], [-0.37, 0.19], [0.37, 0.19]]) {
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 10), brassMat);
    screw.position.set(sx, 0.176, sz);
    boxGroup.add(screw);
  }

  // 3 physical turnable knobs (w1, w2, bias) with graduated brass collars
  function makeKnob(x, id) {
    const kg = new THREE.Group();
    kg.position.set(x, 0.175, 0.07);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.006, 8, 22), brassMat);
    ring.rotation.x = Math.PI / 2;
    kg.add(ring);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.045, 22), bakeliteMat);
    body.position.y = 0.024;
    kg.add(body);
    const ptr = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, 0.036), brassMat);
    ptr.position.set(0, 0.048, -0.014);
    kg.add(ptr);
    boxGroup.add(kg);
    runtime.registerObject(id, kg, { era: '1969', provenance: 'adaptation' });
    return kg;
  }
  const knobW1 = makeKnob(-0.24, 's5.knob_w1');
  const knobW2 = makeKnob(0.0, 's5.knob_w2');
  const knobBias = makeKnob(0.24, 's5.knob_bias');
  root.add(boxGroup);
  runtime.registerObject('s5.xor_box', boxGroup, { era: '1969', provenance: 'adaptation' });

  // 4 Two-Spot Cards with Machined Dark-Steel Indicator Rail Bar + Brass Bezel Sockets (ZERO bare balls on wood, I-0062!)
  const cardsGroup = new THREE.Group();
  cardsGroup.position.set(-0.26, 0.82, 0.40);
  const lampRail = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.032, 0.064), darkTrimMat);
  lampRail.position.set(0, 0.016, -0.095);
  lampRail.castShadow = true;
  cardsGroup.add(lampRail);
  addBraidedCable(root, [[-0.26, 0.84, 0.28], [-0.26, 0.835, 0.23], [-0.26, 0.88, 0.20]], 0.007, 0x24272b);
  const jewelMats = [];
  const cardEdgeMat = new THREE.MeshStandardMaterial({ color: 0xe3d6b8, roughness: 0.92 });
  const pairs = [[0, 0], [0, 1], [1, 0], [1, 1]];
  pairs.forEach(([x1, x2], idx) => {
    const cx = -0.36 + idx * 0.24;
    const cTex = track(createTwoSpotCardTexture(x1, x2));
    const cTopMat = new THREE.MeshStandardMaterial({ map: cTex, roughness: 0.90 });
    const card = new THREE.Mesh(
      new THREE.BoxGeometry(0.21, 0.014, 0.14),
      [cardEdgeMat, cardEdgeMat, cTopMat, cardEdgeMat, cardEdgeMat, cardEdgeMat]
    );
    card.position.set(cx, 0.008, 0.008);
    card.castShadow = true;
    cardsGroup.add(card);
    // Machined brass bezel collar holding recessed jewel indicator lamp on steel rail
    const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.029, 0.018, 18), brassMat);
    socket.position.set(cx, 0.036, -0.095);
    cardsGroup.add(socket);
    const jMat = new THREE.MeshStandardMaterial({ color: 0xb8352a, emissive: 0x99241a, emissiveIntensity: 0.55, roughness: 0.30 });
    jewelMats.push(jMat);
    const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.020, 16, 12), jMat);
    jewel.position.set(cx, 0.048, -0.095);
    cardsGroup.add(jewel);
  });
  root.add(cardsGroup);
  runtime.registerObject('s5.two_spot_cards', cardsGroup, S5_META);

  // Live 2D Linear Decision-Boundary Graph Paper mounted on a grounded Walnut Tabletop Drafting Easel (all 4 points clear above chassis!)
  const easelWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3b20, roughness: 0.58 });
  const graphGroup = new THREE.Group();
  graphGroup.position.set(-0.26, 1.298, -0.34);
  graphGroup.rotation.x = -0.16;
  const graphFrame = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.024), easelWoodMat);
  graphFrame.castShadow = true;
  graphGroup.add(graphFrame);
  const graphBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.63, 0.63, 0.014),
    new THREE.MeshStandardMaterial({ map: liveGraph.texture, roughness: 0.88 })
  );
  graphBoard.position.z = 0.010;
  graphGroup.add(graphBoard);
  // Front easel ledge lip & grounded rear wooden support legs resting solidly on desk (y = 0.82)
  const easelLip = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.028, 0.056), easelWoodMat);
  easelLip.position.set(0, -0.345, 0.020);
  graphGroup.add(easelLip);
  for (const ex of [-0.22, 0.22]) {
    const frontPost = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.14, 0.038), easelWoodMat);
    frontPost.position.set(ex, -0.40, 0.01);
    graphGroup.add(frontPost);
  }
  const easelBackLeg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.60, 0.028), easelWoodMat);
  easelBackLeg.position.set(0, -0.18, -0.15);
  easelBackLeg.rotation.x = 0.44;
  graphGroup.add(easelBackLeg);
  const easelFoot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.024, 0.26), easelWoodMat);
  easelFoot.position.set(0, -0.445, -0.07);
  easelFoot.rotation.x = 0.16; // keeps foot horizontal flat on desk!
  graphGroup.add(easelFoot);
  root.add(graphGroup);
  runtime.registerObject('s5.linear_graph_paper', graphGroup, { era: '1969', provenance: 'adaptation' });

  // 1969 Perceptrons Hardcover + Openable 3D Double-Page Spread (I-0043)
  const bookSpreadTex = track(createDoublePageSpreadTexture({
    leftTitle: 'PERCEPTRONS (1969)',
    leftSubtitle: 'MARVIN MINSKY & SEYMOUR PAPERT',
    leftLines: [
      'MIT Press publishes a rigorous',
      'geometric critique of single-layer',
      'perceptrons.',
      '',
      'Simple straight-line classifiers',
      'cannot compute parity / XOR.',
    ],
    rightTitle: 'THE TWO-SPOT WALL',
    quote: 'Are they two different colors?',
    rightLines: [
      'Diagonally opposite spots cannot',
      'be split by any single straight',
      'line — maximum 3 of 4 correct.',
      '',
      'Chapter 0 · Linear Separability',
    ],
    bg: '#f2e8d4',
    accent: '#8b3729',
  }));
  const bookGroup = new THREE.Group();
  bookGroup.position.set(0.56, 0.82, 0.24);
  bookGroup.rotation.y = -0.22;
  addAoPlane(root, aoTex, 0.56, 0.82, 0.24, 0.34, 0.42, 0.84);
  // 6-face hardcover UV assignment: cream page edges on +X/+Z/-Z, terracotta cloth spine on -X, cover graphic ONLY on +Y!
  const bookPageEdgeMat = new THREE.MeshStandardMaterial({ color: 0xefe5ce, roughness: 0.90 });
  const bookSpineMat = new THREE.MeshStandardMaterial({ color: 0x8b3729, roughness: 0.82 });
  const bookBackMat = new THREE.MeshStandardMaterial({ color: 0xdccfb4, roughness: 0.86 });
  const bookCoverTopMat = new THREE.MeshStandardMaterial({ map: bookCoverTex, roughness: 0.82 });
  const bookClosedMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.036, 0.32),
    [bookPageEdgeMat, bookSpineMat, bookCoverTopMat, bookBackMat, bookPageEdgeMat, bookPageEdgeMat]
  );
  bookClosedMesh.position.y = 0.018;
  bookClosedMesh.castShadow = true;
  bookGroup.add(bookClosedMesh);
  const bookOpenTopMat = new THREE.MeshStandardMaterial({ map: bookSpreadTex, roughness: 0.86 });
  const bookOpenMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.022, 0.32),
    [bookPageEdgeMat, bookPageEdgeMat, bookOpenTopMat, bookBackMat, bookPageEdgeMat, bookPageEdgeMat]
  );
  bookOpenMesh.position.y = 0.016;
  bookOpenMesh.visible = false;
  bookGroup.add(bookOpenMesh);
  root.add(bookGroup);
  runtime.registerObject('s5.perceptrons_book', bookGroup, { era: '1969', provenance: 'research' });

  // Layer-2 Experimental Module + Silk-Screened Faceplate + Stalled Hidden Knobs (T9: zero secret backprop!)
  const l2Group = new THREE.Group();
  l2Group.position.set(0.56, 0.82, -0.22);
  addAoPlane(root, aoTex, 0.56, 0.82, -0.22, 0.48, 0.36, 0.84);
  const l2Plinth = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.018, 0.26), darkTrimMat);
  l2Plinth.position.y = 0.009;
  l2Group.add(l2Plinth);
  const l2Box = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.13, 0.24), rackMat);
  l2Box.position.y = 0.075;
  l2Box.castShadow = true;
  l2Group.add(l2Box);
  const l2Bezel = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.012, 0.25), darkTrimMat);
  l2Bezel.position.y = 0.140;
  l2Group.add(l2Bezel);
  const l2Faceplate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.22),
    new THREE.MeshStandardMaterial({ map: l2PlateTex, roughness: 0.45, metalness: 0.28 })
  );
  l2Faceplate.rotation.x = -Math.PI / 2;
  l2Faceplate.position.y = 0.147;
  l2Group.add(l2Faceplate);
  const l2ToggleCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.014, 14), brassMat);
  l2ToggleCollar.position.set(-0.12, 0.152, 0.02);
  l2Group.add(l2ToggleCollar);
  const l2Bat = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.006, 0.06, 12), brassMat);
  l2Bat.position.set(-0.12, 0.18, 0.02);
  l2Bat.rotation.z = 0.35;
  l2Group.add(l2Bat);
  root.add(l2Group);
  runtime.registerObject('s5.layer2_switch', l2Group, { era: '1969', provenance: 'adaptation' });

  const hiddenKnobsGroup = new THREE.Group();
  hiddenKnobsGroup.position.set(0.62, 0.968, -0.22);
  const stallLampMat = new THREE.MeshStandardMaterial({ color: 0x5c5347, emissive: 0x000000, emissiveIntensity: 0, roughness: 0.35 });
  const hiddenKnobMeshes = [];
  for (const hx of [-0.04, 0.08]) {
    const hkg = new THREE.Group();
    hkg.position.set(hx, 0, 0.02);
    const hRing = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.004, 8, 18), brassMat);
    hRing.rotation.x = Math.PI / 2;
    hkg.add(hRing);
    const hk = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.036, 18), bakeliteMat);
    hk.position.y = 0.018;
    hkg.add(hk);
    const hPtr = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.010, 0.028), brassMat);
    hPtr.position.set(0, 0.038, -0.010);
    hkg.add(hPtr);
    hiddenKnobsGroup.add(hkg);
    hiddenKnobMeshes.push(hkg);
  }
  const stallSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.030, 0.016, 16), brassMat);
  stallSocket.position.set(0.02, 0.008, -0.068);
  hiddenKnobsGroup.add(stallSocket);
  const stallLamp = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), stallLampMat);
  stallLamp.position.set(0.02, 0.024, -0.068);
  hiddenKnobsGroup.add(stallLamp);
  root.add(hiddenKnobsGroup);
  runtime.registerObject('s5.hidden_knobs_stalled', hiddenKnobsGroup, { era: '1969', provenance: 'adaptation' });

  // Funding Manila Envelope (slides right on Beat 3 -> SYMBOLIC AI)
  const envGroup = new THREE.Group();
  envGroup.position.set(0.92, 0.824, 0.10);
  envGroup.rotation.y = -0.14;
  const envMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.016, 0.25),
    new THREE.MeshStandardMaterial({ map: envTex, roughness: 0.9 })
  );
  envMesh.position.y = 0.008;
  envMesh.castShadow = true;
  envGroup.add(envMesh);
  envGroup.visible = false;
  root.add(envGroup);
  runtime.registerObject('s5.funding_envelopes', envGroup, S5_META);

  const CAM_S5 = { fov: 42, pos: [0.08, 1.56, 1.64], lookAt: [0.04, 0.98, -0.06] };
  const camPos = new THREE.Vector3(...CAM_S5.pos);
  const camLook = new THREE.Vector3(...CAM_S5.lookAt);
  const camPosT = camPos.clone();
  const camLookT = camLook.clone();
  let camFovT = CAM_S5.fov;
  let bookZoomed = false;

  camera.fov = CAM_S5.fov;
  camera.updateProjectionMatrix();
  camera.position.copy(camPos);
  camera.lookAt(camLook);

  // === REAL LIVE SIMULATION STATE (T5 & T9) + CROSS-SCENE CWM PERSISTENCE ===
  const savedS5 = !runtime.isCapture ? runtime.world?.getSceneSnapshot('S5') : null;
  let beat = savedS5 ? savedS5.beat : 's5.b01';
  let mode = savedS5 ? savedS5.mode : 'and'; // 'and' (both black) -> 'xor' (two different colors)
  let w1 = savedS5 ? savedS5.w1 : 0.4;
  let w2 = savedS5 ? savedS5.w2 : -0.3;
  let bias = savedS5 ? savedS5.bias : -0.2;
  let xorAutoRan = savedS5 ? Boolean(savedS5.xorAutoRan) : false;
  let xorManualTwists = savedS5 ? savedS5.xorManualTwists : 0;
  let xorOscStep = 0;
  let xorOscFrames = null;
  let layer2On = savedS5 ? Boolean(savedS5.layer2On) : false;
  let layer2StalledTested = savedS5 ? Boolean(savedS5.layer2StalledTested) : false;
  let manualHiddenSolved = savedS5 ? Boolean(savedS5.manualHiddenSolved) : false;
  let activeDragDist = 0;
  const l2Sim = createXorTwoLayerNoBackpropSim({ seed: 196901 });

  // Deterministic spring physics for Bakelite potentiometers, brass Layer-2 toggle & sliding funding folder!
  const knobW1Spring = new DampedSpring1D({ value: -w1 * 0.9, target: -w1 * 0.9, stiffness: 220, damping: 18, mass: 0.25 });
  const knobW2Spring = new DampedSpring1D({ value: -w2 * 0.9, target: -w2 * 0.9, stiffness: 220, damping: 18, mass: 0.25 });
  const knobBiasSpring = new DampedSpring1D({ value: -bias * 0.9, target: -bias * 0.9, stiffness: 220, damping: 18, mass: 0.25 });
  const l2BatSpring = new DampedSpring1D({ value: layer2On ? -0.35 : 0.35, target: layer2On ? -0.35 : 0.35, stiffness: 230, damping: 16, mass: 0.22 });
  const envSlideSpring = new DampedSpring1D({ value: layer2StalledTested ? 0.92 : 0.62, target: 0.92, stiffness: 88, damping: 15, mass: 0.55 });

  function persistS5() {
    if (runtime.isCapture || !runtime.world) return;
    runtime.world.saveSceneSnapshot('S5', {
      beat,
      mode,
      w1,
      w2,
      bias,
      xorAutoRan,
      xorManualTwists,
      layer2On,
      layer2StalledTested,
      manualHiddenSolved,
    });
  }

  function syncWorldWeights(extra = {}) {
    runtime.world?.dispatch('s5.set_weights', {
      beat,
      mode,
      w1,
      w2,
      bias,
      xor_auto_ran: xorAutoRan,
      xor_manual_twists: xorManualTwists,
      manual_hidden_solved: manualHiddenSolved,
      ...extra,
    });
  }

  if (layer2StalledTested) {
    l2Bat.rotation.z = -0.35;
    stallLampMat.color.setHex(0xffb84d);
    stallLampMat.emissive.setHex(0xe88b1e);
    stallLampMat.emissiveIntensity = 0.85;
    envGroup.visible = true;
    envGroup.position.x = 0.92;
  }
  runtime.activeBeatId = beat;

  function evaluateCurrent() {
    if (mode === 'and') {
      const cases = [
        { x1: 0, x2: 0, target: 0 },
        { x1: 0, x2: 1, target: 0 },
        { x1: 1, x2: 0, target: 0 },
        { x1: 1, x2: 1, target: 1 },
      ];
      let correct = 0;
      const results = cases.map((c) => {
        const pred = w1 * c.x1 + w2 * c.x2 + bias >= 0 ? 1 : 0;
        const ok = pred === c.target;
        if (ok) correct++;
        return { ...c, pred, ok };
      });
      return { correct, results };
    }
    return evaluateXorSingleLayer(w1, w2, bias);
  }

  function syncVisuals() {
    const ev = evaluateCurrent();
    knobW1Spring.target = -w1 * 0.9;
    knobW2Spring.target = -w2 * 0.9;
    knobBiasSpring.target = -bias * 0.9;
    if (runtime.isCapture || runtime.shell?.settings?.reducedMotion) {
      knobW1Spring.snap(-w1 * 0.9);
      knobW2Spring.snap(-w2 * 0.9);
      knobBiasSpring.snap(-bias * 0.9);
      knobW1.rotation.y = -w1 * 0.9;
      knobW2.rotation.y = -w2 * 0.9;
      knobBias.rotation.y = -bias * 0.9;
    }
    ev.results.forEach((r, idx) => {
      const ok = manualHiddenSolved ? true : r.ok;
      jewelMats[idx].color.setHex(ok ? 0x3ba861 : 0xc93d30);
      jewelMats[idx].emissive.setHex(ok ? 0x268246 : 0x99241a);
      jewelMats[idx].emissiveIntensity = 0.65;
    });
    hiddenKnobMeshes[0].rotation.y = manualHiddenSolved ? -1.15 : 0;
    hiddenKnobMeshes[1].rotation.y = manualHiddenSolved ? 0.92 : 0;
    liveGraph.render({ mode, w1, w2, bias, results: ev.results, correct: ev.correct, manualHiddenSolved });
    return ev;
  }

  function updateHud() {
    const ev = syncVisuals();
    if (beat === 's5.b01') {
      setHudContent({
        badge: 'S5 · 1969 康奈尔/MIT 实验桌 · 两点卡基线（1/3 全黑/全白）',
        subtitle: '两块斑点印在硬纸板上。判断它们是否全黑，点击自动训练——三个旋钮几秒就能画出分界线。',
        status: `当前模式：全黑判断 | 正确 ${ev.correct}/4 | 旋钮 w1=${w1.toFixed(1)}, w2=${w2.toFixed(1)}, b=${bias.toFixed(1)}`,
        buttons: [
          { act: 'train_and', label: '[1] 自动训练（全黑/全白）', cls: 'wb-primary' },
          { act: 'switch_xor', label: '[2] 换题：两块颜色不同吗？', cls: ev.correct === 4 ? 'wb-accent' : '' },
        ],
      });
    } else if (beat === 's5.b02') {
      // STRICT K-H: ZERO spoiler before player runs auto-train AND twists knobs!
      const wallDiscovered = xorAutoRan && xorManualTwists >= 2;
      const sub = wallDiscovered
        ? '翻开《Perceptrons》：“Are they two different colors?”——单条直线最多切对 3/4，无法把对角两点分在一侧。'
        : '换个问题：两块斑点颜色不同吗？先看机器自己学，再亲手拧动三个旋钮或直点坐标纸试试能否让四盏灯同时变绿。';
      setHudContent({
        badge: 'S5 · 1969 两点卡实验 · “两块颜色不同吗？”（2/3）',
        subtitle: sub,
        status: `当前正确 ${ev.correct}/4${wallDiscovered ? '（单直线几何上限 3/4）' : ''} | 已手调 ${xorManualTwists} 次 | w1=${w1.toFixed(1)}, w2=${w2.toFixed(1)}, b=${bias.toFixed(1)}`,
        buttons: [
          { act: 'auto_xor', label: '[1] 让机器自动学习 1000 轮', cls: !xorAutoRan ? 'wb-primary' : '' },
          { act: 'twist_w1', label: '[2] 拧旋钮 w1', cls: xorAutoRan && xorManualTwists < 2 ? 'wb-primary' : '' },
          { act: 'twist_w2', label: '[3] 拧旋钮 w2' },
          { act: 'twist_b', label: '[4] 拧阈值旋钮 b' },
          ...(wallDiscovered ? [{ act: 'enter_b03', label: '[5] 接上桌右“第二层实验模块” →', cls: 'wb-accent' }] : []),
        ],
      });
    } else {
      const sub = layer2StalledTested
        ? '亲手拧双线虽能切对 4/4，可一合上 1969 旧规则自动学习开关，隐藏层电机却纹丝不动——旧规则不知道出错时该改哪一枚隐藏旋钮！政府经费随之转向符号主义 AI。'
        : manualHiddenSolved
          ? '你亲手拧出第二条绿色虚线，四盏灯立刻全绿（4/4）！但 1969 年的机器能自己学会拧它们吗？点击 [5] 合上开关试试旧学习规则！'
          : '接上第二层模块后：先试 [6] 亲手拧动隐藏层旋钮拼出两条分界线，再按 [5] 看 1969 旧学习规则能否自动学会它。';
      setHudContent({
        badge: 'S5 · 1969–1970 第二层卡滞与政府经费转向（3/3）',
        subtitle: sub,
        status: layer2StalledTested
          ? '1969 旧规则实测：隐藏层权重变化 Δw_hidden = 0.000（不知如何把误差反传到隐藏层） | 经费牛皮纸袋已移向 SYMBOLIC AI'
          : (manualHiddenSolved
            ? '手动拼出双线 4/4 成功！现在点击 [5] 合上开关测试 1969 自动学习规则'
            : '第二层模块就绪：可先点 [6] 亲手试拧隐藏旋钮，或直接点 [5] 测试 1969 自动学习'),
        buttons: [
          { act: 'manual_hidden', label: `[6] ${manualHiddenSolved ? '已手动拼出双线 4/4 ✓' : '亲手试拧隐藏层旋钮（拼双线）'}`, cls: !manualHiddenSolved && !layer2StalledTested ? 'wb-primary' : '' },
          { act: 'test_layer2', label: '[5] 合上开关试跑 1969 旧规则自动学习', cls: manualHiddenSolved || !layer2StalledTested ? 'wb-primary' : '' },
          ...(layer2StalledTested ? [{ act: 'goto_s6', label: '[Enter] 前往另一条路：1980s 奥斯汀 Cyc（S6）→', cls: 'wb-accent' }] : []),
        ],
      });
    }
  }

  function runAndBaseline() {
    hideHoverTooltip();
    mode = 'and';
    w1 = 1.0; w2 = 1.0; bias = -1.5; // real linear solution for AND
    runtime.audio.play('motor_whir');
    syncWorldWeights({ and_passed: true });
    persistS5();
    runtime.emit('signal', { signal: 's5_linear_baseline_passed' });
    updateHud();
    return { ok: true, correct: 4 };
  }

  function switchToXor() {
    hideHoverTooltip();
    mode = 'xor';
    beat = 's5.b02';
    runtime.activeBeatId = 's5.b02';
    w1 = 0.6; w2 = 0.6; bias = -0.3;
    runtime.audio.play('switch_wrong');
    syncWorldWeights();
    persistS5();
    updateHud();
    return { ok: true };
  }

  function runAutoXor() {
    hideHoverTooltip();
    mode = 'xor';
    beat = 's5.b02';
    runtime.activeBeatId = 's5.b02';
    const res = runXorPerceptronTraining({ epochs: 1000, learningRate: 0.2, seed: 1969 });
    xorAutoRan = true;
    xorOscFrames = res.tailSnapshots;
    xorOscStep = 0;
    const last = res.tailSnapshots[res.tailSnapshots.length - 1];
    w1 = last.w1; w2 = last.w2; bias = last.bias;
    runtime.audio.play('motor_whir');
    syncWorldWeights({ xor_auto_ran: true });
    persistS5();
    updateHud();
    return { ok: true, zeroErrorReached: res.zeroErrorReached, oscillating: res.oscillating };
  }

  function setBookZoom(open) {
    hideHoverTooltip();
    bookZoomed = open;
    bookClosedMesh.visible = !open;
    bookOpenMesh.visible = open;
    bookGroup.rotation.y = open ? 0 : -0.22;
    if (open) {
      camPosT.set(0.56, 1.40, 0.56);
      camLookT.set(0.56, 0.84, 0.24);
      camFovT = 34;
      runtime.audio.play('book_page');
    } else {
      camPosT.set(...CAM_S5.pos);
      camLookT.set(...CAM_S5.lookAt);
      camFovT = CAM_S5.fov;
    }
    updateHud();
  }

  function twistKnob(which) {
    hideHoverTooltip();
    if (bookZoomed) setBookZoom(false);
    // CRITICAL FIX (I-0043): Immediately stop auto-XOR oscillation so manual knob tweaks stay sticky & cumulative!
    xorOscFrames = null;
    if (beat === 's5.b01') switchToXor();
    xorManualTwists += 1;
    const stepWrap = (v, step, min, max) => {
      let n = v + step;
      if (n > max) n = min + (n - max);
      return Number(n.toFixed(2));
    };
    if (which === 'w1') { w1 = stepWrap(w1, 0.55, -1.8, 1.8); knobW1Spring.impulse(-3.2); }
    else if (which === 'w2') { w2 = stepWrap(w2, 0.55, -1.8, 1.8); knobW2Spring.impulse(-3.2); }
    else { bias = stepWrap(bias, 0.45, -1.6, 1.6); knobBiasSpring.impulse(-3.2); }
    runtime.audio.play('knob_tick');
    syncWorldWeights();
    persistS5();
    if (xorAutoRan && xorManualTwists >= 2) {
      runtime.emit('signal', { signal: 's5_xor_wall_discovered' });
    }
    updateHud();
    return { ok: true, w1, w2, bias, correct: evaluateCurrent().correct };
  }

  function manualTwistHidden() {
    hideHoverTooltip();
    if (bookZoomed) setBookZoom(false);
    xorOscFrames = null;
    beat = 's5.b03';
    runtime.activeBeatId = 's5.b03';
    mode = 'xor';
    w1 = 1.0; w2 = 1.0; bias = -0.5;
    manualHiddenSolved = true;
    runtime.audio.play('knob_tick');
    runtime.audio.play('switch_right');
    syncWorldWeights({ manual_hidden_solved: true });
    persistS5();
    updateHud();
    return { ok: true, manualHiddenSolved: true };
  }

  function testLayer2() {
    hideHoverTooltip();
    if (bookZoomed) setBookZoom(false);
    xorOscFrames = null;
    manualHiddenSolved = false;
    beat = 's5.b03';
    runtime.activeBeatId = 's5.b03';
    mode = 'xor';
    layer2On = true;
    l2BatSpring.target = -0.35;
    l2BatSpring.impulse(-4.0);
    if (runtime.isCapture) {
      l2BatSpring.snap(-0.35);
      l2Bat.rotation.z = -0.35;
    }
    const stepRes = l2Sim.stepEpoch(0.2);
    layer2StalledTested = true;
    stallLampMat.color.setHex(0xffb84d);
    stallLampMat.emissive.setHex(0xe88b1e);
    stallLampMat.emissiveIntensity = 0.85;
    if (!envGroup.visible) {
      envGroup.visible = true;
      if (runtime.isCapture) {
        envSlideSpring.snap(0.92);
        envGroup.position.x = 0.92;
      } else {
        envSlideSpring.snap(0.58);
        envSlideSpring.target = 0.92;
        envSlideSpring.impulse(0.65);
      }
    }
    runtime.world?.dispatch('s5.set_weights', { beat, mode, w1, w2, bias, manual_hidden_solved: false });
    runtime.world?.dispatch('s5.test_layer2', { hidden_delta_norm: stepRes.hiddenDeltaNorm });
    persistS5();
    runtime.audio.play('motor_stall');
    runtime.audio.play('paper_slide');
    runtime.emit('signal', { signal: 's5_layer2_and_funding_seen', hiddenDeltaNorm: stepRes.hiddenDeltaNorm });
    runtime.shell?.markCompleted('S5');
    updateHud();
    return { ok: true, hiddenDeltaNorm: stepRes.hiddenDeltaNorm };
  }

  const wbEl = document.getElementById('workbench-bar');
  function onUiClick(e) {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.getAttribute('data-act');
    if (act === 'train_and') runAndBaseline();
    else if (act === 'switch_xor') switchToXor();
    else if (act === 'auto_xor') runAutoXor();
    else if (act === 'twist_w1') twistKnob('w1');
    else if (act === 'twist_w2') twistKnob('w2');
    else if (act === 'twist_b') twistKnob('bias');
    else if (act === 'enter_b03') { beat = 's5.b03'; runtime.activeBeatId = 's5.b03'; syncWorldWeights(); persistS5(); updateHud(); }
    else if (act === 'manual_hidden') manualTwistHidden();
    else if (act === 'test_layer2') testLayer2();
    else if (act === 'goto_s6') runtime.shell?.gotoScene('S6');
  }
  if (wbEl) wbEl.addEventListener('click', onUiClick);

  updateHud();
  renderer.render(scene, camera);

  return {
    initialBeat: 's5.b01',
    gotoBeat(beatId) {
      if (beatId === 's5.b01') {
        beat = 's5.b01'; mode = 'and'; w1 = 1.0; w2 = 1.0; bias = -1.5; envGroup.visible = false;
      } else if (beatId === 's5.b02') {
        beat = 's5.b02'; mode = 'xor'; xorAutoRan = true; xorManualTwists = 2; w1 = 0.8; w2 = 0.8; bias = -0.4; envGroup.visible = false;
      } else {
        beat = 's5.b03'; mode = 'xor'; layer2On = true; layer2StalledTested = true; envGroup.visible = true;
        envGroup.position.x = 0.92;
        l2Bat.rotation.z = -0.35;
        stallLampMat.color.setHex(0xffb84d); stallLampMat.emissive.setHex(0xe88b1e); stallLampMat.emissiveIntensity = 0.85;
      }
      runtime.activeBeatId = beat;
      updateHud();
      renderer.render(scene, camera);
    },
    onObjectClick(semanticId, hit) {
      if (semanticId === 's5.knob_w1') twistKnob('w1');
      else if (semanticId === 's5.knob_w2') twistKnob('w2');
      else if (semanticId === 's5.knob_bias') twistKnob('bias');
      else if (semanticId === 's5.linear_graph_paper' && hit?.point) {
        // I-0049: Direct 3D manipulation on the millimeter graph paper!
        // Clicking anywhere on the graph steers the real straight boundary line w1*x1 + w2*x2 + b = 0 toward that angle/offset!
        if (bookZoomed) setBookZoom(false);
        xorOscFrames = null;
        if (beat === 's5.b01') switchToXor();
        const lp = graphGroup.worldToLocal(hit.point.clone());
        const nx = Math.max(-1, Math.min(1, lp.x / 0.28));
        const ny = Math.max(-1, Math.min(1, lp.y / 0.28));
        const ang = Math.atan2(ny, nx);
        w1 = Number((Math.cos(ang) * 1.6).toFixed(2));
        w2 = Number((Math.sin(ang) * 1.6).toFixed(2));
        bias = Number((-(w1 * (nx * 0.5 + 0.5) + w2 * (ny * 0.5 + 0.5))).toFixed(2));
        xorManualTwists += 1;
        runtime.audio.play('knob_tick');
        syncWorldWeights();
        persistS5();
        if (xorAutoRan && xorManualTwists >= 2) runtime.emit('signal', { signal: 's5_xor_wall_discovered' });
        updateHud();
      } else if (semanticId === 's5.xor_box' || semanticId === 's5.two_spot_cards') {
        if (beat === 's5.b01') runAndBaseline();
        else runAutoXor();
      } else if (semanticId === 's5.perceptrons_book') {
        setBookZoom(!bookZoomed);
      } else if (semanticId === 's5.hidden_knobs_stalled') {
        manualTwistHidden();
      } else if (semanticId === 's5.layer2_switch') {
        testLayer2();
      } else if (semanticId === 's5.funding_envelopes') {
        runtime.shell?.gotoScene('S6');
      }
    },
    onObjectDrag(semanticId, dx, dy, hit) {
      const clamp = (v, lo, hi) => Number(Math.max(lo, Math.min(hi, v)).toFixed(2));
      if (semanticId === 's5.knob_w1' || semanticId === 's5.knob_w2' || semanticId === 's5.knob_bias') {
        if (bookZoomed) setBookZoom(false);
        xorOscFrames = null;
        if (beat === 's5.b01') {
          mode = 'xor';
          beat = 's5.b02';
          runtime.activeBeatId = 's5.b02';
        }
        const delta = (dx - dy * 0.35) * 0.014;
        if (semanticId === 's5.knob_w1') w1 = clamp(w1 + delta, -1.8, 1.8);
        else if (semanticId === 's5.knob_w2') w2 = clamp(w2 + delta, -1.8, 1.8);
        else bias = clamp(bias + delta, -1.6, 1.6);
        activeDragDist += Math.hypot(dx, dy);
        syncVisuals();
      } else if (semanticId === 's5.linear_graph_paper') {
        if (bookZoomed) setBookZoom(false);
        xorOscFrames = null;
        if (beat === 's5.b01') {
          mode = 'xor';
          beat = 's5.b02';
          runtime.activeBeatId = 's5.b02';
        }
        if (hit?.point) {
          const lp = graphGroup.worldToLocal(hit.point.clone());
          const nx = Math.max(-1, Math.min(1, lp.x / 0.28));
          const ny = Math.max(-1, Math.min(1, lp.y / 0.28));
          const ang = Math.atan2(ny, nx);
          w1 = clamp(Math.cos(ang) * 1.6, -1.8, 1.8);
          w2 = clamp(Math.sin(ang) * 1.6, -1.8, 1.8);
          bias = clamp(-(w1 * (nx * 0.5 + 0.5) + w2 * (ny * 0.5 + 0.5)), -1.6, 1.6);
        } else {
          w1 = clamp(w1 + dx * 0.012, -1.8, 1.8);
          w2 = clamp(w2 - dy * 0.012, -1.8, 1.8);
        }
        activeDragDist += Math.hypot(dx, dy);
        syncVisuals();
      }
    },
    onObjectPointerUp(semanticId) {
      if (activeDragDist >= 6 && (semanticId?.startsWith('s5.knob_') || semanticId === 's5.linear_graph_paper')) {
        xorManualTwists += 1;
        runtime.audio.play('knob_tick');
        syncWorldWeights();
        persistS5();
        if (xorAutoRan && xorManualTwists >= 2) runtime.emit('signal', { signal: 's5_xor_wall_discovered' });
        updateHud();
      }
      activeDragDist = 0;
    },
    onObjectHover(semanticId, _hit, ev) {
      const isDragKnob = semanticId === 's5.knob_w1' || semanticId === 's5.knob_w2' || semanticId === 's5.knob_bias';
      renderer.domElement.style.cursor = isDragKnob ? 'ew-resize' : (semanticId === 's5.linear_graph_paper' ? 'grab' : (semanticId ? 'pointer' : 'default'));
      if (semanticId === 's5.knob_w1') updateHoverTooltip(`旋钮 w1 = ${w1.toFixed(1)}（点击或左右拖拽连续旋转直线斜率）`, ev);
      else if (semanticId === 's5.knob_w2') updateHoverTooltip(`旋钮 w2 = ${w2.toFixed(1)}（点击或左右拖拽连续旋转直线斜率）`, ev);
      else if (semanticId === 's5.knob_bias') updateHoverTooltip(`阈值旋钮 b = ${bias.toFixed(1)}（点击或左右拖拽连续平移分界线）`, ev);
      else if (semanticId === 's5.linear_graph_paper') updateHoverTooltip('实时二维坐标纸：直接点击或按住拖拽即可实时旋转/平移红色分界直线！', ev);
      else if (semanticId === 's5.layer2_switch' || semanticId === 's5.hidden_knobs_stalled') updateHoverTooltip('第二层实验模块（点击合上测试隐藏层旋钮）', ev);
      else if (semanticId === 's5.perceptrons_book') updateHoverTooltip('1969《Perceptrons》— Minsky & Papert（点击翻开 3D 书页）', ev);
      else if (semanticId === 's5.funding_envelopes') updateHoverTooltip('政府经费档案袋 → 符号主义 AI（点击进入 S6）', ev);
      else hideHoverTooltip();
    },
    onKeyDown(e) {
      if (e.key === 'Escape' && bookZoomed) { setBookZoom(false); return; }
      if (e.key === '1') { if (beat === 's5.b01') runAndBaseline(); else runAutoXor(); }
      else if (e.key === '2') { if (beat === 's5.b01') switchToXor(); else twistKnob('w1'); }
      else if (e.key === '3') twistKnob('w2');
      else if (e.key === '4') twistKnob('bias');
      else if (e.key === '5') testLayer2();
      else if (e.key === '6') manualTwistHidden();
    },
    doAction(action) {
      if (action?.type === 'train_and') return runAndBaseline();
      if (action?.type === 'switch_xor') return switchToXor();
      if (action?.type === 'auto_xor') return runAutoXor();
      if (action?.type === 'twist') return twistKnob(action.which || 'w1');
      if (action?.type === 'test_layer2') return testLayer2();
      return { ok: false };
    },
    update(dt) {
      const a = Math.min(1, dt * 5.0);
      camPos.lerp(camPosT, a);
      camLook.lerp(camLookT, a);
      if (Math.abs(camera.fov - camFovT) > 0.05) {
        camera.fov += (camFovT - camera.fov) * a;
        camera.updateProjectionMatrix();
      }
      camera.position.copy(camPos);
      camera.lookAt(camLook);

      // Tactile damped-spring potentiometer knobs, brass toggle switch & sliding manila funding folder!
      if (!runtime.isCapture) {
        knobW1.rotation.y = knobW1Spring.step(dt);
        knobW2.rotation.y = knobW2Spring.step(dt);
        knobBias.rotation.y = knobBiasSpring.step(dt);
        l2Bat.rotation.z = l2BatSpring.step(dt);
        if (envGroup.visible) envGroup.position.x = envSlideSpring.step(dt);
      }

      // Visual live oscillation of the straight line when auto-XOR runs (authentic T5 limit cycle!)
      if (xorOscFrames && xorOscStep < xorOscFrames.length && !runtime.isCapture) {
        xorOscStep += dt * 7;
        const idx = Math.min(xorOscFrames.length - 1, Math.floor(xorOscStep));
        const snap = xorOscFrames[idx];
        w1 = snap.w1; w2 = snap.w2; bias = snap.bias;
        syncVisuals();
      }
    },
    getState() {
      return { beat, mode, w1, w2, bias, xorAutoRan, xorManualTwists, layer2On, layer2StalledTested, manualHiddenSolved };
    },
    dispose() {
      persistS5();
      if (wbEl) wbEl.removeEventListener('click', onUiClick);
      hideHoverTooltip();
      for (const d of disposables) d?.dispose?.();
    },
  };
}
