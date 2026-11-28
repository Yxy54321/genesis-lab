/**
 * app/src/chapter1/s4-sanjuan.js
 * S4: 1966 Pattern Recognition Conference — San Juan Hilton, Puerto Rico.
 * Kinetic 3D Spatial Theater Upgrade (I-0040):
 *  - STRICT HISTORICAL RED LINE (C6): Frank Rosenblatt NEVER attended San Juan!
 *  - Tilted 3D Openable 1966 Program Booklet right in front of Ron Swonger (CAL) that physically swings open
 *    into a readable 1024x640 double-page roster ("• Frank Rosenblatt (Cornell) — ABSENT")!
 *  - Marvin Minsky physically STANDS UP out of his seat, turns toward John Munson, and raises his gesturing arm
 *    under a focused auditorium spotlight while Richard Duda leans over to whisper about MIT/SRI/CAL funding!
 *  - Pressing [3] ("望向 Minsky 试图反驳") dynamically pans the camera straight onto standing Minsky & Duda's restraining hand!
 */
import * as THREE from 'three';
import {
  createWoodTexture,
  createPaperGrainTexture,
  createContactShadowTexture,
} from './materials.js';
import {
  makeCanvasTex,
  addAoPlane,
  buildStylizedPerson,
  createDoublePageSpreadTexture,
  setHudContent,
  updateHoverTooltip,
  hideHoverTooltip,
} from './scene-kit.js';

export const S4_META = { era: '1966', provenance: 'book', pdf_page: 'p25-26' };

function createSlideTexture(mode) {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 420;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ece5d2';
  ctx.fillRect(0, 0, 640, 420);
  ctx.strokeStyle = '#6c6252';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 620, 400);

  ctx.fillStyle = '#1f1c18';
  ctx.textAlign = 'center';
  if (mode === 'graphics') {
    ctx.font = 'bold 26px "Courier New", monospace';
    ctx.fillText('COMPUTER GRAPHICS SYSTEM (1966)', 320, 58);
    ctx.strokeStyle = '#2c4c63';
    ctx.lineWidth = 4;
    ctx.strokeRect(210, 130, 140, 140);
    ctx.strokeRect(275, 95, 140, 140);
    for (const [x1, y1, x2, y2] of [[210, 130, 275, 95], [350, 130, 415, 95], [210, 270, 275, 235], [350, 270, 415, 235]]) {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.fillStyle = '#4a3d2f';
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText('Minsky praises its ingenuity, then asks:', 320, 336);
    ctx.fillStyle = '#7c2b21';
    ctx.font = 'bold italic 26px Georgia, serif';
    ctx.fillText('"Can a Perceptron do that?"', 320, 376);
  } else {
    ctx.font = 'bold 24px "Courier New", monospace';
    ctx.fillText('SRI · HANDWRITTEN CHARACTER NETWORK', 320, 58);
    ctx.font = '20px Georgia, serif';
    ctx.fillStyle = '#3c342b';
    ctx.fillText('Presenter: John Munson (Stanford Research Institute)', 320, 96);
    ctx.strokeStyle = '#3c4c57';
    ctx.lineWidth = 3;
    const boxes = [95, 215, 335, 455];
    boxes.forEach((bx) => ctx.strokeRect(bx, 145, 92, 110));
    // Authentic crooked hand-drawn ink strokes (A, 3, B, 7) — zero uniform typeset serif font!
    ctx.strokeStyle = '#1f2842';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Hand-drawn 'A' (tilted uneven legs + slanted crossbar)
    ctx.beginPath();
    ctx.moveTo(116, 238); ctx.lineTo(143, 165); ctx.lineTo(164, 236);
    ctx.moveTo(123, 211); ctx.quadraticCurveTo(144, 206, 160, 212);
    ctx.stroke();
    // Hand-drawn '3' (asymmetrical curved loops)
    ctx.beginPath();
    ctx.moveTo(238, 173); ctx.quadraticCurveTo(276, 160, 274, 184);
    ctx.quadraticCurveTo(272, 198, 250, 202);
    ctx.quadraticCurveTo(282, 204, 278, 226);
    ctx.quadraticCurveTo(274, 242, 236, 236);
    ctx.stroke();
    // Hand-drawn 'B' (slightly slanted spine + two bumpy loops)
    ctx.beginPath();
    ctx.moveTo(358, 166); ctx.lineTo(354, 237);
    ctx.moveTo(358, 168); ctx.quadraticCurveTo(395, 166, 392, 186); ctx.quadraticCurveTo(390, 200, 357, 202);
    ctx.quadraticCurveTo(400, 204, 397, 224); ctx.quadraticCurveTo(394, 239, 354, 237);
    ctx.stroke();
    // Hand-drawn '7' (slight hook + diagonal stroke with European crossbar)
    ctx.beginPath();
    ctx.moveTo(476, 174); ctx.lineTo(479, 167); ctx.lineTo(526, 169); ctx.lineTo(488, 239);
    ctx.moveTo(488, 205); ctx.lineTo(516, 203);
    ctx.stroke();
    ctx.fillStyle = '#5a4e40';
    ctx.font = '18px "Courier New", monospace';
    ctx.fillText('1966 PATTERN RECOGNITION · SAN JUAN HILTON', 320, 344);
  }
  return makeCanvasTex(c);
}

