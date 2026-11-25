/**
 * app/src/chapter1/style-probes.js
 * P3 Style Direction Probes (LOOP.md §5.3):
 * Renders 3 genuinely distinct 1958-1971 art directions across the same 3 canonical views
 * (S1 IBM 704 Weather Bureau, S3 Mark I Lab, S8 Chesapeake Bay) for 4-judge visual selection.
 * Metadata: era = "1958-1971", provenance = "adaptation".
 */
import * as THREE from 'three';
import {
  createPaperGrainTexture,
  createWoodTexture,
  createTerrazzoTexture,
  createBrushedMetalTexture,
  createLetterCardTexture,
  createSpotCardTexture,
  createRetinaGridTexture,
  createIbmConsolePanelTexture,
  createPaperTapeCurveTexture,
  createPlaqueTexture,
  createSkyGradientTexture,
} from './materials.js';

export const PROBE_META = {
  era: '1958-1971',
  provenance: 'adaptation',
};

export const STYLE_DIRECTIONS = {
  dir1: {
    name: '世纪中期科普水粉微缩模型（Mid-Century Editorial Gouache Diorama）',
    exposure: 1.04,
    // Warm sunlit cream & sage museum-diorama palette, matte tactile roughness
    s1: {
      bg: 0xd9cebc,
      wall: '#e6dcc9',
      floor: '#d1c4ad',
      floorLine: '#afa086',
      cabinetMain: '#c8c3b8',
      cabinetTrim: '#989284',
      tapeUnit: '#768278',
      deskWood: '#b98e5e',
      deskStreak: '#8c653c',
      accentRed: '#bc4b39',
      bulbOn: '#efad42',
      hemiSky: 0xfff4e0,
      hemiGnd: 0x8f7e68,
      hemiInt: 1.35,
      keyColor: 0xffe9c8,
      keyInt: 2.1,
      fillColor: 0xd8e4ea,
      fillInt: 0.8,
      matRough: 0.82,
      matMetal: 0.08,
    },
    s3: {
      bg: 0xd5cab6,
      wall: '#dfd6c4',
      floor: '#c9bc9f',
      floorLine: '#a4957a',
      rackBody: '#6e7e72',
      rackInset: '#4d5950',
      deskWood: '#b88c5c',
      deskStreak: '#88613a',
      brass: '#cfa24e',
      knobCap: '#332d27',
      cords: ['#b84a39', '#d29732', '#3c6e78', '#5c7c52'],
      bulbOn: '#f2b144',
      hemiSky: 0xfff5e3,
      hemiGnd: 0x857560,
      hemiInt: 1.3,
      keyColor: 0xffe5bd,
      keyInt: 2.2,
      fillColor: 0xd3e2e6,
      fillInt: 0.85,
      matRough: 0.78,
      matMetal: 0.14,
    },
    s8: {
      skyTop: '#9cb7c9',
      skyMid: '#c6d6df',
      skyHorizon: '#ebe3d3',
      fogColor: 0xdce0dd,
      waterColor: 0x7c9eb2,
      waterRough: 0.55,
      shoreColor: 0x949e8a,
      pilingWood: '#8c7760',
      sailColor: 0xf4eee0,
      hullColor: 0x625347,
      sunColor: 0xfff0d4,
      sunInt: 2.0,
      hemiSky: 0xeaf2f7,
      hemiGnd: 0x8b9ea8,
      hemiInt: 1.45,
    },
  },
  dir2: {
    name: '1960s 柯达克罗姆工业纪实（Archival Kodachrome Documentary）',
    exposure: 1.06,
    // Richer industrial slate/steel enamel, deeper speculars, tungsten-vs-daylight contrast
    s1: {
      bg: 0xb6bec2,
      wall: '#c8d0d2',
      floor: '#adb4b3',
      floorLine: '#7d8688',
      cabinetMain: '#bcc5ca',
      cabinetTrim: '#636d74',
      tapeUnit: '#4d5a63',
      deskWood: '#9b6c3e',
      deskStreak: '#674321',
      accentRed: '#c53a2a',
      bulbOn: '#ffa72b',
      hemiSky: 0xe6f0f7,
      hemiGnd: 0x5c6368,
      hemiInt: 1.15,
      keyColor: 0xffe0b2,
      keyInt: 2.45,
      fillColor: 0xb8d4e8,
      fillInt: 0.95,
      matRough: 0.42,
      matMetal: 0.34,
    },
    s3: {
      bg: 0xb7bfc2,
      wall: '#ccd3d1',
      floor: '#b0b6b1',
      floorLine: '#7d8480',
      rackBody: '#5b6870',
      rackInset: '#3c464d',
      deskWood: '#9f6d3e',
      deskStreak: '#66411f',
      brass: '#dba946',
      knobCap: '#242322',
      cords: ['#c83c2b', '#e2a128', '#2c5c8a', '#3c7a52'],
      bulbOn: '#ffa526',
      hemiSky: 0xecf4fa,
      hemiGnd: 0x676f6c,
      hemiInt: 1.38,
      keyColor: 0xffe0b2,
      keyInt: 2.55,
      fillColor: 0xc2dceb,
      fillInt: 1.05,
      matRough: 0.4,
      matMetal: 0.34,
    },
    s8: {
      skyTop: '#769cb8',
      skyMid: '#adc3d1',
      skyHorizon: '#e8d7b8',
      fogColor: 0xc9d2d4,
      waterColor: 0x567f9c,
      waterRough: 0.28,
      shoreColor: 0x6f7c6c,
      pilingWood: '#6f5a44',
      sailColor: 0xf7f1e1,
      hullColor: 0x4b3b2d,
      sunColor: 0xffe2b3,
      sunInt: 2.3,
      hemiSky: 0xdae8f2,
      hemiGnd: 0x6c8090,
      hemiInt: 1.35,
    },
  },
  dir3: {
    name: '暖色石版画与选择性着色档案（Warm Lithograph & Selective Accent）',
    exposure: 1.05,
    // Restrained warm newsprint/sepia/charcoal world + selective color ONLY on key interactive/narrative focal props
    s1: {
      bg: 0xddd6c6,
      wall: '#e6dfd0',
      floor: '#d2cab8',
      floorLine: '#aba290',
      cabinetMain: '#c9c2b4',
      cabinetTrim: '#787268',
      tapeUnit: '#938c80',
      deskWood: '#afa695',
      deskStreak: '#857d6e',
      accentRed: '#c43d2d',
      bulbOn: '#f0a22e',
      hemiSky: 0xfaf5e8,
      hemiGnd: 0x7e776a,
      hemiInt: 1.38,
      keyColor: 0xfff1d6,
      keyInt: 2.05,
      fillColor: 0xe8e2d5,
      fillInt: 0.8,
      matRough: 0.88,
      matMetal: 0.05,
    },
    s3: {
      bg: 0xdad2c2,
      wall: '#e4dccb',
      floor: '#cec5b3',
      floorLine: '#a39a88',
      rackBody: '#8a8479',
      rackInset: '#5c574f',
      deskWood: '#b3aa99',
      deskStreak: '#877f70',
      brass: '#d49d3b',
      knobCap: '#2b2722',
      cords: ['#c43d2d', '#d9982b', '#356078', '#527352'],
      bulbOn: '#f2a530',
      hemiSky: 0xfaf4e6,
      hemiGnd: 0x7a7367,
      hemiInt: 1.35,
      keyColor: 0xffeece,
      keyInt: 2.1,
      fillColor: 0xe6dfd2,
      fillInt: 0.82,
      matRough: 0.86,
      matMetal: 0.08,
    },
    s8: {
      skyTop: '#b7bec2',
      skyMid: '#d5d8d6',
      skyHorizon: '#ece6d8',
      fogColor: 0xdedbd2,
      waterColor: 0x87959e,
      waterRough: 0.65,
      shoreColor: 0x99958b,
      pilingWood: '#7a7267',
      sailColor: 0xf8f0dc,
      hullColor: 0x4f4942,
      sunColor: 0xfff5df,
      sunInt: 1.95,
      hemiSky: 0xf2f0e8,
      hemiGnd: 0x969998,
      hemiInt: 1.48,
    },
  },
};

