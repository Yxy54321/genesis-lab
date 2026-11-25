/**
 * app/src/chapter1/smoke-scene.js
 * P0 smoke scene: a warm 1958 tabletop with an interactive cube that changes color on click.
 * Proves Three.js rendering, color management, raycasting, capture, and blind playtest loop.
 */
import * as THREE from 'three';

const PALETTE = [
  { name: '赤陶红', hex: 0xb84a39 },
  { name: '松石青', hex: 0x2f7d7a },
  { name: '暖赭黄', hex: 0xc9922e },
];

export function createSmokeScene(runtime) {
  const { scene, camera } = runtime;
  scene.background = new THREE.Color(0xcabca8);

  camera.position.set(0, 2.2, 4.2);
  camera.lookAt(0, 0.65, 0);

  // Warm incandescent studio light setup (era-appropriate 1958 palette)
  const hemi = new THREE.HemisphereLight(0xfff5e4, 0x7a6c5a, 1.35);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffeed6, 2.4);
  keyLight.position.set(3.2, 5.4, 3.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdce8f2, 0.85);
  fillLight.position.set(-3.5, 2.5, 1.5);
  scene.add(fillLight);

  // Grounded tabletop
  const tableGroup = new THREE.Group();
  const tableGeo = new THREE.BoxGeometry(4.4, 0.16, 2.8);
  const tableMat = new THREE.MeshStandardMaterial({ color: 0xb79d7e, roughness: 0.78, metalness: 0.04 });
  const tableMesh = new THREE.Mesh(tableGeo, tableMat);
  tableMesh.position.set(0, -0.08, 0);
  tableMesh.receiveShadow = true;
  tableGroup.add(tableMesh);
  scene.add(tableGroup);
  runtime.registerObject('smoke.table', tableGroup, { era: '1958', provenance: 'adaptation', role: 'surface' });

  // Interactive cube grounded exactly on y = 0
  let colorIndex = 0;
  let clicks = 0;

  const cubeGroup = new THREE.Group();
  cubeGroup.position.set(0, 0.55, 0);
  const cubeGeo = new THREE.BoxGeometry(1.1, 1.1, 1.1);
  const cubeMat = new THREE.MeshStandardMaterial({
    color: PALETTE[colorIndex].hex,
    roughness: 0.48,
    metalness: 0.08,
  });
  const cubeMesh = new THREE.Mesh(cubeGeo, cubeMat);
  cubeMesh.castShadow = true;
  cubeMesh.receiveShadow = true;
  cubeGroup.add(cubeMesh);
  scene.add(cubeGroup);
  runtime.registerObject('smoke.cube', cubeGroup, { era: '1958', provenance: 'adaptation', interactive: true });

  const statusEl = document.getElementById('status-line');
  const subtitleEl = document.getElementById('subtitle-bar');

  function updateHud() {
    const curr = PALETTE[colorIndex];
    if (statusEl) statusEl.textContent = `颜色：${curr.name}（点击次数：${clicks}）`;
    if (subtitleEl) {
      subtitleEl.textContent = clicks === 0
        ? '点击桌上的立方体，观察它的颜色变化。'
        : `立方体已变为${curr.name}。再次点击可继续切换。`;
    }
  }

  function cycleColor() {
    clicks += 1;
    colorIndex = (colorIndex + 1) % PALETTE.length;
    cubeMat.color.setHex(PALETTE[colorIndex].hex);
    updateHud();
    runtime.emit('cube_color_changed', {
      clicks,
      color_name: PALETTE[colorIndex].name,
      color_hex: '#' + PALETTE[colorIndex].hex.toString(16).padStart(6, '0'),
    });
  }

  updateHud();

  return {
    initialBeat: 'smoke.b01',
    onObjectClick(id) {
      if (id === 'smoke.cube') cycleColor();
    },
    doAction(action) {
      if (action === 'click_cube') {
        cycleColor();
        return { ok: true, clicks, color: PALETTE[colorIndex].name };
      }
      return { ok: false };
    },
    update(dt) {
      cubeGroup.rotation.y += dt * 0.35;
    },
    getState() {
      return { clicks, colorIndex, colorName: PALETTE[colorIndex].name };
    },
    dispose() {
      tableGeo.dispose();
      tableMat.dispose();
      cubeGeo.dispose();
      cubeMat.dispose();
    },
  };
}
