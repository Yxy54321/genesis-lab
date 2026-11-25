/**
 * app/src/chapter1/scene-kit.js
 * Shared 1960s Archival Kodachrome Documentary (dir2) scene primitives & dynamic canvas helpers
 * used across Chapter 1 scenes (S0–S9). Guarantees consistent warm/cool lighting balance,
 * grounded contact AO, respectful stylized silhouettes (C6), and crisp readable diegetic props.
 */
import * as THREE from 'three';

export function makeCanvasTex(canvas, { repeatX = 1, repeatY = 1 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function addAoPlane(parent, aoTex, x, y, z, sx, sz, opacity = 0.82) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(sx, sz),
    new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, opacity, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y + 0.002, z);
  parent.add(m);
  return m;
}

export function createCardTexture({
  title = '',
  subtitle = '',
  lines = [],
  bg = '#ebe0c8',
  border = '#a9936c',
  accent = '#7d3428',
  width = 512,
  height = 340,
} = {}) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = border;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, width - 16, height - 16);
  ctx.strokeStyle = 'rgba(90,72,48,0.22)';
  ctx.lineWidth = 2;
  for (let y = 104; y < height - 24; y += 34) {
    ctx.beginPath(); ctx.moveTo(24, y); ctx.lineTo(width - 24, y); ctx.stroke();
  }
  ctx.fillStyle = accent;
  ctx.fillRect(24, 24, width - 48, 8);
  ctx.fillStyle = '#1f1a15';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(title, 28, 66);
  if (subtitle) {
    ctx.fillStyle = '#5a4935';
    ctx.font = 'bold 17px "Courier New", monospace';
    ctx.fillText(subtitle, 28, 94);
  }
  ctx.fillStyle = '#25201a';
  ctx.font = '20px Georgia, serif';
  lines.forEach((ln, i) => {
    ctx.fillText(ln, 28, 132 + i * 34);
  });
  return makeCanvasTex(c);
}

export function createNewspaperTexture({
  masthead = 'THE NEW YORK TIMES',
  date = 'JULY 8, 1958',
  headline = 'NEW NAVY DEVICE LEARNS BY DOING',
  sublines = [],
  bg = '#dfd4bc',
} = {}) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 640);
  ctx.strokeStyle = '#3a332b';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 488, 616);

  ctx.fillStyle = '#1b1713';
  ctx.textAlign = 'center';
  ctx.font = 'bold 28px Georgia, "Times New Roman", serif';
  ctx.fillText(masthead, 256, 62);
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(28, 76); ctx.lineTo(484, 76); ctx.stroke();
  ctx.font = 'bold 16px "Courier New", monospace';
  ctx.fillText(date, 256, 102);
  ctx.beginPath(); ctx.moveTo(28, 114); ctx.lineTo(484, 114); ctx.stroke();

  // Bold multi-line headline
  ctx.font = 'bold 30px Georgia, serif';
  const words = headline.split(' ');
  const hLines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > 20) {
      hLines.push(cur.trim());
      cur = w;
    } else {
      cur = (cur + ' ' + w).trim();
    }
  }
  if (cur) hLines.push(cur);
  hLines.forEach((ln, idx) => {
    ctx.fillText(ln, 256, 162 + idx * 38);
  });

  const bodyStart = 186 + hLines.length * 38;
  ctx.beginPath(); ctx.moveTo(40, bodyStart - 16); ctx.lineTo(472, bodyStart - 16); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillStyle = '#29221b';
  sublines.forEach((ln, idx) => {
    ctx.fillText(ln, 36, bodyStart + 18 + idx * 34);
  });
  return makeCanvasTex(c);
}

