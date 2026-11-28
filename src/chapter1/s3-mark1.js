/**
 * app/src/chapter1/s3-mark1.js
 * P4 Playable Vertical Slice — S3: 1960 Buffalo CAL Mark I Perceptron Workstation.
 * Inherits 100% of acc/r0007's 3-0 unanimous 4/5 Kodachrome visual craft, closes I-0032 & I-0020,
 * and wires real deterministic MarkIPerceptron simulation (T2, T3, T4, T6, T7, T8) to interactive
 * 3D props, motor-driven weight potentiometers, removable braided patch cords, 20x20 retina viewer,
 * handwritten postal mail test, 1962 Principles of Neurodynamics spread (Q-011), and L2 provenance drawer.
 */
import * as THREE from 'three';
import { DampedSpring1D, Pendulum1D } from '../runtime/physics.js';
import {
  MarkIPerceptron,
  MARK1_A_UNITS,
  createPrintedDataset,
  createHandwrittenDataset,
  weightToKnobAngle,
} from '../sim/perceptron.js';
import {
  createPaperGrainTexture,
  createWoodTexture,
  createIndustrialConcreteTexture,
  createPaintedFactoryWallTexture,
  createLetterCardTexture,
  createPlaqueTexture,
  createHammertoneTexture,
  createHammertoneBumpTexture,
  createPatchboardTexture,
  createPotentiometerDialPlateTexture,
  createPassiveCdSRetinaTexture,
  createControlBoxPlateTexture,
  createFactoryWindowTexture,
  createLabChalkboardTexture,
  createContactShadowTexture,
  createLiveRetinaMonitor,
  createLiveEaselCard,
  createLiveRunLog,
  createPostalBundleTexture,
  createNeurodynamicsBookTexture,
} from './materials.js';
import { createDoublePageSpreadTexture } from './scene-kit.js';

export const S3_META = {
  era: '1960',
  provenance: 'book',
  pdf_page: 'p21-25',
};

const CORD_SPECS = [
  { a: [-0.28, 1.32], b: [0.16, 0.92], col: '#9e3e32', sag: 0.18, zOut: 0.15, name: '跳线 #1（红）' },
  { a: [-0.16, 1.26], b: [0.24, 1.04], col: '#b88635', sag: 0.16, zOut: 0.17, name: '跳线 #2（赭黄）' },
  { a: [-0.22, 1.14], b: [0.06, 0.86], col: '#3a5d75', sag: 0.14, zOut: 0.19, name: '跳线 #3（灰蓝）' },
  { a: [-0.08, 1.34], b: [0.28, 1.16], col: '#4a6b4d', sag: 0.15, zOut: 0.14, name: '跳线 #4（松绿）' },
  { a: [-0.30, 1.04], b: [-0.02, 0.84], col: '#3c3a37', sag: 0.13, zOut: 0.13, name: '跳线 #5（炭黑）' },
  { a: [-0.02, 1.22], b: [0.22, 0.88], col: '#9e3e32', sag: 0.17, zOut: 0.21, name: '跳线 #6（砖红）' },
  { a: [-0.14, 1.08], b: [0.12, 1.28], col: '#b88635', sag: 0.16, zOut: 0.16, name: '跳线 #7（土黄）' },
  { a: [0.04, 1.14], b: [0.30, 0.96], col: '#3a5d75', sag: 0.12, zOut: 0.14, name: '跳线 #8（青灰）' },
];

const BEAT_META = {
  's3.b01': {
    badge: 'S3 · 1960 布法罗康奈尔航空实验室 · Mark I 感知机（1/4 放卡）',
    subtitle: '1960 年，布法罗康奈尔航空实验室。点击桌左印刷字母卡放上画架，看 400 点光电眼如何“看见”。',
    cam: { fov: 42, pos: [-0.36, 1.54, 3.16], lookAt: [0.12, 1.12, -0.58] },
  },
  's3.b02': {
    badge: 'S3 · 1960 布法罗 CAL · Mark I 感知机（2/4 扳开关调权）',
    subtitle: '看右侧 RESP 灯的猜测，扳动桌前对/错开关教它；猜错时马达会转动 16 枚权重旋钮。交替教 A/B 至 ≥85%。',
    cam: { fov: 42, pos: [-0.28, 1.54, 3.08], lookAt: [0.22, 1.12, -0.58] },
  },
  's3.b03': {
    badge: 'S3 · 1960 布法罗 CAL · Mark I 感知机（3/4 拔线断路再重学）',
    subtitle: '点击机柜配线板拔掉 3–4 根彩色跳线并保持断开：目睹准确率骤降，再在断线状态下继续放卡纠错让其余旋钮重新学会。',
    cam: { fov: 41, pos: [0.26, 1.50, 2.58], lookAt: [0.68, 1.16, -0.82] },
  },
  's3.b04': {
    badge: 'S3 · 1960–1962 布法罗 CAL · Mark I 感知机（4/4 手写卡与冷静回撤）',
    subtitle: '拔断一半跳线后仍靠其余旋钮重学恢复——这证明识别能力是后天学出来的，并非预先接线写死！现点桌左牛皮纸手写信封测 20×20 上限，再翻开桌右 1962 新书。',
    cam: { fov: 42, pos: [-0.36, 1.54, 3.14], lookAt: [0.06, 1.10, -0.52] },
  },
};

function addAoDecal(parent, aoTex, x, y, z, sx, sz, opacity = 0.78) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(sx, sz),
    new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, opacity, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y + 0.002, z);
  parent.add(m);
  return m;
}

function addCable(parent, pts, radius, mat, tubularSegments = 56) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, tubularSegments, radius, 12, false), mat);
  mesh.castShadow = true;
  parent.add(mesh);
  return { mesh, curve };
}

function buildIndustrialRackBay({
  rackMat,
  frameMat,
  plinthMat,
  chromeMat,
  width = 0.96,
  height = 2.04,
  depth = 0.74,
}) {
  const bay = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width - 0.04, 0.1, depth - 0.04), plinthMat);
  plinth.position.y = 0.05;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  bay.add(plinth);

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height - 0.14, depth), rackMat);
  body.position.y = 0.1 + (height - 0.14) / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  bay.add(body);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(width + 0.025, 0.055, depth + 0.025), frameMat);
  hood.position.y = height - 0.015;
  hood.castShadow = true;
  bay.add(hood);

  for (const sx of [-width / 2 + 0.045, width / 2 - 0.045]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.055, height - 0.22, 0.03), frameMat);
    rail.position.set(sx, 1.04, depth / 2 + 0.008);
    bay.add(rail);
  }
  for (const hy of [0.16, 0.62, 1.54, 1.88]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(width - 0.04, 0.032, 0.03), frameMat);
    bar.position.set(0, hy, depth / 2 + 0.008);
    bay.add(bar);
  }

  const slatGeo = new THREE.BoxGeometry(width - 0.24, 0.014, 0.022);
  const slatInst = new THREE.InstancedMesh(slatGeo, plinthMat, 6);
  const sDummy = new THREE.Object3D();
  for (let i = 0; i < 6; i++) {
    sDummy.position.set(0, 0.24 + i * 0.052, depth / 2 + 0.01);
    sDummy.rotation.set(0.35, 0, 0);
    sDummy.updateMatrix();
    slatInst.setMatrixAt(i, sDummy.matrix);
  }
  bay.add(slatInst);

  const postGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.035, 8);
  postGeo.rotateX(Math.PI / 2);
  const postInst = new THREE.InstancedMesh(postGeo, chromeMat, 4);
  let pIdx = 0;
  for (const hx of [-width / 2 + 0.1, width / 2 - 0.1]) {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.16, 10), chromeMat);
    handle.position.set(hx, 0.44, depth / 2 + 0.038);
    bay.add(handle);
    for (const dy of [-0.07, 0.07]) {
      sDummy.rotation.set(0, 0, 0);
      sDummy.position.set(hx, 0.44 + dy, depth / 2 + 0.02);
      sDummy.updateMatrix();
      postInst.setMatrixAt(pIdx++, sDummy.matrix);
    }
  }
  bay.add(postInst);

  return bay;
}