function addRoomShell(root, { wallColor, floorColor, floorLine, width = 8.4, depth = 7.4, height = 4.2, rough = 0.85, disposables }) {
  const floorTex = createTerrazzoTexture({ base: floorColor, tileLine: floorLine });
  const wallTex = createPaperGrainTexture({ base: wallColor, grainStrength: 10 });
  disposables.push(floorTex, wallTex);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: Math.min(0.92, rough), metalness: 0.02 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9, metalness: 0.0 });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(width, height), wallMat);
  backWall.position.set(0, height / 2, -depth / 2 + 0.6);
  backWall.receiveShadow = true;
  root.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(depth, height), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-width / 2, height / 2, 0);
  leftWall.receiveShadow = true;
  root.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(depth, height), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(width / 2, height / 2, 0);
  rightWall.receiveShadow = true;
  root.add(rightWall);

  // Mid-century baseboard & high clerestory window light bars
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x5c564d, roughness: 0.75 });
  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, 0.04), baseMat);
  baseboard.position.set(0, 0.07, -depth / 2 + 0.62);
  root.add(baseboard);

  const winMat = new THREE.MeshStandardMaterial({ color: 0xf7f2e4, emissive: 0xfff0cf, emissiveIntensity: 0.35, roughness: 0.3 });
  for (let i = -1; i <= 1; i++) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.78, 0.06), baseMat);
    frame.position.set(i * 2.1, 3.15, -depth / 2 + 0.63);
    root.add(frame);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.64), winMat);
    pane.position.set(i * 2.1, 3.15, -depth / 2 + 0.67);
    root.add(pane);
  }
}

