/**
 * app/src/chapter1/s2-coffee.js
 * S2: Late 1958 — Washington, D.C. Coffee Table Interview (Journalist POV).
 * Kinetic 3D Upgrade (I-0041):
 *  - Rosenblatt performs real articulated 3D gestures (leans toward silver pitcher, gestures on clipping,
 *    visibly spreads BOTH arms out in a shrug & shakes head when asked "What can it NOT do?")
 *  - Dec 1958 The New Yorker stays HIDDEN until Beat 2 askLimits(), then slides/drops physically onto the table
 *  - Clicking The New Yorker or Notebook physically opens a crisp 3D double-page spread with smooth camera close-up!
 */
import * as THREE from 'three';
import { DampedSpring1D, RotationalBody1D } from '../runtime/physics.js';
import {
  createWoodTexture,
  createPaperGrainTexture,
  createContactShadowTexture,
} from './materials.js';
import {
  addAoPlane,
  buildStylizedPerson,
  buildWainscotWall,
  buildArchivalWindow,
  createStudioEnvMap,
  createCardTexture,
  createDoublePageSpreadTexture,
  createNewspaperTexture,
  setHudContent,
  updateHoverTooltip,
  hideHoverTooltip,
} from './scene-kit.js';

export const S2_META = { era: '1958', provenance: 'book', pdf_page: 'p21-22' };