export function createDoublePageSpreadTexture({
  leftTitle = '',
  leftSubtitle = '',
  leftLines = [],
  rightTitle = '',
  rightLines = [],
  quote = '',
  highlightLine = '',
  bg = '#f3ead6',
  accent = '#7c3428',
} = {}) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 640);

  // Center gutter crease shadow for genuine open-book / magazine 3D spread feel
  const gutter = ctx.createLinearGradient(472, 0, 552, 0);
  gutter.addColorStop(0, 'rgba(60,44,24,0)');
  gutter.addColorStop(0.48, 'rgba(42,30,18,0.28)');
  gutter.addColorStop(0.52, 'rgba(42,30,18,0.28)');
  gutter.addColorStop(1, 'rgba(60,44,24,0)');
  ctx.fillStyle = gutter;
  ctx.fillRect(472, 0, 80, 640);

  // Subtle archival paper borders
  ctx.strokeStyle = '#b9a684';
  ctx.lineWidth = 5;
  ctx.strokeRect(18, 18, 476, 604);
  ctx.strokeRect(530, 18, 476, 604);

  // Left page
  ctx.fillStyle = accent;
  ctx.fillRect(36, 36, 440, 8);
  ctx.fillStyle = '#1f1a15';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(leftTitle, 38, 82, 434);
  if (leftSubtitle) {
    ctx.fillStyle = '#5d4a35';
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillText(leftSubtitle, 38, 114, 434);
  }
  ctx.fillStyle = '#25201a';
  ctx.font = '21px Georgia, "Songti SC", serif';
  leftLines.forEach((ln, idx) => {
    ctx.fillText(ln, 38, 158 + idx * 36, 434);
  });

  // Right page
  ctx.fillStyle = accent;
  ctx.fillRect(548, 36, 440, 8);
  ctx.fillStyle = '#1f1a15';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(rightTitle, 550, 82, 434);
  let ry = 132;
  if (quote) {
    ctx.fillStyle = '#e6dac0';
    ctx.fillRect(548, 106, 440, 124);
    ctx.fillStyle = accent;
    ctx.fillRect(548, 106, 7, 124);
    ctx.fillStyle = '#211812';
    ctx.font = 'italic 20px Georgia, serif';
    const words = quote.split(' ');
    const qLines = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > 34) { qLines.push(cur.trim()); cur = w; }
      else cur = (cur + ' ' + w).trim();
    }
    if (cur) qLines.push(cur);
    qLines.slice(0, 4).forEach((ql, qi) => {
      ctx.fillText(ql, 566, 134 + qi * 28, 412);
    });
    ry = 266;
  }
  ctx.fillStyle = '#262019';
  ctx.font = '21px Georgia, "Songti SC", serif';
  rightLines.forEach((ln, idx) => {
    const isHi = highlightLine && ln.includes(highlightLine);
    if (isHi) {
      ctx.fillStyle = 'rgba(162, 48, 34, 0.16)';
      ctx.fillRect(548, ry + idx * 38 - 25, 440, 34);
      ctx.fillStyle = '#8b2419';
      ctx.font = 'bold 22px "Courier New", monospace';
    } else {
      ctx.fillStyle = '#262019';
      ctx.font = '21px Georgia, "Songti SC", serif';
    }
    ctx.fillText(ln, 552, ry + idx * 38, 430);
  });

  return makeCanvasTex(c);
}

/**
 * Respectful stylized mid-century human silhouette with articulated rig (Constitution C6).
 * Fixes bald side-fringe alignment cleanly so zero floating geometry appears at any angle.
 */
let _woolBumpTex = null;
function getWoolBumpTexture() {
  if (_woolBumpTex) return _woolBumpTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  // Subtle 1960s worsted wool micro-weave grain to eliminate plastic/rubber specular sheen!
  for (let y = 0; y < 128; y += 2) {
    for (let x = 0; x < 128; x += 2) {
      const v = 112 + (((x * 13 + y * 29 + (x ^ y) * 7) % 32));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  _woolBumpTex = tex;
  return tex;
}

/**
 * Pure procedural offline indoor warm/cool PMREM reflection environment for polished metal hero props (e.g. S2 silver creamer).
 */
export function createStudioEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x4a3b2e);
  // Cool daylight window card (left-upper)
  const winCard = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 4),
    new THREE.MeshBasicMaterial({ color: 0xe6f0fa, side: THREE.DoubleSide })
  );
  winCard.position.set(-4, 3.2, 2.5);
  winCard.lookAt(0, 0, 0);
  envScene.add(winCard);
  // Warm 2800K café pendant bounce (top-front)
  const lampCard = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 4.5),
    new THREE.MeshBasicMaterial({ color: 0xffe0aa, side: THREE.DoubleSide })
  );
  lampCard.position.set(1.8, 4.5, 3.2);
  lampCard.lookAt(0, 0, 0);
  envScene.add(lampCard);
  // Dark warm walnut reflection band below horizon (gives authentic silver metallic contrast!)
  const tableBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: 0x3b2414, side: THREE.DoubleSide })
  );
  tableBounce.rotation.x = -Math.PI / 2;
  tableBounce.position.y = -2.2;
  envScene.add(tableBounce);
  // Warm plaster right wall bounce
  const wallBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 5),
    new THREE.MeshBasicMaterial({ color: 0xb8aa94, side: THREE.DoubleSide })
  );
  wallBounce.position.set(5, 1.5, -1);
  wallBounce.lookAt(0, 0, 0);
  envScene.add(wallBounce);
  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt;
}