function buildS1View(runtime, dirCfg, disposables) {
  const { scene, camera } = runtime;
  const p = dirCfg.s1;
  scene.background = new THREE.Color(p.bg);
  scene.fog = new THREE.Fog(p.bg, 8, 18);

  camera.fov = 42;
  camera.updateProjectionMatrix();
  camera.position.set(0.35, 1.62, 3.35);
  camera.lookAt(0, 1.05, -0.8);

  scene.add(new THREE.HemisphereLight(p.hemiSky, p.hemiGnd, p.hemiInt));
  const key = new THREE.DirectionalLight(p.keyColor, p.keyInt);
  key.position.set(3.4, 5.2, 3.6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0005;
  scene.add(key);
  const fill = new THREE.DirectionalLight(p.fillColor, p.fillInt);
  fill.position.set(-3.5, 2.8, 2.2);
  scene.add(fill);

  const root = new THREE.Group();
  scene.add(root);
  addRoomShell(root, { wallColor: p.wall, floorColor: p.floor, floorLine: p.floorLine, rough: p.matRough, disposables });

  const metalTex = createBrushedMetalTexture({ base: p.cabinetMain, dark: p.cabinetTrim });
  const panelTex = createIbmConsolePanelTexture({ bulbOn: p.bulbOn, redBtn: p.accentRed });
  const woodTex = createWoodTexture({ base: p.deskWood, streak: p.deskStreak });
  const tapeTex = createPaperTapeCurveTexture({ line: p.accentRed });
  const cardL = createSpotCardTexture({ side: 'left' });
  const cardR = createSpotCardTexture({ side: 'right' });
  disposables.push(metalTex, panelTex, woodTex, tapeTex, cardL, cardR);

  // Hero IBM 704 central processing cabinet (fridge-wide, twice as deep, nearly as tall)
  const ibmGroup = new THREE.Group();
  ibmGroup.position.set(0, 0, -1.65);
  const cabMat = new THREE.MeshStandardMaterial({ map: metalTex, roughness: p.matRough, metalness: p.matMetal });
  const trimMat = new THREE.MeshStandardMaterial({ color: p.cabinetTrim, roughness: Math.max(0.3, p.matRough - 0.15), metalness: p.matMetal + 0.12 });
  const mainCab = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.92, 1.15), cabMat);
  mainCab.position.y = 0.96;
  mainCab.castShadow = true;
  mainCab.receiveShadow = true;
  ibmGroup.add(mainCab);

  // Sloped console panel with bulbs, red square buttons, white & gray switches
  const panelFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.38, 0.72),
    new THREE.MeshStandardMaterial({ map: panelTex, roughness: 0.45, metalness: 0.08 })
  );
  panelFace.position.set(0, 1.24, 0.585);
  ibmGroup.add(panelFace);

  // Protruding 3D console ledge + red buttons for real shadow silhouette
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.34), trimMat);
  ledge.position.set(0, 0.82, 0.72);
  ledge.castShadow = true;
  ibmGroup.add(ledge);

  const redBtnMat = new THREE.MeshStandardMaterial({ color: p.accentRed, roughness: 0.45 });
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 0.06), redBtnMat);
    b.position.set(-0.42 + i * 0.12, 0.88, 0.76);
    ibmGroup.add(b);
  }
  root.add(ibmGroup);
  runtime.registerObject('s1.ibm704_console', ibmGroup, PROBE_META);

  // Flanking IBM 727 Magnetic Tape Units fanning across room
  const tapeBodyMat = new THREE.MeshStandardMaterial({ color: p.tapeUnit, roughness: p.matRough, metalness: p.matMetal });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x3a434a, roughness: 0.22, metalness: 0.2, transparent: true, opacity: 0.72 });
  const reelMat = new THREE.MeshStandardMaterial({ color: 0xd8d2c5, roughness: 0.5, metalness: 0.25 });
  for (const [x, rot] of [[-1.78, 0.26], [1.78, -0.26]]) {
    const u = new THREE.Group();
    u.position.set(x, 0, -1.35);
    u.rotation.y = rot;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.88, 0.82), tapeBodyMat);
    body.position.y = 0.94;
    body.castShadow = true;
    body.receiveShadow = true;
    u.add(body);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.78, 0.03), glassMat);
    door.position.set(0, 1.32, 0.42);
    u.add(door);
    for (const rx of [-0.18, 0.18]) {
      const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 24), reelMat);
      reel.rotation.x = Math.PI / 2;
      reel.position.set(rx, 1.36, 0.4);
      u.add(reel);
    }
    root.add(u);
  }

  // Foreground Oak Card-Feeding Desk
  const deskGroup = new THREE.Group();
  deskGroup.position.set(0, 0, 0.45);
  const deskMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: Math.min(0.88, p.matRough), metalness: 0.04 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 0.92), deskMat);
  top.position.y = 0.76;
  top.castShadow = true;
  top.receiveShadow = true;
  deskGroup.add(top);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x4b4640, roughness: 0.65, metalness: 0.2 });
  for (const [lx, lz] of [[-0.95, -0.36], [0.95, -0.36], [-0.95, 0.36], [0.95, 0.36]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.06), legMat);
    leg.position.set(lx, 0.36, lz);
    leg.castShadow = true;
    deskGroup.add(leg);
  }

  // Left & Right White Card Stacks
  const stackL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.19), new THREE.MeshStandardMaterial({ map: cardL, roughness: 0.88 }));
  stackL.position.set(-0.62, 0.835, 0.12);
  stackL.rotation.y = 0.08;
  stackL.castShadow = true;
  deskGroup.add(stackL);

  const stackR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.19), new THREE.MeshStandardMaterial({ map: cardR, roughness: 0.88 }));
  stackR.position.set(-0.26, 0.835, 0.14);
  stackR.rotation.y = -0.06;
  stackR.castShadow = true;
  deskGroup.add(stackR);

  // Card Reader Box + Batch Lever
  const reader = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.36), cabMat);
  reader.position.set(0.22, 0.91, -0.05);
  reader.castShadow = true;
  deskGroup.add(reader);

  const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 12), trimMat);
  lever.position.set(0.49, 0.96, -0.05);
  lever.rotation.z = -0.35;
  deskGroup.add(lever);
  const leverKnob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12), redBtnMat);
  leverKnob.position.set(0.53, 1.06, -0.05);
  deskGroup.add(leverKnob);

  // Fanfold Paper Tape with Accuracy Curve
  const tape = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.32), new THREE.MeshStandardMaterial({ map: tapeTex, roughness: 0.9 }));
  tape.rotation.x = -Math.PI / 2 + 0.24;
  tape.position.set(0.68, 0.86, 0.16);
  deskGroup.add(tape);

  root.add(deskGroup);
  runtime.registerObject('s1.card_desk', deskGroup, PROBE_META);
}

