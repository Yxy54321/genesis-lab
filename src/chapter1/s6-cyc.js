/**
 * app/src/chapter1/s6-cyc.js
 * S6: Mid-1980s Austin, Texas — Cyc Symbolic AI Branch ("另一条路 · 1980s 奥斯汀 Cyc").
 * Kinetic 3D Counterexample Avalanche Upgrade (I-0047):
 *  - Every common-sense coffee rule spawns a PHYSICAL 3D COUNTEREXAMPLE PROP on the desk right beside
 *    the ceramic coffee cup (iced coffee glass with ice cubes & red-striped straw, handleless kraft cup,
 *    tilting coffee mug with spill ring, overturned empty mug, travel thermos, tiny espresso stack)!
 *  - Physical typewriter carriage jolt + animated flying red exception cards shooting out of the roller
 *    into a towering, overflowing 3D avalanche across the right desk & corkboard wall behind it!
 *  - Clean [Enter] state feedback before 3 rules and smooth [Enter] exit back to 1960s Cornell (S7) once >=3 rules typed!
 */
import * as THREE from 'three';
import { DampedSpring1D, FallingRigidBody } from '../runtime/physics.js';
import {
  createWoodTexture,
  createPaperGrainTexture,
  createContactShadowTexture,
} from './materials.js';
import {
  addAoPlane,
  buildArchivalWindow,
  addBraidedCable,
  createCardTexture,
  setHudContent,
  updateHoverTooltip,
  hideHoverTooltip,
} from './scene-kit.js';

export const S6_META = { era: '1985', provenance: 'book', pdf_page: 'p27' };

const CYC_RULES = [
  {
    key: 'hot',
    label: '[1] 规则：咖啡是热的',
    cardTitle: 'RULE: Coffee is hot.',
    propDesc: '桌左立刻冒出一杯带冰块和吸管的冰咖啡！',
    counters: ['反例 1：加冰块的冰咖啡呢？', '反例 2：放凉了的咖啡还是咖啡吗？', '反例 3：滚烫的茶也是热的！'],
  },
  {
    key: 'handle',
    label: '[2] 规则：喝时握住把手',
    cardTitle: 'RULE: Hold the cup handle.',
    propDesc: '一只没有把手的 1980s 白色一次性泡沫咖啡杯啪地落在桌边！',
    counters: ['反例 1：一次性泡沫杯没有把手', '反例 2：太烫时双手捧杯壁？', '反例 3：插吸管喝冰咖啡呢？'],
  },
  {
    key: 'tilt',
    label: '[3] 规则：倾杯倒入口中',
    cardTitle: 'RULE: Tilt cup toward mouth.',
    propDesc: '咖啡杯当场一歪，桌面上渗出一圈深褐色咖啡渍！',
    counters: ['反例 1：倾角过大会泼一身', '反例 2：满杯时需先低头轻啜', '反例 3：空杯倾倒什么也没有'],
  },
  {
    key: 'liquid',
    label: '[4] 规则：杯中装有液体',
    cardTitle: 'RULE: Cup contains liquid.',
    propDesc: '一只倒扣的空杯子落上桌面：喝完后它仍是咖啡杯！',
    counters: ['反例 1：喝完后的空咖啡杯呢？', '反例 2：浮在顶层的奶泡不是液态', '反例 3：磨好的咖啡豆装杯里呢？'],
  },
  {
    key: 'table',
    label: '[5] 规则：杯子置于桌面',
    cardTitle: 'RULE: Cup rests on a table.',
    propDesc: '一只边走边喝的金属随行保温杯立在了桌角！',
    counters: ['反例 1：边走边喝外带杯呢？', '反例 2：火车餐车颠簸时呢？', '反例 3：杯垫算桌面吗？'],
  },
  {
    key: 'sip',
    label: '[6] 规则：一次只喝一小口',
    cardTitle: 'RULE: Take one small sip.',
    propDesc: '又蹦出一只迷你浓缩杯与钢勺：何谓“一小口”？',
    counters: ['反例 1：“一小口”是多少毫升？', '反例 2：不烫时大口喝行不行？'],
  },
];

