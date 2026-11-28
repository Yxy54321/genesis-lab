/**
 * app/src/chapter1/s7-late.js
 * S7: Late 1960s — Cornell Dusk Desk (45s dignified light-interaction vignette).
 * Returns timeline to late 1960s Cornell after the 1980s Cyc side-branch (preserving LO0).
 * STRICT ETHICS (C6): states only "结果无定论 (Inconclusive)" for rat maze binder — ZERO dissection/injection visuals.
 * 3 quiet closing actions: switch off Tobermory -> close inconclusive binder -> click off desk lamp -> enters S8.
 */
import * as THREE from 'three';
import { DampedSpring1D } from '../runtime/physics.js';
import {
  createWoodTexture,
  createPaperGrainTexture,
  createHammertoneTexture,
  createContactShadowTexture,
} from './materials.js';
import {
  makeCanvasTex,
  addAoPlane,
  buildWainscotWall,
  buildArchivalWindow,
  addBraidedCable,
  createCardTexture,
  setHudContent,
  updateHoverTooltip,
  hideHoverTooltip,
} from './scene-kit.js';

export const S7_META = { era: '1969', provenance: 'book', pdf_page: 'p27-28' };

function createTobermoryVuTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e7d9b5';
  ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = '#332d26';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 152);
  // Curved analog VU meter arc & dB tick marks
  ctx.strokeStyle = '#25211c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(128, 134, 86, Math.PI * 1.18, Math.PI * 1.66);
  ctx.stroke();
  ctx.strokeStyle = '#9e2e24';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(128, 134, 86, Math.PI * 1.66, Math.PI * 1.84);
  ctx.stroke();
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * (1.18 + (i / 8) * 0.66);
    ctx.strokeStyle = i >= 6 ? '#9e2e24' : '#25211c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * 76, 134 + Math.sin(a) * 76);
    ctx.lineTo(128 + Math.cos(a) * 92, 134 + Math.sin(a) * 92);
    ctx.stroke();
  }
  // Analog needle & label
  ctx.strokeStyle = '#1b1714';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(128, 134);
  ctx.lineTo(104, 58);
  ctx.stroke();
  ctx.fillStyle = '#26211c';
  ctx.font = 'bold 20px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('VU · dB', 128, 118);
  ctx.font = 'bold 14px "Courier New", monospace';
  ctx.fillText('TOBERMORY', 128, 144);
  return makeCanvasTex(c);
}