export function buildStylizedPerson({
  coatColor = 0x454a4e,
  shirtColor = 0xdcd4c0,
  skinColor = 0xc9a88a,
  hairColor = 0x2c241e,
  tieColor = 0x2a2f36,
  glasses = false,
  bald = false,
  wideEars = false,
  partedHair = false,
  seated = true,
  showLegs = false,
} = {}) {
  const g = new THREE.Group();
  const woolBump = getWoolBumpTexture();
  // Matte worsted-wool & warm matte clay documentary figure materials (roughness 0.90-0.97 -> ZERO shiny toy/plastic feel, I-0069!)
  const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.97, metalness: 0.0, bumpMap: woolBump, bumpScale: 0.004 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.92, metalness: 0.0 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.91, metalness: 0.0 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.95, metalness: 0.0, bumpMap: woolBump, bumpScale: 0.005 });
  const tieMat = new THREE.MeshStandardMaterial({ color: tieColor, roughness: 0.88, metalness: 0.0 });
  const trouserMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(coatColor).multiplyScalar(0.76), roughness: 0.97, metalness: 0.0, bumpMap: woolBump, bumpScale: 0.004 });

  const baseY = seated ? 0.52 : 0.85;
  const legsGroup = new THREE.Group();
  if (showLegs) {
    // Grounded trousers for standing/rising figures (e.g. standing Minsky — toggled visible when standing!)
    for (const lx of [-0.085, 0.085]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.56, 14), trouserMat);
      leg.position.set(lx, baseY - 0.24, 0);
      leg.castShadow = true;
      legsGroup.add(leg);
    }
  }
  g.add(legsGroup);

  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, baseY, 0);
  g.add(torsoPivot);

  // Sculpted continuous LatheGeometry suit jacket bust (smooth anatomical shoulder slope — ZERO protruding ball joints!)
  const bustProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.205, 0.0),
    new THREE.Vector2(0.215, 0.14),
    new THREE.Vector2(0.228, 0.36),
    new THREE.Vector2(0.218, 0.47),
    new THREE.Vector2(0.165, 0.53),
    new THREE.Vector2(0.088, 0.56),
    new THREE.Vector2(0.0, 0.56),
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(bustProfile, 24), coatMat);
  torso.scale.set(1.04, 1.0, 0.66);
  torso.castShadow = true;
  torsoPivot.add(torso);

  // Flush sculpted shirt V-front & narrow 1960s tie nested cleanly inside the front chest (ZERO protruding white cone!)
  const shirtShape = new THREE.Shape();
  shirtShape.moveTo(0, -0.17);
  shirtShape.lineTo(0.062, 0.01);
  shirtShape.lineTo(-0.062, 0.01);
  shirtShape.closePath();
  const shirtV = new THREE.Mesh(new THREE.ShapeGeometry(shirtShape), shirtMat);
  shirtV.position.set(0, 0.535, 0.144);
  shirtV.rotation.x = -0.14;
  torsoPivot.add(shirtV);

  const collarRing = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.042, 16), shirtMat);
  collarRing.position.set(0, 0.558, 0.006);
  torsoPivot.add(collarRing);

  const tieShape = new THREE.Shape();
  tieShape.moveTo(-0.011, 0.0);
  tieShape.lineTo(0.011, 0.0);
  tieShape.lineTo(0.017, -0.145);
  tieShape.lineTo(0, -0.165);
  tieShape.lineTo(-0.017, -0.145);
  tieShape.closePath();
  const tie = new THREE.Mesh(new THREE.ShapeGeometry(tieShape), tieMat);
  tie.position.set(0, 0.535, 0.149);
  tie.rotation.x = -0.14;
  torsoPivot.add(tie);

  const lapelMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(coatColor).multiplyScalar(0.84), roughness: 0.85 });
  for (const side of [-1, 1]) {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.165, 0.010), lapelMat);
    lapel.position.set(side * 0.056, 0.455, 0.140);
    lapel.rotation.z = side * -0.28;
    lapel.rotation.y = side * 0.24;
    lapel.rotation.x = -0.10;
    torsoPivot.add(lapel);
  }

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.585, 0);
  torsoPivot.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 0.10, 14), skinMat);
  headGroup.add(neck);

  // Sculpted documentary silhouette head + subtle nose ridge + sculpted ears (wide ears for Minsky per style-bible §4!)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.122, 22, 18), skinMat);
  head.scale.set(0.92, 1.08, 0.96);
  head.position.y = 0.145;
  head.castShadow = true;
  headGroup.add(head);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.038, 8), skinMat);
  nose.rotation.x = Math.PI * 0.45;
  nose.position.set(0, 0.135, 0.118);
  headGroup.add(nose);

  const earW = wideEars ? 0.028 : 0.017;
  const earH = wideEars ? 0.046 : 0.036;
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(earW, 10, 8), skinMat);
    ear.scale.set(0.62, earH / earW, 0.55);
    ear.position.set(side * (wideEars ? 0.118 : 0.110), 0.142, -0.004);
    headGroup.add(ear);
  }

  if (!bald) {
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.126, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat
    );
    hair.scale.set(0.93, 1.04, 0.98);
    hair.position.set(0, 0.162, -0.012);
    hair.rotation.x = partedHair ? -0.34 : -0.22;
    if (partedHair) hair.rotation.z = 0.12;
    headGroup.add(hair);
  } else {
    // Narrow subtle rear-only hair wrap strictly at back of skull (-Z = 1.5*PI, ZERO black crescent on side profile, I-0069!)
    const rearHairMat = new THREE.MeshStandardMaterial({ color: 0x453d36, roughness: 0.95, metalness: 0.0 });
    const fringe = new THREE.Mesh(
      new THREE.SphereGeometry(0.123, 18, 10, Math.PI * 1.18, Math.PI * 0.64, Math.PI * 0.48, Math.PI * 0.24),
      rearHairMat
    );
    fringe.scale.set(0.92, 1.02, 0.96);
    fringe.position.set(0, 0.145, -0.006);
    headGroup.add(fringe);
  }

  if (glasses) {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 0.38 });
    for (const gx of [-0.042, 0.042]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.0045, 8, 18), frameMat);
      rim.position.set(gx, 0.155, 0.114);
      headGroup.add(rim);
      // Glasses temple arms reaching back cleanly to the ears!
      const temple = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.006, 0.115), frameMat);
      temple.position.set(gx > 0 ? 0.088 : -0.088, 0.156, 0.056);
      temple.rotation.y = gx > 0 ? -0.18 : 0.18;
      headGroup.add(temple);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.005, 0.005), frameMat);
    bridge.position.set(0, 0.155, 0.116);
    headGroup.add(bridge);
  }

  // Seamless nested tailored sleeves tucked well inside bust shoulder contour (ZERO outer silhouette step/notch, I-0069!)
  const sleeveProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.036, 0.0),
    new THREE.Vector2(0.041, 0.14),
    new THREE.Vector2(0.047, 0.28),
    new THREE.Vector2(0.046, 0.35),
    new THREE.Vector2(0.028, 0.39),
    new THREE.Vector2(0.0, 0.40),
  ];
  const sleeveGeo = new THREE.LatheGeometry(sleeveProfile, 18);
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.168, 0.438, 0.006);
    const armMesh = new THREE.Mesh(sleeveGeo, coatMat);
    armMesh.position.set(0, -0.355, 0.028);
    armMesh.rotation.x = -0.22;
    armMesh.castShadow = true;
    pivot.add(armMesh);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.032, 0.022, 14), shirtMat);
    cuff.position.set(0, -0.362, 0.095);
    cuff.rotation.x = -0.22;
    pivot.add(cuff);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.031, 14, 10), skinMat);
    hand.scale.set(0.76, 1.14, 0.84);
    hand.position.set(0, -0.388, 0.106);
    pivot.add(hand);
    pivot.rotation.z = side * -0.04;
    torsoPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = makeArm(-1);
  const rightArmPivot = makeArm(1);

  g.userData.rig = { torsoPivot, headGroup, leftArmPivot, rightArmPivot, legsGroup };
  return g;
}