export function createS6CycScene(runtime) {
  const { scene, camera, renderer } = runtime;
  const disposables = [];
  const track = (t) => { disposables.push(t); return t; };

  renderer.toneMappingExposure = 1.24;
  scene.background = new THREE.Color(0xcfc8ba);
  scene.fog = new THREE.Fog(0xcfc8ba, 8, 20);

  // Directional warm Texas afternoon sun slanting through left venetian blinds + cool office shadow fill (breaks flat light, I-0071!)
  scene.add(new THREE.HemisphereLight(0xdce4ec, 0x5c5347, 0.94));
  const sun = new THREE.DirectionalLight(0xffdca4, 2.38);
  sun.position.set(-2.8, 3.6, 2.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun);
  const deskAccent = new THREE.PointLight(0xffe0ad, 2.4, 4.0, 1.45);
  deskAccent.position.set(-0.95, 1.65, 0.55);
  scene.add(deskAccent);

  const woodTex = track(createWoodTexture({ base: '#8e6742', streak: '#5e4125', seed: 606 }));
  // Authentic 1980s Austin corporate matte olive-charcoal Formica desktop (#747872) — strong tonal anchor vs cream rule cards & mugs!
  const deskLaminateTex = track(createPaperGrainTexture({ base: '#747872', grainStrength: 8 }));
  const wallTex = track(createPaperGrainTexture({ base: '#d9d3c5', grainStrength: 9 }));
  const corkTex = track(createPaperGrainTexture({ base: '#9e764e', grainStrength: 18 }));
  const q19Tex = track(createCardTexture({
    title: 'CYC RULE #0001',
    subtitle: 'MCC · AUSTIN, TEXAS · CYC KB',
    lines: [
      '"You can’t be in two places',
      ' at the same time"',
      '',
      '— Hand-coded common sense',
    ],
    bg: '#efe5cc',
    accent: '#3e5768',
  }));
  const q20Tex = track(createCardTexture({
    title: 'CYC RULE #0002 · COFFEE',
    subtitle: 'COMMONSENSE KNOWLEDGE BASE',
    lines: [
      '"When drinking a cup of coffee,',
      ' you hold the open end up."',
      '',
      'Estimated effort: decades or centuries.',
    ],
    bg: '#efe5cc',
    accent: '#8a392b',
  }));
  const aoTex = track(createContactShadowTexture());

  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.56 });
  const laminateMat = new THREE.MeshStandardMaterial({ map: deskLaminateTex, roughness: 0.44, metalness: 0.04 });
  const deskEdgeMat = new THREE.MeshStandardMaterial({ color: 0x3b3e42, roughness: 0.52 });
  // Style-bible §1 authentic 1980s light industrial slate-grey office typewriter enamel (#7D8488)
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x7d8488, roughness: 0.42, metalness: 0.24 });
  const twDarkTrimMat = new THREE.MeshStandardMaterial({ color: 0x2e3336, roughness: 0.50, metalness: 0.25 });
  const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xebe4d4, roughness: 0.25 });
  const keyMat = new THREE.MeshStandardMaterial({ color: 0xded8c8, roughness: 0.44 });
  const keyPlatenMat = new THREE.MeshStandardMaterial({ color: 0x202224, roughness: 0.48 });
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

  const root = new THREE.Group();
  scene.add(root);

  const wall = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 }));
  wall.position.set(0, 2.2, -1.5);
  root.add(wall);

  // 1980s Austin office venetian-blind window on far-left wall + office chair-rail trim!
  const austinWin = buildArchivalWindow({
    width: 1.05,
    height: 1.08,
    cols: 2,
    rows: 2,
    frameColor: 0x5c4734,
    topSky: '#c7d3d9',
    bottomSky: '#e8dec5',
    blinds: true,
  });
  austinWin.position.set(-1.62, 1.46, -1.46);
  austinWin.userData.disposableTextures.forEach(track);
  root.add(austinWin);
  const officeRail = new THREE.Mesh(new THREE.BoxGeometry(10, 0.045, 0.04), woodMat);
  officeRail.position.set(0, 0.96, -1.47);
  root.add(officeRail);

  // Vintage 1980s Austin office corkboard behind desk collecting pinned red EXCEPTION cards!
  // Positioned mathematically below #hud-top safe ceiling (top y=1.57 <= 1.63 at z=-1.44 -> 0 cropping, 0 HUD overlap, I-0051!)
  const boardGroup = new THREE.Group();
  boardGroup.position.set(0.06, 1.18, -1.44);
  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.78, 0.04), woodMat);
  boardGroup.add(boardFrame);
  const corkFace = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 0.68), new THREE.MeshStandardMaterial({ map: corkTex, roughness: 0.94 }));
  corkFace.position.z = 0.025;
  boardGroup.add(corkFace);
  // Pre-pinned Q-019 anchor note on left of corkboard (well inside lower-safe frame)
  const q19Wall = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.26), new THREE.MeshStandardMaterial({ map: q19Tex, roughness: 0.9 }));
  q19Wall.position.set(-0.62, 0.13, 0.032);
  q19Wall.rotation.z = 0.03;
  boardGroup.add(q19Wall);
  root.add(boardGroup);

  // Soft diagonal venetian-blind afternoon sunlight projection slats across back wall & desktop (breaks flat beige, I-0071!)
  const blindBeamC = document.createElement('canvas');
  blindBeamC.width = 256; blindBeamC.height = 256;
  const bbCtx = blindBeamC.getContext('2d');
  bbCtx.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) {
    const y = 18 + i * 28;
    const g = bbCtx.createLinearGradient(0, y, 256, y + 18);
    g.addColorStop(0, 'rgba(255, 232, 186, 0.24)');
    g.addColorStop(0.7, 'rgba(255, 232, 186, 0.14)');
    g.addColorStop(1, 'rgba(255, 232, 186, 0.0)');
    bbCtx.fillStyle = g;
    bbCtx.fillRect(0, y, 256, 13);
  }
  const blindBeamTex = track(new THREE.CanvasTexture(blindBeamC));
  const wallSlats = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 1.45),
    new THREE.MeshBasicMaterial({ map: blindBeamTex, transparent: true, depthWrite: false })
  );
  wallSlats.position.set(-0.55, 1.32, -1.48);
  wallSlats.rotation.z = -0.14;
  root.add(wallSlats);

  // 1980s Austin Formica laminate office desk with charcoal bumper edge trim!
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.08, 1.38),
    [deskEdgeMat, deskEdgeMat, laminateMat, deskEdgeMat, deskEdgeMat, deskEdgeMat]
  );
  desk.position.set(0, 0.78, 0.05);
  desk.receiveShadow = true;
  root.add(desk);
  const deskSlats = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 1.05),
    new THREE.MeshBasicMaterial({ map: blindBeamTex, transparent: true, depthWrite: false })
  );
  deskSlats.rotation.x = -Math.PI / 2;
  deskSlats.rotation.z = 0.24;
  deskSlats.position.set(-0.45, 0.822, 0.12);
  root.add(deskSlats);

  // Ceramic Coffee Mug (s6.coffee_cup — direct visual rhyme with S2 + tips over on 'tilt' rule!)
  const cupGroup = new THREE.Group();
  cupGroup.position.set(-0.64, 0.82, 0.22);
  addAoPlane(root, aoTex, -0.64, 0.82, 0.22, 0.24, 0.24, 0.82);
  const mugPivot = new THREE.Group();
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.11, 24), ceramicMat);
  mug.position.y = 0.055;
  mug.castShadow = true;
  mugPivot.add(mug);
  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.009, 10, 18, Math.PI * 1.2), ceramicMat);
  mugHandle.position.set(0.055, 0.058, 0);
  mugHandle.rotation.z = -Math.PI * 0.6;
  mugPivot.add(mugHandle);
  const brew = new THREE.Mesh(new THREE.CircleGeometry(0.05, 18), new THREE.MeshStandardMaterial({ color: 0x2a180e, roughness: 0.2 }));
  brew.rotation.x = -Math.PI / 2;
  brew.position.y = 0.104;
  mugPivot.add(brew);
  cupGroup.add(mugPivot);
  const cupHit = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.20, 12), hitMat);
  cupHit.position.y = 0.08;
  cupGroup.add(cupHit);
  root.add(cupGroup);
  runtime.registerObject('s6.coffee_cup', cupGroup, S6_META);

  // Organic multi-lobe glossy dark coffee spill (appears when 'tilt' rule triggers — zero uniform geometric circle!)
  const spillRing = new THREE.Group();
  spillRing.position.set(-0.77, 0.823, 0.25);
  const spillMat = new THREE.MeshStandardMaterial({ color: 0x2c160b, roughness: 0.08, metalness: 0.14, transparent: true, opacity: 0.88 });
  for (const [sx, sz, rx, rz, ry] of [
    [0, 0, 0.105, 0.082, 0.2],
    [-0.065, 0.032, 0.068, 0.048, -0.4],
    [0.055, -0.028, 0.056, 0.042, 0.6],
    [-0.035, -0.055, 0.045, 0.032, 0.15],
  ]) {
    const lobe = new THREE.Mesh(new THREE.CircleGeometry(1, 20), spillMat);
    lobe.rotation.x = -Math.PI / 2;
    lobe.rotation.z = ry;
    lobe.scale.set(rx, rz, 1);
    lobe.position.set(sx, 0, sz);
    spillRing.add(lobe);
  }
  spillRing.visible = false;
  root.add(spillRing);

  // === PHYSICAL 3D COUNTEREXAMPLE PROPS (each rule materializes a comical physical counterexample!) ===
  const counterProps = new THREE.Group();
  root.add(counterProps);

  // 1. Clear Translucent Iced Coffee Glass + Dark Amber Brew + Ice Cubes + Striped Straw + Grounded AO Shadow!
  const icedGlass = new THREE.Group();
  icedGlass.position.set(-0.88, 0.82, 0.02);
  addAoPlane(icedGlass, aoTex, 0, 0, 0, 0.22, 0.22, 0.86);
  const icedBrew = new THREE.Mesh(
    new THREE.CylinderGeometry(0.041, 0.033, 0.118, 22),
    new THREE.MeshStandardMaterial({ color: 0x3b2112, roughness: 0.14 })
  );
  icedBrew.position.y = 0.062;
  icedGlass.add(icedBrew);
  const glassMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.038, 0.162, 24),
    new THREE.MeshStandardMaterial({ color: 0xdce8ec, roughness: 0.12, metalness: 0.08, transparent: true, opacity: 0.34 })
  );
  glassMesh.position.y = 0.082;
  glassMesh.castShadow = true;
  icedGlass.add(glassMesh);
  const glassRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.048, 0.003, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0xeef6fa, roughness: 0.15, transparent: true, opacity: 0.65 })
  );
  glassRim.rotation.x = Math.PI / 2;
  glassRim.position.y = 0.162;
  icedGlass.add(glassRim);
  const iceMat = new THREE.MeshStandardMaterial({ color: 0xe6f6fc, roughness: 0.12, transparent: true, opacity: 0.78 });
  for (const [ix, iy, iz] of [[-0.015, 0.124, 0.01], [0.016, 0.132, -0.01], [0, 0.114, 0.014]]) {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.023, 0.023, 0.023), iceMat);
    cube.position.set(ix, iy, iz);
    cube.rotation.set(0.4, 0.5, 0.3);
    icedGlass.add(cube);
  }
  const straw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.005, 0.005, 0.22, 10),
    new THREE.MeshStandardMaterial({ color: 0xb8382c, roughness: 0.4 })
  );
  straw.position.set(0.018, 0.14, 0);
  straw.rotation.z = -0.22;
  icedGlass.add(straw);
  icedGlass.visible = false;
  counterProps.add(icedGlass);

  // 2. Authentic 1980s Handleless White Styrofoam Office Cup + Grounded AO Shadow!
  const paperCup = new THREE.Group();
  paperCup.position.set(-0.56, 0.82, -0.10);
  addAoPlane(paperCup, aoTex, 0, 0, 0, 0.20, 0.20, 0.86);
  const foamMat = new THREE.MeshStandardMaterial({ color: 0xf0ede6, roughness: 0.88 });
  const pBody = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.032, 0.115, 20), foamMat);
  pBody.position.y = 0.058;
  pBody.castShadow = true;
  paperCup.add(pBody);
  const pRim = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.0045, 8, 22), foamMat);
  pRim.rotation.x = Math.PI / 2;
  pRim.position.y = 0.115;
  paperCup.add(pRim);
  const pBrew = new THREE.Mesh(new THREE.CircleGeometry(0.041, 18), new THREE.MeshStandardMaterial({ color: 0x2c190e, roughness: 0.18 }));
  pBrew.rotation.x = -Math.PI / 2;
  pBrew.position.y = 0.104;
  paperCup.add(pBrew);
  paperCup.visible = false;
  counterProps.add(paperCup);

  // 3. Overturned Empty Mug ('liquid' counterexample!)
  const emptyMug = new THREE.Group();
  emptyMug.position.set(-0.84, 0.82, 0.36);
  const eBody = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.095, 20), ceramicMat);
  eBody.position.y = 0.048;
  eBody.castShadow = true;
  emptyMug.add(eBody);
  emptyMug.visible = false;
  counterProps.add(emptyMug);

  // 4. Travel Thermos ('table' counterexample!)
  const thermos = new THREE.Group();
  thermos.position.set(-0.74, 0.82, -0.22);
  const thBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.21, 20),
    new THREE.MeshStandardMaterial({ color: 0x4b6375, roughness: 0.35, metalness: 0.6 })
  );
  thBody.position.y = 0.105;
  thBody.castShadow = true;
  thermos.add(thBody);
  const thCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.044, 0.045, 20),
    new THREE.MeshStandardMaterial({ color: 0x242628, roughness: 0.5 })
  );
  thCap.position.y = 0.225;
  thermos.add(thCap);
  thermos.visible = false;
  counterProps.add(thermos);

  // 5. Tiny Espresso Cup & Spoon ('sip' counterexample!)
  const espresso = new THREE.Group();
  espresso.position.set(-0.46, 0.82, 0.36);
  const esCup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.055, 16), ceramicMat);
  esCup.position.y = 0.028;
  espresso.add(esCup);
  espresso.visible = false;
  counterProps.add(espresso);

  // Authentic 1980s Sculpted Slate-Grey Electric Office Typewriter (s6.typewriter — 2-tier chassis, cream sculpted keys, platen knobs & bail!)
  const twGroup = new THREE.Group();
  twGroup.position.set(-0.04, 0.82, 0.08);
  addAoPlane(root, aoTex, -0.04, 0.82, 0.08, 0.70, 0.58, 0.88);
  const twPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.022, 0.44), twDarkTrimMat);
  twPlinth.position.y = 0.011;
  twGroup.add(twPlinth);
  // Lower front keyboard tray housing
  const twBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.072, 0.42), bodyMat);
  twBase.position.set(0, 0.058, 0.01);
  twBase.castShadow = true;
  twGroup.add(twBase);
  // Upper sculpted rear ribbon-cover cowl
  const twCowl = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.082, 0.22), bodyMat);
  twCowl.position.set(0, 0.118, -0.09);
  twCowl.castShadow = true;
  twGroup.add(twCowl);
  // Recessed dark keyboard well framing the light cream sculpted keys!
  const keyWell = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.016, 0.185), twDarkTrimMat);
  keyWell.position.set(0, 0.094, 0.105);
  keyWell.rotation.x = 0.12;
  twGroup.add(keyWell);
  // Chrome brand strip on front bezel
  const chromeLeverMat = new THREE.MeshStandardMaterial({ color: 0xd0d6d9, roughness: 0.25, metalness: 0.85 });
  const brandBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.014, 0.010), chromeLeverMat);
  brandBar.position.set(0, 0.145, 0.022);
  twGroup.add(brandBar);

  const carriageGroup = new THREE.Group();
  const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.54, 18), keyPlatenMat);
  roller.rotation.z = Math.PI / 2;
  roller.position.set(0, 0.175, -0.11);
  carriageGroup.add(roller);
  // Twin black knurled side platen knobs on left & right ends of roller!
  for (const kx of [-0.30, 0.30]) {
    const pKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.034, 16), keyPlatenMat);
    pKnob.rotation.z = Math.PI / 2;
    pKnob.position.set(kx, 0.175, -0.11);
    carriageGroup.add(pKnob);
  }
  // Chrome paper bail rod + carriage return lever
  const paperBail = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.44, 10), chromeLeverMat);
  paperBail.rotation.z = Math.PI / 2;
  paperBail.position.set(0, 0.214, -0.088);
  carriageGroup.add(paperBail);
  const retLever = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.016), chromeLeverMat);
  retLever.position.set(-0.29, 0.218, -0.055);
  retLever.rotation.y = 0.28;
  carriageGroup.add(retLever);
  addBraidedCable(root, [
    [-0.04, 0.85, -0.14],
    [0.02, 0.828, -0.44],
    [0.05, 0.828, -0.632],
    [0.06, 0.805, -0.668],
    [0.06, 0.42, -0.678],
  ], 0.008, 0x262523);
  const paper = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.006), new THREE.MeshStandardMaterial({ map: q20Tex, roughness: 0.9 }));
  paper.position.set(0, 0.295, -0.125);
  paper.rotation.x = -0.16;
  carriageGroup.add(paper);
  twGroup.add(carriageGroup);
  // 4 dense staggered rows of sculpted 1980s IBM-Selectric-style charcoal beveled keycaps + wide spacebar!
  const darkKeyMat = new THREE.MeshStandardMaterial({ color: 0x2a2e32, roughness: 0.46 });
  const keyLegendMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.65 });
  const keyRows = ['1234567890-', 'QWERTYUIOP', 'ASDFGHJKL;', 'ZXCVBNM,.'];
  for (let r = 0; r < 4; r++) {
    const rowStr = keyRows[r];
    const xStart = -0.205 + r * 0.011;
    for (let col = 0; col < rowStr.length; col++) {
      const k = new THREE.Mesh(new THREE.BoxGeometry(0.029, 0.016, 0.026), darkKeyMat);
      k.position.set(xStart + col * 0.039, 0.118 - r * 0.009, 0.030 + r * 0.034);
      const legend = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.002, 0.009), keyLegendMat);
      legend.position.y = 0.0085;
      k.add(legend);
      twGroup.add(k);
    }
  }
  const spacebar = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.015, 0.024), darkKeyMat);
  spacebar.position.set(0, 0.082, 0.168);
  twGroup.add(spacebar);
  // Generous unified invisible click pad covering keys, chassis, platen & paper so clicking typewriter never misses!
  const twHit = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.42, 0.50), hitMat);
  twHit.position.set(0, 0.21, -0.01);
  twGroup.add(twHit);
  root.add(twGroup);
  runtime.registerObject('s6.typewriter', twGroup, { era: '1985', provenance: 'adaptation' });

  // Growing 3D Pile of Rule & Counterexample Cards (s6.rule_cards_pile)
  const pileGroup = new THREE.Group();
  pileGroup.position.set(0.58, 0.82, 0.06);
  addAoPlane(root, aoTex, 0.58, 0.82, 0.06, 0.72, 0.60, 0.82);
  const baseCard = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.23), new THREE.MeshStandardMaterial({ map: q19Tex, roughness: 0.9 }));
  baseCard.position.set(0, 0.008, 0);
  baseCard.castShadow = true;
  pileGroup.add(baseCard);
  root.add(pileGroup);
  runtime.registerObject('s6.rule_cards_pile', pileGroup, S6_META);

  camera.fov = 44;
  camera.updateProjectionMatrix();
  camera.position.set(-0.02, 1.56, 1.72);
  camera.lookAt(0.02, 1.00, -0.08);

  const savedS6 = !runtime.isCapture ? runtime.world?.getSceneSnapshot('S6') : null;
  const typedKeys = new Set();
  const flyingCards = [];
  const fallingProps = [];
  let counterCount = 0;
  const carriageSpring = new DampedSpring1D({ value: 0, target: 0, stiffness: 260, damping: 18, mass: 0.35 });
  const cupTiltSpring = new DampedSpring1D({ value: 0, target: 0, stiffness: 95, damping: 11, mass: 0.45 });
  let spillScale = 0.15;
  let lastCounterNote = savedS6?.lastCounterNote || '点击咖啡杯/打字机或按数字键，手写一条“喝咖啡”常识规则，看 3D 桌面瞬间冒出什么反例！';

  function persistS6() {
    if (runtime.isCapture || !runtime.world) return;
    runtime.world.saveSceneSnapshot('S6', {
      typedKeys: Array.from(typedKeys),
      lastCounterNote,
    });
  }

  function dropCounterProp(mesh, restitution = 0.28, instant = false) {
    mesh.visible = true;
    if (instant || runtime.isCapture || runtime.shell?.settings?.reducedMotion) {
      mesh.position.y = 0.82;
      return;
    }
    const body = new FallingRigidBody({ y: 1.24, vy: -0.35, floorY: 0.82, gravity: 9.81, restitution });
    mesh.position.y = body.y;
    fallingProps.push({ mesh, body });
  }

  function spawnDeckCard(title, sub, lines, isCounter, delayIdx = 0) {
    const tex = track(createCardTexture({
      title,
      subtitle: sub,
      lines,
      bg: isCounter ? '#ebd0c4' : '#ece2ca',
      accent: isCounter ? '#943026' : '#355061',
      width: 384,
      height: 256,
    }));
    const idx = pileGroup.children.length;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.010, 0.21),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })
    );
    const spreadX = ((idx % 3) - 1) * 0.09;
    const spreadZ = (((idx * 7) % 5) - 2) * 0.055;
    const targetPos = new THREE.Vector3(spreadX, 0.014 + idx * 0.017, spreadZ);
    mesh.rotation.y = ((idx * 37) % 100 - 50) * 0.009;
    mesh.castShadow = true;
    pileGroup.add(mesh);
    runtime.artStyles?.styleSubtree?.(mesh);

    if (runtime.isCapture || runtime.shell?.settings?.reducedMotion) {
      mesh.position.copy(targetPos);
    } else {
      // Launch physically out of the typewriter carriage onto the overflowing desk pile (disable raycast mid-flight!)
      const startPos = new THREE.Vector3(-0.62, 0.34, -0.06);
      mesh.position.copy(startPos);
      const origRaycast = mesh.raycast;
      mesh.raycast = () => {};
      flyingCards.push({ mesh, origRaycast, start: startPos, end: targetPos, t: -delayIdx * 0.16 });
    }

    // Also pin select counterexample cards onto the corkboard behind the desk so the wall visibly floods red!
    // I-0057: Place #9 cleanly in the open cork area under CYC RULE #0001 (x=-0.62, y=-0.16) -> 0 overlap with typewriter card!
    if (isCounter && counterCount <= 12) {
      let px;
      let py;
      if (counterCount === 9) {
        px = -0.62;
        py = -0.16;
      } else {
        const col = (counterCount - 1) % 4;
        const row = Math.floor((counterCount - 1) / 4);
        px = -0.18 + col * 0.31;
        py = 0.21 - row * 0.195;
      }
      const pinCard = new THREE.Mesh(
        new THREE.PlaneGeometry(0.28, 0.17),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })
      );
      pinCard.position.set(px, py, 0.035 + counterCount * 0.001);
      pinCard.rotation.z = ((counterCount * 19) % 10 - 5) * 0.018;
      boardGroup.add(pinCard);
      runtime.artStyles?.styleSubtree?.(pinCard);
      const tack = new THREE.Mesh(
        new THREE.SphereGeometry(0.010, 8, 6),
        new THREE.MeshStandardMaterial({ color: 0xc23b2b, roughness: 0.35 })
      );
      tack.position.set(px, py + 0.068, 0.044 + counterCount * 0.001);
      boardGroup.add(tack);
      runtime.artStyles?.styleSubtree?.(tack);
    }
  }

  function updateHud() {
    const done = typedKeys.size >= 3;
    setHudContent({
      badge: 'S6 · 【另一条路 · 1980s 中期奥斯汀 Cyc】符号主义常识规则海',
      subtitle: done
        ? `仅写 ${typedKeys.size} 条“喝咖啡”规则，桌台与软木墙已堆满冰咖啡、无把手纸杯与 ${counterCount} 张红色反例卡——按 [Enter] 切回 1960 年代末康奈尔（S7）。`
        : '【时间旁支 · 1980s 奥斯汀 Cyc】点击咖啡杯/打字机或按 1–6 手写“喝咖啡”常识规则（先写满 3 条体验反例雪崩）。',
      status: `${lastCounterNote} | 已写规则 ${typedKeys.size}/3（总6）· 反例雪崩 ${counterCount} 张`,
      buttons: [
        ...CYC_RULES.map((r) => ({
          act: `rule_${r.key}`,
          label: `${r.label}${typedKeys.has(r.key) ? ' ✓' : ''}`,
          cls: !typedKeys.has(r.key) && !done ? 'wb-primary' : '',
          disabled: typedKeys.has(r.key),
        })),
        ...(done ? [{ act: 'goto_s7', label: '[Enter] 切回 1960 年代末康奈尔（S7）→', cls: 'wb-accent' }] : []),
      ],
    });
  }

  function typeRule(ruleKey, { hydrate = false } = {}) {
    hideHoverTooltip();
    const rule = CYC_RULES.find((r) => r.key === ruleKey);
    if (!rule) return { ok: false };
    if (typedKeys.has(ruleKey)) {
      lastCounterNote = '该条规则已在卡架上，请选另一条常识规则键。';
      updateHud();
      return { ok: false, reason: 'duplicate' };
    }
    typedKeys.add(ruleKey);
    if (!hydrate) {
      carriageSpring.impulse(2.2);
      runtime.audio.play('typewriter_clack');
      runtime.world?.dispatch('s6.type_rule', { rule_key: ruleKey, counters_added: rule.counters.length });
    }

    // Trigger physical 3D counterexample prop with FallingRigidBody gravity + bounce restitution!
    if (ruleKey === 'hot') dropCounterProp(icedGlass, 0.24, hydrate);
    else if (ruleKey === 'handle') dropCounterProp(paperCup, 0.34, hydrate);
    else if (ruleKey === 'tilt') {
      cupTiltSpring.target = 0.72;
      if (hydrate || runtime.isCapture) {
        cupTiltSpring.snap(0.72);
        mugPivot.rotation.z = 0.72;
        spillScale = 1.0;
      } else {
        cupTiltSpring.impulse(2.8);
        spillScale = 0.20;
      }
      spillRing.scale.set(spillScale, 1, spillScale);
      spillRing.visible = true;
    } else if (ruleKey === 'liquid') dropCounterProp(emptyMug, 0.26, hydrate);
    else if (ruleKey === 'table') dropCounterProp(thermos, 0.22, hydrate);
    else if (ruleKey === 'sip') dropCounterProp(espresso, 0.30, hydrate);

    const prevCapture = runtime.isCapture;
    if (hydrate) runtime.isCapture = true;
    spawnDeckCard(rule.cardTitle, `CYC ENTRY #${typedKeys.size + 2}`, ['Hand-coded rule accepted...'], false, 0);
    rule.counters.forEach((cLine, i) => {
      counterCount += 1;
      spawnDeckCard(`EXCEPTION #${counterCount}`, `Breaks: ${rule.cardTitle}`, [cLine], true, i + 1);
      if (!hydrate && i === 0) runtime.audio.play('paper_slide');
    });
    if (hydrate) runtime.isCapture = prevCapture;

    if (!hydrate) {
      lastCounterNote = `${rule.propDesc}（引爆 ${rule.counters.length} 条反例）`;
      if (typedKeys.size >= 3) {
        runtime.emit('signal', { signal: 's6_rule_explosion_experienced', rules: typedKeys.size, counters: counterCount });
        runtime.shell?.markCompleted('S6', { rulesTyped: typedKeys.size, counters: counterCount });
      }
      persistS6();
      updateHud();
    }
    return { ok: true, rules: typedKeys.size, counters: counterCount };
  }

  // Hydrate persisted Austin Cyc desk state (all typed rules, spilled mug & counterexample props) on Tab revisit!
  if (savedS6?.typedKeys?.length) {
    for (const k of savedS6.typedKeys) typeRule(k, { hydrate: true });
    lastCounterNote = savedS6.lastCounterNote || lastCounterNote;
  }

  const wbEl = document.getElementById('workbench-bar');
  function onUiClick(e) {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.getAttribute('data-act');
    if (act.startsWith('rule_')) typeRule(act.slice(5));
    else if (act === 'goto_s7') runtime.shell?.gotoScene('S7');
  }
  if (wbEl) wbEl.addEventListener('click', onUiClick);

  updateHud();
  renderer.render(scene, camera);

  return {
    initialBeat: 's6.b01',
    gotoBeat() {
      if (typedKeys.size === 0 && runtime.isCapture) {
        typeRule('hot');
        typeRule('handle');
        typeRule('tilt');
        cupTiltSpring.snap(0.72);
        mugPivot.rotation.z = 0.72;
        spillScale = 1.0;
        spillRing.scale.set(1, 1, 1);
      }
      updateHud();
      renderer.render(scene, camera);
    },
    onObjectClick(semanticId) {
      if (semanticId === 's6.typewriter' || semanticId === 's6.coffee_cup' || semanticId === 's6.rule_cards_pile') {
        const next = CYC_RULES.find((r) => !typedKeys.has(r.key));
        if (next) {
          typeRule(next.key);
        } else {
          lastCounterNote = '全部 6 条“喝咖啡”规则与反例已填满桌台！可按 [Enter] 或点底部按钮返回 1960 年代末康奈尔（S7）。';
          updateHud();
        }
      }
    },
    onObjectHover(semanticId, _hit, ev) {
      renderer.domElement.style.cursor = semanticId ? 'pointer' : 'default';
      if (semanticId === 's6.typewriter') updateHoverTooltip('奥斯汀打字机（点击敲入下一条“喝咖啡”常识规则，看反例雪崩）', ev);
      else if (semanticId === 's6.coffee_cup') updateHoverTooltip('一杯普通咖啡（点击试写一条关于它的逻辑规则，看桌台如何打脸）', ev);
      else if (semanticId === 's6.rule_cards_pile') updateHoverTooltip(`已堆积 ${pileGroup.children.length} 张规则与红色反例卡`, ev);
      else hideHoverTooltip();
    },
    onKeyDown(e) {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < CYC_RULES.length) {
        typeRule(CYC_RULES[idx].key);
      } else if (e.key === 'Enter' && typedKeys.size < 3) {
        e.preventDefault();
        lastCounterNote = `再敲入 ${3 - typedKeys.size} 条“喝咖啡”常识规则体验反例雪崩，即可按 [Enter] 返回 1960 年代末康奈尔（S7）！`;
        updateHud();
      }
    },
    doAction(action) {
      if (action?.type === 'type_rule') return typeRule(action.key || 'hot');
      return { ok: false };
    },
    update(dt) {
      carriageGroup.position.x = Math.max(-0.10, Math.min(0.10, carriageSpring.step(dt)));
      mugPivot.rotation.z = Math.max(0, Math.min(0.95, cupTiltSpring.step(dt)));
      if (spillRing.visible && spillScale < 1.0) {
        spillScale = Math.min(1.0, spillScale + dt * 1.45);
        spillRing.scale.set(spillScale, 1, spillScale);
      }
      // Step gravity + restitution bounce physics for freshly dropped 3D counterexample props!
      for (let i = fallingProps.length - 1; i >= 0; i--) {
        const fp = fallingProps[i];
        const st = fp.body.step(dt);
        fp.mesh.position.y = st.y;
        if (st.resting) fallingProps.splice(i, 1);
      }

      for (let i = flyingCards.length - 1; i >= 0; i--) {
        const fc = flyingCards[i];
        fc.t += dt * 3.4;
        if (fc.t <= 0) continue;
        const p = Math.min(1, fc.t);
        fc.mesh.position.lerpVectors(fc.start, fc.end, p);
        fc.mesh.position.y += Math.sin(p * Math.PI) * 0.24;
        if (p >= 1) {
          if (fc.origRaycast) fc.mesh.raycast = fc.origRaycast;
          flyingCards.splice(i, 1);
        }
      }
    },
    getState() {
      const topWorld = new THREE.Vector3(boardGroup.position.x, boardGroup.position.y + 0.39, boardGroup.position.z + 0.02);
      topWorld.project(camera);
      const h = renderer.domElement.clientHeight || window.innerHeight || 900;
      const corkboardTopPx = Math.round((-topWorld.y * 0.5 + 0.5) * h);
      return {
        beat: 's6.b01',
        rulesTyped: typedKeys.size,
        typedKeys: Array.from(typedKeys),
        mugSpilled: typedKeys.has('tilt'),
        counterCount,
        corkboardTopPx,
      };
    },
    dispose() {
      persistS6();
      if (wbEl) wbEl.removeEventListener('click', onUiClick);
      hideHoverTooltip();
      for (const d of disposables) d?.dispose?.();
    },
  };
}