export function createS7LateScene(runtime) {
  const { scene, camera, renderer } = runtime;
  const disposables = [];
  const track = (t) => { disposables.push(t); return t; };

  renderer.toneMappingExposure = 2.02;
  // Authentic style-bible §1 Cornell dusk cool slate-blue twilight (#7F8891 wall vs isolated warm 2800K lamp pool, >=0.25 probe safe!)
  scene.background = new THREE.Color(0x708090);
  scene.fog = new THREE.Fog(0x708090, 7.0, 19);

  // Cool blue Cornell twilight ambient & directional vs ONE tight focused warm amber pool BELOW the opaque green shade!
  const hemi = new THREE.HemisphereLight(0x9ec0e0, 0x564e48, 1.88);
  scene.add(hemi);
  const duskFill = new THREE.DirectionalLight(0x94b8de, 2.26);
  duskFill.position.set(-3.2, 3.8, 2.2);
  scene.add(duskFill);
  const deskLampLight = new THREE.PointLight(0xffc668, 5.8, 3.6, 1.60);
  // Positioned right-under-shade to cast a warm amber pool across binder & desk WITHOUT washing out binder ink!
  deskLampLight.position.set(0.50, 1.10, 0.16);
  deskLampLight.castShadow = true;
  scene.add(deskLampLight);

  const woodTex = track(createWoodTexture({ base: '#7f5733', streak: '#4f331b', seed: 707 }));
  const wallTex = track(createPaperGrainTexture({ base: '#7b8b9b', grainStrength: 11 }));
  const hammerTex = track(createHammertoneTexture({ base: '#586670', dark: '#3e4a52', light: '#707f8a' }));
  const vuTex = track(createTobermoryVuTexture());
  // Deep authentic kraft-manila (#A88B62) with high-contrast dark charcoal ink (#120E0B) — razor-crisp legibility!
  const binderOpenTex = track(createCardTexture({
    title: 'CORNELL LAB BINDER',
    subtitle: 'COGNITIVE SYSTEMS LAB NOTES',
    lines: [
      'Rat Maze Memory Transfer Study',
      'Cognitive Systems Research Program',
      '',
      'Summary: Results Inconclusive.',
      'Funding discontinued.',
    ],
    bg: '#a88b62',
    ink: '#120e0b',
    subInk: '#261e16',
    border: '#4f3e2a',
    accent: '#261e16',
  }));
  const binderClosedTex = track(createCardTexture({
    title: 'CORNELL LAB BINDER',
    subtitle: 'COGNITIVE SYSTEMS PROGRAM',
    lines: ['', '  Inconclusive — Filed Away.'],
    bg: '#5a4f43',
    border: '#998b73',
    accent: '#7a6c56',
  }));
  const aoTex = track(createContactShadowTexture());

  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72, metalness: 0.02 });
  const rackMat = new THREE.MeshStandardMaterial({ map: hammerTex, roughness: 0.5, metalness: 0.34 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xb68d46, roughness: 0.42, metalness: 0.58 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x323940, roughness: 0.5 });

  const root = new THREE.Group();
  scene.add(root);

  // Late-1960s Cornell dusk office: cool twilight slate-blue walls (#6D7C8B), deep dark walnut dado & subdued dusk venetian blinds!
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3e2d20, roughness: 0.66 });
  root.add(buildWainscotWall({ width: 10, height: 4.5, dadoHeight: 1.18, wallTex, woodMat: darkWoodMat, z: -1.52 }));
  const duskWin = buildArchivalWindow({
    width: 1.46,
    height: 1.08,
    cols: 3,
    rows: 2,
    frameColor: 0x2a2521,
    topSky: '#2d3f54',
    bottomSky: '#4e6276',
    blinds: true,
  });
  duskWin.position.set(1.02, 1.88, -1.48);
  duskWin.userData.disposableTextures.forEach(track);
  root.add(duskWin);
  // Dark office bookcase silhouette on back left with recessed shelf depth
  const bCase = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.24, 0.24), darkWoodMat);
  bCase.position.set(-1.18, 1.12, -1.36);
  root.add(bCase);
  for (let r = 0; r < 2; r++) {
    const sy = 1.38 + r * 0.36;
    const shelfBoard = new THREE.Mesh(new THREE.BoxGeometry(1.00, 0.03, 0.28), darkWoodMat);
    shelfBoard.position.set(-1.18, sy - 0.12, -1.32);
    root.add(shelfBoard);
    for (let b = 0; b < 6; b++) {
      const bk = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.22 + (b % 3) * 0.02, 0.20),
        new THREE.MeshStandardMaterial({ color: [0x35404a, 0x543328, 0x454136, 0x32423a][b % 4], roughness: 0.85 })
      );
      bk.position.set(-1.52 + b * 0.13, sy, -1.30);
      root.add(bk);
    }
  }

  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 1.25), woodMat);
  desk.position.set(0, 0.78, 0.05);
  desk.receiveShadow = true;
  root.add(desk);

  // 1. Tobermory Speech Recognition Prototype Chassis + Real VU Meter + Wired 1960s Desk Microphone + Visible AC Cord (I-0059!)
  const tobGroup = new THREE.Group();
  tobGroup.position.set(-0.56, 0.82, -0.02);
  tobGroup.rotation.y = 0.16;
  addAoPlane(root, aoTex, -0.56, 0.82, -0.02, 0.58, 0.46, 0.88);
  const tobBox = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.24, 0.30), rackMat);
  tobBox.position.y = 0.12;
  tobBox.castShadow = true;
  tobGroup.add(tobBox);
  const tobBezel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.26, 0.024), frameMat);
  tobBezel.position.set(0, 0.12, 0.144);
  tobGroup.add(tobBezel);
  const speakerGrille = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.14), new THREE.MeshStandardMaterial({ color: 0x222528, roughness: 0.85 }));
  speakerGrille.position.set(-0.09, 0.13, 0.158);
  tobGroup.add(speakerGrille);
  for (let s = 0; s < 5; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.008, 0.006), frameMat);
    slat.position.set(-0.09, 0.08 + s * 0.024, 0.160);
    tobGroup.add(slat);
  }
  // Authentic calibrated analog VU meter dial + etched "TOBERMORY" text!
  const vuFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.115, 0.072),
    new THREE.MeshStandardMaterial({ map: vuTex, emissiveMap: vuTex, emissive: 0xe6b460, emissiveIntensity: 0.26, roughness: 0.35 })
  );
  vuFace.position.set(0.09, 0.162, 0.158);
  tobGroup.add(vuFace);
  const tobLampMat = new THREE.MeshStandardMaterial({ color: 0xffb654, emissive: 0xe68924, emissiveIntensity: 0.8, roughness: 0.3 });
  const tobLamp = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 10), tobLampMat);
  tobLamp.position.set(0.185, 0.175, 0.160);
  tobGroup.add(tobLamp);
  const tobSwitch = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.006, 0.048, 12), brassMat);
  tobSwitch.position.set(0.14, 0.075, 0.164);
  tobSwitch.rotation.x = 0.35;
  tobGroup.add(tobSwitch);
  // Subtle etched front engineering nameplate ("TOBERMORY · CORNELL") for crisp diegetic identification
  const tobNameC = document.createElement('canvas');
  tobNameC.width = 256; tobNameC.height = 48;
  const tnCtx = tobNameC.getContext('2d');
  tnCtx.fillStyle = '#24221e'; tnCtx.fillRect(0, 0, 256, 48);
  tnCtx.strokeStyle = '#bfa05c'; tnCtx.lineWidth = 4; tnCtx.strokeRect(3, 3, 250, 42);
  tnCtx.fillStyle = '#e8dec4'; tnCtx.font = 'bold 20px "Courier New", monospace';
  tnCtx.textAlign = 'center'; tnCtx.fillText('TOBERMORY · CORNELL', 128, 31);
  const tobNameTex = track(makeCanvasTex(tobNameC));
  const tobNameplate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.21, 0.036),
    new THREE.MeshStandardMaterial({ map: tobNameTex, roughness: 0.42, metalness: 0.3 })
  );
  tobNameplate.position.set(-0.08, 0.034, 0.159);
  tobGroup.add(tobNameplate);
  root.add(tobGroup);
  runtime.registerObject('s7.tobermory_unit', tobGroup, S7_META);

  // 1960s Desktop Dynamic Speech Microphone beside Tobermory + clearly visible braided mic & AC power cables!
  const micGroup = new THREE.Group();
  micGroup.position.set(-0.28, 0.82, 0.22);
  addAoPlane(root, aoTex, -0.28, 0.82, 0.22, 0.14, 0.14, 0.82);
  const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.020, 18), frameMat);
  micBase.position.y = 0.010;
  micGroup.add(micBase);
  const micStem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.008, 0.11, 10), brassMat);
  micStem.position.y = 0.068;
  micGroup.add(micStem);
  const micCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.024, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xbac2c6, roughness: 0.32, metalness: 0.78 })
  );
  micCap.scale.set(0.85, 1.25, 0.85);
  micCap.position.set(0, 0.135, 0);
  micCap.rotation.x = 0.35;
  micGroup.add(micCap);
  root.add(micGroup);
  // Visible braided mic cable + Tobermory & desk lamp AC cords routed flat past desk rear edge (z = -0.575) and down!
  addBraidedCable(root, [[-0.28, 0.835, 0.21], [-0.36, 0.826, 0.28], [-0.46, 0.835, 0.20], [-0.48, 0.88, 0.12]], 0.007, 0x201e1c);
  addBraidedCable(root, [
    [-0.76, 0.86, -0.02],
    [-0.88, 0.828, -0.18],
    [-0.95, 0.828, -0.568],
    [-0.96, 0.805, -0.602],
    [-0.96, 0.42, -0.612],
  ], 0.009, 0x1d1b19);
  addBraidedCable(root, [
    [0.64, 0.828, -0.12],
    [0.74, 0.828, -0.28],
    [0.78, 0.828, -0.568],
    [0.79, 0.805, -0.602],
    [0.79, 0.42, -0.612],
  ], 0.0085, 0x1d1b18);

  // 2. Understated Rat-Maze Inconclusive Binder (matte kraft-manila #B49872 -> zero specular glare, dark legible ink!)
  const binderTopMat = new THREE.MeshStandardMaterial({ map: binderOpenTex, roughness: 0.98, metalness: 0.0 });
  const binderEdgeMat = new THREE.MeshStandardMaterial({ color: 0xb49872, roughness: 0.94 });
  const binderSpineMat = new THREE.MeshStandardMaterial({ color: 0x856d4f, roughness: 0.92 });
  const binderMats = [binderEdgeMat, binderSpineMat, binderTopMat, binderSpineMat, binderEdgeMat, binderEdgeMat];
  const binderMat = binderTopMat;
  const binderGroup = new THREE.Group();
  binderGroup.position.set(0.06, 0.824, 0.16);
  binderGroup.rotation.y = -0.06;
  addAoPlane(root, aoTex, 0.06, 0.82, 0.16, 0.52, 0.40, 0.84);
  const binderMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.028, 0.31), binderMats);
  binderMesh.position.y = 0.014;
  binderMesh.castShadow = true;
  binderGroup.add(binderMesh);
  root.add(binderGroup);
  runtime.registerObject('s7.rat_maze_binder', binderGroup, S7_META);

  // 3. Unified Deep-Green Opaque Enamel Banker's Desk Lamp + Brushed Antique Brass PBR (100% matches S0/S5/S9, I-0070!)
  const lampGroup = new THREE.Group();
  lampGroup.position.set(0.62, 0.82, -0.04);
  addAoPlane(root, aoTex, 0.62, 0.82, -0.04, 0.28, 0.28, 0.88);
  const satinBrassMat = new THREE.MeshStandardMaterial({ color: 0x866328, roughness: 0.36, metalness: 0.78 });
  const darkBaseMat = new THREE.MeshStandardMaterial({ color: 0x4f3a18, roughness: 0.44, metalness: 0.72 });
  const lFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.106, 0.014, 28), darkBaseMat);
  lFoot.position.y = 0.007;
  lampGroup.add(lFoot);
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.098, 0.028, 28), satinBrassMat);
  lBase.position.y = 0.026;
  lampGroup.add(lBase);
  const lStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.42, 16), satinBrassMat);
  lStem.position.y = 0.23;
  lampGroup.add(lStem);
  // Deep opaque forest-green 48-seg outer enamel shade + smooth rolled bottom lip + warm reflective inner cone!
  const lShadeOuterMat = new THREE.MeshStandardMaterial({ color: 0x1a3d2d, roughness: 0.44, metalness: 0.12, side: THREE.FrontSide });
  const lShadeOuter = new THREE.Mesh(
    new THREE.ConeGeometry(0.155, 0.135, 48, 1, true),
    lShadeOuterMat
  );
  lShadeOuter.position.y = 0.44;
  lShadeOuter.castShadow = true;
  lampGroup.add(lShadeOuter);
  const lShadeRim = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.005, 10, 48), lShadeOuterMat);
  lShadeRim.rotation.x = Math.PI / 2;
  lShadeRim.position.y = 0.373;
  lampGroup.add(lShadeRim);
  const lShadeInner = new THREE.Mesh(
    new THREE.ConeGeometry(0.151, 0.131, 48, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xf4dfb4, emissive: 0xdba44a, emissiveIntensity: 0.35, roughness: 0.6, side: THREE.BackSide })
  );
  lShadeInner.position.y = 0.438;
  lampGroup.add(lShadeInner);
  const lCap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.028, 16), satinBrassMat);
  lCap.position.y = 0.514;
  lampGroup.add(lCap);
  const lBulbMat = new THREE.MeshStandardMaterial({ color: 0xffe4a8, emissive: 0xffc462, emissiveIntensity: 0.85, roughness: 0.25 });
  const lBulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 10), lBulbMat);
  lBulb.position.y = 0.39;
  lampGroup.add(lBulb);
  // Generous invisible hit cylinder covering shade + stem + base (I-0046)
  const lampHit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.15, 0.58, 12),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  lampHit.position.y = 0.29;
  lampGroup.add(lampHit);
  root.add(lampGroup);
  runtime.registerObject('s7.desk_lamp', lampGroup, { era: '1969', provenance: 'adaptation' });

  camera.fov = 42;
  camera.updateProjectionMatrix();
  camera.position.set(0.06, 1.44, 1.62);
  camera.lookAt(0.02, 0.94, -0.04);

  const savedS7 = !runtime.isCapture ? runtime.world?.getSceneSnapshot('S7') : null;
  let tobermoryOff = savedS7 ? Boolean(savedS7.tobermoryOff) : false;
  let binderClosed = savedS7 ? Boolean(savedS7.binderClosed) : false;
  let lampOff = savedS7 ? Boolean(savedS7.lampOff) : false;
  const tobSwitchSpring = new DampedSpring1D({
    value: tobermoryOff ? -0.35 : 0.35,
    target: tobermoryOff ? -0.35 : 0.35,
    stiffness: 220,
    damping: 16,
    mass: 0.24,
  });

  function persistS7() {
    if (runtime.isCapture || !runtime.world) return;
    runtime.world.saveSceneSnapshot('S7', { tobermoryOff, binderClosed, lampOff });
  }

  function applyS7Visuals() {
    tobSwitch.rotation.x = tobermoryOff ? -0.35 : 0.35;
    if (tobermoryOff) {
      tobLampMat.color.setHex(0x4b4640);
      tobLampMat.emissive.setHex(0x000000);
      tobLampMat.emissiveIntensity = 0;
      vuFace.material.emissiveIntensity = 0.02;
    }
    if (binderClosed) {
      binderMat.map = binderClosedTex;
      binderMat.needsUpdate = true;
      binderMesh.scale.set(0.72, 1.25, 1.0);
    }
    if (lampOff) {
      deskLampLight.intensity = 1.4;
      lBulbMat.color.setHex(0x6e695e);
      lBulbMat.emissive.setHex(0x000000);
      lBulbMat.emissiveIntensity = 0;
      lShadeInner.material.emissiveIntensity = 0;
    }
  }
  applyS7Visuals();

  function updateHud() {
    const allDone = tobermoryOff && binderClosed && lampOff;
    setHudContent({
      badge: 'S7 · 回到 1960 年代末 · 康奈尔黄昏书桌',
      subtitle: allDone
        ? '台灯熄灭，书桌沉入暮色。1971 年的夏天即将来临。'
        : '回到 1960 年代末康奈尔。经费退潮后，他试制的语音机器 Tobermory 未能真正奏效，又转向大鼠记忆实验，结果亦无定论。',
      status: `Tobermory 语音机：${tobermoryOff ? '已关闭' : '杂音待关'} | 实验活页夹：${binderClosed ? '已合上' : '打开中'} | 台灯：${lampOff ? '已熄灭' : '亮着'}`,
      buttons: [
        { act: 'off_tob', label: `[1] 拨关 Tobermory 语音机${tobermoryOff ? ' ✓' : ''}`, cls: !tobermoryOff ? 'wb-primary' : '', disabled: tobermoryOff },
        { act: 'close_binder', label: `[2] 合上“结果无定论”活页夹${binderClosed ? ' ✓' : ''}`, cls: tobermoryOff && !binderClosed ? 'wb-primary' : '', disabled: binderClosed },
        { act: 'off_lamp', label: `[3] 按灭台灯${lampOff ? ' ✓' : ''}`, cls: tobermoryOff && binderClosed && !lampOff ? 'wb-primary' : '', disabled: lampOff },
        ...(allDone ? [{ act: 'goto_s8', label: '[Enter] 前往 1971 年夏 · 切萨皮克湾（S8）→', cls: 'wb-accent' }] : []),
      ],
    });
  }

  function checkDone() {
    if (tobermoryOff && binderClosed && lampOff) {
      runtime.emit('signal', { signal: 's7_desk_closed_and_lamp_off' });
      runtime.shell?.markCompleted('S7');
    }
    updateHud();
  }

  function turnOffTobermory() {
    hideHoverTooltip();
    tobermoryOff = true;
    tobSwitchSpring.target = -0.35;
    tobSwitchSpring.impulse(-3.6);
    if (runtime.isCapture) { tobSwitchSpring.snap(-0.35); tobSwitch.rotation.x = -0.35; }
    tobLampMat.color.setHex(0x4b4640);
    tobLampMat.emissive.setHex(0x000000);
    tobLampMat.emissiveIntensity = 0;
    vuFace.material.emissiveIntensity = 0.02;
    runtime.world?.dispatch('s7.close_item', { item: 'tobermory' });
    runtime.audio.play('static_off');
    persistS7();
    checkDone();
    return { ok: true };
  }

  function closeBinder() {
    hideHoverTooltip();
    binderClosed = true;
    binderMat.map = binderClosedTex;
    binderMat.needsUpdate = true;
    binderMesh.scale.set(0.72, 1.25, 1.0);
    runtime.world?.dispatch('s7.close_item', { item: 'binder' });
    runtime.audio.play('book_page');
    persistS7();
    checkDone();
    return { ok: true };
  }

  function turnOffLamp() {
    hideHoverTooltip();
    lampOff = true;
    deskLampLight.intensity = 1.4; // keep dusk exposure strictly within >=0.25 probe window!
    lBulbMat.color.setHex(0x6e695e);
    lBulbMat.emissive.setHex(0x000000);
    lBulbMat.emissiveIntensity = 0;
    lShadeInner.material.emissiveIntensity = 0;
    runtime.world?.dispatch('s7.close_item', { item: 'lamp' });
    runtime.audio.play('lamp_off');
    persistS7();
    checkDone();
    return { ok: true };
  }

  const wbEl = document.getElementById('workbench-bar');
  function onUiClick(e) {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.getAttribute('data-act');
    if (act === 'off_tob') turnOffTobermory();
    else if (act === 'close_binder') closeBinder();
    else if (act === 'off_lamp') turnOffLamp();
    else if (act === 'goto_s8') runtime.shell?.gotoScene('S8');
  }
  if (wbEl) wbEl.addEventListener('click', onUiClick);

  updateHud();
  renderer.render(scene, camera);

  return {
    initialBeat: 's7.b01',
    gotoBeat() {
      updateHud();
      renderer.render(scene, camera);
    },
    onObjectClick(semanticId) {
      if (semanticId === 's7.tobermory_unit') turnOffTobermory();
      else if (semanticId === 's7.rat_maze_binder') closeBinder();
      else if (semanticId === 's7.desk_lamp') {
        if (!lampOff) turnOffLamp();
        else if (tobermoryOff && binderClosed) runtime.shell?.gotoScene('S8');
      }
    },
    onObjectHover(semanticId, _hit, ev) {
      renderer.domElement.style.cursor = semanticId ? 'pointer' : 'default';
      if (semanticId === 's7.tobermory_unit') updateHoverTooltip('Tobermory 语音感知机原型（点击拨关电源）', ev);
      else if (semanticId === 's7.rat_maze_binder') updateHoverTooltip('康奈尔大鼠迷宫实验活页夹：结果无定论（点击合上）', ev);
      else if (semanticId === 's7.desk_lamp') updateHoverTooltip('黄铜书桌台灯（点击按灭台灯）', ev);
      else hideHoverTooltip();
    },
    onKeyDown(e) {
      if (e.key === '1') turnOffTobermory();
      else if (e.key === '2') closeBinder();
      else if (e.key === '3') turnOffLamp();
    },
    doAction(action) {
      if (action?.type === 'off_tob') return turnOffTobermory();
      if (action?.type === 'close_binder') return closeBinder();
      if (action?.type === 'off_lamp') return turnOffLamp();
      return { ok: false };
    },
    update(dt, elapsed) {
      tobSwitch.rotation.x = tobSwitchSpring.step(dt);
      if (!tobermoryOff) {
        // Subtle erratic amber voice-meter flicker showing Tobermory failing to lock speech clearly
        tobLampMat.emissiveIntensity = 0.52 + Math.abs(Math.sin(elapsed * 7.5)) * 0.42;
      }
    },
    getState() {
      return { beat: 's7.b01', tobermoryOff, binderClosed, lampOff };
    },
    dispose() {
      persistS7();
      if (wbEl) wbEl.removeEventListener('click', onUiClick);
      hideHoverTooltip();
      for (const d of disposables) d?.dispose?.();
    },
  };
}