export function createS2CoffeeScene(runtime) {
  const { scene, camera, renderer } = runtime;
  const disposables = [];
  const track = (t) => { disposables.push(t); return t; };

  renderer.toneMappingExposure = 1.44;
  scene.background = new THREE.Color(0xd2c9b9);
  scene.fog = new THREE.Fog(0xd2c9b9, 7, 18);

  scene.add(new THREE.HemisphereLight(0xf8f1e4, 0x7a624a, 1.32));
  const sunKey = new THREE.DirectionalLight(0xffe1b4, 2.40);
  sunKey.position.set(-2.6, 3.8, 2.4);
  sunKey.castShadow = true;
  sunKey.shadow.mapSize.set(1024, 1024);
  scene.add(sunKey);
  const fillLight = new THREE.PointLight(0xffecc9, 4.2, 6.5, 1.25);
  fillLight.position.set(1.2, 1.9, 1.5);
  scene.add(fillLight);

  // Deep warm walnut bistro wood (#7D512F per style-bible §1) & aged hardwood café floor!
  const woodTex = track(createWoodTexture({ base: '#7d512f', streak: '#4b2d16', seed: 202 }));
  const floorWoodTex = track(createWoodTexture({ base: '#624833', streak: '#3e2c1d', seed: 209 }));
  const wallTex = track(createPaperGrainTexture({ base: '#cfc4af', grainStrength: 12 }));
  const clipTex = track(createNewspaperTexture({
    masthead: 'WASHINGTON PRESS · JULY 1958',
    date: 'MECHANICAL BRAIN?',
    headline: 'NAVY PERCEPTRON SPARKS DEBATE',
    sublines: [
      '"My colleague disapproves of all',
      'the loose talk one hears nowadays',
      'about mechanical brains ...',
      'But that is exactly what it is."',
    ],
  }));
  const nbClosedTex = track(createCardTexture({
    title: 'PRESS · WASHINGTON D.C. 1958',
    subtitle: 'REPORTER NOTEBOOK',
    lines: [
      'Interview Notes: Frank Rosenblatt',
      '',
      'Next question to ask:',
      'Q: What can the Perceptron NOT do?',
    ],
    bg: '#d9c8a8',
    ink: '#100d0a',
    subInk: '#261e16',
    accent: '#4a5c46',
  }));
  const nbOpenTex = track(createDoublePageSpreadTexture({
    leftTitle: 'PRESS · WASHINGTON 1958',
    leftSubtitle: 'INTERVIEW NOTES',
    leftLines: [
      'Subject: Frank Rosenblatt (29)',
      'Topic: Silver cream pitcher ->',
      'generalizing to unseen shapes.',
      '',
      'Asked: What can the Perceptron',
      'NOT do?',
    ],
    rightTitle: 'ROSENBLATT REPLIES',
    quote: 'Love. Hope. Despair. Human nature, in short.',
    rightLines: [
      'He spreads both hands open across',
      'the cafe table — candid about the',
      'limits even as he calls it a',
      'mechanical brain.',
    ],
    bg: '#f2e8d2',
    accent: '#486049',
  }));
  const nyCoverTex = track(createCardTexture({
    title: 'THE NEW YORKER',
    subtitle: 'DECEMBER 6, 1958',
    lines: [
      'A REPORTER AT LARGE:',
      '"RIVAL" — The Perceptron',
      '',
      'Price 25 cents · New York',
    ],
    bg: '#e9ddc2',
    accent: '#8c3426',
    width: 512,
    height: 600,
  }));
  const nySpreadTex = track(createDoublePageSpreadTexture({
    leftTitle: 'THE NEW YORKER',
    leftSubtitle: 'DECEMBER 6, 1958 · "RIVAL"',
    leftLines: [
      'The magazine hails Rosenblatt\'s',
      'Perceptron as the first serious',
      'rival to the human brain ever',
      'devised — a machine that learns',
      'without step-by-step code.',
    ],
    rightTitle: 'EXCERPT',
    quote: 'as if it saw, felt, and thought.',
    rightLines: [
      'Press hype reaches a fever pitch',
      'before the physical Mark I machine',
      'is even unveiled in Buffalo (1960).',
    ],
    bg: '#f4ebd8',
    accent: '#8c3426',
  }));
  const aoTex = track(createContactShadowTexture());

  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.42, metalness: 0.05 });
  // True polished sterling silver with procedural offline indoor PMREM studio reflections (I-0066!)
  const silverEnvRT = track(createStudioEnvMap(renderer));
  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xe6ebee,
    roughness: 0.16,
    metalness: 0.92,
    envMap: silverEnvRT.texture,
    envMapIntensity: 1.45,
  });
  const chinaMat = new THREE.MeshStandardMaterial({ color: 0xefe9da, roughness: 0.28, metalness: 0.05 });

  const root = new THREE.Group();
  scene.add(root);

  // Textured warm walnut parquet floor beneath café bistro table (eliminates flat grey-white floor corners!)
  const cafeFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 10),
    new THREE.MeshStandardMaterial({ map: floorWoodTex, roughness: 0.72 })
  );
  cafeFloor.rotation.x = -Math.PI / 2;
  cafeFloor.receiveShadow = true;
  root.add(cafeFloor);

  // 1958 Washington Café Booth: walnut wainscoted dado wall, daylight-gradient street window, vintage framed menu & brass pendant!
  const darkWalnutMat = new THREE.MeshStandardMaterial({ color: 0x5c3b20, roughness: 0.56 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xcfa047, roughness: 0.30, metalness: 0.80 });
  root.add(buildWainscotWall({ width: 9.2, height: 4.4, dadoHeight: 1.24, wallTex, woodMat: darkWalnutMat, z: -1.62 }));

  const cafeWin = buildArchivalWindow({ width: 1.48, height: 1.06, cols: 3, rows: 2, frameColor: 0x452d1b, topSky: '#6d8ca6', bottomSky: '#b7c7cf' });
  cafeWin.position.set(-1.38, 1.88, -1.60);
  cafeWin.userData.disposableTextures.forEach(track);
  root.add(cafeWin);

  // Framed Washington café wall menu (EST. 1954 — zero bare 1958 signpost, positioned cleanly between dado & top-right HUD!)
  const menuTex = track(createCardTexture({
    title: 'WASHINGTON CAFÉ',
    subtitle: 'EST. 1954 · COFFEE & CREAM',
    lines: ['Black Coffee ............ 15¢', 'Cream Pitcher ........... 05¢', 'Morning Pie ............. 25¢'],
    bg: '#e8dcc0',
    accent: '#6d3927',
    width: 384,
    height: 256,
  }));
  const frameShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.40),
    new THREE.MeshBasicMaterial({ color: 0x261a10, transparent: true, opacity: 0.28, depthWrite: false })
  );
  frameShadow.position.set(1.06, 1.43, -1.608);
  root.add(frameShadow);
  const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.36, 0.03), darkWalnutMat);
  frameOuter.position.set(1.04, 1.45, -1.59);
  root.add(frameOuter);
  const frameFace = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 0.29), new THREE.MeshStandardMaterial({ map: menuTex, roughness: 0.82 }));
  frameFace.position.set(1.04, 1.45, -1.572);
  root.add(frameFace);

  // Cool Washington morning window daylight rim from left window contrasting with warm 2800K bistro pendant!
  const windowRim = new THREE.PointLight(0xcbe2f8, 2.3, 4.6, 1.35);
  windowRim.position.set(-1.55, 1.72, -0.55);
  scene.add(windowRim);

  // Overhead warm brass frosted-glass café pendant casting cozy 2800K pool on round bistro table & silver pitcher
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.9, 8), darkWalnutMat);
  cord.position.set(0, 2.38, 0.02);
  root.add(cord);
  const pendantCap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.10, 24), brassMat);
  pendantCap.position.set(0, 1.94, 0.02);
  root.add(pendantCap);
  const pendantGlobe = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 18, 14),
    new THREE.MeshStandardMaterial({ color: 0xfff0cc, emissive: 0xffc872, emissiveIntensity: 0.72, roughness: 0.25 })
  );
  pendantGlobe.position.set(0, 1.86, 0.02);
  root.add(pendantGlobe);
  const cafePool = new THREE.PointLight(0xffd28e, 1.95, 3.6, 1.5);
  cafePool.position.set(0, 1.78, 0.08);
  scene.add(cafePool);
  // Crisp overhead highlight glint specifically bringing out the polished silver creamer luster
  const silverGlint = new THREE.PointLight(0xffffff, 1.15, 1.6, 1.65);
  silverGlint.position.set(-0.24, 1.28, 0.34);
  scene.add(silverGlint);

  // Authentic 1958 Washington Café ROUND Walnut Bistro Table + turned pedestal column (breaks rectangular-desk sameness!)
  const table = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.056, 40), woodMat);
  table.position.set(0, 0.782, 0.08);
  table.receiveShadow = true;
  table.castShadow = true;
  root.add(table);
  const tableRim = new THREE.Mesh(new THREE.TorusGeometry(0.822, 0.014, 10, 40), darkWalnutMat);
  tableRim.rotation.x = Math.PI / 2;
  tableRim.position.set(0, 0.782, 0.08);
  root.add(tableRim);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.082, 0.72, 20), darkWalnutMat);
  pedestal.position.set(0, 0.40, 0.08);
  root.add(pedestal);
  const pedestalBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.05, 24), new THREE.MeshStandardMaterial({ color: 0x2b2824, roughness: 0.55, metalness: 0.45 }));
  pedestalBase.position.set(0, 0.025, 0.08);
  root.add(pedestalBase);

  // Cozy upholstered café booth chair back behind Frank Rosenblatt
  const boothBack = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.64, 0.08), new THREE.MeshStandardMaterial({ color: 0x623426, roughness: 0.82 }));
  boothBack.position.set(0.02, 0.82, -1.04);
  root.add(boothBack);

  // Articulated Frank Rosenblatt seated across round bistro table (p20: wavy dark hair, black-rimmed glasses, warm tweed suit)
  const rosenblatt = buildStylizedPerson({
    coatColor: 0x5b4a3a,
    shirtColor: 0xe8e0cf,
    tieColor: 0x3b2c22,
    hairColor: 0x241d17,
    glasses: true,
    bald: false,
    seated: true,
  });
  rosenblatt.position.set(0.02, 0.14, -0.82);
  // Rest Rosenblatt's tailored forearms forward naturally toward the café table edge
  rosenblatt.userData.rig.leftArmPivot.rotation.set(-0.46, 0, 0.10);
  rosenblatt.userData.rig.rightArmPivot.rotation.set(-0.46, 0, -0.10);
  root.add(rosenblatt);
  runtime.registerObject('s2.rosenblatt_figure', rosenblatt, S2_META);
  const rig = rosenblatt.userData.rig;

  // High-subdivision smooth spline Lathe-turned 3D Sterling Silver Cream Pitcher (zero polygonal facets, I-0066!)
  const pitcherCurve = new THREE.SplineCurve([
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.050, 0.002),
    new THREE.Vector2(0.044, 0.018),
    new THREE.Vector2(0.056, 0.044),
    new THREE.Vector2(0.068, 0.086),
    new THREE.Vector2(0.058, 0.126),
    new THREE.Vector2(0.051, 0.152),
    new THREE.Vector2(0.058, 0.174),
    new THREE.Vector2(0.050, 0.176),
    new THREE.Vector2(0.046, 0.152),
  ]);
  const pitcherPts = pitcherCurve.getPoints(32);
  const pitcherGroup = new THREE.Group();
  pitcherGroup.position.set(-0.22, 0.812, 0.06);
  addAoPlane(root, aoTex, -0.22, 0.812, 0.06, 0.24, 0.24, 0.82);
  const pitcherBody = new THREE.Mesh(new THREE.LatheGeometry(pitcherPts, 48), silverMat);
  pitcherBody.castShadow = true;
  pitcherGroup.add(pitcherBody);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.0075, 14, 28, Math.PI * 1.25), silverMat);
  handle.position.set(0.058, 0.105, 0);
  handle.rotation.z = -Math.PI * 0.62;
  pitcherGroup.add(handle);
  const spout = new THREE.Mesh(new THREE.ConeGeometry(0.020, 0.042, 20), silverMat);
  spout.rotation.z = Math.PI * 0.44;
  spout.position.set(-0.058, 0.158, 0);
  pitcherGroup.add(spout);
  // Warm fresh cream liquid inside pitcher mouth (eliminates dark brown shadow inside creamer, I-0069!)
  const creamFill = new THREE.Mesh(
    new THREE.CircleGeometry(0.046, 24),
    new THREE.MeshStandardMaterial({ color: 0xf4ecda, roughness: 0.24, metalness: 0.0 })
  );
  creamFill.rotation.x = -Math.PI / 2;
  creamFill.position.y = 0.152;
  pitcherGroup.add(creamFill);
  const s2HitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  const pitcherHit = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 12), s2HitMat);
  pitcherHit.position.y = 0.11;
  pitcherGroup.add(pitcherHit);
  root.add(pitcherGroup);
  runtime.registerObject('s2.silver_pitcher', pitcherGroup, S2_META);

  // Porcelain coffee cup & saucer
  const cupGroup = new THREE.Group();
  cupGroup.position.set(-0.48, 0.812, -0.06);
  addAoPlane(root, aoTex, -0.48, 0.812, -0.06, 0.22, 0.22, 0.78);
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.055, 0.014, 24), chinaMat);
  saucer.position.y = 0.007;
  cupGroup.add(saucer);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.038, 0.072, 24), chinaMat);
  cup.position.y = 0.048;
  cup.castShadow = true;
  cupGroup.add(cup);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.048, 20), new THREE.MeshStandardMaterial({ color: 0x2c1b12, roughness: 0.2 }));
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.078;
  cupGroup.add(coffee);
  root.add(cupGroup);
  runtime.registerObject('s2.coffee_cup', cupGroup, S2_META);

  // July 1958 newspaper clipping (6-face clean paper edges, slides forward when pushed!)
  const paperEdgeMat = new THREE.MeshStandardMaterial({ color: 0xd8ccb4, roughness: 0.94 });
  const clipTopMat = new THREE.MeshStandardMaterial({ map: clipTex, roughness: 0.98, metalness: 0.0 });
  const clipGroup = new THREE.Group();
  clipGroup.position.set(0.18, 0.816, 0.14);
  clipGroup.rotation.y = -0.14;
  const clipMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.003, 0.34),
    [paperEdgeMat, paperEdgeMat, clipTopMat, paperEdgeMat, paperEdgeMat, paperEdgeMat]
  );
  clipMesh.castShadow = true;
  clipGroup.add(clipMesh);
  root.add(clipGroup);
  runtime.registerObject('s2.july_clipping', clipGroup, S2_META);

  // Journalist notebook (realistic notepad thickness, 6-face clean edges, flips into 3D double-page spread when asked!)
  const nbMat = new THREE.MeshStandardMaterial({ map: nbClosedTex, roughness: 0.98, metalness: 0.0 });
  const nbGroup = new THREE.Group();
  nbGroup.position.set(-0.36, 0.816, 0.22);
  nbGroup.rotation.y = 0.14;
  const nbMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.30, 0.007, 0.22),
    [paperEdgeMat, paperEdgeMat, nbMat, paperEdgeMat, paperEdgeMat, paperEdgeMat]
  );
  nbMesh.castShadow = true;
  nbGroup.add(nbMesh);
  root.add(nbGroup);
  runtime.registerObject('s2.reporter_notebook', nbGroup, { era: '1958', provenance: 'adaptation' });

  // December 1958 The New Yorker issue (strictly hidden until askLimits() drops it onto the table, then opens as 3D spread!)
  const nyMat = new THREE.MeshStandardMaterial({ map: nyCoverTex, roughness: 0.86 });
  const nyGroup = new THREE.Group();
  nyGroup.position.set(0.48, 0.818, 0.12);
  nyGroup.rotation.y = -0.16;
  const nyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.014, 0.32), nyMat);
  nyMesh.castShadow = true;
  nyGroup.add(nyMesh);
  nyGroup.visible = false;
  root.add(nyGroup);
  runtime.registerObject('s2.new_yorker_issue', nyGroup, S2_META);

  const CAM_DEFAULT = { fov: 42, pos: [0.0, 1.52, 1.66], lookAt: [0.0, 0.96, -0.18] };
  const camPos = new THREE.Vector3(...CAM_DEFAULT.pos);
  const camLook = new THREE.Vector3(...CAM_DEFAULT.lookAt);
  const camPosT = camPos.clone();
  const camLookT = camLook.clone();
  let camFovT = CAM_DEFAULT.fov;

  camera.fov = CAM_DEFAULT.fov;
  camera.updateProjectionMatrix();
  camera.position.copy(camPos);
  camera.lookAt(camLook);

  const savedS2 = !runtime.isCapture ? runtime.world?.getSceneSnapshot('S2') : null;
  let beat = savedS2?.beat || 's2.b01';
  let pose = savedS2?.pose || 'neutral'; // neutral | pitcher | clipping | shrug | reading_ny
  const pitcherRotBody = new RotationalBody1D({ angle: savedS2?.pitcherAngle || 0, inertia: 0.035, viscousDrag: 0.085, coulombFriction: 0.10 });
  const pitcherLiftSpring = new DampedSpring1D({ value: 0.812, target: 0.812, stiffness: 120, damping: 16, mass: 0.34 });
  const clipSpring = new DampedSpring1D({ value: savedS2?.clippingPushed ? -0.14 : 0.14, target: savedS2?.clippingPushed ? -0.14 : 0.14, stiffness: 110, damping: 15, mass: 0.08 });
  const sloshSpring = new DampedSpring1D({ value: 0, target: 0, stiffness: 90, damping: 8, mass: 0.15 });
  let pitcherSpins = savedS2?.pitcherSpins || 0;
  let clippingPushed = Boolean(savedS2?.clippingPushed);
  let notebookAsked = Boolean(savedS2?.notebookAsked);
  let newYorkerRead = Boolean(savedS2?.newYorkerRead);
  let zoomedSpread = null; // null | 'notebook' | 'ny'
  let nyTargetPos = new THREE.Vector3(newYorkerRead ? 0.28 : 0.46, newYorkerRead ? 0.84 : 0.818, newYorkerRead ? 0.16 : 0.12);

  function persistS2() {
    if (runtime.isCapture || !runtime.world) return;
    runtime.world.saveSceneSnapshot('S2', {
      beat, pose, pitcherSpins, clippingPushed, notebookAsked, newYorkerRead,
      pitcherAngle: pitcherRotBody.angle,
    });
  }

  // Hydrate visual state on revisit!
  pitcherGroup.rotation.y = pitcherRotBody.angle;
  clipGroup.position.z = clipSpring.value;
  if (notebookAsked) {
    nbMat.map = nbOpenTex;
    nbMat.needsUpdate = true;
    nbMesh.scale.set(1.55, 1.0, 1.25);
    nyGroup.visible = true;
    nyGroup.position.copy(nyTargetPos);
  }
  if (newYorkerRead) {
    nyMat.map = nySpreadTex;
    nyMat.needsUpdate = true;
    nyMesh.scale.set(2.25, 1.0, 1.18);
  }

  const wbEl = document.getElementById('workbench-bar');

  function setCameraView(pos, look, fov = 42, instant = false) {
    camPosT.set(...pos);
    camLookT.set(...look);
    camFovT = fov;
    if (instant || runtime.isCapture || runtime.shell?.settings?.reducedMotion) {
      camPos.copy(camPosT);
      camLook.copy(camLookT);
      camera.fov = camFovT;
      camera.updateProjectionMatrix();
      camera.position.copy(camPos);
      camera.lookAt(camLook);
    }
  }

  function updateHud() {
    if (beat === 's2.b01') {
      const quoteNote = clippingPushed
        ? 'Rosenblatt 身体前倾回应：“My colleague disapproves of all the loose talk one hears nowadays about mechanical brains ... But that is exactly what it is.”'
        : pitcherSpins > 0
          ? '他倾身抬手示意小银奶壶：头一回见也能认出它是奶壶——感知机正想学会这种“泛化”。把 7 月剪报推给他看看。'
          : '1958 年下半年，华盛顿咖啡桌。你以记者身份对坐：先转动小银奶壶，再把 7 月剪报推给 Rosenblatt。';
      setHudContent({
        badge: 'S2 · 1958 下半年 · 华盛顿咖啡桌采访（1/2 银奶壶与机械大脑）',
        subtitle: quoteNote,
        status: `银奶壶已旋转 ${pitcherSpins} 次 | 剪报${clippingPushed ? '已推过桌' : '待推给 Rosenblatt'}`,
        buttons: [
          { act: 'spin_pitcher', label: '[1] 拿起并旋转小银奶壶', cls: pitcherSpins === 0 ? 'wb-primary' : '' },
          { act: 'push_clipping', label: '[2] 把 7 月剪报推给 Rosenblatt', cls: pitcherSpins > 0 && !clippingPushed ? 'wb-primary' : '' },
        ],
      });
    } else {
      const sub = newYorkerRead
        ? '翻开 1958 年 12 月《纽约客》：誉之为人类大脑的首个严肃对手——“as if it saw, felt, and thought.”'
        : notebookAsked
          ? 'Rosenblatt 摊开双手摇头：“Love. Hope. Despair. Human nature, in short.”——十二月，《纽约客》落上桌右。'
          : '点击桌左记者笔记本追问“感知机做不到什么？”，看他如何坦诚划出边界。';
      setHudContent({
        badge: 'S2 · 1958 年下半年 · 华盛顿咖啡桌（2/2 边界与十二月《纽约客》）',
        subtitle: sub,
        status: `追问边界：${notebookAsked ? '已摊手回答' : '待点桌左笔记本'} | 《纽约客》：${newYorkerRead ? '已翻开细读' : (notebookAsked ? '已落上桌右（点击翻开）' : '尚未落桌')}`,
        buttons: [
          { act: 'ask_limits', label: `[3] ${notebookAsked ? '看笔记本记录' : '点笔记本追问“做不到什么？”'}`, cls: !notebookAsked ? 'wb-primary' : '' },
          ...(notebookAsked ? [{ act: 'read_ny', label: `[4] ${zoomedSpread === 'ny' ? '退回咖啡桌' : '翻开 1958-12《纽约客》双页'}`, cls: !newYorkerRead ? 'wb-primary' : '' }] : []),
          ...(newYorkerRead ? [{ act: 'goto_s3', label: '[Enter] 前往 1960 布法罗 Mark I 实验室（S3）→', cls: 'wb-accent' }] : []),
        ],
      });
    }
  }

  function spinPitcher(impulse = 0.24) {
    hideHoverTooltip();
    zoomedSpread = null;
    pitcherSpins += 1;
    pitcherRotBody.applyAngularImpulse(impulse);
    if (runtime.isCapture) pitcherRotBody.angle += Math.PI * 0.72;
    pitcherLiftSpring.target = 0.868;
    pitcherLiftSpring.impulse(0.45);
    sloshSpring.impulse(impulse * 3.2);
    pose = 'pitcher';
    runtime.world?.dispatch('s2.spin_creamer', { angle_rad: pitcherRotBody.angle });
    setCameraView([-0.08, 1.46, 1.54], [-0.10, 0.98, -0.22], 40);
    runtime.audio.play('pitcher_clink');
    if (pitcherSpins > 0 && clippingPushed && beat === 's2.b01') {
      beat = 's2.b02';
      runtime.activeBeatId = 's2.b02';
      runtime.emit('signal', { signal: 's2_pitcher_and_clipping_explored' });
    }
    persistS2();
    updateHud();
    return { ok: true, pitcherSpins, angle: Number(pitcherRotBody.angle.toFixed(3)) };
  }

  function pushClipping() {
    hideHoverTooltip();
    zoomedSpread = null;
    clippingPushed = true;
    clipSpring.target = -0.14;
    pitcherLiftSpring.target = 0.812;
    pose = 'clipping';
    runtime.world?.dispatch('s2.push_clipping');
    setCameraView([0.04, 1.48, 1.62], [0.02, 1.00, -0.30], 41);
    runtime.audio.play('paper_slide');
    if (pitcherSpins === 0) pitcherSpins = 1;
    beat = 's2.b02';
    runtime.activeBeatId = 's2.b02';
    // NOTE: Strictly keep The New Yorker HIDDEN until askLimits() so timeline matches narration (I-0041)!
    runtime.emit('signal', { signal: 's2_pitcher_and_clipping_explored' });
    persistS2();
    updateHud();
    return { ok: true };
  }

  function askLimits() {
    hideHoverTooltip();
    if (!clippingPushed) {
      clippingPushed = true;
      clipSpring.target = -0.14;
      runtime.world?.dispatch('s2.push_clipping');
    }
    notebookAsked = true;
    beat = 's2.b02';
    runtime.activeBeatId = 's2.b02';
    pose = 'shrug'; // Rosenblatt physically spreads both arms open!
    pitcherLiftSpring.target = 0.812;
    runtime.world?.dispatch('s2.ask_limits');
    // Flip spiral notebook open into crisp 3D double-page spread
    nbMat.map = nbOpenTex;
    nbMat.needsUpdate = true;
    nbMesh.scale.set(1.55, 1.0, 1.25);
    // Drop The New Yorker onto right side of oak table NOW (exact narrative timing!)
    if (!nyGroup.visible) {
      nyGroup.visible = true;
      nyGroup.position.set(0.85, 1.04, 0.12);
      nyTargetPos.set(0.46, 0.818, 0.12);
    }
    zoomedSpread = 'notebook';
    // Frame both Rosenblatt's open-palm shrug AND the opened notebook + newly arrived New Yorker
    setCameraView([-0.04, 1.48, 1.64], [0.02, 1.02, -0.26], 42);
    runtime.audio.play('book_page');
    runtime.audio.play('paper_slide');
    persistS2();
    updateHud();
    return { ok: true };
  }

  function readNewYorker() {
    hideHoverTooltip();
    if (!notebookAsked) askLimits();
    if (zoomedSpread === 'ny') {
      zoomedSpread = null;
      setCameraView(CAM_DEFAULT.pos, CAM_DEFAULT.lookAt, CAM_DEFAULT.fov);
      updateHud();
      return { ok: true };
    }
    newYorkerRead = true;
    runtime.world?.dispatch('s2.open_new_yorker');
    nyGroup.visible = true;
    nyTargetPos.set(0.28, 0.84, 0.16);
    nyGroup.rotation.y = -0.06;
    nyMat.map = nySpreadTex;
    nyMat.needsUpdate = true;
    nyMesh.scale.set(2.25, 1.0, 1.18);
    pose = 'reading_ny';
    zoomedSpread = 'ny';
    // Tactile 3D overhead close-up straight onto the open New Yorker double-page magazine spread!
    setCameraView([0.28, 1.46, 0.50], [0.28, 0.84, 0.16], 34);
    runtime.audio.play('book_page');
    runtime.emit('signal', { signal: 's2_interview_concluded' });
    runtime.shell?.markCompleted('S2');
    persistS2();
    updateHud();
    return { ok: true };
  }

  function onUiClick(e) {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.getAttribute('data-act');
    if (act === 'spin_pitcher') spinPitcher();
    else if (act === 'push_clipping') pushClipping();
    else if (act === 'ask_limits') askLimits();
    else if (act === 'read_ny') readNewYorker();
    else if (act === 'goto_s3') runtime.shell?.gotoScene('S3');
  }
  if (wbEl) wbEl.addEventListener('click', onUiClick);

  updateHud();
  renderer.render(scene, camera);

  return {
    initialBeat: 's2.b01',
    gotoBeat(beatId) {
      beat = beatId === 's2.b02' ? 's2.b02' : 's2.b01';
      runtime.activeBeatId = beat;
      if (beat === 's2.b02') {
        clippingPushed = true;
        notebookAsked = true;
        clipSpring.snap(-0.14);
        clipGroup.position.z = -0.14;
        nyGroup.visible = true;
        nyGroup.position.copy(nyTargetPos);
        pose = 'shrug';
      } else {
        nyGroup.visible = false;
        pose = 'neutral';
      }
      setCameraView(CAM_DEFAULT.pos, CAM_DEFAULT.lookAt, CAM_DEFAULT.fov, true);
      updateHud();
      renderer.render(scene, camera);
    },
    onObjectClick(semanticId) {
      if (semanticId === 's2.silver_pitcher') spinPitcher();
      else if (semanticId === 's2.july_clipping') pushClipping();
      else if (semanticId === 's2.reporter_notebook' || semanticId === 's2.rosenblatt_figure') askLimits();
      else if (semanticId === 's2.new_yorker_issue') readNewYorker();
    },
    onObjectDrag(semanticId, dx) {
      if (semanticId === 's2.silver_pitcher') {
        // Direct 3D manipulation: dragging horizontally spins the sterling silver creamer with real rotational inertia & liquid slosh!
        pitcherRotBody.applyAngularImpulse(dx * 0.012);
        sloshSpring.impulse(dx * 0.045);
        pitcherLiftSpring.target = 0.848;
        if (pitcherSpins === 0) {
          pitcherSpins = 1;
          pose = 'pitcher';
          runtime.world?.dispatch('s2.spin_creamer', { angle_rad: pitcherRotBody.angle });
          updateHud();
        }
        persistS2();
      }
    },
    onObjectPointerUp(semanticId) {
      if (semanticId === 's2.silver_pitcher') {
        pitcherLiftSpring.target = 0.812;
        runtime.audio.play('pitcher_clink');
        persistS2();
      }
    },
    onObjectHover(semanticId, _hit, ev) {
      renderer.domElement.style.cursor = semanticId === 's2.silver_pitcher' ? 'grab' : (semanticId ? 'pointer' : 'default');
      if (semanticId === 's2.silver_pitcher') updateHoverTooltip('小银奶壶（点击或左右拖拽旋转：真实惯性与奶液晃动）', ev);
      else if (semanticId === 's2.july_clipping') updateHoverTooltip('1958 年 7 月剪报（点击推给对面的 Rosenblatt）', ev);
      else if (semanticId === 's2.reporter_notebook') updateHoverTooltip('记者笔记本（点击追问：感知机做不到什么？）', ev);
      else if (semanticId === 's2.new_yorker_issue') updateHoverTooltip('1958 年 12 月《纽约客》（点击翻开双页近读）', ev);
      else if (semanticId === 's2.rosenblatt_figure') updateHoverTooltip('Frank Rosenblatt（29 岁，康奈尔心理学家）', ev);
      else hideHoverTooltip();
    },
    onKeyDown(e) {
      if (e.key === '1') spinPitcher();
      else if (e.key === '2') pushClipping();
      else if (e.key === '3') askLimits();
      else if (e.key === '4') readNewYorker();
      else if (e.key === 'Escape' && zoomedSpread) {
        zoomedSpread = null;
        setCameraView(CAM_DEFAULT.pos, CAM_DEFAULT.lookAt, CAM_DEFAULT.fov);
        updateHud();
      }
    },
    doAction(action) {
      if (action?.type === 'spin_pitcher') return spinPitcher();
      if (action?.type === 'push_clipping') return pushClipping();
      if (action?.type === 'ask_limits') return askLimits();
      if (action?.type === 'read_ny') return readNewYorker();
      return { ok: false };
    },
    update(dt, elapsed) {
      const a = Math.min(1, dt * 5.0);
      pitcherGroup.rotation.y = pitcherRotBody.step(dt);
      pitcherGroup.position.y = pitcherLiftSpring.step(dt);
      // Cream liquid tilts dynamically with pitcher angular acceleration (real slosh spring!)
      const slosh = sloshSpring.step(dt);
      creamFill.rotation.x = -Math.PI / 2 + Math.max(-0.22, Math.min(0.22, slosh * 0.14));
      creamFill.rotation.y = Math.max(-0.22, Math.min(0.22, pitcherRotBody.velocity * 0.03));
      clipGroup.position.z = clipSpring.step(dt);
      if (nyGroup.visible) nyGroup.position.lerp(nyTargetPos, Math.min(1, dt * 6));

      // Live articulated Rosenblatt gestures (outward open-arm shrug sign fixed from r0021 blind playtest!)
      const tTorsoX = pose === 'pitcher' ? 0.18 : pose === 'clipping' ? 0.14 : pose === 'shrug' ? -0.05 : 0.03;
      const tHeadY = pose === 'shrug' ? Math.sin(elapsed * 3.2) * 0.18 : pose === 'pitcher' ? 0.16 : 0;
      const tLeftZ = pose === 'shrug' ? -0.78 : pose === 'clipping' ? -0.18 : -0.08;
      const tLeftX = pose === 'shrug' ? -0.58 : -0.15;
      const tRightZ = pose === 'shrug' ? 0.78 : pose === 'pitcher' ? 0.36 : pose === 'clipping' ? 0.28 : 0.08;
      const tRightX = pose === 'shrug' ? -0.58 : pose === 'pitcher' ? -0.92 : pose === 'clipping' ? -0.68 : -0.15;

      rig.torsoPivot.rotation.x += (tTorsoX - rig.torsoPivot.rotation.x) * a;
      rig.headGroup.rotation.y += (tHeadY - rig.headGroup.rotation.y) * a;
      rig.leftArmPivot.rotation.z += (tLeftZ - rig.leftArmPivot.rotation.z) * a;
      rig.leftArmPivot.rotation.x += (tLeftX - rig.leftArmPivot.rotation.x) * a;
      rig.rightArmPivot.rotation.z += (tRightZ - rig.rightArmPivot.rotation.z) * a;
      rig.rightArmPivot.rotation.x += (tRightX - rig.rightArmPivot.rotation.x) * a;

      camPos.lerp(camPosT, a);
      camLook.lerp(camLookT, a);
      if (Math.abs(camera.fov - camFovT) > 0.05) {
        camera.fov += (camFovT - camera.fov) * a;
        camera.updateProjectionMatrix();
      }
      camera.position.copy(camPos);
      camera.lookAt(camLook);
    },
    getState() {
      return {
        beat,
        pose,
        pitcherSpins,
        pitcherAngle: Number(pitcherRotBody.angle.toFixed(4)),
        pitcherAngularVel: Number(pitcherRotBody.velocity.toFixed(4)),
        clippingPushed,
        notebookAsked,
        newYorkerRead,
      };
    },
    dispose() {
      persistS2();
      if (wbEl) wbEl.removeEventListener('click', onUiClick);
      hideHoverTooltip();
      for (const d of disposables) d?.dispose?.();
    },
  };
}