/**
 * 1960s Oak Index-Card Archive Box (Structure A signature motif across S0 & S9).
 */
export function buildOakArchiveBox({ woodMat, brassMat, plaqueTex, cardCount = 9 } = {}) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.62), woodMat);
  base.position.y = 0.09;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const cavity = new THREE.Mesh(
    new THREE.BoxGeometry(0.39, 0.06, 0.54),
    new THREE.MeshStandardMaterial({ color: 0x2c2015, roughness: 0.9 })
  );
  cavity.position.y = 0.16;
  g.add(cavity);

  // Brass label holder on front face
  const holder = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.068, 0.014), brassMat);
  holder.position.set(0, 0.10, 0.312);
  g.add(holder);
  if (plaqueTex) {
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.052),
      new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.5 })
    );
    label.position.set(0, 0.10, 0.321);
    g.add(label);
  }

  // Row of cream archival index cards inside box
  const cardMat = new THREE.MeshStandardMaterial({ color: 0xeadfc6, roughness: 0.92 });
  const tabMat = new THREE.MeshStandardMaterial({ color: 0xc99c5b, roughness: 0.82 });
  for (let i = 0; i < cardCount; i++) {
    const cz = -0.22 + (i / Math.max(1, cardCount - 1)) * 0.44;
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.008), cardMat);
    card.position.set(0, 0.21, cz);
    card.rotation.x = -0.10;
    card.castShadow = true;
    g.add(card);
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.022, 0.008), tabMat);
    tab.position.set(-0.12 + (i % 3) * 0.12, 0.295, cz - 0.01);
    g.add(tab);
  }
  return g;
}

