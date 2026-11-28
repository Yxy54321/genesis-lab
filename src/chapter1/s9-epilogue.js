/**
 * app/src/chapter1/s9-epilogue.js
 * S9: Epilogue — The Unsolved 1969 Two-Spot Card & Chapter 2 "PROMISE" Sunlit Door ("old ideas are new", p29/p37).
 * Spatial 3D epilogue (I-0042, I-0044): zero internal variable leaks ("xor_card"), uncropped lintel plaque,
 * and pushing open the oak door smoothly glides into a warm sunlit 3D corridor revealing the Chapter 2 easel plaque
 * instead of blocking the view with a flat HTML text modal!
 */
import * as THREE from 'three';
import { DampedSpring1D } from '../runtime/physics.js';
import {
  createWoodTexture,
  createPaperGrainTexture,
  createPlaqueTexture,
  createContactShadowTexture,
} from './materials.js';
import {
  addAoPlane,
  buildOakArchiveBox,
  buildWainscotWall,
  buildDeskLamp,
  addBraidedCable,
  createCardTexture,
  setHudContent,
  updateHoverTooltip,
  hideHoverTooltip,
} from './scene-kit.js';

export const S9_META = { era: '1986', provenance: 'adaptation', pdf_page: 'p29, p37' };

export function createS9EpilogueScene(runtime) {
  const { scene, camera, renderer } = runtime;
  const disposables = [];
  const track = (t) => { disposables.push(t); return t; };

  renderer.toneMappingExposure = 1.66;
  // Style-bible §1 S9: warm archival study room balanced cleanly into RUBRICS §8 exposure band (>=0.25) with glowing morning seam!
  scene.background = new THREE.Color(0x8c8173);
  scene.fog = new THREE.Fog(0x8c8173, 9, 24);

  scene.add(new THREE.HemisphereLight(0xf2e9da, 0x6b5c4d, 1.56));
  const morningSun = new THREE.DirectionalLight(0xffe9c2, 2.75);
  morningSun.position.set(2.2, 4.4, 2.8);
  morningSun.castShadow = true;
  scene.add(morningSun);

  // Subtle warm golden sunrise spill glowing around Chapter 2 doorway seam even before opening (I-0063!)
  const doorGlowLight = new THREE.PointLight(0xffe0a0, 3.6, 6.2, 1.3);
  doorGlowLight.position.set(0.35, 1.45, -1.75);
  scene.add(doorGlowLight);

  const woodTex = track(createWoodTexture({ base: '#855a34', streak: '#52341a', seed: 909 }));
  const doorWoodTex = track(createWoodTexture({ base: '#6f4625', streak: '#442812', seed: 910 }));
  // Rotated 90deg vertical grain texture strictly for vertical door jambs & vertical door panels (fixes UV orientation, I-0070!)
  const doorVertWoodTex = track(createWoodTexture({ base: '#6f4625', streak: '#442812', seed: 911 }));
  doorVertWoodTex.center.set(0.5, 0.5);
  doorVertWoodTex.rotation = Math.PI / 2;
  const floorWoodTex = track(createWoodTexture({ base: '#5a432f', streak: '#3a2a1c', seed: 915 }));
  const wallTex = track(createPaperGrainTexture({ base: '#968b7c', grainStrength: 11 }));
  const boxPlaqueTex = track(createPlaqueTexture('CHAPTER 1 · GENESIS (FILED)', { bg: '#32281c', fg: '#f2e4bd', border: '#c49f55' }));
  const doorPlaqueTex = track(createPlaqueTexture('CHAPTER 2 · PROMISE — "Old ideas are new."', { bg: '#2e3840', fg: '#f4e6c2', border: '#cfa455' }));
  const s5Carried = !runtime.isCapture && runtime.world?.getSceneSnapshot('S5')
    ? runtime.world.getEntity('s9.xor_card')?.state?.last_weights
    : null;
  const xorCardTex = track(createCardTexture({
    title: 'UNFILED CARD · 1969',
    subtitle: 'TWO-SPOT PROBLEM (XOR)',
    lines: s5Carried
      ? [
          '● ○  and  ○ ●  -> YES',
          '○ ○  and  ● ●  -> NO',
          `Last S5 bench: w1=${s5Carried.w1.toFixed(1)}, w2=${s5Carried.w2.toFixed(1)}, b=${s5Carried.bias.toFixed(1)}`,
          '"Are they two different colors?"',
          'Carry into Chapter 2: PROMISE',
        ]
      : [
          '● ○  and  ○ ●  -> YES',
          '○ ○  and  ● ●  -> NO',
          '',
          '"Are they two different colors?"',
          'Carry into Chapter 2: PROMISE',
        ],
    bg: '#efe5cd',
    accent: '#8a392b',
  }));
  const corridorBoardTex = track(createCardTexture({
    title: 'CHAPTER 2 · PROMISE',
    subtitle: '"Old ideas are new."',
    lines: [
      'Mid-1980s: Hinton & Rumelhart',
      'break symmetry with random weights',
      'and backpropagation — solving the',
      '1969 two-spot card at last.',
    ],
    bg: '#f7efe0',
    border: '#c79e54',
    accent: '#2c5b40',
    width: 640,
    height: 420,
  }));
  const aoTex = track(createContactShadowTexture());

  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.60 });
  const doorWoodMat = new THREE.MeshStandardMaterial({ map: doorWoodTex, roughness: 0.56 });
  const doorVertWoodMat = new THREE.MeshStandardMaterial({ map: doorVertWoodTex, roughness: 0.56 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xcfa047, roughness: 0.34, metalness: 0.78 });

  const root = new THREE.Group();
  scene.add(root);

  // Warm aged hardwood reading-room floor beneath desk (eliminates bare grey floor corner on bottom-right, I-0067!)
  const roomFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 10),
    new THREE.MeshStandardMaterial({ map: floorWoodTex, roughness: 0.74 })
  );
  roomFloor.rotation.x = -Math.PI / 2;
  roomFloor.receiveShadow = true;
  root.add(roomFloor);

  // Architectural archival reading room: walnut wainscoted back wall + recessed oak door jambs + paneled door leaf + banker's desk lamp
  root.add(buildWainscotWall({ width: 10.4, height: 5.0, dadoHeight: 1.24, wallTex, woodMat: doorWoodMat, z: -1.75 }));

  // Sunlit Chapter 2 Doorway + Spatial 3D Corridor Reveal behind the door (s9.chapter2_door)
  const doorFrameGroup = new THREE.Group();
  doorFrameGroup.position.set(0.35, 0, -1.68);
  // Architectural left/right molded wooden door jambs with vertical wood grain (I-0070!)
  for (const jx of [-0.66, 0.66]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.34, 0.14), doorVertWoodMat);
    jamb.position.set(jx, 1.17, 0.02);
    doorFrameGroup.add(jamb);
  }
  const warmGlowBack = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 2.28),
    new THREE.MeshBasicMaterial({ color: 0xf4e3be })
  );
  warmGlowBack.position.set(0, 1.18, -1.55);
  doorFrameGroup.add(warmGlowBack);

  // Corridor side walls framing the warm sunlit threshold
  const corrWallMat = new THREE.MeshStandardMaterial({ color: 0xe7dbc2, roughness: 0.85 });
  for (const cx of [-0.62, 0.62]) {
    const cw = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.3), corrWallMat);
    cw.rotation.y = cx < 0 ? Math.PI / 2 : -Math.PI / 2;
    cw.position.set(cx, 1.18, -0.78);
    doorFrameGroup.add(cw);
  }
  const corrFloor = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 1.6), woodMat);
  corrFloor.rotation.x = -Math.PI / 2;
  corrFloor.position.set(0, 0.01, -0.78);
  doorFrameGroup.add(corrFloor);

  // Freestanding 3D Wooden Archival Easel Plaque inside the sunlit Chapter 2 threshold (replaces HTML modal wall!)
  const corridorBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.56, 0.024),
    new THREE.MeshStandardMaterial({ map: corridorBoardTex, roughness: 0.72 })
  );
  corridorBoard.position.set(0, 1.32, -0.96);
  doorFrameGroup.add(corridorBoard);

  // Wide uncropped lintel plaque (I-0042)
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.22, 0.14), doorWoodMat);
  lintel.position.set(0, 2.36, 0.02);
  doorFrameGroup.add(lintel);
  const doorPlaque = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 0.18), new THREE.MeshStandardMaterial({ map: doorPlaqueTex, roughness: 0.45 }));
  doorPlaque.position.set(0, 2.36, 0.095);
  doorFrameGroup.add(doorPlaque);

  // Soft warm golden sunrise spill (#F7D694) glowing gently along the right door jamb & wall (zero harsh white bar, I-0070!)
  const doorSeamMat = new THREE.MeshBasicMaterial({ color: 0xf6d592 });
  const seamRight = new THREE.Mesh(new THREE.PlaneGeometry(0.036, 2.26), doorSeamMat);
  seamRight.position.set(0.585, 1.14, 0.015);
  doorFrameGroup.add(seamRight);
  const haloC = document.createElement('canvas');
  haloC.width = 128; haloC.height = 64;
  const hctx = haloC.getContext('2d');
  const hg = hctx.createLinearGradient(0, 0, 128, 0);
  hg.addColorStop(0.0, 'rgba(255, 224, 158, 0.0)');
  hg.addColorStop(0.28, 'rgba(255, 224, 158, 0.42)');
  hg.addColorStop(0.52, 'rgba(255, 218, 148, 0.24)');
  hg.addColorStop(1.0, 'rgba(255, 214, 140, 0.0)');
  hctx.fillStyle = hg;
  hctx.fillRect(0, 0, 128, 64);
  const haloTex = track(new THREE.CanvasTexture(haloC));
  const seamHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 2.28),
    new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false })
  );
  seamHalo.position.set(0.76, 1.14, 0.10);
  doorFrameGroup.add(seamHalo);
  const seamBottom = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.028), doorSeamMat);
  seamBottom.position.set(0, 0.016, 0.032);
  doorFrameGroup.add(seamBottom);

  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.58, 0, 0.02);
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.14, 2.25, 0.06), doorVertWoodMat);
  doorLeaf.position.set(0.57, 1.14, 0);
  doorLeaf.castShadow = true;
  doorPivot.add(doorLeaf);
  // Classic recessed oak door panel moldings + brass keyhole escutcheon
  const panelTrimMat = new THREE.MeshStandardMaterial({ color: 0x482c14, roughness: 0.60 });
  for (const [py, ph] of [[1.64, 0.72], [0.64, 0.74]]) {
    const inset = new THREE.Mesh(new THREE.BoxGeometry(0.76, ph, 0.072), panelTrimMat);
    inset.position.set(0.57, py, 0);
    doorPivot.add(inset);
  }
  const escutcheon = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.18, 0.014), brassMat);
  escutcheon.position.set(1.01, 1.04, 0.036);
  doorPivot.add(escutcheon);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 12), brassMat);
  knob.position.set(1.01, 1.06, 0.065);
  doorPivot.add(knob);
  doorFrameGroup.add(doorPivot);
  root.add(doorFrameGroup);
  runtime.registerObject('s9.chapter2_door', doorFrameGroup, S9_META);

  // Foreground Archival Desk + Brushed-Brass Banker's Lamp with visible black AC cord + Filed Oak Card Box + 1969 Two-Spot Card!
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.25), woodMat);
  desk.position.set(-0.15, 0.78, 0.28);
  desk.receiveShadow = true;
  root.add(desk);
  const epLamp = buildDeskLamp({ shadeColor: 0x1b3f2f, brassMat, lit: true, lightIntensity: 1.75, lightDistance: 2.9 });
  epLamp.position.set(-1.14, 0.82, 0.02);
  addAoPlane(root, aoTex, -1.14, 0.82, 0.02, 0.24, 0.24, 0.84);
  addBraidedCable(root, [
    [-1.12, 0.828, -0.06],
    [-1.04, 0.828, -0.20],
    [-1.05, 0.828, -0.338],
    [-1.06, 0.805, -0.372],
    [-1.06, 0.42, -0.382],
  ], 0.0085, 0x1d1b18);
  root.add(epLamp);

  const archiveBox = buildOakArchiveBox({ woodMat, brassMat, plaqueTex: boxPlaqueTex, cardCount: 9 });
  archiveBox.position.set(-0.62, 0.82, 0.02);
  archiveBox.rotation.y = 0.24;
  addAoPlane(root, aoTex, -0.62, 0.82, 0.02, 0.72, 0.84, 0.84);
  root.add(archiveBox);
  runtime.registerObject('archive.card_box', archiveBox, { era: '1960', provenance: 'adaptation' });

  const xorCardGroup = new THREE.Group();
  xorCardGroup.position.set(0.22, 0.82, 0.14);
  xorCardGroup.rotation.y = -0.14;
  const xorStand = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.032, 0.085), doorWoodMat);
  xorStand.position.set(0, 0.016, 0);
  xorStand.castShadow = true;
  xorCardGroup.add(xorStand);
  const xorSlot = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.014, 0.028), brassMat);
  xorSlot.position.set(0, 0.036, 0);
  xorCardGroup.add(xorSlot);
  const xorCardMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.30, 0.012),
    new THREE.MeshStandardMaterial({ map: xorCardTex, roughness: 0.88 })
  );
  xorCardMesh.position.set(0, 0.175, -0.01);
  xorCardMesh.rotation.x = -0.18;
  xorCardMesh.castShadow = true;
  xorCardGroup.add(xorCardMesh);
  addAoPlane(root, aoTex, 0.22, 0.82, 0.14, 0.52, 0.34, 0.82);
  root.add(xorCardGroup);
  runtime.registerObject('s9.xor_card', xorCardGroup, S9_META);

  const camPos = new THREE.Vector3(-0.06, 1.62, 2.38);
  const camLook = new THREE.Vector3(0.06, 1.24, -0.60);
  const camPosT = camPos.clone();
  const camLookT = camLook.clone();
  const cardPosT = xorCardGroup.position.clone();

  camera.fov = 44;
  camera.updateProjectionMatrix();
  camera.position.copy(camPos);
  camera.lookAt(camLook);

  const savedS9 = !runtime.isCapture ? runtime.world?.getSceneSnapshot('S9') : null;
  let cardPicked = savedS9 ? Boolean(savedS9.cardPicked) : false;
  let doorOpened = savedS9 ? Boolean(savedS9.doorOpened) : false;
  // Heavy 38kg solid-oak Chapter 2 door hinge spring inertia!
  const doorSpring = new DampedSpring1D({
    value: doorOpened ? -1.15 : 0,
    target: doorOpened ? -1.15 : 0,
    stiffness: 42,
    damping: 13.5,
    mass: 1.6,
  });

  function persistS9() {
    if (runtime.isCapture || !runtime.world) return;
    runtime.world.saveSceneSnapshot('S9', { cardPicked, doorOpened });
  }

  if (cardPicked) {
    cardPosT.set(0.32, 1.14, 0.78);
    xorCardGroup.position.copy(cardPosT);
  }
  if (doorOpened) {
    doorPivot.rotation.y = -1.15;
    camPosT.set(0.28, 1.48, 1.15);
    camLookT.set(0.35, 1.34, -2.5);
    camPos.copy(camPosT);
    camLook.copy(camLookT);
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    cardPosT.set(0.64, 1.16, 0.34);
    xorCardGroup.position.copy(cardPosT);
  }

  const wbEl = document.getElementById('workbench-bar');

  function updateHud() {
    setHudContent({
      badge: 'S9 · 尾声 · 未解的两点卡与第二章之门（PROMISE）',
      subtitle: doorOpened
        ? '门扉推开，“Old ideas are new.” 十余年后的 1980 年代中期，Hinton 与 Rumelhart 用反向传播与随机初始权重解开了这张 1969 年的两点卡。'
        : cardPicked
          ? '你已拾起这张 1969 年未归档的两点卡——点击前方标有「CHAPTER 2 · PROMISE」的橡木门扉推开它。'
          : '全章卡片均已归档，只有桌前这张 1969 年两点卡尚悬而未决。点击拾起它，再推开第二章 PROMISE 的门。',
      status: doorOpened
        ? '✓ 第一章《GENESIS》全流程体验完成 · 已携带 1969 两点卡迈向第二章 PROMISE（按 [Tab] 可重访任意幕）'
        : `1969 两点卡：${cardPicked ? '已拿在手中' : '待拾起'} | 第二章之门：待推开${s5Carried ? ` | 保留自 S5 旋钮 (${s5Carried.w1.toFixed(1)}, ${s5Carried.w2.toFixed(1)}, ${s5Carried.bias.toFixed(1)})` : ''}`,
      buttons: doorOpened
        ? [{ act: 'open_archive', label: '[Tab] 打开橡木索引卡片匣重访任意幕', cls: 'wb-primary' }]
        : [
            { act: 'pick_card', label: `[1] 拾起 1969 两点卡${cardPicked ? ' ✓' : ''}`, cls: !cardPicked ? 'wb-primary' : '', disabled: cardPicked },
            { act: 'open_door', label: '[2] 推开 CHAPTER 2 · PROMISE 之门', cls: cardPicked ? 'wb-primary' : '' },
          ],
    });
  }

  function pickCard() {
    hideHoverTooltip();
    cardPicked = true;
    cardPosT.set(0.32, 1.14, 0.78);
    runtime.world?.dispatch('s9.pick_xor_card');
    runtime.audio.play('card_place');
    persistS9();
    updateHud();
    return { ok: true };
  }

  function openDoor() {
    hideHoverTooltip();
    if (!cardPicked) pickCard();
    doorOpened = true;
    doorSpring.target = -1.15;
    doorSpring.impulse(-0.6);
    if (runtime.isCapture) {
      doorSpring.snap(-1.15);
      doorPivot.rotation.y = -1.15;
    }
    // Glide warmly toward the open sunlit Chapter 2 threshold while carrying the two-spot card!
    camPosT.set(0.28, 1.48, 1.15);
    camLookT.set(0.35, 1.34, -2.5);
    cardPosT.set(0.64, 1.16, 0.34);
    runtime.world?.dispatch('s9.open_chapter2_door');
    runtime.audio.play('door_open');
    runtime.emit('signal', { signal: 's9_chapter1_completed', xor_card_carried: true });
    runtime.shell?.markCompleted('S9', { xor_card_carried: true });
    persistS9();
    updateHud();
    return { ok: true, xor_card_carried: true };
  }

  function onUiClick(e) {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.getAttribute('data-act');
    if (act === 'pick_card') pickCard();
    else if (act === 'open_door') openDoor();
    else if (act === 'open_archive') runtime.shell?.toggleDrawer('archive');
  }
  if (wbEl) wbEl.addEventListener('click', onUiClick);

  updateHud();
  renderer.render(scene, camera);

  return {
    initialBeat: 's9.b01',
    gotoBeat() {
      updateHud();
      renderer.render(scene, camera);
    },
    onObjectClick(semanticId) {
      if (semanticId === 's9.xor_card') pickCard();
      else if (semanticId === 's9.chapter2_door') openDoor();
      else if (semanticId === 'archive.card_box') runtime.shell?.toggleDrawer('archive');
    },
    onObjectHover(semanticId, _hit, ev) {
      renderer.domElement.style.cursor = semanticId ? 'pointer' : 'default';
      if (semanticId === 's9.xor_card') updateHoverTooltip('未归档的 1969 年两点卡（点击拾起带向第二章）', ev);
      else if (semanticId === 's9.chapter2_door') updateHoverTooltip('CHAPTER 2 · PROMISE — “old ideas are new”（点击推开门扉）', ev);
      else if (semanticId === 'archive.card_box') updateHoverTooltip('已归档的第一章卡片匣（点击或按 Tab 重访任意幕）', ev);
      else hideHoverTooltip();
    },
    onKeyDown(e) {
      if (e.key === '1') pickCard();
      else if (e.key === '2' || e.key === 'Enter') {
        e.preventDefault();
        if (!doorOpened) openDoor();
      }
    },
    doAction(action) {
      if (action?.type === 'pick_card') return pickCard();
      if (action?.type === 'open_door') return openDoor();
      return { ok: false };
    },
    update(dt) {
      const a = Math.min(1, dt * 4.2);
      doorPivot.rotation.y = doorSpring.step(dt);
      doorGlowLight.intensity += ((doorOpened ? 4.2 : 2.6) - doorGlowLight.intensity) * a;
      xorCardGroup.position.lerp(cardPosT, Math.min(1, dt * 6));
      camPos.lerp(camPosT, a);
      camLook.lerp(camLookT, a);
      camera.position.copy(camPos);
      camera.lookAt(camLook);
    },
    getState() {
      return {
        beat: 's9.b01',
        cardPicked,
        doorOpened,
        xor_card_carried: doorOpened,
        carriedS5Weights: s5Carried ? { ...s5Carried } : null,
      };
    },
    dispose() {
      persistS9();
      if (wbEl) wbEl.removeEventListener('click', onUiClick);
      hideHoverTooltip();
      for (const d of disposables) d?.dispose?.();
    },
  };
}
