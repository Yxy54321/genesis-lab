/**
 * app/src/chapter1/s8-bay.js
 * S8: July 11, 1971 — Chesapeake Bay Distant Shoreline (Quiet Memorial Tribute).
 * STRICT CONSTITUTIONAL COMPLIANCE (C5 & C6):
 *  - Completely off-desk open summer coastal vista from distant quiet shoreline
 *  - ZERO boat/student POV, ZERO falling/water-struggle visuals, ZERO rescue or click gamification!
 *  - Preserves exact newspaper/colleague attribution ("报纸未说明海上发生了什么；据一位同事转述")
 *    and verbatim book quote Q-017 ("As he drowned in the bay, the boat kept going.", p28).
 */
import * as THREE from 'three';
import { evaluateBuoyancyPose } from '../runtime/physics.js';
import {
  createSkyGradientTexture,
  createWoodTexture,
  createWaterTexture,
} from './materials.js';
import {
  setHudContent,
  hideHoverTooltip,
} from './scene-kit.js';

export const S8_META = { era: '1971', provenance: 'book', pdf_page: 'p20, p28' };

export function createS8BayScene(runtime) {
  const { scene, camera, renderer } = runtime;
  const disposables = [];
  const track = (t) => { disposables.push(t); return t; };

  renderer.toneMappingExposure = 1.06;
  const skyTex = track(createSkyGradientTexture('#6f96b6', '#acc4d1', '#dce0d6'));
  scene.background = skyTex;
  // Smooth exponential summer haze softly dissolves water-to-sky horizon with ZERO hard horizontal stripe (I-0058!)
  scene.fog = new THREE.FogExp2(0xd2dad6, 0.022);

  scene.add(new THREE.HemisphereLight(0xf0f6fa, 0x627c85, 1.18));
  const summerSun = new THREE.DirectionalLight(0xffe9c6, 1.75);
  summerSun.position.set(14, 18, -12);
  summerSun.castShadow = false;
  scene.add(summerSun);

  const waterTex = track(createWaterTexture({ base: '#497388', crest: '#b8d3dd' }));
  const pilingWoodTex = track(createWoodTexture({ base: '#7b6c5a', streak: '#4f4438', seed: 808 }));

  const root = new THREE.Group();
  scene.add(root);

  // Quiet shimmering Chesapeake Bay water plane with crisp micro-wavelet bump normal & soft Fresnel sheen!
  const waterMat = new THREE.MeshStandardMaterial({
    map: waterTex,
    bumpMap: waterTex,
    bumpScale: 0.038,
    roughness: 0.30,
    metalness: 0.16,
  });
  const bayWater = new THREE.Mesh(new THREE.PlaneGeometry(180, 140), waterMat);
  bayWater.rotation.x = -Math.PI / 2;
  bayWater.position.set(0, 0, -42);
  bayWater.receiveShadow = false;
  root.add(bayWater);
  runtime.registerObject('s8.bay_water', bayWater, S8_META);

  // Gently feathered distant Maryland far-shore treeline dissolving organically into Chesapeake summer haze (zero hard box/trapezoid edge!)
  const shoreC = document.createElement('canvas');
  shoreC.width = 1024;
  shoreC.height = 128;
  const sCtx = shoreC.getContext('2d');
  sCtx.clearRect(0, 0, 1024, 128);
  const sg = sCtx.createLinearGradient(0, 32, 0, 124);
  sg.addColorStop(0.0, 'rgba(136, 158, 156, 0.0)');
  sg.addColorStop(0.35, 'rgba(132, 154, 152, 0.42)');
  sg.addColorStop(0.85, 'rgba(124, 146, 146, 0.56)');
  sg.addColorStop(1.0, 'rgba(124, 146, 146, 0.0)');
  sCtx.fillStyle = sg;
  sCtx.beginPath();
  sCtx.moveTo(0, 126);
  for (let x = 0; x <= 1024; x += 16) {
    const t = x / 1024;
    const edgeFade = Math.sin(t * Math.PI);
    const ridge = 18 + Math.sin(t * 17) * 9 + Math.cos(t * 31) * 5 + Math.sin(t * 7) * 12;
    const y = 114 - ridge * edgeFade;
    sCtx.lineTo(x, y);
  }
  sCtx.lineTo(1024, 126);
  sCtx.closePath();
  sCtx.fill();
  const farShoreTex = track(new THREE.CanvasTexture(shoreC));
  const farShore = new THREE.Mesh(
    new THREE.PlaneGeometry(116, 4.2),
    new THREE.MeshBasicMaterial({ map: farShoreTex, transparent: true, depthWrite: false, fog: true })
  );
  farShore.position.set(0, 1.35, -56);
  root.add(farShore);

  // Foreground weathered wooden shore pilings with wet waterline rings, iron bands & coiled hemp rope (s8.shore_piling)
  const pilingGroup = new THREE.Group();
  pilingGroup.position.set(-2.95, 0, 0.8);
  const woodMat = new THREE.MeshStandardMaterial({ map: pilingWoodTex, roughness: 0.88 });
  const wetWoodMat = new THREE.MeshStandardMaterial({ color: 0x4b463f, roughness: 0.54 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x3e3a36, roughness: 0.72, metalness: 0.45 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xb9a37b, roughness: 0.94 });
  // Soft feathered waterline foam/shadow halo around wooden pilings (ZERO sharp sticker rings, I-0068!)
  const ripC = document.createElement('canvas');
  ripC.width = 128; ripC.height = 128;
  const rctx = ripC.getContext('2d');
  const rg = rctx.createRadialGradient(64, 64, 24, 64, 64, 62);
  rg.addColorStop(0.0, 'rgba(26, 44, 54, 0.42)');
  rg.addColorStop(0.32, 'rgba(186, 212, 222, 0.22)');
  rg.addColorStop(0.58, 'rgba(186, 212, 222, 0.08)');
  rg.addColorStop(1.0, 'rgba(186, 212, 222, 0.0)');
  rctx.fillStyle = rg;
  rctx.fillRect(0, 0, 128, 128);
  const softRipTex = track(new THREE.CanvasTexture(ripC));
  const rippleMat = new THREE.MeshBasicMaterial({ map: softRipTex, transparent: true, depthWrite: false });
  // Soft feathered elliptical underwater wood reflections mounted directly on root (keeps shore_piling bbox crisp & zero hard edges!)
  const postReflC = document.createElement('canvas');
  postReflC.width = 128; postReflC.height = 128;
  const prCtx = postReflC.getContext('2d');
  const prg = prCtx.createRadialGradient(64, 34, 6, 64, 64, 60);
  prg.addColorStop(0.0, 'rgba(26, 38, 44, 0.44)');
  prg.addColorStop(0.55, 'rgba(26, 40, 48, 0.16)');
  prg.addColorStop(1.0, 'rgba(26, 40, 48, 0.0)');
  prCtx.fillStyle = prg;
  prCtx.fillRect(0, 0, 128, 128);
  const postReflTex = track(new THREE.CanvasTexture(postReflC));
  const postReflMat = new THREE.MeshBasicMaterial({ map: postReflTex, transparent: true, depthWrite: false });
  for (const [px, py, pz, h] of [[0, 0.82, 0, 1.15], [0.44, 0.72, -0.35, 0.92], [-0.46, 0.64, -0.62, 0.78]]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, h, 18), woodMat);
    post.position.set(px, py, pz);
    pilingGroup.add(post);
    const tideBand = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.164, 0.34, 18), wetWoodMat);
    tideBand.position.set(px, 0.26, pz);
    pilingGroup.add(tideBand);
    const ripple = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), rippleMat);
    ripple.rotation.x = -Math.PI / 2;
    ripple.position.set(px, 0.022, pz);
    pilingGroup.add(ripple);
    const postRefl = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 1.10), postReflMat);
    postRefl.rotation.x = -Math.PI / 2;
    postRefl.position.set(-2.95 + px, 0.018, 0.8 + pz + 0.42);
    root.add(postRefl);
    const ironRing = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.012, 8, 18), ironMat);
    ironRing.rotation.x = Math.PI / 2;
    ironRing.position.set(px, py + h / 2 - 0.08, pz);
    pilingGroup.add(ironRing);
  }
  for (let c = 0; c < 3; c++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.018, 8, 20), ropeMat);
    coil.rotation.x = Math.PI / 2 + 0.08;
    coil.position.set(0, 0.92 + c * 0.036, 0);
    pilingGroup.add(coil);
  }
  root.add(pilingGroup);
  runtime.registerObject('s8.shore_piling', pilingGroup, { era: '1971', provenance: 'adaptation' });

  // Distant small white TWO-SAIL sloop (#F5EFE1) quietly gliding far across the bay (NON-INTERACTIVE, C5/C6, I-0058!)
  const boatGroup = new THREE.Group();
  boatGroup.position.set(-2.4, 0.15, -20.5);
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.24, 0.48),
    new THREE.MeshStandardMaterial({ color: 0xeae4d6, roughness: 0.58 })
  );
  boatGroup.add(hull);
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.03, 2.35, 8),
    new THREE.MeshStandardMaterial({ color: 0x827462, roughness: 0.7 })
  );
  mast.position.set(0, 1.22, 0);
  boatGroup.add(mast);
  const sailMat = new THREE.MeshStandardMaterial({
    color: 0xf5efe1,
    emissive: 0xefe5ce,
    emissiveIntensity: 0.22,
    roughness: 0.82,
    side: THREE.DoubleSide,
  });
  // Mainsail (aft)
  const mainShape = new THREE.Shape();
  mainShape.moveTo(0, 0);
  mainShape.lineTo(0, 2.08);
  mainShape.lineTo(-1.12, 0.12);
  mainShape.closePath();
  const mainSail = new THREE.Mesh(new THREE.ShapeGeometry(mainShape), sailMat);
  mainSail.position.set(-0.04, 0.22, 0);
  boatGroup.add(mainSail);
  // Foresail / Jib (bow — completes authentic style-bible two-sail silhouette!)
  const jibShape = new THREE.Shape();
  jibShape.moveTo(0, 0.08);
  jibShape.lineTo(0, 1.82);
  jibShape.lineTo(0.82, 0.06);
  jibShape.closePath();
  const jibSail = new THREE.Mesh(new THREE.ShapeGeometry(jibShape), sailMat);
  jibSail.position.set(0.06, 0.22, 0);
  boatGroup.add(jibSail);
  // Subtle understated blurred reflection of the distant white sails on the bay surface (I-0068!)
  const reflC = document.createElement('canvas');
  reflC.width = 128; reflC.height = 128;
  const rfctx = reflC.getContext('2d');
  const rfg = rfctx.createLinearGradient(0, 0, 0, 128);
  rfg.addColorStop(0.0, 'rgba(244, 238, 224, 0.56)');
  rfg.addColorStop(0.48, 'rgba(232, 234, 226, 0.26)');
  rfg.addColorStop(1.0, 'rgba(200, 214, 218, 0.0)');
  rfctx.fillStyle = rfg;
  rfctx.beginPath();
  rfctx.moveTo(16, 0); rfctx.lineTo(112, 0); rfctx.lineTo(78, 126); rfctx.lineTo(50, 126); rfctx.closePath();
  rfctx.fill();
  const sailReflTex = track(new THREE.CanvasTexture(reflC));
  const sailRefl = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 3.6),
    new THREE.MeshBasicMaterial({ map: sailReflTex, transparent: true, depthWrite: false })
  );
  sailRefl.rotation.x = -Math.PI / 2;
  sailRefl.position.set(0, -0.11, 1.85);
  boatGroup.add(sailRefl);
  root.add(boatGroup);
  runtime.registerObject('s8.distant_sailboat', boatGroup, S8_META);

  camera.fov = 42;
  camera.updateProjectionMatrix();
  camera.position.set(0, 1.65, 6.2);
  camera.lookAt(0.4, 1.15, -18.0);

  let tributeElapsed = 0;
  let tributeReady = false;
  let lookOffsetX = 0;

  runtime.audio.play('bay_breeze');

  function updateHud() {
    setHudContent({
      badge: 'S8 · 1971 年 7 月 11 日 · 切萨皮克湾远景',
      subtitle: '1971 年夏，43 岁生日。报纸未说明海上发生了什么；据一位同事转述，帆杆击落他后，两名新手学生不知如何调头。',
      status: '“As he drowned in the bay, the boat kept going.”（p28） — 远岸静默',
      buttons: tributeReady || runtime.isCapture
        ? [{ act: 'goto_s9', label: '[Enter] 前往尾声：未解的两点卡（S9）→', cls: 'wb-primary' }]
        : [{ act: 'goto_s9', label: '远岸静观片刻……（白帆正缓缓远离，可按 [Enter] 前往尾声）', cls: '' }],
    });
  }

  const wbEl = document.getElementById('workbench-bar');
  function onUiClick(e) {
    const btn = e.target.closest('[data-act]');
    if (btn && btn.getAttribute('data-act') === 'goto_s9') {
      runtime.emit('signal', { signal: 's8_silent_tribute_completed' });
      runtime.shell?.markCompleted('S8');
      runtime.shell?.gotoScene('S9');
    }
  }
  if (wbEl) wbEl.addEventListener('click', onUiClick);

  // Mark S8 respectfully completable so Enter works gently without trapping players
  runtime.shell?.markCompleted('S8');
  updateHud();
  renderer.render(scene, camera);

  return {
    initialBeat: 's8.b01',
    gotoBeat() {
      updateHud();
      renderer.render(scene, camera);
    },
    onObjectClick() {
      // Strictly non-gamified: clicking bay or boat does NOTHING (C5/C6)
    },
    onObjectHover(_id, _hit, ev) {
      renderer.domElement.style.cursor = 'default';
      hideHoverTooltip();
      if (ev) {
        const normX = (ev.clientX / (window.innerWidth || 1440)) * 2 - 1;
        lookOffsetX = normX * 0.45; // subtle quiet horizontal gaze shift only
      }
    },
    onKeyDown(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        runtime.emit('signal', { signal: 's8_silent_tribute_completed' });
        runtime.shell?.gotoScene('S9');
      }
    },
    doAction(action) {
      if (action?.type === 'finish_tribute') {
        runtime.emit('signal', { signal: 's8_silent_tribute_completed' });
        runtime.shell?.gotoScene('S9');
        return { ok: true };
      }
      return { ok: false };
    },
    update(dt, elapsed) {
      tributeElapsed += dt;
      waterTex.offset.x = (elapsed * 0.012) % 1;
      waterTex.offset.y = (elapsed * 0.006) % 1;
      // Distant sailboat drifts slowly across the horizon with calm coastal hydrostatic buoyancy (C5/C6 non-interactive!)
      boatGroup.position.x = -2.4 + Math.min(8.5, tributeElapsed * 0.18);
      if (!runtime.isCapture) {
        const buoy = evaluateBuoyancyPose(elapsed, { baseY: 0.15, heaveAmp: 0.022, rollAmp: 0.026, pitchAmp: 0.012 });
        boatGroup.position.y = buoy.y;
        boatGroup.rotation.z = buoy.roll;
        boatGroup.rotation.x = buoy.pitch;
      } else {
        boatGroup.rotation.z = Math.sin(elapsed * 0.7) * 0.025;
      }
      camera.lookAt(0.4 + lookOffsetX, 1.15, -18.0);
      if (!tributeReady && tributeElapsed >= 3.0) {
        tributeReady = true;
        runtime.emit('signal', { signal: 's8_silent_tribute_completed' });
        updateHud();
      }
    },
    getState() {
      return { beat: 's8.b01', tributeElapsed: Number(tributeElapsed.toFixed(1)), tributeReady };
    },
    dispose() {
      if (wbEl) wbEl.removeEventListener('click', onUiClick);
      hideHoverTooltip();
      for (const d of disposables) d?.dispose?.();
    },
  };
}