export function setHudContent({ badge, subtitle, status, buttons = [] }) {
  const badgeEl = document.getElementById('scene-badge');
  const subtitleEl = document.getElementById('subtitle-bar');
  const statusEl = document.getElementById('status-line');
  const wbEl = document.getElementById('workbench-bar');
  if (badgeEl && badge !== undefined) badgeEl.textContent = badge;
  if (subtitleEl && subtitle !== undefined) subtitleEl.textContent = subtitle;
  if (statusEl && status !== undefined) statusEl.textContent = status;
  if (wbEl) {
    wbEl.innerHTML = buttons
      .map(
        (b) =>
          `<button type="button" data-act="${b.act}" class="wb-btn ${b.cls || ''}" ${b.disabled ? 'disabled' : ''}>${b.label}</button>`
      )
      .join('');
  }
}

export function updateHoverTooltip(text, event) {
  const tip = document.getElementById('hover-tooltip');
  if (!tip) return;
  const modal = document.getElementById('modal-host');
  const drawer = document.getElementById('drawer-host');
  if (!text || !event || (modal && modal.innerHTML.trim()) || (drawer && drawer.innerHTML.trim())) {
    tip.style.display = 'none';
    return;
  }
  tip.textContent = text;
  tip.style.display = 'block';
  tip.style.left = `${Math.min(window.innerWidth - 360, event.clientX + 16)}px`;
  tip.style.top = `${Math.max(12, event.clientY - 34)}px`;
}

export function hideHoverTooltip() {
  const tip = document.getElementById('hover-tooltip');
  if (tip) tip.style.display = 'none';
}


/**
 * Reusable 1958–1985 multi-pane recessed architectural window (style-bible §3.1: NEVER blown-out pure white!).
 * Supports cool daylight, dusk twilight, or slatted venetian blinds.
 */