function buildS3View(runtime, dirCfg, disposables) {
  const { scene, camera } = runtime;
  const p = dirCfg.s3;
  scene.background = new THREE.Color(p.bg);
  scene.fog = new THREE.Fog(p.bg, 8, 18);

  camera.fov = 44;
  camera.updateProjectionMatrix();
  camera.position.set(0.06, 1.56, 3.18);
  camera.lookAt(0.18, 1.08, -0.55);

  scene.add(new THREE.HemisphereLight(p.hemiSky, p.hemiGnd, p.hemiInt));
  const key = new THREE.DirectionalLight(p.keyColor, p.keyInt);
  key.position.set(2.8, 4.9, 3.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0005;
  scene.add(key);
  const fill = new THREE.DirectionalLight(p.fillColor, p.fillInt);
  fill.position.set(-3.2, 2.5, 2.1);
  scene.add(fill);

  const root = new THREE.Group();
  scene.add(root);
  addRoomShell(root, { wallColor: p.wall, floorColor: p.floor, floorLine: p.floorLine, rough: p.matRough, disposables });

  const woodTex = createWoodTexture({ base: p.deskWood, streak: p.deskStreak });
  const letterATex = createLetterCardTexture({ letter: 'A' });
  const retinaTex = createRetinaGridTexture({ activeLetter: 'A', lit: p.bulbOn });
  const plaqueTex = createPlaqueTexture('MARK I PERCEPTRON · 1960');
  disposables.push(woodTex, letterATex, retinaTex, plaqueTex);

  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: Math.min(0.88, p.matRough), metalness: 0.03 });
  const rackMat = new THREE.MeshStandardMaterial({ color: p.rackBody, roughness: p.matRough, metalness: p.matMetal });
  const insetMat = new THREE.MeshStandardMaterial({ color: p.rackInset, roughness: Math.min(0.85, p.matRough + 0.08), metalness: p.matMetal });
  const brassMat = new THREE.MeshStandardMaterial({ color: p.brass, roughness: 0.36, metalness: 0.65 });
  const knobMat = new THREE.MeshStandardMaterial({ color: p.knobCap, roughness: 0.45, metalness: 0.15 });

  // Grounded Oak Lab Workbench
  const bench = new THREE.Group();
  bench.position.set(-0.52, 0, 0.05);
  const benchTop = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 0.96), woodMat);
  benchTop.position.y = 0.78;
  benchTop.castShadow = true;
  benchTop.receiveShadow = true;
  bench.add(benchTop);
  for (const [lx, lz] of [[-0.95, -0.38], [0.95, -0.38], [-0.95, 0.38], [0.95, 0.38]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.74, 0.07), woodMat);
    leg.position.set(lx, 0.37, lz);
    leg.castShadow = true;
    bench.add(leg);
  }
  root.add(bench);

  // Wooden Easel + Printed Letter 'A' Card (left on workbench)
  const easel = new THREE.Group();
  easel.position.set(-1.18, 0.82, 0.05);
  easel.rotation.y = 0.38;
  const backBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.66, 0.04), woodMat);
  backBar.position.set(0, 0.31, -0.14);
  backBar.rotation.x = 0.25;
  easel.add(backBar);
  for (const x of [-0.18, 0.18]) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.68, 0.04), woodMat);
    strut.position.set(x, 0.33, 0.02);
    strut.rotation.x = -0.16;
    strut.castShadow = true;
    easel.add(strut);
  }
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.04, 0.12), woodMat);
  shelf.position.set(0, 0.14, 0.07);
  easel.add(shelf);
  const cardMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.42, 0.015),
    new THREE.MeshStandardMaterial({ map: letterATex, roughness: 0.88 })
  );
  cardMesh.position.set(0, 0.37, 0.04);
  cardMesh.rotation.x = -0.16;
  cardMesh.castShadow = true;
  easel.add(cardMesh);
  root.add(easel);
  runtime.registerObject('s3.easel', easel, PROBE_META);

  // 20x20 Photocell Retina Camera facing the easel
  const camGroup = new THREE.Group();
  camGroup.position.set(-0.34, 0.82, -0.05);
  camGroup.rotation.y = -0.22;
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.36, 16), insetMat);
  stand.position.y = 0.18;
  camGroup.add(stand);
  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.03, 20), brassMat);
  basePlate.position.y = 0.015;
  camGroup.add(basePlate);
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.38), insetMat);
  housing.position.y = 0.48;
  housing.castShadow = true;
  camGroup.add(housing);
  // 400-photocell 20x20 dot matrix visible on back/front face
  const retinaFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.36),
    new THREE.MeshStandardMaterial({ map: retinaTex, roughness: 0.55 })
  );
  retinaFace.position.set(0, 0.48, 0.195);
  camGroup.add(retinaFace);
  // Brass lens barrel pointing left toward easel
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.18, 20), brassMat);
  barrel.rotation.z = Math.PI / 2;
  barrel.position.set(-0.28, 0.48, 0);
  camGroup.add(barrel);
  root.add(camGroup);
  runtime.registerObject('s3.retina_camera', camGroup, PROBE_META);

  // Right: Mark I Steel Equipment Racks (Patchboard + Motor-Driven Potentiometer Knobs + Response Lamps)
  const rackGroup = new THREE.Group();
  rackGroup.position.set(0.95, 0, -0.95);
  rackGroup.rotation.y = -0.28;

  for (let b = 0; b < 2; b++) {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.94, 2.02, 0.72), rackMat);
    cab.position.set(b * 0.98, 1.01, 0);
    cab.castShadow = true;
    cab.receiveShadow = true;
    rackGroup.add(cab);
  }
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.15), new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.5 }));
  plaque.position.set(0.49, 1.9, 0.365);
  rackGroup.add(plaque);

  // Bay 0: Patchboard with real curved braided patch cords
  const patchPlate = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.68, 0.04), insetMat);
  patchPlate.position.set(0, 1.24, 0.36);
  rackGroup.add(patchPlate);

  p.cords.forEach((hex, idx) => {
    const y1 = 1.48 - idx * 0.11;
    const x1 = -0.24 + (idx % 2) * 0.14;
    const x2 = 0.18 - (idx % 2) * 0.08;
    const y2 = 1.02 + idx * 0.08;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x1, y1, 0.39),
      new THREE.Vector3((x1 + x2) / 2, Math.min(y1, y2) - 0.14, 0.54 + idx * 0.025),
      new THREE.Vector3(x2, y2, 0.39),
    ]);
    const cord = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 18, 0.012, 8, false),
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.75 })
    );
    cord.castShadow = true;
    rackGroup.add(cord);
  });

  // Bay 1: 4x4 Matrix of Rotary Potentiometer Knobs (Weights!) + 2 Incandescent Response Lamps
  const knobPlate = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.74, 0.04), insetMat);
  knobPlate.position.set(0.98, 1.24, 0.36);
  rackGroup.add(knobPlate);

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const kx = 0.98 - 0.24 + c * 0.16;
      const ky = 1.48 - r * 0.16;
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.015, 16), brassMat);
      bezel.rotation.x = Math.PI / 2;
      bezel.position.set(kx, ky, 0.385);
      rackGroup.add(bezel);
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.042, 16), knobMat);
      knob.rotation.x = Math.PI / 2;
      knob.position.set(kx, ky, 0.405);
      rackGroup.add(knob);
      // Brass pointer line on each knob rotated uniquely
      const angle = ((r * 4 + c) * 0.75) - 1.4;
      const ptr = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.032, 0.01), brassMat);
      ptr.position.set(kx + Math.sin(angle) * 0.012, ky + Math.cos(angle) * 0.012, 0.428);
      ptr.rotation.z = -angle;
      rackGroup.add(ptr);
    }
  }

  // Two Warm Incandescent Response Bulbs (A / B)
  for (let i = 0; i < 2; i++) {
    const lit = i === 0;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 16, 12),
      new THREE.MeshStandardMaterial({
        color: lit ? p.bulbOn : 0x5c5347,
        emissive: lit ? p.bulbOn : 0x000000,
        emissiveIntensity: lit ? 0.85 : 0,
        roughness: 0.32,
      })
    );
    bulb.position.set(0.82 + i * 0.32, 1.72, 0.39);
    rackGroup.add(bulb);
  }

  root.add(rackGroup);
  runtime.registerObject('s3.knob_bank', rackGroup, PROBE_META);

  // Foreground Right/Wrong Toggle Switch Box on Workbench
  const toggleBox = new THREE.Group();
  toggleBox.position.set(0.24, 0.82, 0.28);
  const tCase = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.09, 0.18), insetMat);
  tCase.position.y = 0.045;
  tCase.castShadow = true;
  toggleBox.add(tCase);
  const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.11, 10), brassMat);
  tStem.position.set(0, 0.12, 0);
  tStem.rotation.z = 0.25;
  toggleBox.add(tStem);
  root.add(toggleBox);
  runtime.registerObject('s3.feedback_toggle', toggleBox, PROBE_META);
}