export function createS3Mark1Scene(runtime) {
  const { scene, camera, renderer } = runtime;
  const disposables = [];
  const track = (t) => { disposables.push(t); return t; };

  // === REAL DETERMINISTIC PERCEPTRON ENGINE (C3, C4) — Hydrated cleanly from Code World Model across Tab revisits! ===
  const savedS3 = !runtime.isCapture ? runtime.world?.getSceneSnapshot('S3') : null;
  const sim = savedS3?.sim || new MarkIPerceptron({ seed: runtime.seed || 19600623 });
  const printedTrain = createPrintedDataset(12, 1);
  const printedTest = createPrintedDataset(16, 100);
  const handwrittenDeck = createHandwrittenDataset(16, 200);

  let printedCursor = savedS3?.printedCursor || 0;
  let handwrittenCursor = savedS3?.handwrittenCursor || 0;
  let currentCard = savedS3?.currentCard || null; // { letter, style, variant, grid }
  let lastPrediction = savedS3?.lastPrediction || null; // { pred, sum, activations }
  let cardGraded = Boolean(savedS3?.cardGraded);
  let printedGradedCount = savedS3?.printedGradedCount || 0;
  let gradedLetters = new Set(savedS3?.gradedLetters || []);
  let unpluggedPeakDropSeen = Boolean(savedS3?.unpluggedPeakDropSeen);
  let preUnplugAccuracy = savedS3?.preUnplugAccuracy || 0;
  let postUnplugLowestAcc = savedS3?.postUnplugLowestAcc ?? 1;
  let handwrittenTestedCount = savedS3?.handwrittenTestedCount || 0;
  let bookOpened = Boolean(savedS3?.bookOpened);
  let retinaOverlayOpen = false;
  let provenanceOpen = false;
  let currentBeat = savedS3?.currentBeat || 's3.b01';
  const signals = savedS3?.signals ? { ...savedS3.signals } : {
    s3_first_card_placed: false,
    s3_ab_learned: false,
    s3_cords_unplugged: false,
    s3_relearned_after_unplug: false,
    s3_handwritten_tested: false,
    s3_completed: false,
  };
  const s1Conv = runtime.world?.getEntity('s1.ibm704_console')?.state?.converged_at_card;
  const runLogLines = savedS3?.runLogLines ? [...savedS3.runLogLines] : [
    s1Conv ? `1958 IBM 704 converged @ #${s1Conv}` : 'Ready: place printed A or B',
  ];
  let lastFeedbackText = savedS3?.lastFeedbackText || '尚未放置卡片。请点击桌左印刷字母卡（或下方「放印刷卡 A/B」按钮）。';

  function persistS3() {
    if (runtime.isCapture || !runtime.world) return;
    runtime.world.saveSceneSnapshot('S3', {
      sim,
      printedCursor,
      handwrittenCursor,
      currentCard,
      lastPrediction,
      cardGraded,
      printedGradedCount,
      gradedLetters: Array.from(gradedLetters),
      unpluggedPeakDropSeen,
      preUnplugAccuracy,
      postUnplugLowestAcc,
      handwrittenTestedCount,
      bookOpened,
      currentBeat,
      signals: { ...signals },
      runLogLines: runLogLines.slice(-24),
      lastFeedbackText,
    });
  }

  // Camera smooth glide state
  const camPosCurrent = new THREE.Vector3(...BEAT_META['s3.b01'].cam.pos);
  const camLookCurrent = new THREE.Vector3(...BEAT_META['s3.b01'].cam.lookAt);
  const camPosTarget = camPosCurrent.clone();
  const camLookTarget = camLookCurrent.clone();
  let camFovTarget = BEAT_META['s3.b01'].cam.fov;

  // === LIGHTING (Exact r0007 3-0 4/5 Kodachrome Hierarchy + I-0032 highlight polish) ===
  renderer.toneMappingExposure = 1.24;
  scene.background = new THREE.Color(0xb8c2c7);
  scene.fog = new THREE.Fog(0xb8c2c7, 9.5, 22);

  const hemi = new THREE.HemisphereLight(0xc2d9ed, 0x4b4034, 0.96);
  scene.add(hemi);

  const windowLight = new THREE.DirectionalLight(0xb2d0ea, 1.42);
  windowLight.position.set(-4.5, 4.6, 2.2);
  scene.add(windowLight);

  const keyLight = new THREE.DirectionalLight(0xffe0b2, 1.66);
  keyLight.position.set(2.6, 5.2, 3.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = -4.5;
  keyLight.shadow.camera.right = 4.5;
  keyLight.shadow.camera.top = 4.5;
  keyLight.shadow.camera.bottom = -1.5;
  scene.add(keyLight);

  // Softened slightly from 9.2 -> 8.0 so Card A upper-left corner retains crisp cream grain (I-0032)
  const workSpot = new THREE.SpotLight(0xffb452, 8.0, 4.4, Math.PI * 0.31, 0.78, 1.45);
  workSpot.position.set(-1.38, 1.62, 0.22);
  workSpot.target.position.set(-0.96, 0.94, 0.08);
  workSpot.castShadow = true;
  workSpot.shadow.mapSize.set(1024, 1024);
  workSpot.shadow.bias = -0.0005;
  scene.add(workSpot);
  scene.add(workSpot.target);

  const lampSpill = new THREE.PointLight(0xffb85e, 0.68, 1.55, 2.0);
  lampSpill.position.set(-1.36, 1.46, 0.22);
  scene.add(lampSpill);

  const rackFill = new THREE.PointLight(0xffe7c2, 8.6, 8.5, 1.12);
  rackFill.position.set(1.12, 2.08, 1.56);
  scene.add(rackFill);

  // === PROCEDURAL & LIVE TEXTURES ===
  const floorTex = track(createIndustrialConcreteTexture({ base: '#8c908b', seed: 707 }));
  const wallTex = track(createPaintedFactoryWallTexture({ base: '#ccc9bd', seed: 709 }));
  const dadoTex = track(createPaperGrainTexture({ base: '#96a098', grainStrength: 10 }));
  const winTex = track(createFactoryWindowTexture());
  const chalkTex = track(createLabChalkboardTexture());
  const woodTex = track(createWoodTexture({ base: '#9b6331', streak: '#5e3817', seed: 601 }));
  const easelWoodTex = track(createWoodTexture({ base: '#bd8a52', streak: '#7f5529', seed: 602 }));
  const hammerTex = track(createHammertoneTexture({ base: '#7c93a4', dark: '#5e7484', light: '#99b0c0' }));
  const hammerBump = track(createHammertoneBumpTexture());
  const patchTex = track(createPatchboardTexture());
  const dialTex = track(createPotentiometerDialPlateTexture());
  const cdsTex = track(createPassiveCdSRetinaTexture());
  const ctrlPlateTex = track(createControlBoxPlateTexture());
  const letterBTex = track(createLetterCardTexture({ letter: 'B', bg: '#dbd0b4', ink: '#1c1814', border: '#b7a17f' }));
  const postalTex = track(createPostalBundleTexture());
  const bookTex = track(createNeurodynamicsBookTexture());
  const plaqueBay1 = track(createPlaqueTexture('CORNELL AERONAUTICAL LAB · MARK I', { bg: '#323c44', fg: '#f2ead0', border: '#baa77c' }));
  const plaqueBay2 = track(createPlaqueTexture('ASSOCIATION & WEIGHT UNITS', { bg: '#323c44', fg: '#f2ead0', border: '#baa77c' }));
  const plaqueResp = track(createPlaqueTexture('RESP A        RESP B', { bg: '#38424a', fg: '#efe7cf', border: '#939ea5' }));
  // I-0032: Diegetic 1960 engineering plate (replaces museum word "CUTAWAY")
  const plaqueCds = track(createPlaqueTexture('S-UNIT HOUSING · 20x20 CdS', { bg: '#2f363c', fg: '#ebe2c6', border: '#b39962' }));
  const aoTex = track(createContactShadowTexture());

  const liveMonitor = createLiveRetinaMonitor();
  track(liveMonitor.texture);
  const liveCard = createLiveEaselCard();
  track(liveCard.texture);
  const liveRunLog = createLiveRunLog();
  track(liveRunLog.texture);

  // === SHARED MATERIALS ===
  const rackMat = new THREE.MeshStandardMaterial({ map: hammerTex, bumpMap: hammerBump, bumpScale: 0.008, roughness: 0.48, metalness: 0.28 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x43515d, roughness: 0.46, metalness: 0.36 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x2e363d, roughness: 0.62, metalness: 0.24 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x1a1a18, roughness: 0.9, metalness: 0.04 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xc9cfd2, roughness: 0.28, metalness: 0.82 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd1a146, roughness: 0.34, metalness: 0.78 });
  const bakeliteMat = new THREE.MeshStandardMaterial({ color: 0x211e1b, roughness: 0.38, metalness: 0.08 });
  const woodBenchMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.48, metalness: 0.04 });
  const easelWoodMat = new THREE.MeshStandardMaterial({ map: easelWoodTex, roughness: 0.76, metalness: 0.02 });
  const cableBlackMat = new THREE.MeshStandardMaterial({ color: 0x222220, roughness: 0.84, metalness: 0.05 });

  const root = new THREE.Group();
  scene.add(root);

  // === 1. CONVERTED AIRCRAFT LAB ARCHITECTURE ===
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 9),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.84, metalness: 0.03 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const wallUpperMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 });
  const wallDadoMat = new THREE.MeshStandardMaterial({ map: dadoTex, roughness: 0.86 });
  const trimWoodMat = new THREE.MeshStandardMaterial({ color: 0x56483a, roughness: 0.74 });

  const backUpper = new THREE.Mesh(new THREE.PlaneGeometry(11, 3.2), wallUpperMat);
  backUpper.position.set(0, 2.7, -2.15);
  backUpper.receiveShadow = true;
  root.add(backUpper);
  const backDado = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.1), wallDadoMat);
  backDado.position.set(0, 0.55, -2.145);
  backDado.receiveShadow = true;
  root.add(backDado);
  const dadoRail = new THREE.Mesh(new THREE.BoxGeometry(11, 0.06, 0.04), trimWoodMat);
  dadoRail.position.set(0, 1.12, -2.13);
  root.add(dadoRail);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.3), wallUpperMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-3.6, 2.15, 1.0);
  leftWall.receiveShadow = true;
  root.add(leftWall);

  const girder = new THREE.Mesh(new THREE.BoxGeometry(11, 0.16, 0.22), frameMat);
  girder.position.set(0, 3.62, -1.85);
  root.add(girder);
  const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 11, 10), chromeMat);
  conduit.rotation.z = Math.PI / 2;
  conduit.position.set(0, 2.38, -2.11);
  root.add(conduit);

  const winMat = new THREE.MeshStandardMaterial({
    map: winTex,
    emissive: 0x8eaac0,
    emissiveIntensity: 0.14,
    roughness: 0.35,
    metalness: 0.15,
  });
  for (const wx of [-2.15, 0.05, 2.25]) {
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.07, 0.16), frameMat);
    sill.position.set(wx, 2.52, -2.09);
    sill.castShadow = true;
    root.add(sill);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.88), winMat);
    pane.position.set(wx, 2.98, -2.13);
    root.add(pane);
  }

  const chalkboard = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.94, 0.04),
    new THREE.MeshStandardMaterial({ map: chalkTex, roughness: 0.88 })
  );
  chalkboard.position.set(-1.72, 1.72, -2.12);
  chalkboard.castShadow = true;
  root.add(chalkboard);
  const chalkTray = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.04, 0.09), trimWoodMat);
  chalkTray.position.set(-1.72, 1.24, -2.07);
  root.add(chalkTray);

  // === 2. OAK WORKBENCH + GOOSENECK LAMP (with cloth AC cord, I-0032) ===
  const benchGroup = new THREE.Group();
  benchGroup.position.set(-0.66, 0, 0.25);
  const benchTop = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.075, 1.04), woodBenchMat);
  benchTop.position.y = 0.78;
  benchTop.castShadow = true;
  benchTop.receiveShadow = true;
  benchGroup.add(benchTop);
  const apronF = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.09, 0.04), woodBenchMat);
  apronF.position.set(0, 0.7, 0.42);
  benchGroup.add(apronF);
  const apronB = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.09, 0.04), woodBenchMat);
  apronB.position.set(0, 0.7, -0.42);
  benchGroup.add(apronB);
  const lowerShelf = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.035, 0.76), woodBenchMat);
  lowerShelf.position.set(0, 0.22, 0);
  lowerShelf.receiveShadow = true;
  benchGroup.add(lowerShelf);
  for (const [lx, lz] of [[-1.1, -0.42], [1.1, -0.42], [-1.1, 0.42], [1.1, 0.42]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.75, 0.075), woodBenchMat);
    leg.position.set(lx, 0.375, lz);
    leg.castShadow = true;
    benchGroup.add(leg);
    // Deepened floor contact AO (I-0032)
    addAoDecal(benchGroup, aoTex, lx, 0, lz, 0.48, 0.48, 0.94);
  }
  addAoDecal(benchGroup, aoTex, 0, 0, 0, 2.95, 1.65, 0.74);
  root.add(benchGroup);

  const lampGroup = new THREE.Group();
  lampGroup.position.set(-1.58, 0.818, 0.24);
  addAoDecal(root, aoTex, -1.58, 0.818, 0.24, 0.30, 0.30, 0.88);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.102, 0.04, 32), frameMat);
  lampBase.position.y = 0.02;
  lampBase.castShadow = true;
  lampGroup.add(lampBase);
  const lampCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.03, 18), brassMat);
  lampCollar.position.y = 0.05;
  lampGroup.add(lampCollar);
  const { curve: neckCurve } = addCable(
    lampGroup,
    [[0, 0.055, 0], [-0.04, 0.44, 0.01], [0.02, 0.79, -0.02], [0.15, 0.85, -0.05]],
    0.010,
    chromeMat,
    40
  );
  const ribGeo = new THREE.TorusGeometry(0.013, 0.0028, 6, 14);
  const ribCount = 22;
  const ribs = new THREE.InstancedMesh(ribGeo, chromeMat, ribCount);
  const rDummy = new THREE.Object3D();
  const upVec = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < ribCount; i++) {
    const t = 0.08 + (i / (ribCount - 1)) * 0.84;
    rDummy.position.copy(neckCurve.getPoint(t));
    rDummy.quaternion.setFromUnitVectors(upVec, neckCurve.getTangent(t).normalize());
    rDummy.updateMatrix();
    ribs.setMatrixAt(i, rDummy.matrix);
  }
  lampGroup.add(ribs);

  const shadeGroup = new THREE.Group();
  // Aligned cleanly onto gooseneck collar tip so green enamel cone cups down toward easel with zero protruding cap!
  shadeGroup.position.set(0.15, 0.80, -0.05);
  shadeGroup.rotation.z = -0.52;
  shadeGroup.rotation.x = -0.14;
  const shadeOuter = new THREE.Mesh(
    new THREE.ConeGeometry(0.118, 0.145, 44, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x224a38, roughness: 0.28, metalness: 0.24, side: THREE.FrontSide })
  );
  shadeOuter.castShadow = true;
  shadeGroup.add(shadeOuter);
  const shadeInner = new THREE.Mesh(
    new THREE.ConeGeometry(0.114, 0.14, 44, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xf0e4c8, emissive: 0xffc060, emissiveIntensity: 0.32, roughness: 0.45, side: THREE.BackSide })
  );
  shadeGroup.add(shadeInner);
  const shadeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 0.04, 20), brassMat);
  shadeCap.position.y = 0.085;
  shadeGroup.add(shadeCap);
  const shadeRim = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.005, 10, 44), frameMat);
  shadeRim.rotation.x = Math.PI / 2;
  shadeRim.position.y = -0.072;
  shadeGroup.add(shadeRim);
  const bulbInner = new THREE.Mesh(
    new THREE.SphereGeometry(0.025, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xffe4a8, emissive: 0xffc666, emissiveIntensity: 0.85, roughness: 0.2 })
  );
  bulbInner.position.set(0, -0.015, 0);
  shadeGroup.add(bulbInner);
  lampGroup.add(shadeGroup);
  // I-0032: Braided AC power cord from gooseneck lamp base toward back bench edge
  addCable(lampGroup, [[0, 0.014, -0.09], [-0.06, 0.012, -0.24], [-0.14, 0.012, -0.48], [-0.16, -0.14, -0.56]], 0.007, cableBlackMat, 28);
  root.add(lampGroup);

  // === 3. WOODEN EASEL + PRINTED DECK + HANDWRITTEN POSTAL BUNDLE + RUN LOG + 1962 BOOK ===
  const easel = new THREE.Group();
  easel.position.set(-1.24, 0.818, 0.06);
  easel.rotation.y = 0.72;
  addAoDecal(root, aoTex, -1.24, 0.818, 0.06, 0.64, 0.48, 0.86);
  const backProp = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.68, 0.036), easelWoodMat);
  backProp.position.set(0, 0.31, -0.16);
  backProp.rotation.x = 0.28;
  backProp.castShadow = true;
  easel.add(backProp);
  for (const x of [-0.18, 0.18]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.72, 0.038), easelWoodMat);
    leg.position.set(x, 0.34, 0.02);
    leg.rotation.x = -0.16;
    leg.castShadow = true;
    easel.add(leg);
  }
  const crossTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.036, 0.032), easelWoodMat);
  crossTop.position.set(0, 0.58, -0.02);
  easel.add(crossTop);
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.038, 0.1), easelWoodMat);
  shelf.position.set(0, 0.14, 0.075);
  shelf.castShadow = true;
  easel.add(shelf);
  const cardMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.43, 0.43, 0.014),
    new THREE.MeshStandardMaterial({ map: liveCard.texture, roughness: 0.94, metalness: 0 })
  );
  cardMesh.position.set(0, 0.37, 0.038);
  cardMesh.rotation.x = -0.16;
  cardMesh.castShadow = true;
  cardMesh.receiveShadow = true;
  easel.add(cardMesh);
  root.add(easel);
  runtime.registerObject('s3.easel', easel, S3_META);

  // Printed Card Deck (clickable! Moved forward-left clear of easel leg, I-0036)
  const hitPadMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  const deckGroup = new THREE.Group();
  deckGroup.position.set(-1.60, 0.818, 0.22);
  addAoDecal(root, aoTex, -1.60, 0.818, 0.22, 0.36, 0.36, 0.84);
  const cardEdgeMat = new THREE.MeshStandardMaterial({ color: 0xcabca0, roughness: 0.92 });
  const cardBTopMat = new THREE.MeshStandardMaterial({ map: letterBTex, roughness: 0.94 });
  const cardStackMats = [cardEdgeMat, cardEdgeMat, cardBTopMat, cardEdgeMat, cardEdgeMat, cardEdgeMat];
  for (let i = 0; i < 4; i++) {
    const cMesh = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.010, 0.23), cardStackMats);
    cMesh.position.set((i % 2) * 0.005, 0.005 + i * 0.0105, (i - 1.5) * 0.004);
    cMesh.rotation.y = 0.14 + (i - 2) * 0.03;
    cMesh.castShadow = true;
    deckGroup.add(cMesh);
  }
  const deckHitPad = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 0.25), hitPadMat);
  deckHitPad.position.y = 0.03;
  deckGroup.add(deckHitPad);
  // Crisp diegetic brass tray label distinguishing Printed A/B deck from Postal envelopes (I-0045)
  const deckTagTex = track(createPlaqueTexture('PRINTED A / B', { bg: '#2f3840', fg: '#f4ecd5', border: '#c4a664' }));
  const deckTag = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.032), new THREE.MeshStandardMaterial({ map: deckTagTex, roughness: 0.45 }));
  deckTag.position.set(0, 0.048, 0.12);
  deckTag.rotation.x = -0.55;
  deckGroup.add(deckTag);
  root.add(deckGroup);
  runtime.registerObject('s3.letter_deck_printed', deckGroup, S3_META);

  // Handwritten Postal Mail Deck (warm manila kraft-brown twine-tied bundle, clearly distinct from crisp white printed cards, I-0045)
  const postalGroup = new THREE.Group();
  postalGroup.position.set(-1.38, 0.818, 0.54);
  postalGroup.rotation.y = 0.24;
  addAoDecal(root, aoTex, -1.38, 0.818, 0.54, 0.38, 0.30, 0.82);
  const envEdgeMat = new THREE.MeshStandardMaterial({ color: 0x8f6f46, roughness: 0.94 });
  const envTopMat = new THREE.MeshStandardMaterial({ map: postalTex, color: 0xd9be93, roughness: 0.92 });
  const envMats = [envEdgeMat, envEdgeMat, envTopMat, envEdgeMat, envEdgeMat, envEdgeMat];
  for (let i = 0; i < 3; i++) {
    const env = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.012, 0.19), envMats);
    env.position.set(i * 0.004, 0.006 + i * 0.0125, -i * 0.003);
    env.rotation.y = (i - 1) * 0.05;
    env.castShadow = true;
    postalGroup.add(env);
  }
  const twineMat = new THREE.MeshStandardMaterial({ color: 0x6e4a2b, roughness: 0.92 });
  const twine = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.042, 0.20), twineMat);
  twine.position.set(0.01, 0.020, 0);
  postalGroup.add(twine);
  const postalHitPad = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.21), hitPadMat);
  postalHitPad.position.y = 0.03;
  postalGroup.add(postalHitPad);
  root.add(postalGroup);
  runtime.registerObject('s3.letter_deck_handwritten', postalGroup, S3_META);

  // Live Lab Run Log Notebook + Pencil
  const nbGroup = new THREE.Group();
  nbGroup.position.set(-0.92, 0.818, 0.50);
  nbGroup.rotation.y = -0.18;
  addAoDecal(root, aoTex, -0.92, 0.818, 0.50, 0.34, 0.40, 0.80);
  const nb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.016, 0.3), new THREE.MeshStandardMaterial({ map: liveRunLog.texture, roughness: 0.92 }));
  nb.position.y = 0.008;
  nb.castShadow = true;
  nb.receiveShadow = true;
  nbGroup.add(nb);
  const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.19, 6), new THREE.MeshStandardMaterial({ color: 0xc99628, roughness: 0.62 }));
  pencil.rotation.z = Math.PI / 2;
  pencil.rotation.y = 0.42;
  pencil.position.set(0.16, 0.008, 0.04);
  nbGroup.add(pencil);
  root.add(nbGroup);

  // 1962 Principles of Neurodynamics Hardcover Volume + Open 3D Double-Page Spread (I-0044: replaces flat HTML modal wall!)
  const bookSpreadTex = track(createDoublePageSpreadTexture({
    leftTitle: 'PRINCIPLES OF NEURODYNAMICS',
    leftSubtitle: 'FRANK ROSENBLATT · 1962',
    leftLines: [
      'After the 1958 press frenzy and',
      'real-world handwriting limits,',
      'Rosenblatt cools expectations:',
      '',
      'His goal is not theatrical AI,',
      'but studying natural intelligence',
      'through simplified brain models.',
    ],
    rightTitle: 'ON THE PRESS (p24–25)',
    quote: 'fell to the task with all of the exuberance and sense of discretion of a pack of happy bloodhounds.',
    rightLines: [
      'He likens the eager 1958 press',
      'corps to happy bloodhounds.',
      '',
      '✓ Mark I lab arc complete —',
      'press [Enter] for 1966 San Juan.',
    ],
    bg: '#f3ead6',
    accent: '#6e2e24',
  }));
  const bookGroup = new THREE.Group();
  bookGroup.position.set(0.32, 0.818, 0.48);
  bookGroup.rotation.y = -0.22;
  const bookAo = addAoDecal(root, aoTex, 0.32, 0.818, 0.48, 0.34, 0.36, 0.85);
  const pageEdgeMat = new THREE.MeshStandardMaterial({ color: 0xd8cab0, roughness: 0.9 });
  const spineMat = new THREE.MeshStandardMaterial({ color: 0x4d2b26, roughness: 0.82 });
  const coverMat = new THREE.MeshStandardMaterial({ map: bookTex, roughness: 0.8 });
  const bookClosedMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.036, 0.27),
    [pageEdgeMat, spineMat, coverMat, spineMat, pageEdgeMat, pageEdgeMat]
  );
  bookClosedMesh.position.y = 0.018;
  bookClosedMesh.castShadow = true;
  bookClosedMesh.receiveShadow = true;
  bookGroup.add(bookClosedMesh);
  // Open 3D hardcover spread resting flat on the oak bench when opened!
  const bookOpenMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.022, 0.30),
    [pageEdgeMat, pageEdgeMat, new THREE.MeshStandardMaterial({ map: bookSpreadTex, roughness: 0.88 }), spineMat, pageEdgeMat, pageEdgeMat]
  );
  bookOpenMesh.position.y = 0.014;
  bookOpenMesh.castShadow = true;
  bookOpenMesh.visible = false;
  bookGroup.add(bookOpenMesh);
  const bookHitPad = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.29), hitPadMat);
  bookHitPad.position.y = 0.03;
  bookGroup.add(bookHitPad);
  bookGroup.visible = false;
  bookAo.visible = false;
  root.add(bookGroup);
  runtime.registerObject('s3.neurodynamics_book', bookGroup, { era: '1962', provenance: 'book', pdf_page: 'p24-25' });
  let bookZoomed = false;

  // === 4. MODIFIED 400-CdS OPTICAL RETINA CAMERA (PASSIVE HOUSING + INTERNAL 45° REFLEX MIRROR, I-0032) ===
  const camGroup = new THREE.Group();
  camGroup.position.set(-0.46, 0.818, -0.06);
  camGroup.rotation.y = 0.15;
  addAoDecal(root, aoTex, -0.46, 0.818, -0.06, 0.46, 0.46, 0.86);

  const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.155, 0.038, 48), frameMat);
  cBase.position.y = 0.019;
  cBase.castShadow = true;
  camGroup.add(cBase);
  const cCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.04, 28), brassMat);
  cCollar.position.y = 0.055;
  camGroup.add(cCollar);
  const cPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.24, 20), chromeMat);
  cPillar.position.y = 0.18;
  camGroup.add(cPillar);
  const yokeBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.06), frameMat);
  yokeBase.position.y = 0.295;
  camGroup.add(yokeBase);
  for (const yx of [-0.15, 0.15]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.22, 0.055), frameMat);
    arm.position.set(yx, 0.4, 0);
    camGroup.add(arm);
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.025, 16), brassMat);
    thumb.rotation.z = Math.PI / 2;
    thumb.position.set(yx + (yx > 0 ? 0.024 : -0.024), 0.48, 0);
    camGroup.add(thumb);
  }

  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.34), rackMat);
  camBody.position.set(0, 0.48, 0);
  camBody.castShadow = true;
  camBody.receiveShadow = true;
  camGroup.add(camBody);
  const frontBezel = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.36, 0.36), frameMat);
  frontBezel.position.set(-0.19, 0.48, 0);
  camGroup.add(frontBezel);
  const rearBezel = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.36, 0.36), frameMat);
  rearBezel.position.set(0.19, 0.48, 0);
  camGroup.add(rearBezel);

  // Recessed glazed side inspection port with deeper 45° internal reflex mirror bevel (I-0032)
  const cavityMat = new THREE.MeshStandardMaterial({ color: 0x121518, roughness: 0.85, metalness: 0.15 });
  const cdsWindowOuter = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.27, 0.032), frameMat);
  cdsWindowOuter.position.set(0, 0.49, 0.168);
  camGroup.add(cdsWindowOuter);
  const cdsWell = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.23, 0.044), cavityMat);
  cdsWell.position.set(0, 0.49, 0.160);
  camGroup.add(cdsWell);
  const cdsPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.196, 0.196),
    new THREE.MeshStandardMaterial({ map: cdsTex, roughness: 0.48, metalness: 0.25 })
  );
  cdsPlate.position.set(0.012, 0.49, 0.186);
  camGroup.add(cdsPlate);
  // Prominent 45° internal reflex mirror & brass baffle on left edge of port showing optical beam redirection
  const internalMirror = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, 0.20, 0.036),
    new THREE.MeshStandardMaterial({ color: 0xc2d5df, roughness: 0.10, metalness: 0.92 })
  );
  internalMirror.position.set(-0.095, 0.49, 0.182);
  internalMirror.rotation.y = Math.PI * 0.25;
  camGroup.add(internalMirror);
  const coverGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.232, 0.232),
    new THREE.MeshStandardMaterial({ color: 0xd8e8f0, roughness: 0.07, metalness: 0.25, transparent: true, opacity: 0.14 })
  );
  coverGlass.position.set(0, 0.49, 0.196);
  camGroup.add(coverGlass);
  const cdsTag = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 0.034),
    new THREE.MeshStandardMaterial({ map: plaqueCds, roughness: 0.45, metalness: 0.25 })
  );
  cdsTag.position.set(0.02, 0.335, 0.175);
  camGroup.add(cdsTag);

  // Brass Optical Eyepiece Loupe Button (s3.retina_viewer_btn — clicking toggles 20x20 Machine-Eye!)
  const loupeGroup = new THREE.Group();
  loupeGroup.position.set(-0.13, 0.35, 0.188);
  const focusKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.036, 0.03, 24), brassMat);
  focusKnob.rotation.x = Math.PI / 2;
  loupeGroup.add(focusKnob);
  const loupeGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.034, 20),
    new THREE.MeshStandardMaterial({ color: 0x2a4554, roughness: 0.1, metalness: 0.4 })
  );
  loupeGlass.rotation.x = Math.PI / 2;
  loupeGroup.add(loupeGlass);
  camGroup.add(loupeGroup);
  runtime.registerObject('s3.retina_viewer_btn', loupeGroup, { era: '1960', provenance: 'adaptation' });

  // Multi-stepped brass lens barrel (high radial segments, I-0032)
  const lensStep1 = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.115, 0.08, 44), frameMat);
  lensStep1.rotation.z = Math.PI / 2;
  lensStep1.position.set(-0.24, 0.48, 0);
  lensStep1.castShadow = true;
  camGroup.add(lensStep1);
  const lensStep2 = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.095, 0.11, 44), brassMat);
  lensStep2.rotation.z = Math.PI / 2;
  lensStep2.position.set(-0.32, 0.48, 0);
  lensStep2.castShadow = true;
  camGroup.add(lensStep2);
  for (const kx of [-0.29, -0.34]) {
    const kRing = new THREE.Mesh(new THREE.TorusGeometry(0.093, 0.0045, 8, 44), frameMat);
    kRing.rotation.y = Math.PI / 2;
    kRing.position.set(kx, 0.48, 0);
    camGroup.add(kRing);
  }
  const lensHood = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.088, 0.065, 44, 1, true), new THREE.MeshStandardMaterial({ color: 0x1d1b18, roughness: 0.45, side: THREE.DoubleSide }));
  lensHood.rotation.z = Math.PI / 2;
  lensHood.position.set(-0.395, 0.48, 0);
  camGroup.add(lensHood);
  const glassLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.072, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.45),
    new THREE.MeshStandardMaterial({ color: 0x16242c, roughness: 0.06, metalness: 0.4 })
  );
  glassLens.rotation.z = Math.PI / 2;
  glassLens.position.set(-0.37, 0.48, 0);
  camGroup.add(glassLens);
  const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.06, 16), brassMat);
  gland.rotation.z = Math.PI / 2;
  gland.position.set(0.22, 0.41, 0);
  camGroup.add(gland);

  root.add(camGroup);
  runtime.registerObject('s3.retina_camera', camGroup, S3_META);

  // Camera cable: cleanly visible sweeping behind bench directly into Bay 1 LEFT grommet (I-0032 separation!)
  addCable(root, [
    [-0.24, 1.225, -0.09],
    [-0.08, 1.06, -0.26],
    [0.10, 0.78, -0.44],
    [0.32, 0.56, -0.64],
    [0.504, 0.56, -0.802],
    [0.56, 0.56, -0.96],
  ], 0.0165, cableBlackMat, 64);

  // === 5. INTERACTIVE OPERATOR CORRECTION BOX (RIGHT / WRONG / RESET) ===
  const ctrlBox = new THREE.Group();
  ctrlBox.position.set(0.14, 0.818, 0.28);
  ctrlBox.rotation.y = -0.16;
  addAoDecal(root, aoTex, 0.14, 0.818, 0.28, 0.40, 0.30, 0.92);

  for (const [fx, fz] of [[-0.135, -0.085], [0.135, -0.085], [-0.135, 0.085], [0.135, 0.085]]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.012, 12), rubberMat);
    foot.position.set(fx, 0.006, fz);
    ctrlBox.add(foot);
  }
  const boxFlange = new THREE.Mesh(new THREE.BoxGeometry(0.332, 0.014, 0.232), frameMat);
  boxFlange.position.y = 0.018;
  boxFlange.castShadow = true;
  ctrlBox.add(boxFlange);
  const boxBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.078, 0.22), rackMat);
  boxBase.position.y = 0.056;
  boxBase.castShadow = true;
  boxBase.receiveShadow = true;
  ctrlBox.add(boxBase);
  const topBezel = new THREE.Mesh(new THREE.BoxGeometry(0.326, 0.016, 0.214), frameMat);
  topBezel.position.set(0, 0.098, 0.004);
  topBezel.rotation.x = 0.22;
  ctrlBox.add(topBezel);
  const facePlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.012, 0.184),
    new THREE.MeshStandardMaterial({ map: ctrlPlateTex, roughness: 0.44, metalness: 0.26 })
  );
  facePlate.position.set(0, 0.106, 0.005);
  facePlate.rotation.x = 0.22;
  ctrlBox.add(facePlate);

  const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.014, 6), chromeMat);
  nut.position.set(-0.025, 0.114, 0.022);
  nut.rotation.x = 0.22;
  ctrlBox.add(nut);
  const batPivot = new THREE.Group();
  batPivot.position.set(-0.025, 0.116, 0.022);
  const bat = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.006, 0.062, 14), chromeMat);
  bat.position.y = 0.028;
  batPivot.add(bat);
  batPivot.rotation.z = 0;
  ctrlBox.add(batPivot);
  const batSpring = new DampedSpring1D({ value: 0, target: 0, stiffness: 210, damping: 18, mass: 0.25 });
  let batTargetZ = 0;

  for (const gx of [-0.064, 0.014]) {
    const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.034, 8), chromeMat);
    guard.position.set(gx, 0.123, 0.022);
    guard.rotation.x = 0.22;
    ctrlBox.add(guard);
  }
  const resetRing = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.012, 16), brassMat);
  resetRing.position.set(0.102, 0.118, -0.01);
  resetRing.rotation.x = 0.22;
  ctrlBox.add(resetRing);
  const resetCap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.018, 16), new THREE.MeshStandardMaterial({ color: 0xb83b2c, roughness: 0.45 }));
  resetCap.position.set(0.102, 0.128, -0.01);
  resetCap.rotation.x = 0.22;
  resetCap.userData.subAction = 'reset';
  ctrlBox.add(resetCap);
  const ctrlGland = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.04, 14), brassMat);
  ctrlGland.rotation.x = Math.PI / 2;
  ctrlGland.position.set(0.02, 0.056, -0.12);
  ctrlBox.add(ctrlGland);
  root.add(ctrlBox);
  runtime.registerObject('s3.feedback_toggle', ctrlBox, S3_META);

  // Control box cable: flush on tabletop until rear-right edge, then smooth drape straight to Bay 1 RIGHT grommet (I-0032)
  addCable(root, [
    [0.17, 0.874, 0.16],
    [0.28, 0.831, -0.04],
    [0.44, 0.831, -0.24],
    [0.58, 0.78, -0.34],
    [0.84, 0.48, -0.50],
    [1.02, 0.49, -0.59],
    [1.094, 0.56, -0.645],
    [1.14, 0.56, -0.80],
  ], 0.0125, cableBlackMat, 64);

  // === 6. MARK I 4-BAY INDUSTRIAL ARRAY ===
  const rackArray = new THREE.Group();
  rackArray.position.set(0.92, 0, -1.08);
  rackArray.rotation.y = -0.26;

  // --- BAY 1: LIVE 20x20 INCANDESCENT MONITOR + INTERACTIVE 12x12 PATCH PANEL & 8 REMOVABLE CORDS ---
  const bay1 = buildIndustrialRackBay({ rackMat, frameMat, plinthMat, chromeMat });
  addAoDecal(rackArray, aoTex, 0, 0, 0, 1.42, 1.20, 0.94);
  const tag1 = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.115), new THREE.MeshStandardMaterial({ map: plaqueBay1, roughness: 0.48, metalness: 0.2 }));
  tag1.position.set(0, 1.94, 0.378);
  bay1.add(tag1);

  const patchboardGroup = new THREE.Group();
  const patchRecess = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.84, 0.03), plinthMat);
  patchRecess.position.set(0, 1.08, 0.365);
  patchboardGroup.add(patchRecess);
  const patchFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.78),
    new THREE.MeshStandardMaterial({ map: patchTex, roughness: 0.52, metalness: 0.18 })
  );
  patchFace.position.set(0, 1.08, 0.382);
  patchboardGroup.add(patchFace);
  bay1.add(patchboardGroup);
  runtime.registerObject('s3.patchboard', patchboardGroup, { era: '1960', provenance: 'research' });

  // Interactive Patch Cords Group (s3.patch_cords): shared static chrome socket collars (1 draw call!) +
  // per-cord plugged & hanging-disconnected geometry!
  const patchCordsGroup = new THREE.Group();
  const collarGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.022, 10);
  collarGeo.rotateX(Math.PI / 2);
  const collarInst = new THREE.InstancedMesh(collarGeo, chromeMat, CORD_SPECS.length * 2);
  const cDummy = new THREE.Object3D();
  CORD_SPECS.forEach((cfg, idx) => {
    [cfg.a, cfg.b].forEach((end, ei) => {
      cDummy.position.set(end[0], end[1], 0.39);
      cDummy.updateMatrix();
      collarInst.setMatrixAt(idx * 2 + ei, cDummy.matrix);
    });
  });
  patchCordsGroup.add(collarInst);

  const gripGeo = new THREE.CylinderGeometry(0.016, 0.014, 0.05, 12);
  gripGeo.rotateX(Math.PI / 2);
  const looseGripGeo = new THREE.CylinderGeometry(0.015, 0.013, 0.048, 12);
  const loosePinGeo = new THREE.CylinderGeometry(0.005, 0.004, 0.026, 8);

  const cordViews = [];
  CORD_SPECS.forEach((cfg, idx) => {
    const cordItem = new THREE.Group();
    cordItem.userData.cordIndex = idx;

    const cMat = new THREE.MeshStandardMaterial({ color: cfg.col, roughness: 0.86, metalness: 0.02 });
    const plugMat = new THREE.MeshStandardMaterial({ color: cfg.col, roughness: 0.45, metalness: 0.1 });

    // Lower plug stays seated on Bay 1 in both plugged & dangling states (saves 8 draw calls!)
    const bGrip = new THREE.Mesh(gripGeo, plugMat);
    bGrip.position.set(cfg.b[0], cfg.b[1], 0.415);
    bGrip.userData.cordIndex = idx;
    cordItem.add(bGrip);

    const pluggedGroup = new THREE.Group();
    const aGrip = new THREE.Mesh(gripGeo, plugMat);
    aGrip.position.set(cfg.a[0], cfg.a[1], 0.415);
    aGrip.userData.cordIndex = idx;
    pluggedGroup.add(aGrip);
    const midX = (cfg.a[0] + cfg.b[0]) / 2;
    const midY = Math.min(cfg.a[1], cfg.b[1]) - cfg.sag;
    const { mesh: pluggedTube } = addCable(pluggedGroup, [
      [cfg.a[0], cfg.a[1], 0.435],
      [cfg.a[0] * 0.65 + midX * 0.35, midY + cfg.sag * 0.35, 0.44 + cfg.zOut * 0.7],
      [midX, midY, 0.43 + cfg.zOut],
      [cfg.b[0] * 0.65 + midX * 0.35, midY + cfg.sag * 0.35, 0.44 + cfg.zOut * 0.7],
      [cfg.b[0], cfg.b[1], 0.435],
    ], 0.010, cMat, 32);
    pluggedTube.userData.cordIndex = idx;
    cordItem.add(pluggedGroup);

    // Disconnected dangling cord state pivoted cleanly at lower socket (cfg.b) for true gravity pendulum swing!
    const unpluggedGroup = new THREE.Group();
    unpluggedGroup.position.set(cfg.b[0], cfg.b[1], 0.435);
    unpluggedGroup.visible = false;
    const dxHang = idx % 2 === 0 ? -0.05 : 0.05;
    const dyHang = Math.max(0.66 - cfg.b[1], -0.24);
    const { mesh: hangTube } = addCable(unpluggedGroup, [
      [0, 0, 0],
      [dxHang * 0.5, dyHang * 0.5, 0.065 + cfg.zOut * 0.4],
      [dxHang, dyHang, 0.025 + cfg.zOut * 0.3],
    ], 0.010, cMat, 24);
    hangTube.userData.cordIndex = idx;
    const looseGrip = new THREE.Mesh(looseGripGeo, plugMat);
    looseGrip.position.set(dxHang, dyHang - 0.024, 0.025 + cfg.zOut * 0.3);
    looseGrip.userData.cordIndex = idx;
    unpluggedGroup.add(looseGrip);
    const loosePin = new THREE.Mesh(loosePinGeo, brassMat);
    loosePin.position.set(dxHang, dyHang - 0.056, 0.025 + cfg.zOut * 0.3);
    loosePin.userData.cordIndex = idx;
    unpluggedGroup.add(loosePin);

    cordItem.add(unpluggedGroup);
    patchCordsGroup.add(cordItem);
    const pendulum = new Pendulum1D({ length: 0.26 + idx * 0.018, gravity: 9.81, damping: 1.75 });
    cordViews.push({ idx, pluggedGroup, unpluggedGroup, mat: cMat, pendulum });
  });
  // Generous flush invisible raycast pad covering Bay 1 patchboard & cords so 3D clicking never misses (I-0048)
  const cordBoardHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.84, 0.14),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  cordBoardHit.position.set(0, 1.08, 0.44);
  patchCordsGroup.add(cordBoardHit);
  bay1.add(patchCordsGroup);
  runtime.registerObject('s3.patch_cords', patchCordsGroup, S3_META);

  // Live 20x20 Incandescent Sensory Monitor Panel on Bay 1
  const monFrame = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.3, 0.03), frameMat);
  monFrame.position.set(0, 1.71, 0.372);
  bay1.add(monFrame);
  const monFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.26),
    new THREE.MeshStandardMaterial({
      map: liveMonitor.texture,
      emissiveMap: liveMonitor.texture,
      emissive: 0xffb85c,
      emissiveIntensity: 0.28,
      roughness: 0.42,
    })
  );
  monFace.position.set(0, 1.71, 0.389);
  bay1.add(monFace);

  for (const gx of [-0.33, 0.28]) {
    const entryGland = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.036, 14), brassMat);
    entryGland.rotation.x = Math.PI / 2;
    entryGland.position.set(gx, 0.56, 0.376);
    bay1.add(entryGland);
  }
  rackArray.add(bay1);

  // --- BAY 2: FROSTED INCANDESCENT RESPONSE LAMPS + 16 REAL MOTOR-DRIVEN POTENTIOMETERS (W01-W16) ---
  const bay2 = buildIndustrialRackBay({ rackMat, frameMat, plinthMat, chromeMat });
  bay2.position.set(0.99, 0, 0);
  addAoDecal(rackArray, aoTex, 0.99, 0, 0, 1.42, 1.20, 0.94);
  const tag2 = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.115), new THREE.MeshStandardMaterial({ map: plaqueBay2, roughness: 0.48, metalness: 0.2 }));
  tag2.position.set(0, 1.94, 0.378);
  bay2.add(tag2);

  // Response Lamps Group (s3.response_lamps)
  const lampsGroup = new THREE.Group();
  const respPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.12), new THREE.MeshStandardMaterial({ map: plaqueResp, roughness: 0.5 }));
  respPlate.position.set(0, 1.61, 0.378);
  lampsGroup.add(respPlate);

  const respMats = [];
  for (let i = 0; i < 2; i++) {
    const lx = i === 0 ? -0.18 : 0.18;
    const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.074, 0.032, 20), chromeMat);
    socket.rotation.x = Math.PI / 2;
    socket.position.set(lx, 1.74, 0.382);
    lampsGroup.add(socket);
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.011, 10, 22), brassMat);
    bezel.position.set(lx, 1.74, 0.4);
    lampsGroup.add(bezel);
    const dMat = new THREE.MeshStandardMaterial({
      color: 0x5c554b,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.42,
      metalness: 0.05,
      transparent: true,
      opacity: 0.92,
    });
    respMats.push(dMat);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.056, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), dMat);
    dome.rotation.x = Math.PI / 2;
    dome.position.set(lx, 1.74, 0.392);
    lampsGroup.add(dome);
  }
  bay2.add(lampsGroup);
  runtime.registerObject('s3.response_lamps', lampsGroup, { era: '1960', provenance: 'research' });

  // Recessed 4x4 Calibrated Potentiometer Dial Matrix + Real Dynamic Instanced Pointers (T8!)
  const knobBankGroup = new THREE.Group();
  const dialRecess = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.84, 0.03), plinthMat);
  dialRecess.position.set(0, 1.08, 0.365);
  knobBankGroup.add(dialRecess);
  const dialFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.78),
    new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.48, metalness: 0.18 })
  );
  dialFace.position.set(0, 1.08, 0.382);
  knobBankGroup.add(dialFace);

  const knobGeo = new THREE.CylinderGeometry(0.031, 0.039, 0.058, 22);
  knobGeo.rotateX(Math.PI / 2);
  const ringGeo = new THREE.TorusGeometry(0.046, 0.0055, 8, 22);
  const ptrGeo = new THREE.BoxGeometry(0.0075, 0.032, 0.014);
  const ringInst = new THREE.InstancedMesh(ringGeo, brassMat, 16);
  const knobInst = new THREE.InstancedMesh(knobGeo, bakeliteMat, 16);
  const ptrInst = new THREE.InstancedMesh(ptrGeo, brassMat, 16);
  knobInst.castShadow = true;

  const knobCoords = [];
  const kDummy = new THREE.Object3D();
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 4; col++) {
      const idx = r * 4 + col;
      const kx = -0.26 + col * 0.173;
      const ky = 1.32 - r * 0.168;
      knobCoords.push({ kx, ky });
      kDummy.rotation.set(0, 0, 0);
      kDummy.position.set(kx, ky, 0.386);
      kDummy.updateMatrix();
      ringInst.setMatrixAt(idx, kDummy.matrix);
      kDummy.position.set(kx, ky, 0.415);
      kDummy.updateMatrix();
      knobInst.setMatrixAt(idx, kDummy.matrix);
    }
  }
  knobBankGroup.add(ringInst, knobInst, ptrInst);
  bay2.add(knobBankGroup);
  rackArray.add(bay2);
  runtime.registerObject('s3.knob_bank', knobBankGroup, { era: '1960', provenance: 'research' });

  const bay3 = buildIndustrialRackBay({ rackMat, frameMat, plinthMat, chromeMat });
  bay3.position.set(1.98, 0, 0);
  addAoDecal(rackArray, aoTex, 1.98, 0, 0, 1.42, 1.20, 0.88);
  rackArray.add(bay3);
  const bay4 = buildIndustrialRackBay({ rackMat, frameMat, plinthMat, chromeMat });
  bay4.position.set(2.97, 0, 0);
  rackArray.add(bay4);

  const screwGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.012, 8);
  screwGeo.rotateX(Math.PI / 2);
  const screwPositions = [];
  for (const bx of [0, 0.99]) {
    for (const sx of [-0.435, 0.435]) {
      for (let sy = 0.22; sy <= 1.84; sy += 0.18) {
        screwPositions.push([bx + sx, sy, 0.39]);
      }
    }
  }
  const screws = new THREE.InstancedMesh(screwGeo, chromeMat, screwPositions.length);
  const dummy = new THREE.Object3D();
  screwPositions.forEach(([x, y, z], i) => {
    dummy.position.set(x, y, z);
    dummy.updateMatrix();
    screws.setMatrixAt(i, dummy.matrix);
  });
  rackArray.add(screws);
  root.add(rackArray);

  // === KNOB POINTER SYNC (STRICT T8 1:1 SYNC WITH sim.weights) ===
  const renderedKnobAngles = sim.getKnobAngles();
  const targetKnobAngles = [...renderedKnobAngles];

  function applyKnobMatrices() {
    for (let idx = 0; idx < 16; idx++) {
      const { kx, ky } = knobCoords[idx];
      const ang = renderedKnobAngles[idx];
      kDummy.position.set(kx + Math.sin(ang) * 0.013, ky + Math.cos(ang) * 0.013, 0.446);
      kDummy.rotation.set(0, 0, -ang);
      kDummy.updateMatrix();
      ptrInst.setMatrixAt(idx, kDummy.matrix);
      // Visually dim brass dial ring slightly when its patch cord is unplugged
      const active = sim.isChannelConnected(idx);
      ringInst.setColorAt(idx, new THREE.Color(active ? 0xffffff : 0x5c5342));
    }
    ptrInst.instanceMatrix.needsUpdate = true;
    if (ringInst.instanceColor) ringInst.instanceColor.needsUpdate = true;
  }
  applyKnobMatrices();

  function setResponseLamps(pred) {
    const litA = pred === 'A';
    const litB = pred === 'B';
    respMats[0].color.setHex(litA ? 0xffc66e : 0x5c554b);
    respMats[0].emissive.setHex(litA ? 0xf59f30 : 0x000000);
    respMats[0].emissiveIntensity = litA ? 0.82 : 0;
    respMats[1].color.setHex(litB ? 0xffc66e : 0x5c554b);
    respMats[1].emissive.setHex(litB ? 0xf59f30 : 0x000000);
    respMats[1].emissiveIntensity = litB ? 0.82 : 0;
  }

  function refreshCordVisuals() {
    for (const cv of cordViews) {
      const conn = sim.cordsConnected[cv.idx];
      cv.pluggedGroup.visible = conn;
      cv.unpluggedGroup.visible = !conn;
    }
    applyKnobMatrices();
  }

  // === ERA-AUTHENTIC HUD & OVERLAYS ===
  const badgeEl = document.getElementById('scene-badge');
  const subtitleEl = document.getElementById('subtitle-bar');
  const statusEl = document.getElementById('status-line');
  const workbenchEl = document.getElementById('workbench-bar');
  const tooltipEl = document.getElementById('hover-tooltip');
  const modalHostEl = document.getElementById('modal-host');

  function getMetrics() {
    const pAcc = sim.evaluateSet(printedTest).accuracy;
    const hAcc = sim.evaluateSet(handwrittenDeck).accuracy;
    return { pAcc, hAcc, unplugged: 8 - sim.getConnectedCordCount() };
  }

  function updateRunLogAndHud() {
    const { pAcc, hAcc, unplugged } = getMetrics();
    liveRunLog.updateLog({
      lines: runLogLines,
      printedAcc: pAcc * 100,
      handwrittenAcc: handwrittenTestedCount > 0 ? hAcc * 100 : null,
      unpluggedCount: unplugged,
    });

    const bm = BEAT_META[currentBeat] || BEAT_META['s3.b01'];
    if (badgeEl) badgeEl.textContent = bm.badge;
    if (subtitleEl) subtitleEl.textContent = bm.subtitle;

    const cardLabel = currentCard
      ? `${currentCard.style === 'handwritten' ? '手写邮政卡' : '印刷卡'} "${currentCard.letter}" -> 猜 ${lastPrediction ? lastPrediction.pred : '?'}${lastPrediction ? ` (加权和 ${lastPrediction.sum >= 0 ? '+' : ''}${lastPrediction.sum.toFixed(2)})` : ''}`
      : '画架待放卡';
    const targetTag = (currentBeat === 's3.b02' || currentBeat === 's3.b03') && pAcc < 0.85 ? ' (目标 ≥85%)' : '';
    const handPart = handwrittenTestedCount > 0 ? ` | 手写实测 ${(hAcc * 100).toFixed(0)}%` : '';
    const audioPart = runtime.audio.lastCaption ? ` | ${runtime.audio.lastCaption}` : '';
    if (statusEl) {
      statusEl.textContent = `${cardLabel} | 印刷测试 ${(pAcc * 100).toFixed(0)}%${targetTag} | 跳线 ${8 - unplugged}/8${handPart}${audioPart}`;
    }

    renderWorkbenchButtons(pAcc, unplugged);
    if (retinaOverlayOpen) renderRetinaModal();
  }

  function renderWorkbenchButtons(pAcc, unplugged) {
    if (!workbenchEl) return;
    const needGrade = Boolean(currentCard && !cardGraded);
    const pulsePlace = !currentCard || cardGraded;
    const pulseUnplug = currentBeat === 's3.b03' && unplugged < 3;
    const pulseHand = currentBeat === 's3.b04' && handwrittenTestedCount === 0;
    const pulseBook = currentBeat === 's3.b04' && handwrittenTestedCount > 0 && !bookOpened;
    const showPostLearn = currentBeat === 's3.b03' || currentBeat === 's3.b04' || signals.s3_ab_learned || unplugged > 0;
    const showBeat4 = currentBeat === 's3.b04' || signals.s3_relearned_after_unplug || bookOpened;
    const provBtn = runtime.shell ? '' : `<button type="button" data-act="toggle_provenance" class="wb-btn">[I] 史料出处</button>`;
    const nextBtn = signals.s3_completed && runtime.shell
      ? `<button type="button" data-shell="next" class="wb-btn wb-primary">[Enter] 前往 1966 圣胡安会场（S4）→</button>`
      : '';

    workbenchEl.innerHTML = `
      <button type="button" data-act="place_printed" class="wb-btn ${pulsePlace && !pulseUnplug && !pulseHand && !pulseBook && !signals.s3_completed ? 'wb-primary' : ''}">[1] 放印刷卡 A/B</button>
      <button type="button" data-act="grade_right" class="wb-btn ${needGrade ? 'wb-accent' : ''}" ${needGrade ? '' : 'disabled'}>[R] 判对 RIGHT</button>
      <button type="button" data-act="grade_wrong" class="wb-btn ${needGrade ? 'wb-warn' : ''}" ${needGrade ? '' : 'disabled'}>[W] 判错 WRONG（调旋钮）</button>
      ${showPostLearn ? `<button type="button" data-act="toggle_cord" class="wb-btn ${pulseUnplug ? 'wb-primary' : ''}">[P] ${unplugged < 4 ? `拔断跳线 (${unplugged}/4)` : `插回一根跳线 (${unplugged}断)`}</button>` : ''}
      ${showBeat4 ? `<button type="button" data-act="place_handwritten" class="wb-btn ${pulseHand ? 'wb-primary' : ''}">[2] 放手写邮政卡</button>` : ''}
      <button type="button" data-act="toggle_retina" class="wb-btn">[V] 20×20 机器之眼</button>
      ${showBeat4 ? `<button type="button" data-act="open_book" class="wb-btn ${pulseBook ? 'wb-primary' : ''}">[B] 1962 新书</button>` : ''}
      <button type="button" data-act="reset_weights" class="wb-btn">[X] 旋钮归零</button>
      ${provBtn}
      ${nextBtn}
    `;
  }

  function renderRetinaModal() {
    if (!modalHostEl) return;
    if (!retinaOverlayOpen) {
      if (!bookOpened && !provenanceOpen) modalHostEl.innerHTML = '';
      return;
    }
    const grid = currentCard ? currentCard.grid : new Float32Array(400);
    let cellsHtml = '';
    for (let i = 0; i < 400; i++) {
      const on = grid[i] > 0.35;
      cellsHtml += `<span class="ret-cell ${on ? 'on' : ''}"></span>`;
    }
    const desc = !currentCard
      ? '尚未放卡，400 只 CdS 光敏管处于暗态。'
      : currentCard.style === 'handwritten'
        ? `当前手写邮政卡 "${currentCard.letter}"：笔画偏移倾斜后，落进固定 20×20 网格的位置与印刷训练模板错位，单层加权和极易误判。`
        : `当前印刷卡 "${currentCard.letter}"：笔画规整居中，稳定激发对应的 A 单元与权重旋钮。`;

    modalHostEl.innerHTML = `
      <div class="archival-modal" role="dialog" aria-label="20x20 机器之眼">
        <div class="modal-head">
          <span>MARK I · 20×20 CdS 视网膜观察镜（400 光敏管实景）</span>
          <button type="button" class="modal-close" data-act="close_modal">关闭 [Esc]</button>
        </div>
        <div class="retina-layout">
          <div class="retina-grid">${cellsHtml}</div>
          <div class="retina-info">
            <p>${desc}</p>
            <p class="mono">当前预测：<strong>${lastPrediction ? `RESP ${lastPrediction.pred}` : '—'}</strong>（加权和 = ${lastPrediction ? lastPrediction.sum.toFixed(2) : '0.00'}）</p>
            <p class="mono">已连通配线：${sim.getConnectedCordCount()}/8 根 · 16 枚权重旋钮实时联算</p>
          </div>
        </div>
      </div>
    `;
  }

  function renderBookModal() {
    if (!modalHostEl) return;
    modalHostEl.innerHTML = `
      <div class="archival-modal book-modal" role="dialog" aria-label="1962 Principles of Neurodynamics">
        <div class="modal-head">
          <span>1962 · FRANK ROSENBLATT · PRINCIPLES OF NEURODYNAMICS</span>
          <button type="button" class="modal-close" data-act="close_modal">合上书页 [Esc]</button>
        </div>
        <div class="book-spread">
          <div class="book-page">
            <h4>从“会学习的机器”到冷静降温</h4>
            <p>1958 年媒体将感知机捧作“很快能行走、交谈、自我复制的胚胎电子脑”。但正如你刚才亲手用邮局手写信封测出的——面对倾斜、位移与变形的手写笔画，固定 20×20 网格的单层 Mark I 立刻力不从心。</p>
            <p>1962 年，Rosenblatt 出版《Principles of Neurodynamics》，强调自己的研究目标不是打造浮夸的通用人工智能，而是借简化模型探索“自然智能（natural intelligence）”。</p>
          </div>
          <div class="book-page">
            <h4>原书逐字引文（p24–25）</h4>
            <blockquote class="verbatim-quote">“fell to the task with all of the exuberance and sense of discretion of a pack of happy bloodhounds.”</blockquote>
            <p class="quote-note">Rosenblatt 如此形容当年蜂拥夸大感知机前景的新闻记者——“像一群欢天喜地、毫无分寸感的寻血猎犬”。</p>
            <div class="complete-banner">✓ S3 实验室核心环节已全部体验完成：放卡成像 → 调权学习 → 拔线重学 → 手写上限与 1962 冷静回撤。</div>
            ${runtime.shell ? '<div style="margin-top:10px;"><button type="button" data-shell="next" class="wb-btn wb-primary">[Enter] 前往 1966 圣胡安会场（S4）→</button></div>' : ''}
          </div>
        </div>
      </div>
    `;
  }

  function renderProvenanceModal() {
    if (!modalHostEl) return;
    modalHostEl.innerHTML = `
      <div class="archival-modal" role="dialog" aria-label="史料与仿真出处">
        <div class="modal-head">
          <span>L2 档案出处 · S3 Mark I 感知机（1960 布法罗 CAL）</span>
          <button type="button" class="modal-close" data-act="close_modal">关闭 [Esc]</button>
        </div>
        <div class="prov-body">
          <p><strong>[book · p21–25]</strong> 1960 年 Frank Rosenblatt 在纽约州布法罗康奈尔航空实验室建成实体 Mark I Perceptron：改装相机配 20×20 共 400 个硫化镉（CdS）光敏单元、缠绕的电话配线板、马达驱动电位器权重旋钮，可识别印刷字母但在复杂手写体上表现不佳；1962 年《Principles of Neurodynamics》书评与寻血猎犬逐字引文均取自原书。</p>
          <p><strong>[adaptation · T4 拔线实验口径说明]</strong> 原书（p22–23）记载 Rosenblatt 通过拔掉并改插部分导线展示感知机可重学；本体验为严格满足真实单层感知机数学因果（T4），将实验设计为“拔掉 3–4 根跳线并保持断开状态，真实切断特征通路致准确率大跌，再仅靠其余连通旋钮重新学会”，全程零写死剧本、零暗中反向传播。</p>
          <p><strong>[research]</strong> Mark I 机柜采用 1960 年代 19 英寸锤纹灰蓝钢柜、独立 20×20 白炽监视灯阵与磨砂玻璃响应灯（相机本体仅为被动 400-CdS 暗格）。</p>
        </div>
      </div>
    `;
  }

  function hideTooltip() {
    if (tooltipEl) tooltipEl.style.display = 'none';
  }

  function closeModals() {
    hideTooltip();
    retinaOverlayOpen = false;
    provenanceOpen = false;
    if (bookZoomed) {
      bookZoomed = false;
      bookGroup.position.set(0.32, 0.818, 0.48);
      bookGroup.rotation.y = -0.22;
      bookClosedMesh.visible = true;
      bookOpenMesh.visible = false;
      const cfg = BEAT_META[currentBeat]?.cam || BEAT_META['s3.b04'].cam;
      camPosTarget.set(...cfg.pos);
      camLookTarget.set(...cfg.lookAt);
      camFovTarget = cfg.fov;
    }
    if (modalHostEl) modalHostEl.innerHTML = '';
  }

  function setBeat(beatId, instant = false) {
    if (!BEAT_META[beatId]) return;
    hideTooltip();
    currentBeat = beatId;
    runtime.activeBeatId = beatId;
    const showBook = beatId === 's3.b04' || bookOpened;
    bookGroup.visible = showBook;
    bookAo.visible = showBook;
    const cfg = BEAT_META[beatId].cam;
    camPosTarget.set(...cfg.pos);
    camLookTarget.set(...cfg.lookAt);
    camFovTarget = cfg.fov;
    if (instant || runtime.isCapture || runtime.shell?.settings?.reducedMotion) {
      camPosCurrent.copy(camPosTarget);
      camLookCurrent.copy(camLookTarget);
      camera.fov = camFovTarget;
      camera.updateProjectionMatrix();
      camera.position.copy(camPosCurrent);
      camera.lookAt(camLookCurrent);
    }
    runtime.emit('beat_change', { beat: beatId });
    updateRunLogAndHud();
  }

  // === CORE INTERACTIVE ACTIONS ===
  function placeCard(style = 'printed', forcedLetter = null) {
    closeModals();
    let card;
    if (style === 'handwritten') {
      card = handwrittenDeck[handwrittenCursor % handwrittenDeck.length];
      handwrittenCursor += 1;
      handwrittenTestedCount += 1;
    } else {
      if (forcedLetter) {
        card = printedTrain.find((c, i) => i >= printedCursor % printedTrain.length && c.letter === forcedLetter)
          || printedTrain.find((c) => c.letter === forcedLetter);
      } else if (
        (signals.s3_cords_unplugged && !signals.s3_relearned_after_unplug && 8 - sim.getConnectedCordCount() >= 3) ||
        (!signals.s3_ab_learned && printedGradedCount >= 4 && getMetrics().pAcc < 0.85)
      ) {
        // I-0035 & I-0045: Honest active-learning deck draw — present an unmastered printed training card
        // during both Beat 2 (after 4 cards if <85%) and Beat 3 (4-cord retraining) so players aren't stuck on already-mastered cards.
        let picked = null;
        for (let offset = 0; offset < printedTrain.length; offset++) {
          const cand = printedTrain[(printedCursor + offset) % printedTrain.length];
          if (sim.predict(cand.grid).pred !== cand.letter) {
            picked = cand;
            printedCursor = (printedCursor + offset + 1) % printedTrain.length;
            break;
          }
        }
        card = picked || printedTrain[printedCursor++ % printedTrain.length];
      } else {
        card = printedTrain[printedCursor % printedTrain.length];
        printedCursor += 1;
      }
      if (forcedLetter) printedCursor += 1;
    }
    currentCard = card;
    cardGraded = false;
    batTargetZ = 0;

    liveCard.renderCard(card);
    liveMonitor.renderGrid(card.grid, style === 'handwritten' ? '20x20 MONITOR (POSTAL)' : '20x20 S-UNIT MONITOR');
    lastPrediction = sim.predict(card.grid);
    setResponseLamps(lastPrediction.pred);

    runtime.audio.play('card_place', { letter: card.letter, style });
    runtime.audio.play('relay_click', { pred: lastPrediction.pred });

    const { pAcc, hAcc } = getMetrics();
    const isMatch = lastPrediction.pred === card.letter;
    runLogLines.push(`${style === 'handwritten' ? 'Hand' : 'Card'} ${card.letter}: guess ${lastPrediction.pred}`);

    if (!signals.s3_first_card_placed) {
      signals.s3_first_card_placed = true;
      runtime.emit('signal', { signal: 's3_first_card_placed', letter: card.letter, pred: lastPrediction.pred });
      if (currentBeat === 's3.b01') setBeat('s3.b02');
    }
    if (style === 'handwritten' && !signals.s3_handwritten_tested) {
      signals.s3_handwritten_tested = true;
      runtime.emit('signal', { signal: 's3_handwritten_tested', handwrittenAccuracy: Number(hAcc.toFixed(4)) });
      runLogLines.push(`Postal test acc: ${(hAcc * 100).toFixed(0)}%`);
    }

    lastFeedbackText = `已放上${style === 'handwritten' ? '手写邮政' : '印刷'}卡 "${card.letter}"：20×20 灯阵亮起，机器亮灯猜 RESP ${lastPrediction.pred}（实际${isMatch ? '猜对了' : '猜错了'}）。请扳动 RIGHT / WRONG 开关。`;
    runtime.world?.dispatch('s3.place_card', { card: card.letter, dataset: style, beat: currentBeat });
    runtime.emit('card_placed', {
      letter: card.letter,
      style,
      pred: lastPrediction.pred,
      printedAccuracy: Number(pAcc.toFixed(4)),
    });
    updateRunLogAndHud();
    persistS3();
    return { ok: true, card: { letter: card.letter, style }, pred: lastPrediction.pred, printedAccuracy: pAcc };
  }

  function gradeCurrentCard(feedback) {
    if (!currentCard) {
      lastFeedbackText = '画架上尚未放卡：请先点击印刷字母卡叠或按 [1] 放上一张印刷卡。';
      updateRunLogAndHud();
      return { ok: false, reason: 'no_card_on_easel' };
    }
    const isRightBtn = feedback === 'RIGHT';
    const stillWrong = lastPrediction && lastPrediction.pred !== currentCard.letter;
    // I-0052 (CM-001): Never silently freeze! If the machine is STILL guessing wrong after unplugging 4 cords,
    // allow pressing WRONG again for another authentic servo motor weight-adjustment step until the lamp flips!
    if (cardGraded && !(feedback === 'WRONG' && stillWrong)) {
      runtime.audio.play('relay_click');
      lastFeedbackText = stillWrong
        ? `机器对当前卡 "${currentCard.letter}" 仍猜错（加权和 ${lastPrediction.sum.toFixed(2)}）：请继续按 [W] 纠错，或按 [1] 换下一张卡。`
        : `当前卡 "${currentCard.letter}" 已纠正为正确（RESP ${lastPrediction.pred}，加权和 ${lastPrediction.sum.toFixed(2)}）：请按 [1] 换下一张印刷卡继续！`;
      updateRunLogAndHud();
      return { ok: false, reason: 'already_graded', stillWrong };
    }
    batTargetZ = isRightBtn ? 0.36 : -0.36;
    batSpring.target = batTargetZ;
    batSpring.impulse(isRightBtn ? 3.5 : -3.5);
    const res = sim.applyOperatorFeedback(currentCard.grid, isRightBtn ? 'RIGHT' : 'WRONG');
    cardGraded = true;

    // Sync target knob angles strictly 1:1 from real perceptron weights (T8)
    const nextAngles = sim.getKnobAngles();
    for (let i = 0; i < 16; i++) {
      targetKnobAngles[i] = nextAngles[i];
      if (runtime.isCapture) renderedKnobAngles[i] = nextAngles[i];
    }
    if (runtime.isCapture) applyKnobMatrices();

    if (isRightBtn) {
      runtime.audio.play('switch_right', { letter: currentCard.letter });
    } else {
      runtime.audio.play('switch_wrong', { letter: currentCard.letter });
      runtime.audio.play('motor_whir', { deltas: res.weightDeltas });
    }

    // Re-evaluate response lamp immediately after motor adjustment
    lastPrediction = sim.predict(currentCard.grid);
    setResponseLamps(lastPrediction.pred);

    const { pAcc, hAcc, unplugged } = getMetrics();
    runtime.world?.dispatch('s3.place_card', { card: currentCard.letter, dataset: currentCard.style, beat: currentBeat });
    runtime.world?.dispatch('s3.judge_card', {
      feedback,
      printed_acc: pAcc,
      handwritten_acc: handwrittenTestedCount > 0 ? hAcc : null,
      weights: Array.from(sim.weights, (w) => Number(w.toFixed(4))),
    });
    runLogLines.push(`  Switch ${feedback} -> acc ${(pAcc * 100).toFixed(0)}%`);

    if (currentCard.style === 'printed') {
      printedGradedCount += 1;
      gradedLetters.add(currentCard.letter);
    }

    // Check Beat 2 exit: learned printed A/B >= 85% as soon as both A & B have been graded (fixes I-0048!)
    if (!signals.s3_ab_learned && unplugged === 0 && printedGradedCount >= 2 && gradedLetters.size >= 2 && pAcc >= 0.85) {
      signals.s3_ab_learned = true;
      preUnplugAccuracy = pAcc;
      runtime.emit('signal', { signal: 's3_ab_learned', printedAccuracy: Number(pAcc.toFixed(4)) });
      runLogLines.push('Learned A/B! Now pull 3-4 cords');
      setBeat('s3.b03');
    }

    // Check Beat 3 exit (T4): >=3 cords STILL disconnected AND accuracy genuinely recovered >= 85% after dropping!
    if (
      signals.s3_cords_unplugged &&
      !signals.s3_relearned_after_unplug &&
      unplugged >= 3 &&
      pAcc >= 0.85
    ) {
      signals.s3_relearned_after_unplug = true;
      runtime.emit('signal', {
        signal: 's3_relearned_after_unplug',
        unpluggedCords: sim.getDisconnectedCords(),
        recoveredAccuracy: Number(pAcc.toFixed(4)),
        lowestAccuracy: Number(postUnplugLowestAcc.toFixed(4)),
      });
      runLogLines.push(`Relearned (${unplugged} out) -> LEARNED, not wired!`);
      setBeat('s3.b04');
    }

    const movedCount = res.weightDeltas.filter((d) => Math.abs(d) > 0.001).length;
    lastFeedbackText = isRightBtn
      ? `已拨 RIGHT：保留当前权重。印刷测试集实测准确率 ${(pAcc * 100).toFixed(0)}%。`
      : `已拨 WRONG：直流马达步进转动了 ${movedCount} 枚连通旋钮！印刷测试集实测准确率 ${(pAcc * 100).toFixed(0)}%。`;
    runtime.emit('operator_feedback', {
      feedback,
      letter: currentCard.letter,
      movedKnobs: movedCount,
      printedAccuracy: Number(pAcc.toFixed(4)),
      unplugged,
    });
    updateRunLogAndHud();
    persistS3();
    return { ok: true, feedback, movedKnobs: movedCount, printedAccuracy: pAcc, weights: res.weights };
  }

  function togglePatchCord(cordIdx = null) {
    closeModals();
    let idx = cordIdx;
    if (idx === null || idx === undefined) {
      // Auto-pick next connected cord up to 4 unplugged, else plug one back
      const unpluggedCount = 8 - sim.getConnectedCordCount();
      if (unpluggedCount < 4) {
        idx = sim.cordsConnected.findIndex((c) => c === true);
      } else {
        idx = sim.cordsConnected.findIndex((c) => c === false);
      }
    }
    if (idx < 0 || idx >= 8) return { ok: false };
    const nowConnected = sim.toggleCord(idx);
    if (!nowConnected && cordViews[idx]?.pendulum) {
      // Physical gravity whip impulse when yanking braided cotton patch cord out of jack!
      cordViews[idx].pendulum.kick((idx % 2 === 0 ? -1 : 1) * 4.4);
    }
    runtime.world?.dispatch('s3.toggle_cord', { cord_idx: idx, connected: nowConnected, force: true });
    refreshCordVisuals();
    runtime.audio.play(nowConnected ? 'cord_plug' : 'cord_unplug', { cordIndex: idx });

    // Re-evaluate easel card immediately if present
    if (currentCard) {
      lastPrediction = sim.predict(currentCard.grid);
      setResponseLamps(lastPrediction.pred);
      cardGraded = false; // allow immediate re-grading on broken circuit!
    }
    const { pAcc, unplugged } = getMetrics();
    if (unplugged >= 3 && pAcc < postUnplugLowestAcc) {
      postUnplugLowestAcc = pAcc;
    }
    if (unplugged >= 3 && !signals.s3_cords_unplugged && (preUnplugAccuracy - pAcc >= 0.20 || pAcc <= 0.65)) {
      signals.s3_cords_unplugged = true;
      unpluggedPeakDropSeen = true;
      runtime.emit('signal', {
        signal: 's3_cords_unplugged',
        unpluggedCords: sim.getDisconnectedCords(),
        accuracyAfterUnplug: Number(pAcc.toFixed(4)),
      });
      runLogLines.push(`${unplugged} cords out -> acc ${(pAcc * 100).toFixed(0)}%`);
    } else {
      runLogLines.push(`${nowConnected ? 'Plugged' : 'Pulled'} cord #${idx + 1} (${8 - unplugged}/8)`);
    }

    lastFeedbackText = nowConnected
      ? `已插回 ${CORD_SPECS[idx].name}（当前连通 ${8 - unplugged}/8 根）。印刷准确率 ${(pAcc * 100).toFixed(0)}%。`
      : `已拔断 ${CORD_SPECS[idx].name}（悬空断开 ${unplugged}/8 根）！印刷测试准确率立即变为 ${(pAcc * 100).toFixed(0)}%。`;
    runtime.emit('cord_toggled', { cordIndex: idx, connected: nowConnected, unplugged, printedAccuracy: Number(pAcc.toFixed(4)) });
    updateRunLogAndHud();
    persistS3();
    return { ok: true, cordIndex: idx, connected: nowConnected, unplugged, printedAccuracy: pAcc };
  }

  function resetAllWeights() {
    closeModals();
    sim.resetWeights();
    const angles = sim.getKnobAngles();
    for (let i = 0; i < 16; i++) {
      targetKnobAngles[i] = angles[i];
      if (runtime.isCapture) renderedKnobAngles[i] = angles[i];
    }
    if (runtime.isCapture) applyKnobMatrices();
    batTargetZ = 0;
    if (currentCard) {
      lastPrediction = sim.predict(currentCard.grid);
      setResponseLamps(lastPrediction.pred);
      cardGraded = false;
    }
    runtime.audio.play('reset_clunk');
    runLogLines.push('RESET: pots zeroed');
    lastFeedbackText = '已按下红色 RESET：16 枚权重旋钮机械复位回初始未训练状态。';
    updateRunLogAndHud();
    persistS3();
    return { ok: true };
  }

  function openBookSpread() {
    hideTooltip();
    retinaOverlayOpen = false;
    provenanceOpen = false;
    if (modalHostEl) modalHostEl.innerHTML = '';
    if (bookZoomed) {
      closeModals();
      updateRunLogAndHud();
      return { ok: true, zoomed: false };
    }
    bookOpened = true;
    bookZoomed = true;
    bookGroup.visible = true;
    bookAo.visible = true;
    bookClosedMesh.visible = false;
    bookOpenMesh.visible = true;
    // Slide open 1962 spread cleanly right of ctrlBox so ZERO clipping obscures the left page (r0021 blind playtest catch!)
    bookGroup.position.set(0.49, 0.822, 0.50);
    bookGroup.rotation.y = 0;
    camPosTarget.set(0.49, 1.38, 0.88);
    camLookTarget.set(0.49, 0.83, 0.50);
    camFovTarget = 34;
    runtime.audio.play('book_page');
    if (!signals.s3_completed) {
      signals.s3_completed = true;
      runtime.emit('signal', { signal: 's3_completed', handwrittenTested: handwrittenTestedCount > 0 });
      const { pAcc, hAcc } = getMetrics();
      runtime.shell?.markCompleted('S3', {
        printedAccuracy: Number(pAcc.toFixed(4)),
        handwrittenAccuracy: Number(hAcc.toFixed(4)),
      });
    }
    lastFeedbackText = '1962《Principles of Neurodynamics》：“fell to the task with all of the exuberance and sense of discretion of a pack of happy bloodhounds.”——强调研究自然智能而非浮夸 AI。';
    runtime.emit('book_opened', { title: 'Principles of Neurodynamics (1962)' });
    updateRunLogAndHud();
    if (subtitleEl) subtitleEl.textContent = lastFeedbackText;
    persistS3();
    return { ok: true, zoomed: true };
  }

  function toggleRetinaOverlay() {
    hideTooltip();
    provenanceOpen = false;
    retinaOverlayOpen = !retinaOverlayOpen;
    if (retinaOverlayOpen) renderRetinaModal();
    else closeModals();
    runtime.emit('retina_overlay_toggle', { open: retinaOverlayOpen });
    return { ok: true, open: retinaOverlayOpen };
  }

  function toggleProvenance() {
    hideTooltip();
    retinaOverlayOpen = false;
    provenanceOpen = !provenanceOpen;
    if (provenanceOpen) renderProvenanceModal();
    else closeModals();
    runtime.emit('provenance_toggle', { open: provenanceOpen });
    return { ok: true, open: provenanceOpen };
  }

  // === DOM EVENT HANDLERS (Workbench bar & modals) ===
  function handleUiClick(e) {
    hideTooltip();
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.getAttribute('data-act');
    if (act === 'place_printed') placeCard('printed');
    else if (act === 'grade_right') gradeCurrentCard('RIGHT');
    else if (act === 'grade_wrong') gradeCurrentCard('WRONG');
    else if (act === 'toggle_cord') togglePatchCord();
    else if (act === 'place_handwritten') placeCard('handwritten');
    else if (act === 'toggle_retina') toggleRetinaOverlay();
    else if (act === 'open_book') openBookSpread();
    else if (act === 'reset_weights') resetAllWeights();
    else if (act === 'toggle_provenance') toggleProvenance();
    else if (act === 'close_modal') closeModals();
  }

  if (workbenchEl) workbenchEl.addEventListener('click', handleUiClick);
  if (modalHostEl) modalHostEl.addEventListener('click', handleUiClick);

  // Hydrate persisted Mark I physical state (cords, knobs, easel card, lamps, 1962 book) cleanly on Tab revisit!
  refreshCordVisuals();
  if (currentCard) {
    liveCard.renderCard(currentCard);
    if (lastPrediction) {
      setResponseLamps(lastPrediction.pred);
      liveMonitor.renderGrid(currentCard.grid, currentCard.style === 'handwritten' ? '20x20 MONITOR (POSTAL)' : '20x20 S-UNIT MONITOR');
    }
  }
  if (signals.s3_relearned_after_unplug || bookOpened) {
    bookGroup.visible = true;
    bookAo.visible = true;
  }
  setBeat(currentBeat, true);

  return {
    initialBeat: 's3.b01',

    gotoBeat(beatId) {
      // Deterministic staging for automated multi-beat capture probes
      if (beatId === 's3.b01') {
        setBeat('s3.b01', true);
      } else if (beatId === 's3.b02') {
        if (!currentCard) placeCard('printed', 'A');
        setBeat('s3.b02', true);
      } else if (beatId === 's3.b03') {
        if (!currentCard) placeCard('printed', 'A');
        for (let k = 0; k < 4; k++) {
          const c = printedTrain[k];
          sim.trainStep(c.grid, c.letter);
        }
        for (const idx of [0, 1, 2, 3]) sim.setCordConnected(idx, false);
        refreshCordVisuals();
        const angles = sim.getKnobAngles();
        for (let i = 0; i < 16; i++) {
          renderedKnobAngles[i] = angles[i];
          targetKnobAngles[i] = angles[i];
        }
        applyKnobMatrices();
        lastPrediction = sim.predict(currentCard.grid);
        setResponseLamps(lastPrediction.pred);
        setBeat('s3.b03', true);
      } else if (beatId === 's3.b04') {
        placeCard('handwritten');
        setBeat('s3.b04', true);
      } else {
        setBeat(beatId, true);
      }
      renderer.render(scene, camera);
    },

    onObjectClick(semanticId, hit) {
      hideTooltip();
      if (semanticId === 's3.letter_deck_printed' || semanticId === 's3.easel') {
        placeCard('printed');
      } else if (semanticId === 's3.letter_deck_handwritten') {
        placeCard('handwritten');
      } else if (semanticId === 's3.feedback_toggle') {
        if (hit?.object?.userData?.subAction === 'reset') {
          resetAllWeights();
        } else {
          // Local X < 0 = RIGHT (left side), Local X >= 0 = WRONG (right side)
          const localPt = ctrlBox.worldToLocal(hit.point.clone());
          if (localPt.x > 0.08) resetAllWeights();
          else gradeCurrentCard(localPt.x < 0 ? 'RIGHT' : 'WRONG');
        }
      } else if (semanticId === 's3.patch_cords' || semanticId === 's3.patchboard') {
        const cordIdx = hit?.object?.userData?.cordIndex;
        togglePatchCord(typeof cordIdx === 'number' ? cordIdx : null);
      } else if (semanticId === 's3.retina_camera' || semanticId === 's3.retina_viewer_btn') {
        toggleRetinaOverlay();
      } else if (semanticId === 's3.neurodynamics_book') {
        if (bookGroup.visible) openBookSpread();
      } else if (semanticId === 's3.knob_bank') {
        // I-0036: Clicking an individual potentiometer gently nudges & inspects its live weight (strict T8 sync!)
        const idx = typeof hit?.instanceId === 'number' ? hit.instanceId : null;
        if (idx !== null && idx >= 0 && idx < 16) {
          const u = MARK1_A_UNITS[idx];
          if (sim.isChannelConnected(idx)) {
            const nextW = Math.max(-3, Math.min(3, sim.weights[idx] + (sim.weights[idx] >= 2.2 ? -0.24 : 0.12)));
            sim.weights[idx] = nextW;
            const angles = sim.getKnobAngles();
            targetKnobAngles[idx] = angles[idx];
            if (runtime.isCapture) { renderedKnobAngles[idx] = angles[idx]; applyKnobMatrices(); }
            runtime.audio.play('relay_click', { knob: u.id });
            if (currentCard) {
              lastPrediction = sim.predict(currentCard.grid);
              setResponseLamps(lastPrediction.pred);
            }
            lastFeedbackText = `手调旋钮 ${u.id}（${u.label}）：权重变为 ${nextW >= 0 ? '+' : ''}${nextW.toFixed(2)}（${nextW >= 0 ? '偏向 A' : '偏向 B'}）。`;
          } else {
            lastFeedbackText = `旋钮 ${u.id}（${u.label}）所在跳线已断开，当前信号不进入加权和。`;
          }
        } else {
          const wSample = Array.from(sim.weights.slice(0, 4)).map((w, i) => `W0${i + 1}=${w.toFixed(2)}`).join(' ');
          lastFeedbackText = `马达权重电位器实时读数（前4枚）：${wSample}。点击单枚旋钮可微调并查看影响。`;
        }
        updateRunLogAndHud();
        persistS3();
      }
    },

    onObjectHover(semanticId, hit, event) {
      const canvas = renderer.domElement;
      const drawerHost = document.getElementById('drawer-host');
      if (
        !semanticId ||
        (modalHostEl && modalHostEl.innerHTML.trim()) ||
        (drawerHost && drawerHost.innerHTML.trim())
      ) {
        canvas.style.cursor = 'default';
        hideTooltip();
        return;
      }
      canvas.style.cursor = 'pointer';
      if (!tooltipEl || !event) return;
      let text = '';
      if (semanticId === 's3.letter_deck_printed') text = '印刷字母卡叠（点击放上画架 A / B）';
      else if (semanticId === 's3.easel') text = currentCard ? `木画架：当前为「${currentCard.letter}」（点击换下一张印刷卡）` : '木画架（点击放上印刷卡）';
      else if (semanticId === 's3.letter_deck_handwritten') text = '1960 邮局手写信封卡（点击测试固定 20×20 网格极限）';
      else if (semanticId === 's3.feedback_toggle') text = '操作员纠正盒：点左侧=RIGHT（对） / 点右侧=WRONG（错，马达调权） / 红钮=RESET';
      else if (semanticId === 's3.patch_cords' || semanticId === 's3.patchboard') {
        const idx = hit?.object?.userData?.cordIndex;
        if (typeof idx === 'number') {
          text = `${CORD_SPECS[idx].name}：${sim.cordsConnected[idx] ? '已连通（点击拔断）' : '已断开（点击插回）'}`;
        } else {
          text = `12×12 电话配线板：已连 ${sim.getConnectedCordCount()}/8 根（点击拔断/插回跳线）`;
        }
      } else if (semanticId === 's3.knob_bank') {
        const idx = typeof hit?.instanceId === 'number' ? hit.instanceId : null;
        if (idx !== null && idx >= 0 && idx < 16) {
          const u = MARK1_A_UNITS[idx];
          const w = sim.weights[idx];
          const conn = sim.isChannelConnected(idx) ? '连通' : '已断线';
          text = `权重旋钮 ${u.id}（${u.label} · ${conn}）：${w >= 0 ? '+' : ''}${w.toFixed(2)}（${w >= 0 ? '偏向 A' : '偏向 B'}）`;
        } else {
          text = '16 枚马达驱动权重电位器（W01–W16）：角度实时对应内部权重';
        }
      } else if (semanticId === 's3.retina_camera' || semanticId === 's3.retina_viewer_btn') {
        text = '400-CdS 光学视网膜相机（点击或按 V 打开 20×20 机器之眼）';
      } else if (semanticId === 's3.response_lamps') {
        text = `磨砂玻璃响应灯：当前亮起 ${lastPrediction ? `RESP ${lastPrediction.pred}` : '待机'}`;
      } else if (semanticId === 's3.neurodynamics_book') {
        text = '1962《Principles of Neurodynamics》（点击翻开 Rosenblatt 冷静回撤书页）';
      }

      if (text) {
        tooltipEl.textContent = text;
        tooltipEl.style.display = 'block';
        tooltipEl.style.left = `${Math.min(window.innerWidth - 360, event.clientX + 16)}px`;
        tooltipEl.style.top = `${Math.max(12, event.clientY - 34)}px`;
      } else {
        tooltipEl.style.display = 'none';
      }
    },

    onKeyDown(e) {
      hideTooltip();
      if (e.key === '1') placeCard('printed');
      else if (e.key === '2') placeCard('handwritten');
      else if (e.key === 'r' || e.key === 'R') gradeCurrentCard('RIGHT');
      else if (e.key === 'w' || e.key === 'W') gradeCurrentCard('WRONG');
      else if (e.key === 'p' || e.key === 'P') togglePatchCord();
      else if (e.key === 'v' || e.key === 'V') toggleRetinaOverlay();
      else if (e.key === 'b' || e.key === 'B') openBookSpread();
      else if (e.key === 'x' || e.key === 'X') resetAllWeights();
      else if ((e.key === 'i' || e.key === 'I') && !runtime.shell) toggleProvenance();
      else if ((e.key === 'm' || e.key === 'M') && !runtime.shell) runtime.audio.setMuted(!runtime.audio.muted);
      else if (e.key === 'Escape') closeModals();
    },

    doAction(action) {
      if (!action) return { ok: false };
      if (action.type === 'place_printed') return placeCard('printed', action.letter || null);
      if (action.type === 'place_handwritten') return placeCard('handwritten');
      if (action.type === 'grade') return gradeCurrentCard(action.feedback);
      if (action.type === 'toggle_cord') return togglePatchCord(action.cordIndex);
      if (action.type === 'reset') return resetAllWeights();
      if (action.type === 'open_book') return openBookSpread();
      if (action.type === 'toggle_retina') return toggleRetinaOverlay();
      if (action.type === 'snap_knobs') {
        const angles = sim.getKnobAngles();
        for (let i = 0; i < 16; i++) {
          renderedKnobAngles[i] = angles[i];
          targetKnobAngles[i] = angles[i];
        }
        applyKnobMatrices();
        return { ok: true };
      }
      return { ok: false, reason: 'unknown_action' };
    },

    update(dt) {
      // Smooth camera glide
      const alpha = Math.min(1, dt * 4.5);
      camPosCurrent.lerp(camPosTarget, alpha);
      camLookCurrent.lerp(camLookTarget, alpha);
      if (Math.abs(camera.fov - camFovTarget) > 0.05) {
        camera.fov += (camFovTarget - camera.fov) * alpha;
        camera.updateProjectionMatrix();
      }
      camera.position.copy(camPosCurrent);
      camera.lookAt(camLookCurrent);

      // Mechanical toggle bat spring detent physics
      batSpring.target = batTargetZ;
      batPivot.rotation.z = batSpring.step(dt);

      // Gravity pendulum swing physics for all unplugged dangling patch cords!
      if (!runtime.isCapture) {
        for (const cv of cordViews) {
          if (cv.unpluggedGroup.visible && cv.pendulum) {
            cv.unpluggedGroup.rotation.z = cv.pendulum.step(dt);
          }
        }
      }

      // Smooth motor-driven potentiometer knob rotation strictly toward exact real weights (T8!)
      let knobDirty = false;
      const knobStep = Math.min(1, dt * 8.5);
      for (let i = 0; i < 16; i++) {
        const diff = targetKnobAngles[i] - renderedKnobAngles[i];
        if (Math.abs(diff) > 0.0008) {
          renderedKnobAngles[i] += diff * knobStep;
          knobDirty = true;
        } else if (renderedKnobAngles[i] !== targetKnobAngles[i]) {
          renderedKnobAngles[i] = targetKnobAngles[i];
          knobDirty = true;
        }
      }
      if (knobDirty) applyKnobMatrices();
    },

    getState() {
      const { pAcc, hAcc, unplugged } = getMetrics();
      return {
        beat: currentBeat,
        signals: { ...signals },
        currentCard: currentCard ? { letter: currentCard.letter, style: currentCard.style, variant: currentCard.variant } : null,
        lastPrediction: lastPrediction ? { pred: lastPrediction.pred, sum: lastPrediction.sum } : null,
        printedAccuracy: Number(pAcc.toFixed(4)),
        handwrittenAccuracy: Number(hAcc.toFixed(4)),
        connectedCords: sim.getConnectedCordCount(),
        unpluggedCords: sim.getDisconnectedCords(),
        weights: Array.from(sim.weights, (w) => Number(w.toFixed(4))),
        expectedKnobAngles: sim.getKnobAngles(),
        renderedKnobAngles: renderedKnobAngles.map((a) => Number(a.toFixed(4))),
        unpluggedPeakDropSeen,
        bookOpened,
        retinaOverlayOpen,
        lastFeedbackText,
        firedAudioCues: Array.from(runtime.audio.firedCues),
      };
    },

    dispose() {
      persistS3();
      if (workbenchEl) {
        workbenchEl.removeEventListener('click', handleUiClick);
        workbenchEl.innerHTML = '';
      }
      if (modalHostEl) {
        modalHostEl.removeEventListener('click', handleUiClick);
        modalHostEl.innerHTML = '';
      }
      if (tooltipEl) tooltipEl.style.display = 'none';
      for (const d of disposables) {
        if (d && typeof d.dispose === 'function') d.dispose();
      }
      disposables.length = 0;
    },
  };
}