export function buildArchivalWindow({
  width = 1.65,
  height = 1.12,
  cols = 3,
  rows = 2,
  frameColor = 0x3b352e,
  topSky = '#8fa9bc',
  bottomSky = '#cfd9dc',
  blinds = false,
} = {}) {
  const g = new THREE.Group();
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, topSky);
  grad.addColorStop(1, bottomSky);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 384);
  if (blinds) {
    // Crisp 1960s–1980s office venetian blind slats with soft light gaps
    for (let y = 12; y < 384; y += 22) {
      ctx.fillStyle = 'rgba(214, 206, 188, 0.86)';
      ctx.fillRect(0, y, 512, 13);
      ctx.fillStyle = 'rgba(72, 66, 58, 0.32)';
      ctx.fillRect(0, y + 13, 512, 3);
    }
    // Vertical venetian pull tapes
    ctx.fillStyle = 'rgba(130, 122, 108, 0.65)';
    ctx.fillRect(92, 0, 10, 384);
    ctx.fillRect(410, 0, 10, 384);
  } else {
    // Subtle soft diagonal glass sheen + distant soft overcast horizon band
    ctx.fillStyle = 'rgba(255, 250, 240, 0.08)';
    ctx.beginPath();
    ctx.moveTo(40, 0); ctx.lineTo(190, 0); ctx.lineTo(60, 384); ctx.lineTo(0, 384);
    ctx.closePath();
    ctx.fill();
  }
  const paneTex = makeCanvasTex(c);
  const frameMat = new THREE.MeshStandardMaterial({ color: frameColor, roughness: 0.52, metalness: 0.25 });

  // Outer recessed frame casing + sill
  const border = 0.065;
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(width + border * 2, border, 0.09), frameMat);
  topBar.position.set(0, height / 2 + border / 2, 0.02);
  g.add(topBar);
  const botSill = new THREE.Mesh(new THREE.BoxGeometry(width + border * 3, border * 1.15, 0.14), frameMat);
  botSill.position.set(0, -height / 2 - border / 2, 0.045);
  g.add(botSill);
  for (const sx of [-1, 1]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(border, height, 0.09), frameMat);
    jamb.position.set(sx * (width / 2 + border / 2), 0, 0.02);
    g.add(jamb);
  }

  // Interior glass pane (soft emissive sky tint, strictly capped <= 0.24 so NEVER overexposed!)
  const pane = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map: paneTex, emissiveMap: paneTex, emissive: 0xffffff, emissiveIntensity: 0.22, roughness: 0.28 })
  );
  pane.position.z = 0.004;
  g.add(pane);

  // Architectural mullions (cols & rows)
  for (let i = 1; i < cols; i++) {
    const mx = -width / 2 + (width * i) / cols;
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.026, height, 0.045), frameMat);
    mull.position.set(mx, 0, 0.022);
    g.add(mull);
  }
  for (let j = 1; j < rows; j++) {
    const my = -height / 2 + (height * j) / rows;
    const munt = new THREE.Mesh(new THREE.BoxGeometry(width, 0.026, 0.045), frameMat);
    munt.position.set(0, my, 0.022);
    g.add(munt);
  }

  g.userData.disposableTextures = [paneTex];
  return g;
}

/**
 * Reusable mid-century walnut wainscoted architectural backwall (chair rail, lower paneling, baseboard, pilasters).
 */
export function buildWainscotWall({
  width = 10,
  height = 4.6,
  dadoHeight = 1.28,
  wallTex,
  woodMat,
  z = -1.65,
  pilasters = 4,
} = {}) {
  const g = new THREE.Group();
  g.position.set(0, 0, z);

  // Upper plaster wall
  const upperH = height - dadoHeight;
  const upperWall = new THREE.Mesh(
    new THREE.PlaneGeometry(width, upperH),
    new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.90 })
  );
  upperWall.position.set(0, dadoHeight + upperH / 2, 0);
  upperWall.receiveShadow = true;
  g.add(upperWall);

  // Lower dark walnut wainscoting dado
  const dado = new THREE.Mesh(new THREE.BoxGeometry(width, dadoHeight, 0.04), woodMat);
  dado.position.set(0, dadoHeight / 2, 0.02);
  dado.receiveShadow = true;
  g.add(dado);

  // Chair rail molding cap & baseboard
  const trimMat = woodMat.clone();
  trimMat.color = woodMat.color.clone().multiplyScalar(0.78);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.055, 0.075), trimMat);
  rail.position.set(0, dadoHeight, 0.04);
  g.add(rail);
  const baseBoard = new THREE.Mesh(new THREE.BoxGeometry(width, 0.12, 0.065), trimMat);
  baseBoard.position.set(0, 0.06, 0.035);
  g.add(baseBoard);

  // Recessed wainscot vertical stiles
  const span = Math.min(width - 1.2, 6.4);
  for (let i = 0; i <= pilasters; i++) {
    const px = -span / 2 + (span * i) / pilasters;
    const stile = new THREE.Mesh(new THREE.BoxGeometry(0.065, dadoHeight - 0.16, 0.028), trimMat);
    stile.position.set(px, dadoHeight / 2, 0.046);
    g.add(stile);
  }
  return g;
}