function createClosedBookletCover() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ece2ca';
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = '#6c5a42';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 364);
  ctx.fillStyle = '#2e3c47';
  ctx.fillRect(24, 24, 464, 106);
  ctx.fillStyle = '#f2e6cb';
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('1966 PATTERN RECOGNITION', 256, 68);
  ctx.font = '17px "Courier New", monospace';
  ctx.fillText('SAN JUAN HILTON · PUERTO RICO', 256, 106);
  ctx.fillStyle = '#2b241d';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('ATTENDEE: Ron Swonger (CAL)', 256, 210);
  ctx.font = 'bold 19px "Courier New", monospace';
  ctx.fillStyle = '#7d2f22';
  ctx.fillText('SESSION III · PROGRAM & ROSTER', 256, 294);
  return makeCanvasTex(c);
}

export function createS4SanJuanScene(runtime) {
  const { scene, camera, renderer } = runtime;
  const disposables = [];
  const track = (t) => { disposables.push(t); return t; };

  renderer.toneMappingExposure = 1.38;
  // Cool darkened air-conditioned 1966 San Juan Hilton auditorium contrast (style-bible "热带阳光下的冷冽羞辱", I-0069!)
  scene.background = new THREE.Color(0x8894a0);
  scene.fog = new THREE.Fog(0x8894a0, 9, 24);

  scene.add(new THREE.HemisphereLight(0xb8cee6, 0x353942, 0.88));
  const hallKey = new THREE.DirectionalLight(0xd4e2f2, 1.32);
  hallKey.position.set(1.5, 4.5, 2.5);
  hallKey.castShadow = true;
  scene.add(hallKey);
  const screenGlow = new THREE.PointLight(0xeef6ff, 5.4, 8.8, 1.15);
  screenGlow.position.set(0, 2.0, -0.6);
  scene.add(screenGlow);

  // Crisp focused dramatic spotlight isolating standing Minsky against the cool darkened auditorium!
  const minskySpot = new THREE.SpotLight(0xffe6ba, 0.0, 7.2, Math.PI * 0.25, 0.56, 1.10);
  minskySpot.position.set(-0.88, 3.2, 1.35);
  minskySpot.target.position.set(-0.88, 1.25, 0.48);
  scene.add(minskySpot, minskySpot.target);

  const woodTex = track(createWoodTexture({ base: '#7f5331', streak: '#4f301a', seed: 404 }));
  const wallTex = track(createPaperGrainTexture({ base: '#c4baa8', grainStrength: 10 }));
  const slideHandTex = track(createSlideTexture('handwritten'));
  const slideGfxTex = track(createSlideTexture('graphics'));
  const bookClosedTex = track(createClosedBookletCover());
  const bookOpenTex = track(createDoublePageSpreadTexture({
    leftTitle: 'SAN JUAN · 1966',
    leftSubtitle: 'BADGE: RON SWONGER (CAL)',
    leftLines: [
      'Hilton Auditorium · Session III',
      'On stage: John Munson (SRI)',
      'Handwritten Character Network',
    ],
    rightTitle: 'SESSION III · ROSTER',
    rightLines: [
      '• John Munson (SRI) — Stage',
      '• Marvin Minsky (MIT) — Floor',
      '• Richard Duda (SRI) — Pattern Rec.',
      '• F. Rosenblatt (CAL) — ABSENT',
    ],
    highlightLine: 'ABSENT',
    bg: '#f2e8d2',
    accent: '#822c20',
  }));
  const bookCrumpledTex = track(createDoublePageSpreadTexture({
    leftTitle: 'SAN JUAN · 1966',
    leftSubtitle: 'UNDERLINED IN BLUE PENCIL',
    leftLines: [
      'Minsky: "This is an idea',
      'with no future."',
      '',
      'Duda (whisper): Same govt funds.',
    ],
    rightTitle: 'ABSENT MARKED',
    quote: 'Can a Perceptron do that?',
    rightLines: [
      '• F. Rosenblatt (CAL) — ABSENT',
      '  ══════════════ (blue pencil)',
    ],
    highlightLine: 'ABSENT',
    bg: '#e6d8b9',
    accent: '#7a291f',
  }));
  const aoTex = track(createContactShadowTexture());

  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.56 });
  const carpetMat = new THREE.MeshStandardMaterial({ color: 0x6f5342, roughness: 0.92 });
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.88 });

  const root = new THREE.Group();
  scene.add(root);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), carpetMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 5.2), wallMat);
  backWall.position.set(0, 2.5, -3.2);
  root.add(backWall);

  // Mid-century 1966 San Juan Hilton slatted walnut acoustic wall panels & warm brass auditorium sconces!
  const slatMat = new THREE.MeshStandardMaterial({ color: 0x5c3c22, roughness: 0.62 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xcfa047, roughness: 0.34, metalness: 0.78 });
  const slatGeo = new THREE.BoxGeometry(0.08, 3.2, 0.05);
  const slatPositions = [];
  for (let x = -3.4; x <= -1.35; x += 0.22) slatPositions.push(x);
  for (let x = 1.72; x <= 3.75; x += 0.22) slatPositions.push(x);
  const slatInst = new THREE.InstancedMesh(slatGeo, slatMat, slatPositions.length);
  const sDummy = new THREE.Object3D();
  slatPositions.forEach((sx, idx) => {
    sDummy.position.set(sx, 1.78, -3.15);
    sDummy.updateMatrix();
    slatInst.setMatrixAt(idx, sDummy.matrix);
  });
  root.add(slatInst);
  // Soft Gaussian warm San Juan tropical sunlight spill grazing the far-left acoustic slats (zero hard polygon edges!)
  const tropSunC = document.createElement('canvas');
  tropSunC.width = 256;
  tropSunC.height = 256;
  const tctx = tropSunC.getContext('2d');
  tctx.clearRect(0, 0, 256, 256);
  const tg = tctx.createRadialGradient(28, 128, 10, 88, 128, 168);
  tg.addColorStop(0.0, 'rgba(255, 222, 150, 0.42)');
  tg.addColorStop(0.45, 'rgba(255, 212, 134, 0.18)');
  tg.addColorStop(1.0, 'rgba(255, 206, 124, 0.0)');
  tctx.fillStyle = tg;
  tctx.fillRect(0, 0, 256, 256);
  const tropSunTex = track(makeCanvasTex(tropSunC));
  const tropSunMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 3.0),
    new THREE.MeshBasicMaterial({ map: tropSunTex, transparent: true, depthWrite: false })
  );
  tropSunMesh.position.set(-2.95, 2.05, -3.11);
  root.add(tropSunMesh);
  const tropRimLight = new THREE.PointLight(0xffcb78, 2.1, 4.2, 1.35);
  tropRimLight.position.set(-3.45, 2.2, -2.55);
  scene.add(tropRimLight);

  for (const sx of [-3.22, 3.05]) {
    const sconceBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.22, 14), brassMat);
    sconceBase.position.set(sx, 2.28, -3.08);
    root.add(sconceBase);
    const sconceGlobe = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 14, 10),
      new THREE.MeshStandardMaterial({ color: 0xfff0cc, emissive: 0xffc872, emissiveIntensity: 0.65, roughness: 0.3 })
    );
    sconceGlobe.position.set(sx, 2.40, -3.06);
    root.add(sconceGlobe);
  }

  // Lit 35mm Projector Slide Screen (s4.slide_screen) + subtle overhead curtain valance
  const slideMat = new THREE.MeshStandardMaterial({
    map: slideHandTex,
    emissiveMap: slideHandTex,
    emissive: 0xffefd0,
    emissiveIntensity: 0.34,
    roughness: 0.65,
  });
  const screenGroup = new THREE.Group();
  screenGroup.position.set(0.18, 2.02, -3.05);
  const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(2.68, 1.76, 0.06), new THREE.MeshStandardMaterial({ color: 0x2c2a26, roughness: 0.6 }));
  screenGroup.add(screenFrame);
  const screenFace = new THREE.Mesh(new THREE.PlaneGeometry(2.54, 1.62), slideMat);
  screenFace.position.z = 0.036;
  screenGroup.add(screenFace);
  root.add(screenGroup);
  runtime.registerObject('s4.slide_screen', screenGroup, { era: '1966', provenance: 'adaptation' });

  // Wooden Stage + mahogany stage skirting + John Munson (SRI) at Podium with brass microphone (s4.munson_podium)
  const stage = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.28, 2.2), woodMat);
  stage.position.set(0, 0.14, -2.2);
  stage.receiveShadow = true;
  root.add(stage);
  const stageTrim = new THREE.Mesh(new THREE.BoxGeometry(6.24, 0.06, 0.06), slatMat);
  stageTrim.position.set(0, 0.27, -1.10);
  root.add(stageTrim);

  const podiumGroup = new THREE.Group();
  podiumGroup.position.set(-1.35, 0.28, -1.75);
  const lectern = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.12, 0.44), woodMat);
  lectern.position.y = 0.56;
  lectern.castShadow = true;
  podiumGroup.add(lectern);
  const micStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.010, 0.22, 8), brassMat);
  micStem.position.set(0.14, 1.20, 0.06);
  micStem.rotation.x = -0.35;
  podiumGroup.add(micStem);
  const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), new THREE.MeshStandardMaterial({ color: 0x383c40, roughness: 0.4, metalness: 0.7 }));
  micHead.position.set(0.14, 1.30, 0.01);
  podiumGroup.add(micHead);
  const munson = buildStylizedPerson({ coatColor: 0x424d57, hairColor: 0x3b2c20, seated: false });
  munson.position.set(0, -0.04, -0.28);
  podiumGroup.add(munson);
  root.add(podiumGroup);
  runtime.registerObject('s4.munson_podium', podiumGroup, S4_META);
  const munsonRig = munson.userData.rig;

  // Marvin Minsky (MIT — seated facing stage (-Z) in b01; stands & steps clear of chair in b02 to challenge Munson!)
  const minsky = buildStylizedPerson({
    coatColor: 0x383a3e,
    shirtColor: 0xe8e0ce,
    tieColor: 0x222428,
    bald: true,
    wideEars: true,
    showLegs: false,
    seated: true,
  });
  minsky.position.set(-0.96, 0.18, 0.72);
  minsky.rotation.y = Math.PI - 0.18;
  addAoPlane(root, aoTex, -0.96, 0, 0.72, 0.7, 0.7, 0.8);
  root.add(minsky);
  runtime.registerObject('s4.minsky_figure', minsky, S4_META);
  const minskyRig = minsky.userData.rig;

  const minskyStandingLegs = new THREE.Group();
  const mTrouserMat = new THREE.MeshStandardMaterial({ color: 0x2a2c2f, roughness: 0.86 });
  for (const lx of [-0.085, 0.085]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.56, 14), mTrouserMat);
    leg.position.set(lx, 0.28, 0);
    leg.castShadow = true;
    minskyStandingLegs.add(leg);
  }
  minskyStandingLegs.position.set(-0.88, 0.56, 0.44);
  minskyStandingLegs.rotation.y = 1.12;
  minskyStandingLegs.visible = false;
  root.add(minskyStandingLegs);

  // Neighboring Richard Duda (SRI — properly seated facing stage (-Z) with back against chair; glances left in b02 to whisper!)
  const duda = buildStylizedPerson({
    coatColor: 0x35495c,
    shirtColor: 0xede6d6,
    tieColor: 0x6b2f26,
    hairColor: 0x735c42,
    partedHair: true,
    glasses: false,
    seated: true,
  });
  duda.position.set(0.98, 0.18, 1.12);
  duda.rotation.y = Math.PI + 0.22;
  addAoPlane(root, aoTex, 0.98, 0, 1.12, 0.7, 0.7, 0.8);
  root.add(duda);
  runtime.registerObject('s4.duda_figure', duda, S4_META);
  const dudaRig = duda.userData.rig;

  // Mid-century auditorium chair helper with walnut wood top rail & matte wool-tweed upholstery (I-0067!)
  const chairWoodMat = new THREE.MeshStandardMaterial({ color: 0x4b3322, roughness: 0.66 });
  const chairUpholMat = new THREE.MeshStandardMaterial({ color: 0x6c352d, roughness: 0.94, metalness: 0.0 });
  function addAuditoriumChair(x, z, rotY = 0) {
    const cg = new THREE.Group();
    cg.position.set(x, 0, z);
    cg.rotation.y = rotY;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.46), chairUpholMat);
    seat.position.set(0, 0.44, 0);
    cg.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 0.06), chairUpholMat);
    back.position.set(0, 0.72, 0.21);
    cg.add(back);
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.045, 0.075), chairWoodMat);
    topRail.position.set(0, 0.99, 0.21);
    cg.add(topRail);
    for (const sx of [-0.255, 0.255]) {
      const stile = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.56, 0.072), chairWoodMat);
      stile.position.set(sx, 0.72, 0.21);
      cg.add(stile);
    }
    for (const [lx, lz] of [[-0.22, -0.18], [0.22, -0.18], [-0.22, 0.18], [0.22, 0.18]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.44, 0.04), chairWoodMat);
      leg.position.set(lx, 0.22, lz);
      cg.add(leg);
    }
    root.add(cg);
  }
  addAuditoriumChair(-0.96, 0.72, 0.24);
  addAuditoriumChair(0.98, 1.12, -0.22);

  // 5 reactive mid-century auditorium attendees facing the stage (-Z), leaving projector screen center 100% clear!
  const audienceRigs = [];
  const audienceSeats = [
    [-2.05, 0.18, 0.48, Math.PI - 0.18, 0x45494e],
    [-1.78, 0.18, 1.32, Math.PI - 0.22, 0x3b4248],
    [1.38, 0.18, 0.12, Math.PI + 0.22, 0x3e474b],
    [2.08, 0.18, 0.58, Math.PI + 0.26, 0x4f463c],
    [1.82, 0.18, 1.36, Math.PI + 0.24, 0x4b4a44],
  ];
  for (const [ax, ay, az, ry, coat] of audienceSeats) {
    addAuditoriumChair(ax, az, ry - Math.PI);
    const attendee = buildStylizedPerson({ coatColor: coat, hairColor: 0x362b21, seated: true });
    attendee.position.set(ax, ay, az);
    attendee.rotation.y = ry;
    // Rest seated audience arms gently forward over seated thighs (grounded lap posture, zero dangling stubs!)
    attendee.userData.rig.leftArmPivot.rotation.set(-0.26, 0, 0.06);
    attendee.userData.rig.rightArmPivot.rotation.set(-0.26, 0, -0.06);
    root.add(attendee);
    audienceRigs.push({ group: attendee, rig: attendee.userData.rig, baseRotY: ry });
  }

  // Viewer's conference lap desk, blue grading pencil & Tilted Readable 3D Program Booklet
  const lapDesk = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.04, 0.50), woodMat);
  lapDesk.position.set(0, 0.96, 1.92);
  root.add(lapDesk);

  const bluePencil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.19, 8),
    new THREE.MeshStandardMaterial({ color: 0x2a528a, roughness: 0.45 })
  );
  bluePencil.rotation.z = Math.PI / 2;
  bluePencil.position.set(0.36, 0.99, 1.88);
  root.add(bluePencil);
  let pencilSlashT = 0;
  let slideFlashT = 0;

  const bookletMat = new THREE.MeshStandardMaterial({ map: bookClosedTex, roughness: 0.84 });
  const bookletGroup = new THREE.Group();
  bookletGroup.position.set(-0.04, 1.12, 1.90);
  bookletGroup.rotation.x = 0.54; // tilts top printed face cleanly toward camera at +Z!
  const bookletMesh = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.018, 0.34), bookletMat);
  bookletMesh.castShadow = true;
  bookletGroup.add(bookletMesh);
  root.add(bookletGroup);
  runtime.registerObject('s4.program_booklet', bookletGroup, { era: '1966', provenance: 'adaptation' });

  const CAMS = {
    's4.b01': { fov: 46, pos: [0.0, 1.54, 3.55], lookAt: [0.0, 1.04, -0.6] },
    's4.b02': { fov: 45, pos: [0.16, 1.56, 3.44], lookAt: [-0.36, 1.12, 0.25] },
    's4.b03': { fov: 45, pos: [0.0, 1.52, 3.45], lookAt: [0.10, 1.24, -1.2] },
    'roster_zoom': { fov: 35, pos: [-0.04, 1.52, 2.52], lookAt: [-0.04, 1.10, 1.90] },
    'minsky_glare': { fov: 37, pos: [0.18, 1.78, 2.42], lookAt: [-0.72, 1.38, 0.72] },
  };
  const camPos = new THREE.Vector3(...CAMS['s4.b01'].pos);
  const camLook = new THREE.Vector3(...CAMS['s4.b01'].lookAt);
  const camPosT = camPos.clone();
  const camLookT = camLook.clone();
  let camFovT = CAMS['s4.b01'].fov;

  const savedS4 = !runtime.isCapture ? runtime.world?.getSceneSnapshot('S4') : null;
  let beat = savedS4?.beat || 's4.b01';
  let rosterChecked = Boolean(savedS4?.rosterChecked);
  let bookletCrumpled = Boolean(savedS4?.bookletCrumpled);
  let rosterZoomed = false;
  let glaredAtMinsky = Boolean(savedS4?.glaredAtMinsky);
  let restraintNote = savedS4?.restraintNote || '';

  function persistS4() {
    if (runtime.isCapture || !runtime.world) return;
    runtime.world.saveSceneSnapshot('S4', { beat, rosterChecked, bookletCrumpled, glaredAtMinsky, restraintNote });
  }

  function setCam(key, instant = false) {
    const c = CAMS[key] || CAMS['s4.b01'];
    camPosT.set(...c.pos);
    camLookT.set(...c.lookAt);
    camFovT = c.fov;
    if (instant || runtime.isCapture || runtime.shell?.settings?.reducedMotion) {
      camPos.copy(camPosT);
      camLook.copy(camLookT);
      camera.fov = camFovT;
      camera.updateProjectionMatrix();
      camera.position.copy(camPos);
      camera.lookAt(camLook);
    }
  }

  function setBeat(b, instant = false) {
    beat = b;
    runtime.activeBeatId = b;
    rosterZoomed = false;
    glaredAtMinsky = false;
    setCam(b, instant);
    minskyStandingLegs.visible = (b === 's4.b02');
    minskyRig.legsGroup.visible = (b !== 's4.b02');
    if (b === 's4.b01') {
      bookletMat.map = bookClosedTex;
      bookletMesh.scale.set(1.0, 1.0, 1.0);
      bookletGroup.rotation.set(0.54, 0, 0);
      slideMat.map = slideHandTex;
      slideMat.emissiveMap = slideHandTex;
    } else if (b === 's4.b02') {
      bookletMat.map = bookletCrumpled ? bookCrumpledTex : bookOpenTex;
      bookletMesh.scale.set(1.52, 1.0, 1.08); // visibly swings wide open facing camera!
      bookletGroup.rotation.set(0.62, 0, 0);
      slideMat.map = slideHandTex;
      slideMat.emissiveMap = slideHandTex;
    } else {
      bookletMat.map = bookCrumpledTex;
      bookletMesh.scale.set(1.48, 1.0, 1.06);
      bookletGroup.rotation.set(0.58, 0.05, 0.06);
      slideMat.map = slideGfxTex;
      slideMat.emissiveMap = slideGfxTex;
    }
    bookletMat.needsUpdate = true;
    slideMat.needsUpdate = true;
    updateHud();
  }

  function updateHud() {
    if (beat === 's4.b01') {
      setHudContent({
        badge: 'S4 · 1966 波多黎各圣胡安希尔顿 · 模式识别会议（1/3 缺席名单）',
        subtitle: '1966 年圣胡安会议。你作为康奈尔工程师 Ron Swonger 入座；点击膝上 1966 会议手册翻开查看演讲名单。',
        status: '台上：SRI 学者 John Munson 正汇报手写识别神经网络 | 膝上：1966 会议日程册',
        buttons: [
          { act: 'open_roster', label: '[1 / 点击手册] 翻开 1966 会议日程核对名单', cls: 'wb-primary' },
        ],
      });
    } else if (beat === 's4.b02') {
      const sub = rosterZoomed
        ? '日程右页红字标着：F. Rosenblatt (CAL) — ABSENT（缺席）。此时前排左侧 Marvin Minsky 骤然起身发难！'
        : 'Minsky 起身指向讲台：“How can an intelligent young man like you,” he asked, “waste your time with something like this?” “This is an idea with no future.”';
      setHudContent({
        badge: 'S4 · 1966 圣胡安会场 · Minsky 起身发难与缺席名单（2/3）',
        subtitle: sub,
        status: restraintNote || 'Rosenblatt 未赴波多黎各（Absent）。满场哄笑，邻座 Richard Duda 侧身低声点出 MIT 与 SRI/CAL 正争夺同一批政府经费。',
        buttons: [
          { act: 'toggle_roster_zoom', label: `[1] ${rosterZoomed ? '抬头看礼堂全场' : '俯看名单 Rosenblatt ABSENT'}` },
          { act: 'crumple_booklet', label: '[2 / 点击手册] 蓝铅笔用力划过 ABSENT 并攥皱手册', cls: glaredAtMinsky ? 'wb-primary' : 'wb-accent' },
          { act: 'try_speak', label: `[3] ${glaredAtMinsky ? '坐回椅子收回目光' : '起身试图举手打断 Minsky'}`, cls: !glaredAtMinsky ? 'wb-primary' : '' },
        ],
      });
    } else {
      setHudContent({
        badge: 'S4 · 1966 圣胡安会场 · 赞誉与追问（3/3）',
        subtitle: '随后的计算机图形学报告上，Minsky 先称赞了它的巧妙，随即身体前倾补问一句：“Can a Perceptron do that?” 合上手册离场。',
        status: '点击合上皱巴巴的 1966 会议手册，前往 1969 年《Perceptrons》两点卡实验桌（S5）',
        buttons: [
          { act: 'close_exit', label: '[Enter / 点击手册] 合上会议手册离场 → 前往 S5', cls: 'wb-primary' },
        ],
      });
    }
  }

  function openRoster() {
    hideHoverTooltip();
    rosterChecked = true;
    runtime.world?.dispatch('s4.open_roster');
    runtime.audio.play('book_page');
    runtime.audio.play('murmur_laugh');
    runtime.emit('signal', { signal: 's4_absent_roster_checked' });
    setBeat('s4.b02');
    persistS4();
    // Swoop down to show the opened 3D "F. Rosenblatt (CAL) — ABSENT" roster page first!
    if (!runtime.isCapture) {
      rosterZoomed = true;
      setCam('roster_zoom');
      updateHud();
    }
    return { ok: true };
  }

  function toggleRosterZoom() {
    hideHoverTooltip();
    glaredAtMinsky = false;
    rosterZoomed = !rosterZoomed;
    setCam(rosterZoomed ? 'roster_zoom' : 's4.b02');
    runtime.audio.play('book_page');
    updateHud();
    return { ok: true };
  }

  function crumpleBooklet() {
    hideHoverTooltip();
    if (!rosterChecked) {
      rosterChecked = true;
      runtime.world?.dispatch('s4.open_roster');
    }
    bookletCrumpled = true;
    pencilSlashT = 1.0;
    slideFlashT = 1.0;
    runtime.world?.dispatch('s4.crumple_booklet');
    runtime.audio.play('pencil_scratch');
    runtime.audio.play('booklet_crumple');
    runtime.audio.play('slide_click');
    runtime.emit('signal', { signal: 's4_booklet_crumpled_or_marked' });
    setBeat('s4.b03');
    runtime.shell?.markCompleted('S4');
    persistS4();
    return { ok: true };
  }

  function trySpeak() {
    hideHoverTooltip();
    rosterZoomed = false;
    glaredAtMinsky = !glaredAtMinsky;
    setCam(glaredAtMinsky ? 'minsky_glare' : 's4.b02');
    restraintNote = glaredAtMinsky
      ? '你半起身刚要举手发声，木椅吱呀作响——邻座 Duda 立刻伸手轻按你手臂低语：“坐下，Ron——罗森布拉特今天没在波多黎各，MIT 正和我们抢同一批政府经费。”'
      : '满场哄笑声中你坐回椅子，只能攥紧膝上蓝铅笔与日程手册（史实无法改写）。';
    runtime.audio.play(glaredAtMinsky ? 'chair_creak' : 'murmur_laugh');
    if (glaredAtMinsky) runtime.audio.play('murmur_laugh');
    updateHud();
    return { ok: true };
  }

  function closeAndExit() {
    hideHoverTooltip();
    runtime.audio.play('book_page');
    runtime.emit('signal', { signal: 's4_program_closed_exit' });
    runtime.shell?.markCompleted('S4');
    runtime.shell?.gotoScene('S5');
    return { ok: true };
  }

  const wbEl = document.getElementById('workbench-bar');
  function onUiClick(e) {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.getAttribute('data-act');
    if (act === 'open_roster') openRoster();
    else if (act === 'toggle_roster_zoom') toggleRosterZoom();
    else if (act === 'crumple_booklet') crumpleBooklet();
    else if (act === 'try_speak') trySpeak();
    else if (act === 'close_exit') closeAndExit();
  }
  if (wbEl) wbEl.addEventListener('click', onUiClick);

  setBeat(beat, true);
  renderer.render(scene, camera);

  return {
    initialBeat: 's4.b01',
    gotoBeat(beatId) {
      if (beatId === 's4.b03') bookletCrumpled = true;
      setBeat(beatId, true);
      renderer.render(scene, camera);
    },
    onObjectClick(semanticId) {
      if (semanticId === 's4.program_booklet') {
        if (beat === 's4.b01') openRoster();
        else if (beat === 's4.b02') crumpleBooklet();
        else closeAndExit();
      } else if (semanticId === 's4.minsky_figure' || semanticId === 's4.munson_podium') {
        if (beat === 's4.b02') trySpeak();
      } else if (semanticId === 's4.duda_figure') {
        restraintNote = '邻座 Richard Duda（SRI）侧身低声说：MIT 与 SRI/康奈尔正在争夺同一批政府科研经费。';
        updateHud();
      }
    },
    onObjectHover(semanticId, _hit, ev) {
      renderer.domElement.style.cursor = semanticId ? 'pointer' : 'default';
      if (semanticId === 's4.program_booklet') {
        updateHoverTooltip(
          beat === 's4.b01' ? '1966 会议日程手册（点击翻开双页：核对 Frank Rosenblatt 缺席）' :
          beat === 's4.b02' ? '已翻开的 1966 会议日程（点击攥皱并划过 Absent）' :
          '皱巴巴的会议手册（点击合册离场前往 S5）',
          ev
        );
      } else if (semanticId === 's4.minsky_figure') updateHoverTooltip('Marvin Minsky（MIT）— 点击直视回应', ev);
      else if (semanticId === 's4.duda_figure') updateHoverTooltip('邻座 Richard Duda（SRI）— 点击听他低语', ev);
      else if (semanticId === 's4.munson_podium') updateHoverTooltip('讲台：John Munson（SRI）', ev);
      else hideHoverTooltip();
    },
    onKeyDown(e) {
      if (e.key === '1') {
        if (beat === 's4.b01') openRoster();
        else if (beat === 's4.b02') toggleRosterZoom();
      } else if (e.key === '2' && beat === 's4.b02') crumpleBooklet();
      else if (e.key === '3' && beat === 's4.b02') trySpeak();
      else if ((e.key === ' ' || e.key === 'Enter') && beat === 's4.b03') {
        e.preventDefault();
        closeAndExit();
      }
    },
    doAction(action) {
      if (action?.type === 'open_roster') return openRoster();
      if (action?.type === 'crumple_booklet') return crumpleBooklet();
      if (action?.type === 'close_exit') return closeAndExit();
      return { ok: false };
    },
    update(dt, elapsed) {
      const a = Math.min(1, dt * 4.8);
      camPos.lerp(camPosT, a);
      camLook.lerp(camLookT, a);
      if (Math.abs(camera.fov - camFovT) > 0.05) {
        camera.fov += (camFovT - camera.fov) * a;
        camera.updateProjectionMatrix();
      }
      camera.position.copy(camPos);
      camera.lookAt(camLook);

      // Live 3D kinetic theater animations!
      // 1. Minsky sits facing stage in b01, then STANDS UP & steps cleanly clear of his chair in b02 (3/4 dramatic profile!)
      const mStandX = beat === 's4.b02' ? -0.88 : -0.96;
      const mStandY = beat === 's4.b02' ? 0.56 : 0.18;
      const mStandZ = beat === 's4.b02' ? 0.44 : 0.72;
      const mRotY = beat === 's4.b02' ? 1.14 : (beat === 's4.b03' ? Math.PI - 0.12 : Math.PI - 0.18);
      const mRightArmX = beat === 's4.b02' ? -1.46 + Math.sin(elapsed * 3.5) * 0.06 : (beat === 's4.b03' ? -0.40 : -0.06);
      const mRightArmZ = beat === 's4.b02' ? -0.26 : -0.08;
      const mSpotT = beat === 's4.b02' ? 10.2 : (beat === 's4.b03' ? 2.4 : 0.0);

      minsky.position.x += (mStandX - minsky.position.x) * a;
      minsky.position.y += (mStandY - minsky.position.y) * a;
      minsky.position.z += (mStandZ - minsky.position.z) * a;
      minsky.rotation.y += (mRotY - minsky.rotation.y) * a;
      minskyRig.rightArmPivot.rotation.x += (mRightArmX - minskyRig.rightArmPivot.rotation.x) * a;
      minskyRig.rightArmPivot.rotation.z += (mRightArmZ - minskyRig.rightArmPivot.rotation.z) * a;
      minskyRig.torsoPivot.rotation.x += ((beat === 's4.b03' ? 0.14 : 0) - minskyRig.torsoPivot.rotation.x) * a;
      minskySpot.intensity += (mSpotT - minskySpot.intensity) * a;

      // 2. Richard Duda remains properly seated facing stage (back against chair!) and turns upper torso/head left in b02 to whisper!
      const dTorsoY = beat === 's4.b02' ? 0.48 : 0.0;
      const dHeadY = beat === 's4.b02' ? 0.56 : 0.0;
      const dLeftArmX = glaredAtMinsky ? -0.78 : (beat === 's4.b02' ? -0.28 : -0.06);
      duda.rotation.y += ((Math.PI + 0.22) - duda.rotation.y) * a;
      dudaRig.torsoPivot.rotation.y += (dTorsoY - dudaRig.torsoPivot.rotation.y) * a;
      dudaRig.headGroup.rotation.y += (dHeadY - dudaRig.headGroup.rotation.y) * a;
      dudaRig.leftArmPivot.rotation.x += (dLeftArmX - dudaRig.leftArmPivot.rotation.x) * a;

      // 3. John Munson subtly gestures at podium on Beat 1, pauses awkwardly under Minsky's glare on Beat 2
      munsonRig.rightArmPivot.rotation.x += (((beat === 's4.b01' ? -0.68 + Math.sin(elapsed * 2.2) * 0.1 : -0.18)) - munsonRig.rightArmPivot.rotation.x) * a;

      // 4. Reactive 1966 audience turns heads toward standing Minsky & subtly sways with laughter (I-0054!)
      for (let i = 0; i < audienceRigs.length; i++) {
        const aud = audienceRigs[i];
        const lookAtMinsky = beat === 's4.b02' ? (aud.group.position.x > -0.8 ? -0.42 : 0.36) : 0;
        const chuckle = beat === 's4.b02' ? Math.sin(elapsed * 5.2 + i * 1.4) * 0.05 : 0;
        aud.rig.headGroup.rotation.y += (lookAtMinsky - aud.rig.headGroup.rotation.y) * a;
        aud.rig.torsoPivot.rotation.x += (chuckle - aud.rig.torsoPivot.rotation.x) * a;
      }

      // 5. Blue pencil slashes across ABSENT line & 35mm projector beam flickers on slide change!
      if (pencilSlashT > 0) {
        pencilSlashT = Math.max(0, pencilSlashT - dt * 2.4);
        const s = Math.sin(pencilSlashT * Math.PI);
        bluePencil.position.set(0.08 + (1 - pencilSlashT) * 0.28, 1.18 + s * 0.04, 1.92);
        bluePencil.rotation.set(0.35, 0.25, Math.PI / 2 - 0.55);
      } else {
        bluePencil.position.lerp(new THREE.Vector3(0.36, 0.99, 1.88), a);
        bluePencil.rotation.z += (Math.PI / 2 - bluePencil.rotation.z) * a;
      }
      if (slideFlashT > 0) {
        slideFlashT = Math.max(0, slideFlashT - dt * 3.5);
        slideMat.emissiveIntensity = 0.34 + Math.sin(slideFlashT * Math.PI) * 0.22;
      } else {
        slideMat.emissiveIntensity = 0.34;
      }
    },
    getState() {
      return { beat, rosterChecked, bookletCrumpled, glaredAtMinsky };
    },
    dispose() {
      persistS4();
      if (wbEl) wbEl.removeEventListener('click', onUiClick);
      hideHoverTooltip();
      for (const d of disposables) d?.dispose?.();
    },
  };
}
