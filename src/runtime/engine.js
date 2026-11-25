/**
 * app/src/runtime/engine.js
 * Chapter-agnostic 3D experiential runtime (LOOP.md D15, §10.4, §11).
 * Handles WebGL color management, semantic object registry, raycast interactions,
 * deterministic capture mode (?capture=1), and conditional test hook (window.__gm).
 */
import * as THREE from 'three';
import { MechanicalAudioBus } from './audio.js';

export function createSeededRandom(seed = 19580707) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class ExperienceRuntime {
  constructor({ container, scenes = {}, initialScene = null, shellClass = null }) {
    this.container = container;
    this.scenes = scenes;
    this.params = new URLSearchParams(window.location.search);
    this.isCapture = this.params.get('capture') === '1';
    this.isTest = this.params.get('test') === '1';
    this.isPlaytest = this.params.get('playtest') === '1';
    this.seed = Number(this.params.get('seed') || 19580707);
    this.rng = createSeededRandom(this.seed);

    THREE.ColorManagement.enabled = true;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: this.isCapture });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight), 0.1, 120);
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.objects = new Map();
    this.events = [];
    this.fpsSamples = [];
    this.lastFrameTime = performance.now();
    this.elapsed = 0;
    this.activeScene = null;
    this.activeSceneId = null;
    this.activeBeatId = null;
    this.audio = new MechanicalAudioBus(this);
    this.shell = null;

    const gl = this.renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    this.webglRendererString = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    this.webglVendorString = dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR);

    this._bindEvents();
    if (shellClass) {
      this.shell = new shellClass(this);
    }
    if ((this.isCapture || this.isTest) && !this.isPlaytest) {
      this._exposeHook();
    }
    if (initialScene && this.scenes[initialScene]) {
      this.goto(initialScene);
    }
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  emit(type, detail = {}) {
    const ev = { t: Number(this.elapsed.toFixed(3)), ts: Date.now(), scene: this.activeSceneId, beat: this.activeBeatId, type, ...detail };
    this.events.push(ev);
    return ev;
  }

  registerObject(id, group, meta = {}) {
    group.userData.semanticId = id;
    group.userData.meta = meta;
    this.objects.set(id, { id, group, meta });
    return group;
  }

  clearScene() {
    if (this.activeScene && typeof this.activeScene.dispose === 'function') {
      this.activeScene.dispose();
    }
    while (this.scene.children.length > 0) {
      this.scene.remove(this.scene.children[0]);
    }
    this.objects.clear();
  }

  goto(sceneId, beatId = null) {
    const factory = this.scenes[sceneId];
    if (!factory) throw new Error(`Unknown scene: ${sceneId}`);
    this.clearScene();
    this.activeSceneId = sceneId;
    this.activeScene = factory(this);
    if (beatId && typeof this.activeScene.gotoBeat === 'function') {
      this.activeBeatId = beatId;
      this.activeScene.gotoBeat(beatId);
    } else {
      this.activeBeatId = this.activeScene.initialBeat || `${sceneId}.b01`;
    }
    this.emit('scene_enter', { scene: sceneId, beat: this.activeBeatId });
    this.shell?.onSceneChange?.();
    this.renderer.render(this.scene, this.camera);
  }

  doAction(action) {
    if (this.activeScene && typeof this.activeScene.doAction === 'function') {
      const res = this.activeScene.doAction(action);
      this.renderer.render(this.scene, this.camera);
      return res;
    }
    return { ok: false, reason: 'no_handler' };
  }

  getProjectedObjects() {
    const w = this.renderer.domElement.clientWidth || window.innerWidth;
    const h = this.renderer.domElement.clientHeight || window.innerHeight;
    const out = {};
    const box = new THREE.Box3();
    const corner = new THREE.Vector3();
    for (const [id, entry] of this.objects.entries()) {
      entry.group.updateWorldMatrix(true, true);
      box.setFromObject(entry.group);
      if (box.isEmpty()) continue;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      const xs = [box.min.x, box.max.x];
      const ys = [box.min.y, box.max.y];
      const zs = [box.min.z, box.max.z];
      for (const x of xs) for (const y of ys) for (const z of zs) {
        corner.set(x, y, z).project(this.camera);
        const sx = (corner.x * 0.5 + 0.5) * w;
        const sy = (-corner.y * 0.5 + 0.5) * h;
        minX = Math.min(minX, sx);
        minY = Math.min(minY, sy);
        maxX = Math.max(maxX, sx);
        maxY = Math.max(maxY, sy);
      }
      const clampedW = Math.max(0, Math.min(w, maxX) - Math.max(0, minX));
      const clampedH = Math.max(0, Math.min(h, maxY) - Math.max(0, minY));
      out[id] = {
        id,
        position: entry.group.position.toArray(),
        bbox2d: { x: Math.round(minX), y: Math.round(minY), w: Math.round(maxX - minX), h: Math.round(maxY - minY) },
        viewport_area_ratio: Number(((clampedW * clampedH) / (w * h)).toFixed(4)),
        meta: entry.meta,
      };
    }
    return out;
  }

  getFpsStats() {
    if (!this.fpsSamples.length) return { avg: 0, p5: 0, samples: 0 };
    const sorted = [...this.fpsSamples].sort((a, b) => a - b);
    const avg = sorted.reduce((a, b) => a + b, 0) / sorted.length;
    const p5 = sorted[Math.floor(sorted.length * 0.05)] ?? sorted[0];
    return { avg: Number(avg.toFixed(1)), p5: Number(p5.toFixed(1)), samples: sorted.length };
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });

    const isVisibleInHierarchy = (o) => {
      let cur = o;
      while (cur) {
        if (cur.visible === false) return false;
        cur = cur.parent;
      }
      return true;
    };

    const raycastTarget = (clientX, clientY) => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const roots = Array.from(this.objects.values()).map((o) => o.group);
      const hits = this.raycaster.intersectObjects(roots, true);
      const firstVisible = hits.find((h) => isVisibleInHierarchy(h.object));
      if (!firstVisible) return null;
      let obj = firstVisible.object;
      while (obj && !obj.userData.semanticId) obj = obj.parent;
      if (!obj) return null;
      return { semanticId: obj.userData.semanticId, hit: firstVisible };
    };

    this.renderer.domElement.addEventListener('pointerdown', (e) => {
      const tip = document.getElementById('hover-tooltip');
      if (tip) tip.style.display = 'none';
      const res = raycastTarget(e.clientX, e.clientY);
      if (res && this.activeScene && typeof this.activeScene.onObjectClick === 'function') {
        this.activeScene.onObjectClick(res.semanticId, res.hit, e);
      }
    });

    this.renderer.domElement.addEventListener('pointermove', (e) => {
      const res = raycastTarget(e.clientX, e.clientY);
      if (this.activeScene && typeof this.activeScene.onObjectHover === 'function') {
        this.activeScene.onObjectHover(res ? res.semanticId : null, res ? res.hit : null, e);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (this.activeScene && typeof this.activeScene.onKeyDown === 'function') {
        this.activeScene.onKeyDown(e);
      }
    });
  }

  _exposeHook() {
    window.__gm = {
      goto: (sceneId, beatId) => this.goto(sceneId, beatId),
      do: (action) => this.doAction(action),
      state: () => ({
        scene: this.activeSceneId,
        beat: this.activeBeatId,
        webglRenderer: this.webglRendererString,
        webglVendor: this.webglVendorString,
        fps: this.getFpsStats(),
        render: {
          calls: this.renderer.info.render.calls,
          triangles: this.renderer.info.render.triangles,
        },
        sceneState: this.activeScene && this.activeScene.getState ? this.activeScene.getState() : {},
      }),
      objects: () => this.getProjectedObjects(),
      events: () => [...this.events],
      chapterExport: () => (this.shell ? this.shell.getChapterExport() : null),
    };
  }

  _loop(now) {
    const rawDt = Math.max(0.001, (now - this.lastFrameTime) / 1000);
    this.lastFrameTime = now;
    if (rawDt < 0.5) {
      this.fpsSamples.push(1 / rawDt);
      if (this.fpsSamples.length > 120) this.fpsSamples.shift();
    }
    const dt = this.isCapture ? 1 / 60 : Math.min(rawDt, 0.05);
    this.elapsed += dt;
    if (this.activeScene && typeof this.activeScene.update === 'function') {
      this.activeScene.update(dt, this.elapsed);
    }
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this._loop);
  }
}