/**
 * Reusable 1960s brass & green-enamel banker's/studio desk lamp with braided cord & 2800K warm light pool.
 */
export function buildDeskLamp({
  shadeColor = 0x1b3f2f,
  brassMat,
  lit = true,
  lightIntensity = 2.0,
  lightDistance = 3.2,
} = {}) {
  const g = new THREE.Group();
  // Authentic brushed antique brass PBR (style-bible metalness 0.78, roughness 0.36 — ZERO pale butter-yellow plastic, I-0070!)
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x866328, roughness: 0.36, metalness: 0.78 });
  const darkBaseRingMat = new THREE.MeshStandardMaterial({ color: 0x4f3a18, roughness: 0.44, metalness: 0.72 });
  const baseFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.092, 0.014, 28), darkBaseRingMat);
  baseFoot.position.y = 0.007;
  baseFoot.castShadow = true;
  g.add(baseFoot);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.084, 0.028, 28), stemMat);
  base.position.y = 0.026;
  base.castShadow = true;
  g.add(base);
  // Vintage brass toggle switch pin on lamp base
  const switchBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.014, 10), new THREE.MeshStandardMaterial({ color: 0x26221e, roughness: 0.5 }));
  switchBtn.position.set(0.042, 0.040, 0.032);
  g.add(switchBtn);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.014, 0.36, 16), stemMat);
  stem.position.y = 0.21;
  stem.castShadow = true;
  g.add(stem);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.026, 0.032, 16), stemMat);
  collar.position.set(0, 0.402, 0);
  g.add(collar);
  const shadeOuter = new THREE.Mesh(
    new THREE.ConeGeometry(0.128, 0.115, 32, 1, true),
    new THREE.MeshStandardMaterial({ color: shadeColor, roughness: 0.28, metalness: 0.22, side: THREE.FrontSide })
  );
  shadeOuter.position.set(0, 0.355, 0);
  shadeOuter.castShadow = true;
  g.add(shadeOuter);
  const shadeInner = new THREE.Mesh(
    new THREE.ConeGeometry(0.123, 0.110, 32, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xf4e8ce,
      emissive: lit ? 0xffc466 : 0x000000,
      emissiveIntensity: lit ? 0.34 : 0,
      roughness: 0.55,
      side: THREE.BackSide,
    })
  );
  shadeInner.position.set(0, 0.355, 0);
  g.add(shadeInner);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.024, 14, 10),
    new THREE.MeshStandardMaterial({
      color: lit ? 0xffe6b0 : 0x8a8275,
      emissive: lit ? 0xffc668 : 0x000000,
      emissiveIntensity: lit ? 0.65 : 0,
      roughness: 0.30,
    })
  );
  bulb.position.set(0, 0.34, 0);
  g.add(bulb);

  if (lit && lightIntensity > 0) {
    // Offset slightly out from brass stem so it casts a soft warm desktop pool without turning the stem neon-bright!
    const pool = new THREE.PointLight(0xffd28c, lightIntensity, lightDistance, 1.55);
    pool.position.set(0.10, 0.28, 0.12);
    g.add(pool);
  }
  return g;
}

/**
 * Reusable cloth/rubber braided electrical cable (style-bible §5: zero wireless desk machines!).
 */
export function addBraidedCable(parent, points, radius = 0.0085, color = 0x252320) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curve, 24, radius, 8, false);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.86, metalness: 0.06 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}
