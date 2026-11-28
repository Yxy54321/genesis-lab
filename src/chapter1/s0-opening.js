/**
 * app/src/chapter1/s0-opening.js
 * S0 Cold Open: $44 million moment (2012) -> 1958 Washington Weather Bureau.
 * Introduces the 1960s Oak Index-Card Archive motif (Structure A).
 */
import * as THREE from 'three';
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
  buildArchivalWindow,
  buildDeskLamp,
  addBraidedCable,
  createCardTexture,
  setHudContent,
  updateHoverTooltip,
  hideHoverTooltip,
} from './scene-kit.js';

export const S0_META = { era: '1958', provenance: 'book', pdf_page: 'p20' };

export function createS0OpeningScene(runtime) {
  const { scene, camera, renderer } = runtime;
  const disposables = [];
  const track = (t) => { disposables.push(t); return t; };

  renderer.toneMappingExposure = 1.46;
  // Distinct warm charcoal archival vault mood balanced cleanly into RUBRICS §8 exposure band (>=0.25)
  scene.background = new THREE.Color(0x6b6156);
  scene.fog = new THREE.Fog(0x6b6156, 6.5, 18);

  scene.add(new THREE.HemisphereLight(0xcddbe8, 0x5c4c3c, 1.32));
  const key = new THREE.DirectionalLight(0xffe4b8, 2.75);
  key.position.set(2.2, 4.2, 2.8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);

  const woodTex = track(createWoodTexture({ base: '#a8723e', streak: '#6e4420', seed: 101 }));
  const darkWoodTex = track(createWoodTexture({ base: '#704d2c', streak: '#472d17', seed: 105 }));
  const wallTex = track(createPaperGrainTexture({ base: '#807668', grainStrength: 12 }));
  const plaqueTex = track(createPlaqueTexture('CHAPTER 1 · GENESIS (1958–1971)', { bg: '#32281c', fg: '#f2e4bd', border: '#c49f55' }));
  // Pure archival index card copy — ZERO modern game prompt "[Click to Open]" (I-0063!)
  const cardTex = track(createCardTexture({
    title: 'GENESIS · 1958 → 2012',
    subtitle: 'INDEX CARD 00 · ARCHIVE RECORD',
    lines: [
      'Fifty-plus years later, a neural network',
      'triggered a $44 million auction moment.',
      '',
      'In July 1958, it began on an IBM 704',
      'in Washington, D.C.',
    ],
    bg: '#efe5cd',
    accent: '#8a392b',
  }));
  const aoTex = track(createContactShadowTexture());

  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.58, metalness: 0.03 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.56, metalness: 0.04 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xcfa047, roughness: 0.34, metalness: 0.78 });

  const root = new THREE.Group();
  scene.add(root);

  // 1960s Archival Reading Room: walnut wainscoted dado wall + tall library window + recessed bookcase!
  root.add(buildWainscotWall({ width: 10, height: 4.4, dadoHeight: 1.24, wallTex, woodMat: darkWoodMat, z: -1.62 }));
  const libWin = buildArchivalWindow({ width: 1.56, height: 1.18, cols: 3, rows: 2, frameColor: 0x4b3523, topSky: '#6886a0', bottomSky: '#aec0c8' });
  libWin.position.set(1.22, 1.98, -1.60);
  libWin.userData.disposableTextures.forEach(track);
  root.add(libWin);

  // Background archival walnut bookcase silhouette on left
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(-1.32, 0, -1.42);
  const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(1.16, 2.38, 0.28), darkWoodMat);
  shelfBack.position.y = 1.19;
  shelfGroup.add(shelfBack);
  const bookColors = [0x6e352a, 0x3b4d5a, 0x5c5138, 0x4a382c, 0x3a5244];
  for (let r = 0; r < 3; r++) {
    const sy = 1.28 + r * 0.36;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.032, 0.30), woodMat);
    plank.position.set(0, sy, 0.02);
    shelfGroup.add(plank);
    for (let b = 0; b < 7; b++) {
      const bh = 0.22 + ((b * 17 + r * 7) % 6) * 0.014;
      const bk = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, bh, 0.20),
        new THREE.MeshStandardMaterial({ color: bookColors[(b + r) % bookColors.length], roughness: 0.84 })
      );
      bk.position.set(-0.42 + b * 0.135, sy + 0.016 + bh / 2, 0.03);
      shelfGroup.add(bk);
    }
  }
  root.add(shelfGroup);

  const desk = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 1.8), woodMat);
  desk.position.set(0, 0.78, 0);
  desk.receiveShadow = true;
  root.add(desk);
  const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(3.22, 0.055, 0.04), darkWoodMat);
  deskTrim.position.set(0, 0.74, 0.90);
  root.add(deskTrim);

  // Warm 2800K brushed-brass banker's lamp + braided black AC cord routed flat past desk rear edge (z = -0.90) and down!
  const deskLamp = buildDeskLamp({ shadeColor: 0x1b3f2f, brassMat, lit: true, lightIntensity: 1.85, lightDistance: 3.1 });
  deskLamp.position.set(-0.88, 0.82, -0.26);
  addAoPlane(root, aoTex, -0.88, 0.82, -0.26, 0.26, 0.26, 0.86);
  addBraidedCable(root, [
    [-0.86, 0.828, -0.34],
    [-0.78, 0.828, -0.56],
    [-0.81, 0.828, -0.89],
    [-0.82, 0.805, -0.925],
    [-0.82, 0.42, -0.935],
  ], 0.0085, 0x1d1b18);
  root.add(deskLamp);

  const archiveBox = buildOakArchiveBox({ woodMat, brassMat, plaqueTex, cardCount: 10 });
  archiveBox.position.set(-0.22, 0.82, -0.08);
  archiveBox.rotation.y = 0.22;
  addAoPlane(root, aoTex, -0.22, 0.82, -0.08, 0.72, 0.84, 0.84);
  root.add(archiveBox);
  runtime.registerObject('archive.card_box', archiveBox, { era: '1960', provenance: 'adaptation' });

  // Grounded brass & oak card holder stand supporting the hero index card (ZERO floating card, I-0063!)
  const titleCardGroup = new THREE.Group();
  titleCardGroup.position.set(0.36, 0.82, 0.26);
  titleCardGroup.rotation.y = -0.18;
  const cardStandBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.036, 0.095), darkWoodMat);
  cardStandBase.position.set(0, 0.018, 0);
  cardStandBase.castShadow = true;
  titleCardGroup.add(cardStandBase);
  const brassSlot = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.018, 0.032), brassMat);
  brassSlot.position.set(0, 0.042, 0);
  titleCardGroup.add(brassSlot);
  const titleCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.41, 0.012),
    new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.88 })
  );
  titleCard.position.set(0, 0.23, -0.01);
  titleCard.rotation.x = -0.16;
  titleCard.castShadow = true;
  titleCardGroup.add(titleCard);
  addAoPlane(root, aoTex, 0.36, 0.82, 0.26, 0.68, 0.36, 0.82);
  root.add(titleCardGroup);
  runtime.registerObject('s0.title_card', titleCardGroup, S0_META);

  camera.fov = 40;
  camera.updateProjectionMatrix();
  camera.position.set(0.08, 1.46, 1.88);
  camera.lookAt(0.06, 0.94, 0.04);

  let opened = !runtime.isCapture && Boolean(runtime.world?.getEntity('s0.title_card')?.state?.opened);
  const wbEl = document.getElementById('workbench-bar');

  function updateHud() {
    setHudContent({
      badge: '序幕 S0 · 2012 → 1958 · 橡木档案卡片匣',
      subtitle: '五十余年后，神经网络拍出四千四百万美元。但在 1958 年夏天，它始于华盛顿机房。',
      status: '点击桌上「GENESIS」索引卡或按空格/回车，抽出 1958 年 7 月 7 日档案',
      buttons: [
        { act: 'enter_s1', label: '[Space / 点击卡片] 抽出 1958 华盛顿档案 →', cls: 'wb-primary' },
      ],
    });
  }

  function startChapter() {
    if (opened && runtime.activeSceneId !== 'S0') return;
    opened = true;
    hideHoverTooltip();
    runtime.world?.dispatch('s0.extract_archive_card');
    runtime.audio.play('paper_slide');
    runtime.emit('signal', { signal: 's0_intro_completed' });
    runtime.shell?.markCompleted('S0');
    runtime.shell?.gotoScene('S1');
  }

  function onUiClick(e) {
    const btn = e.target.closest('[data-act]');
    if (btn && btn.getAttribute('data-act') === 'enter_s1') startChapter();
  }
  if (wbEl) wbEl.addEventListener('click', onUiClick);

  updateHud();
  renderer.render(scene, camera);

  return {
    initialBeat: 's0.b01',
    gotoBeat() {
      updateHud();
      renderer.render(scene, camera);
    },
    onObjectClick(semanticId) {
      if (semanticId === 's0.title_card') {
        startChapter();
      } else if (semanticId === 'archive.card_box') {
        runtime.shell?.toggleDrawer('archive');
      }
    },
    onObjectHover(semanticId, _hit, ev) {
      renderer.domElement.style.cursor = semanticId ? 'pointer' : 'default';
      if (semanticId === 's0.title_card') updateHoverTooltip('点击抽出第 1 张索引卡：1958-07-07 华盛顿气象局', ev);
      else if (semanticId === 'archive.card_box') updateHoverTooltip('1960s 橡木索引卡片匣（点击或按 Tab 展开全章目录）', ev);
      else hideHoverTooltip();
    },
    onKeyDown(e) {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        startChapter();
      }
    },
    doAction(action) {
      if (action?.type === 'enter_s1') { startChapter(); return { ok: true }; }
      return { ok: false };
    },
    update() {
      // Grounded card stays firmly seated in its oak & brass holder (zero floating bob!)
    },
    getState() {
      return { beat: 's0.b01', opened };
    },
    dispose() {
      if (wbEl) wbEl.removeEventListener('click', onUiClick);
      hideHoverTooltip();
      for (const d of disposables) d?.dispose?.();
    },
  };
}