function buildS8View(runtime, dirCfg, disposables) {
  const { scene, camera } = runtime;
  const p = dirCfg.s8;
  const skyTex = createSkyGradientTexture(p.skyTop, p.skyMid, p.skyHorizon);
  const pilingTex = createWoodTexture({ base: p.pilingWood, streak: '#4b3f33' });
  disposables.push(skyTex, pilingTex);

  scene.background = new THREE.Color(p.fogColor);
  scene.fog = new THREE.FogExp2(p.fogColor, 0.016);

  camera.fov = 40;
  camera.updateProjectionMatrix();
  camera.position.set(0, 1.65, 6.2);
  camera.lookAt(0.5, 1.05, -20);

  scene.add(new THREE.HemisphereLight(p.hemiSky, p.hemiGnd, p.hemiInt));
  const sun = new THREE.DirectionalLight(p.sunColor, p.sunInt);
  sun.position.set(16, 22, 12);
  sun.castShadow = true;
  scene.add(sun);

  // Large curved sky backdrop
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(95, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
  );
  scene.add(sky);

  // Calm Chesapeake Bay Water Plane spanning full horizon with soft ripples
  const waterGeo = new THREE.PlaneGeometry(180, 140, 56, 56);
  const posAttr = waterGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const wave = Math.sin(vx * 0.45) * 0.035 + Math.cos(vy * 0.65) * 0.03;
    posAttr.setZ(i, wave);
  }
  waterGeo.computeVertexNormals();
  const water = new THREE.Mesh(
    waterGeo,
    new THREE.MeshStandardMaterial({ color: p.waterColor, roughness: Math.max(0.5, p.waterRough), metalness: 0.08 })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0, -52);
  water.receiveShadow = true;
  scene.add(water);
  runtime.registerObject('s8.bay_water', water, PROBE_META);

  // Distant low eastern-shore horizon treeline silhouette
  const shoreMat = new THREE.MeshStandardMaterial({ color: p.shoreColor, roughness: 0.95 });
  const shore = new THREE.Mesh(new THREE.BoxGeometry(150, 0.85, 2), shoreMat);
  shore.position.set(0, 0.3, -64);
  scene.add(shore);

  // Foreground weathered timber piling + low dock edge (left margin, dignified non-participant shore perspective)
  const pilingGroup = new THREE.Group();
  pilingGroup.position.set(-2.05, 0, 2.25);
  const pilingMat = new THREE.MeshStandardMaterial({ map: pilingTex, roughness: 0.9 });
  const postA = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 1.55, 14), pilingMat);
  postA.position.y = 0.65;
  postA.rotation.z = 0.03;
  postA.castShadow = true;
  pilingGroup.add(postA);
  const postB = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.18, 12), pilingMat);
  postB.position.set(0.45, 0.48, -0.45);
  postB.rotation.z = -0.04;
  pilingGroup.add(postB);
  const plank = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.48), pilingMat);
  plank.position.set(0.15, 0.45, -0.18);
  plank.rotation.y = 0.35;
  pilingGroup.add(plank);
  scene.add(pilingGroup);
  runtime.registerObject('s8.shore_piling', pilingGroup, PROBE_META);

  // Distant simple white sailboat gliding calmly away in 3/4 broadside silhouette (NO figures, NO drama)
  const boat = new THREE.Group();
  boat.position.set(2.2, 0.06, -16.5);
  boat.rotation.y = -1.18;
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.2, 1.75),
    new THREE.MeshStandardMaterial({ color: p.hullColor, roughness: 0.78 })
  );
  hull.position.y = 0.1;
  boat.add(hull);
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.024, 2.15, 8),
    new THREE.MeshStandardMaterial({ color: 0x6e6254, roughness: 0.8 })
  );
  mast.position.set(0, 1.16, 0.05);
  boat.add(mast);

  // Mainsail + Jib triangles
  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0);
  sailShape.lineTo(0, 1.8);
  sailShape.lineTo(0.88, 0.12);
  sailShape.closePath();
  const sailMat = new THREE.MeshStandardMaterial({ color: p.sailColor, roughness: 0.85, side: THREE.DoubleSide });
  const mainsail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape), sailMat);
  mainsail.position.set(0.02, 0.34, 0.05);
  mainsail.rotation.y = Math.PI / 2 - 0.12;
  boat.add(mainsail);

  const jibShape = new THREE.Shape();
  jibShape.moveTo(0, 0);
  jibShape.lineTo(0, 1.35);
  jibShape.lineTo(-0.58, 0.06);
  jibShape.closePath();
  const jib = new THREE.Mesh(new THREE.ShapeGeometry(jibShape), sailMat);
  jib.position.set(0.02, 0.34, 0.16);
  jib.rotation.y = Math.PI / 2 - 0.12;
  boat.add(jib);

  scene.add(boat);
  runtime.registerObject('s8.distant_sailboat', boat, PROBE_META);
}

export function createStyleProbesScene(runtime) {
  const disposables = [];
  let currentBeat = 'dir1-s1';

  function renderBeat(beatId) {
    currentBeat = beatId || 'dir1-s1';
    // Clean existing children & objects
    while (runtime.scene.children.length > 0) {
      runtime.scene.remove(runtime.scene.children[0]);
    }
    runtime.objects.clear();
    runtime.scene.fog = null;

    const [dirKey, viewKey] = currentBeat.split('-');
    const dirCfg = STYLE_DIRECTIONS[dirKey] || STYLE_DIRECTIONS.dir1;
    runtime.renderer.toneMappingExposure = dirCfg.exposure || 1.05;

    if (viewKey === 's1') buildS1View(runtime, dirCfg, disposables);
    else if (viewKey === 's3') buildS3View(runtime, dirCfg, disposables);
    else if (viewKey === 's8') buildS8View(runtime, dirCfg, disposables);
    else buildS1View(runtime, dirCfg, disposables);

    const badge = document.getElementById('scene-badge');
    const sub = document.getElementById('subtitle-bar');
    const status = document.getElementById('status-line');
    if (badge) badge.textContent = `P3 风格探针 · ${currentBeat.toUpperCase()}`;
    if (sub) sub.textContent = dirCfg.name;
    if (status) status.textContent = `视图：${(viewKey || 's1').toUpperCase()}`;
    runtime.renderer.render(runtime.scene, runtime.camera);
  }

  renderBeat(currentBeat);

  return {
    initialBeat: 'dir1-s1',
    gotoBeat(beatId) {
      renderBeat(beatId);
    },
    getState() {
      return { beat: currentBeat };
    },
    dispose() {
      for (const d of disposables) {
        if (d && typeof d.dispose === 'function') d.dispose();
      }
      disposables.length = 0;
    },
  };
}
