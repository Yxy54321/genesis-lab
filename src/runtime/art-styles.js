/**
 * app/src/runtime/art-styles.js
 * Studio-Grade Real-Time Multi-Style 3D Rendering Pipeline for Genius Makers Chapter 1 (100% offline, zero external assets).
 *
 * Curated 4-Style Lineup (`v1.3-art-polish`):
 *  - 'illustration' : 1960s Editorial Gouache & Brush-Ink (New Yorker / Ligne Claire painterly brushwork, painted specular bands,
 *                     pressure-modulated sepia ink, sunlit rim pop, paper-broken shadow pen hatching & rag paper relief)
 *  - 'watercolor'   : Archival 300gsm Storybook Watercolor (zero CAD wireframes, 3D paper tooth bump relief, wet-on-wet fluid wash,
 *                     drying pigment tide-line pooling, split cool/warm glaze & broken 2B graphite pencil underdrawing)
 *  - 'risograph'    : 1960s University-Press Soy-Ink Risograph (true 3-plate subtractive overprint: 15° vermilion, 75° Prussian teal,
 *                     45° sunflower ochre with authentic plate misregistration, aligned crisp keyplate & soy-ink drum grain)
 *  - 'kodachrome'   : Original 1960s Kodachrome Documentary PBR baseline (zero overhead direct render)
 */
import * as THREE from 'three';

export const ART_STYLES = [
  {
    id: 'illustration',
    name: '水粉插画',
    fullName: '1960s 报刊水粉插画（笔触水粉 & 蘸水钢笔）',
    desc: '不透明水粉干湿笔触、手绘金属高光带、轻重变化钢笔线与棉纸肌理',
  },
  {
    id: 'watercolor',
    name: '水彩绘本',
    fullName: '300g 棉纸水彩绘本（湿画晕染 & 2B 铅笔稿）',
    desc: '冷压水彩纸凹凸肌理、颜料边缘干结积色、冷暖罩染与断续铅笔线稿',
  },
  {
    id: 'risograph',
    name: '复古孔版画',
    fullName: '1960s 大学出版社孔版印刷（三色大豆油墨）',
    desc: '朱红/普鲁士蓝/赭黄三色版错位叠印、多角度半调网点与滚筒油墨颗粒',
  },
  {
    id: 'kodachrome',
    name: '柯达纪实',
    fullName: '1960s 柯达克罗姆纪录片实景（原版 PBR）',
    desc: '原始物理材质、锤纹钢柜与真实软阴影（v1.1 基准版）',
  },
];

export const ART_STYLE_IDS = ART_STYLES.map((s) => s.id);

function makeGradientTexture(values, nearest = true) {
  const data = new Uint8Array(values.length * 4);
  for (let i = 0; i < values.length; i++) {
    const v = Math.max(0, Math.min(255, Math.round(values[i])));
    data[i * 4 + 0] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, values.length, 1, THREE.RGBAFormat);
  tex.minFilter = nearest ? THREE.NearestFilter : THREE.LinearFilter;
  tex.magFilter = nearest ? THREE.NearestFilter : THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

const POST_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const POST_FRAG = /* glsl */ `
precision highp float;

uniform sampler2D tDiffuse;
uniform sampler2D tDepth;
uniform vec2 uResolution;
uniform float uNear;
uniform float uFar;
uniform float uExposure;
uniform int uStyleMode; // 1=illustration, 2=watercolor, 3=risograph
uniform float uTime;

varying vec2 vUv;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i + vec2(0.0, 0.0)), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbmPaper(vec2 p) {
  float v = 0.0;
  v += 0.52 * valueNoise(p);
  v += 0.30 * valueNoise(p * 2.17 + 7.4);
  v += 0.18 * valueNoise(p * 4.83 + 19.2);
  return v;
}

vec3 acesToneMap(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

vec3 sampleSrgb(vec2 uv) {
  vec3 lin = texture2D(tDiffuse, clamp(uv, 0.001, 0.999)).rgb * uExposure;
  vec3 mapped = acesToneMap(lin);
  return pow(max(mapped, 0.0), vec3(1.0 / 2.2));
}

float linearizeDepth(float z) {
  float ndc = z * 2.0 - 1.0;
  return (2.0 * uNear * uFar) / max(0.0001, (uFar + uNear - ndc * (uFar - uNear)));
}

float sampleLinearDepth(vec2 uv) {
  return linearizeDepth(texture2D(tDepth, clamp(uv, 0.001, 0.999)).r);
}

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

vec3 adjustSat(vec3 c, float sat) {
  float l = luma(c);
  return mix(vec3(l), c, sat);
}

// Returns vec4(fineDepthEdge, colorEdge, boldHeroSilhouette, topLeftLitRim)
vec4 analyzeGeometry(vec2 uv, vec2 px, out float outCenterD) {
  float dC  = sampleLinearDepth(uv);
  outCenterD = dC;
  float dL  = sampleLinearDepth(uv + vec2(-px.x, 0.0));
  float dR  = sampleLinearDepth(uv + vec2( px.x, 0.0));
  float dU  = sampleLinearDepth(uv + vec2(0.0,  px.y));
  float dD  = sampleLinearDepth(uv + vec2(0.0, -px.y));
  float dUL = sampleLinearDepth(uv + vec2(-px.x,  px.y));
  float dUR = sampleLinearDepth(uv + vec2( px.x,  px.y));
  float dDL = sampleLinearDepth(uv + vec2(-px.x, -px.y));
  float dDR = sampleLinearDepth(uv + vec2( px.x, -px.y));

  float gxD = -dUL - 2.0 * dL - dDL + dUR + 2.0 * dR + dDR;
  float gyD = -dDL - 2.0 * dD - dDR + dUL + 2.0 * dU + dUR;

  // Second-derivative depth discontinuity (Laplacian) eliminates false grazing-plane edges
  // on flat distant bay water & floors while preserving 100% of real 3D silhouettes and creases!
  float lapX = abs(dL + dR - 2.0 * dC);
  float lapY = abs(dU + dD - 2.0 * dC);
  float relDepthDisc = (lapX + lapY) / max(0.32, dC * 0.22);
  float relDepthGrad = length(vec2(gxD, gyD)) / max(0.45, dC * 0.52);
  // Smoothly fade depth edges past 34m..62m so distant Chesapeake Bay horizon stays silky misty!
  float distFade = 1.0 - smoothstep(34.0, 62.0, dC);
  float fineDepthEdge = smoothstep(0.13, 0.39, relDepthGrad) * smoothstep(0.06, 0.24, relDepthDisc) * distFade;

  // Wider 1.7px tap ONLY where a foreground hero occludes much deeper background -> calligraphic thick/thin nib weight!
  vec2 wPx = px * 1.7;
  float dWL = sampleLinearDepth(uv + vec2(-wPx.x, 0.0));
  float dWR = sampleLinearDepth(uv + vec2( wPx.x, 0.0));
  float dWU = sampleLinearDepth(uv + vec2(0.0,  wPx.y));
  float dWD = sampleLinearDepth(uv + vec2(0.0, -wPx.y));
  float maxBgJump = max(max(dWL - dC, dWR - dC), max(dWU - dC, dWD - dC)) / max(0.45, dC * 0.45);
  float boldHeroSil = smoothstep(0.38, 0.95, maxBgJump) * smoothstep(0.08, 0.28, relDepthDisc) * distFade;

  // Detect foreground edges facing top-left warm key light (for sunlit gouache rim-light pop!)
  float rimSignal = max(0.0, (dL - dC) + (dU - dC)) / max(0.45, dC * 0.45);
  float topLeftRim = smoothstep(0.16, 0.45, rimSignal) * distFade;

  vec3 cL = sampleSrgb(uv + vec2(-px.x, 0.0));
  vec3 cR = sampleSrgb(uv + vec2( px.x, 0.0));
  vec3 cU = sampleSrgb(uv + vec2(0.0,  px.y));
  vec3 cD = sampleSrgb(uv + vec2(0.0, -px.y));
  float colorGrad = length(cR - cL) + length(cU - cD);
  float colorEdge = smoothstep(0.24, 0.58, colorGrad);

  return vec4(fineDepthEdge, colorEdge, boldHeroSil, topLeftRim);
}

// Angled circular halftone dot screen for physical multi-plate Risograph overprinting
float halftoneDot(vec2 fragPx, float angleRad, float spacing, float density) {
  float ca = cos(angleRad);
  float sa = sin(angleRad);
  vec2 rot = vec2(fragPx.x * ca - fragPx.y * sa, fragPx.x * sa + fragPx.y * ca);
  vec2 cell = fract(rot / spacing) - 0.5;
  float dist = length(cell);
  float radius = sqrt(clamp(density, 0.0, 1.0)) * 0.62;
  return smoothstep(radius + 0.07, radius - 0.07, dist);
}

void main() {
  vec2 px = 1.0 / max(uResolution, vec2(1.0));
  vec2 fragPx = vUv * uResolution;

  vec3 base = sampleSrgb(vUv);

  // Protect crisp printed typography & fine dial markings from painterly brushstroke / fluid softening!
  vec3 nL = sampleSrgb(vUv + vec2(-px.x, 0.0));
  vec3 nR = sampleSrgb(vUv + vec2( px.x, 0.0));
  vec3 nU = sampleSrgb(vUv + vec2(0.0,  px.y));
  vec3 nD = sampleSrgb(vUv + vec2(0.0, -px.y));
  float fineDetail = length(nR - nL) + length(nU - nD);
  float textPreserve = smoothstep(0.10, 0.28, fineDetail);

  // Multi-scale cold-press cotton rag paper field + directional relief gradient
  float paperFine   = fbmPaper(fragPx * 0.28);
  float paperMed    = fbmPaper(fragPx * 0.11 + 5.2);
  float paperCoarse = fbmPaper(fragPx * 0.036 + 11.7);
  float pDx = fbmPaper((fragPx + vec2(1.6, 0.0)) * 0.22) - fbmPaper((fragPx - vec2(1.6, 0.0)) * 0.22);
  float pDy = fbmPaper((fragPx + vec2(0.0, 1.6)) * 0.22) - fbmPaper((fragPx - vec2(0.0, 1.6)) * 0.22);
  float paperRelief = (pDx * 0.62 - pDy * 0.55);

  float wobbleX = valueNoise(fragPx * 0.036) - 0.5;
  float wobbleY = valueNoise(fragPx * 0.036 + 31.4) - 0.5;
  vec2 edgeUv = vUv + vec2(wobbleX, wobbleY) * px * 0.65;

  float centerD = 1.0;
  vec4 geom = analyzeGeometry(edgeUv, px * 1.05, centerD);
  float depthEdge   = geom.x;
  float colorEdge   = geom.y;
  float boldHeroSil = geom.z;
  float topLeftRim  = geom.w;

  vec2 vpos = vUv * 2.0 - 1.0;
  float vig = 1.0 - dot(vpos * vec2(0.66, 0.76), vpos * vec2(0.66, 0.76)) * 0.20;

  // =========================================================================
  // STYLE 1: 1960s EDITORIAL GOUACHE & CALLIGRAPHIC INK (New Yorker / Ligne Claire)
  // =========================================================================
  if (uStyleMode == 1) {
    // 1. Bilateral Directional Gouache Brush-Dab Coherence (lush painterly planes, 100% razor-crisp typography!)
    float brushAngle = (paperCoarse - 0.5) * 1.25 + 0.32;
    vec2 bDir = vec2(cos(brushAngle), sin(brushAngle)) * px * 2.1;
    vec3 dabA = sampleSrgb(vUv + bDir);
    vec3 dabB = sampleSrgb(vUv - bDir);
    vec3 dabC = sampleSrgb(vUv + vec2(-bDir.y, bDir.x) * 0.6);
    vec3 dabD = sampleSrgb(vUv - vec2(-bDir.y, bDir.x) * 0.6);
    float wA = exp(-length(dabA - base) * 7.2);
    float wB = exp(-length(dabB - base) * 7.2);
    float wC = exp(-length(dabC - base) * 8.8);
    float wD = exp(-length(dabD - base) * 8.8);
    vec3 painted = (base * 1.35 + dabA * wA + dabB * wB + dabC * wC * 0.65 + dabD * wD * 0.65)
                 / (1.35 + wA + wB + (wC + wD) * 0.65);
    vec3 col = mix(painted, base, textPreserve * 0.88);

    // 2. Opaque Gouache Dry-Brush Bristle Texture across midtones (zero smudge over crisp labels!)
    float bristleA = fbmPaper(vec2(fragPx.x * 0.08 + paperCoarse * 2.4, fragPx.y * 0.36)) - 0.5;
    float bristleB = fbmPaper(vec2(fragPx.x * 0.32, fragPx.y * 0.09 - paperCoarse * 1.8)) - 0.5;
    float bristle = mix(bristleA, bristleB, 0.32);
    float lRaw = luma(col);
    float midMask = smoothstep(0.08, 0.28, lRaw) * (1.0 - smoothstep(0.76, 0.96, lRaw));
    col += bristle * 0.058 * midMask * (1.0 - textPreserve * 0.80) * vec3(1.03, 0.99, 0.92);

    // 3. Luminous Windsor & Newton Gouache Pigment Harmony (clean warm highlights, cool Prussian-sepia deep shadows!)
    col = adjustSat(col, 1.24);
    float l = luma(col);
    vec3 shadowWash    = vec3(0.84, 0.85, 0.94); // cool slate-sepia shadows ONLY in dark pockets
    vec3 cleanMid      = vec3(1.01, 1.00, 0.97); // clean luminous plaster/oak midtones
    vec3 sunlitGouache = vec3(1.06, 1.02, 0.92); // warm Naples-ivory sunlit highlights
    vec3 tempTint = mix(shadowWash, cleanMid, smoothstep(0.06, 0.34, l));
    tempTint = mix(tempTint, sunlitGouache, smoothstep(0.45, 0.88, l));
    col *= tempTint;

    // Gentle sunlit golden editorial bounce from upper-left window direction (masked off printed ink text)
    float sunWash = smoothstep(0.95, -0.55, vpos.x * 0.6 + vpos.y * 0.45);
    col += vec3(0.022, 0.016, 0.004) * sunWash * smoothstep(0.18, 0.72, l) * (1.0 - textPreserve * 0.82);

    // Subtle opaque gouache value stepping (keeps gradients painterly without harsh posterization)
    float qL = floor(l * 8.5 + 0.5) / 8.5;
    col = mix(col, col * (qL / max(0.05, l)), 0.13 * (1.0 - textPreserve));
    // Warm walnut-ink shadow floor (eliminates sterile CG black) + anchor fine dark printed ink on sunlit paper
    col = mix(vec3(0.10, 0.082, 0.075), col, 0.92) + vec3(0.010, 0.008, 0.003) * (1.0 - textPreserve * 0.80);
    float illusInkAnchor = textPreserve * smoothstep(0.74, 0.24, luma(base));
    col = mix(col, col * 0.85, illusInkAnchor * 0.44);

    // 4. Crisp Sunlit Cream-Gouache Rim Pop on key-lit hero edges!
    col = mix(col, vec3(1.0, 0.965, 0.86), topLeftRim * 0.24 * smoothstep(0.20, 0.75, l));

    // 5. Tactile Cold-Press Cotton Paper Relief & Rag Fiber Tooth
    col += (paperRelief * 0.082 + (paperFine - 0.5) * 0.036) * vec3(1.0, 0.975, 0.915);

    // 6. Crow-Quill Pen Shadow Hatching (clean 38° / -52° nib strokes broken organically by rag paper peaks)
    float nibBreak = smoothstep(0.24, 0.74, paperFine);
    float hatchMask = smoothstep(0.27, 0.10, l) * (1.0 - textPreserve * 0.88);
    float hCoord1 = fragPx.x * 0.79 + fragPx.y * 0.62;
    float hCoord2 = fragPx.x * 0.62 - fragPx.y * 0.79;
    float hatch1 = smoothstep(0.60, 0.95, sin(hCoord1 * 1.05 + wobbleX * 2.8)) * nibBreak;
    float hatch2 = smoothstep(0.68, 0.96, sin(hCoord2 * 1.05 - wobbleY * 2.4)) * nibBreak;
    float crossMask = smoothstep(0.15, 0.04, l) * (1.0 - textPreserve * 0.88);
    float hatchInk = hatch1 * 0.26 * hatchMask + hatch2 * 0.20 * crossMask;

    // 7. Calligraphic Variable-Weight Fountain-Pen Outlines:
    //    Bold rich sepia nib on hero foreground silhouettes, tapering to delicate fine pen lines in sunlit distance!
    float pressure = mix(1.06, 0.58, smoothstep(0.25, 0.86, l)) * mix(1.06, 0.68, smoothstep(2.0, 14.0, centerD));
    float nibLine = clamp(max(boldHeroSil * 0.86, depthEdge * 0.76 * pressure) + colorEdge * 0.17 * pressure, 0.0, 0.92);
    float inkAmt = clamp(nibLine + hatchInk, 0.0, 0.92);
    vec3 sepiaInk = vec3(0.12, 0.088, 0.070);
    col = mix(col, sepiaInk, inkAmt);
    col *= mix(0.92, 1.02, vig);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    return;
  }

  // =========================================================================
  // STYLE 2: 300GSM ARCHIVAL STORYBOOK WATERCOLOR (Wet-on-Wet + 2B Pencil)
  // =========================================================================
  if (uStyleMode == 2) {
    // Atmospheric horizon distance fade: preserves 100% of indoor scenes & S8 pilings/boat (<=27m),
    // while dissolving grazing far-horizon water/sky boundaries into silky Winslow Homer mist!
    float farHorizonFade = 1.0 - smoothstep(30.0, 52.0, centerD);

    // 1. Organic Fluid-Warped Wet Wash (masked smoothly off high-frequency text & far grazing horizon!)
    vec2 flowWarp = vec2(
      fbmPaper(fragPx * 0.022 + 1.3) - 0.5,
      fbmPaper(fragPx * 0.022 + 17.9) - 0.5
    ) * px * 3.2 * (1.0 - textPreserve * 0.92) * (0.30 + 0.70 * farHorizonFade);
    vec2 wUv = vUv + flowWarp;

    // Tight pigment sample + wide wet-wash spread (for authentic drying tide-line edge darkening!)
    vec3 cCenter = sampleSrgb(wUv);
    vec3 t1 = sampleSrgb(wUv + vec2( 1.4,  1.2) * px);
    vec3 t2 = sampleSrgb(wUv + vec2(-1.4,  1.2) * px);
    vec3 t3 = sampleSrgb(wUv + vec2( 1.4, -1.2) * px);
    vec3 t4 = sampleSrgb(wUv + vec2(-1.4, -1.2) * px);
    vec3 tightWash = cCenter * 0.44 + (t1 + t2 + t3 + t4) * 0.14;

    vec3 w1 = sampleSrgb(wUv + vec2( 3.2,  0.6) * px);
    vec3 w2 = sampleSrgb(wUv + vec2(-3.2, -0.6) * px);
    vec3 w3 = sampleSrgb(wUv + vec2( 0.6,  3.2) * px);
    vec3 w4 = sampleSrgb(wUv + vec2(-0.6, -3.2) * px);
    vec3 wideWash = (w1 + w2 + w3 + w4) * 0.25;

    // Edge-respecting watercolor body (keeps crisp letters intact via textPreserve)
    vec3 col = mix(tightWash, base, textPreserve * 0.88);
    float wl = luma(col);

    // 2. Transparent Watercolor Glaze: airy white paper shines THROUGH thin washes; cool cerulean shadows vs honey lights
    vec3 paper300g = vec3(0.978, 0.955, 0.902);
    col = adjustSat(col, 1.18);
    vec3 coolGlaze = vec3(0.76, 0.84, 0.95);
    vec3 warmGlaze = vec3(1.04, 1.01, 0.93);
    col *= mix(coolGlaze, warmGlaze, smoothstep(0.18, 0.74, wl));
    // Watercolor washes let cream paper glow softly through light values (while keeping printed ink crisp!)
    col = mix(col, paper300g, (0.08 + smoothstep(0.68, 0.98, wl) * 0.16) * (1.0 - textPreserve * 0.85));
    float wcInkAnchor = textPreserve * smoothstep(0.76, 0.24, luma(base));
    col = mix(col, col * 0.80, wcInkAnchor * 0.50);

    // 3. TRUE Wet-on-Wet Drying Pigment Tide-Line ("Coffee-Ring" Edge Pooling in Local Hue, dissolved at distant horizon!)
    float washDelta = length(tightWash - wideWash);
    float tideLine = clamp(smoothstep(0.055, 0.22, washDelta) * 0.78 + depthEdge * 0.55, 0.0, 1.0) * farHorizonFade;
    // Pigment concentrates and deepens in saturation along wet edges
    vec3 pooledCol = adjustSat(col * 0.76, 1.32);
    col = mix(col, pooledCol, tideLine * (0.46 + (paperMed - 0.5) * 0.22) * (1.0 - textPreserve * 0.65));

    // 4. Physical 300gsm Cold-Press Watercolor Paper Bump Relief & Pigment Granulation in Paper Valleys!
    float wetBlotch = fbmPaper(fragPx * 0.016 + 4.1);
    float pigmentSettle = (0.5 - paperMed) * 0.14 + (0.5 - wetBlotch) * 0.10;
    // Pigment settles darker inside dimple valleys, leaving paper crests luminous
    col *= (1.0 + pigmentSettle * (1.0 - wl * 0.48));
    // Directional cold-press cotton tooth micro-relief across the whole painting
    col += paperRelief * 0.115 * vec3(1.0, 0.98, 0.94);

    // 5. Delicate Broken 2B Graphite Pencil Underdrawing (skips over cotton paper dimples, fades cleanly at far horizon!)
    float dummyD2 = 1.0;
    vec4 geomSketch2 = analyzeGeometry(edgeUv + vec2(1.7, -1.1) * px, px * 1.05, dummyD2);
    float pencilTooth = smoothstep(0.26, 0.78, paperFine);
    float pencilCore = depthEdge * 0.52 * pencilTooth * farHorizonFade;
    float pencilGhost = geomSketch2.x * 0.22 * smoothstep(0.32, 0.82, paperMed) * farHorizonFade;
    float pencilCrease = colorEdge * 0.13 * pencilTooth * farHorizonFade;
    float pencilAmt = clamp(pencilCore + pencilGhost + pencilCrease, 0.0, 0.66);
    vec3 graphite2B = vec3(0.28, 0.255, 0.245);
    col = mix(col, graphite2B, pencilAmt);

    // 6. Organic Hand-Painted Watercolor Paper Margin Bleed around Viewport Border
    float deckle = (wetBlotch - 0.5) * 0.12 + (paperCoarse - 0.5) * 0.06;
    float marginFade = smoothstep(0.64, 1.06, length(vpos * vec2(0.84, 0.90)) + deckle);
    col = mix(col, paper300g, marginFade * 0.42);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    return;
  }

  // =========================================================================
  // STYLE 3: 1960s SOY-INK RISOGRAPH (True 3-Plate Subtractive Overprint!)
  // =========================================================================
  // Physical printshop plate registration offsets (crisp misregistration slivers on shapes, aligned on fine text!)
  float regScale = 1.0 - textPreserve * 0.78;
  vec2 offVermilion = vec2( 1.95, -0.90) * px * regScale;
  vec2 offTeal      = vec2(-1.55,  1.05) * px * regScale;
  vec2 offOchre     = vec2( 0.70,  1.30) * px * regScale;

  vec3 sVerm = sampleSrgb(vUv + offVermilion);
  vec3 sTeal = sampleSrgb(vUv + offTeal);
  vec3 sOchr = sampleSrgb(vUv + offOchre);

  // Decompose into 3 authentic soy-ink plates + 1 aligned indigo-black keyplate:
  // Greens naturally activate BOTH Ochre + Teal plates -> authentic subtractive Risograph forest-emerald overprint!
  float lBase = luma(base);
  float greenSignal = clamp((sTeal.g - max(sTeal.r, sTeal.b)) * 2.2, 0.0, 1.0);
  float dVerm = clamp((sVerm.r - min(sVerm.g, sVerm.b)) * 1.50 + max(0.0, (0.58 - luma(sVerm)) * 0.40 * smoothstep(0.02, 0.26, sVerm.r - sVerm.b)), 0.0, 1.0);
  float dTeal = clamp((max(sTeal.b, sTeal.g) - sTeal.r * 0.88) * 1.45 + greenSignal * 0.62 + (1.0 - luma(sTeal)) * 0.48 * (1.0 - smoothstep(0.08, 0.30, sTeal.r - sTeal.b)), 0.0, 1.0);
  float dOchr = clamp((min(sOchr.r, sOchr.g) - sOchr.b) * 1.65 + greenSignal * 0.72 + (1.0 - sOchr.b) * 0.18, 0.0, 1.0);
  float dKey  = smoothstep(0.52, 0.07, lBase);

  // Crisp classic 4.8px rotated printshop halftone rosette (15° Vermilion, 75° Prussian Teal, 45° Sunflower Ochre)!
  float dotV = halftoneDot(fragPx, 0.2618, 4.8, dVerm);
  float dotT = halftoneDot(fragPx, 1.3090, 4.8, dTeal);
  float dotO = halftoneDot(fragPx, 0.7854, 5.0, dOchr);

  // Soy-ink drum micro-dropout grain (tiny organic uncoated-paper tooth peeking through heavy ink fills!)
  float drumGrain = mix(0.84, 1.07, valueNoise(fragPx * 0.72 + 13.1));
  float htWeight = 0.48 * (1.0 - textPreserve * 0.78);
  float plateV = clamp(mix(dVerm, dotV, htWeight) * drumGrain, 0.0, 0.96);
  float plateT = clamp(mix(dTeal, dotT, htWeight) * drumGrain, 0.0, 0.96);
  float plateO = clamp(mix(dOchr, dotO, htWeight * 0.92) * drumGrain, 0.0, 0.94);

  // Heavy uncoated Munken cream paper stock + real subtractive multiply overprinting of translucent soy inks!
  vec3 risoStock = vec3(0.962, 0.932, 0.852);
  vec3 inkOchre  = vec3(0.95, 0.74, 0.19); // Vivid Sunflower Yellow-Ochre
  vec3 inkVerm   = vec3(0.87, 0.28, 0.20); // Fluorescent Risograph Vermilion
  vec3 inkTeal   = vec3(0.14, 0.44, 0.58); // Federal Prussian Teal (Ochre * Teal = authentic Risograph Emerald!)
  vec3 inkKey    = vec3(0.095, 0.135, 0.215); // Crisp Deep Indigo-Charcoal Keyplate

  vec3 col = risoStock;
  col *= mix(vec3(1.0), inkOchre, plateO * 0.78);
  col *= mix(vec3(1.0), inkVerm,  plateV * 0.84);
  col *= mix(vec3(1.0), inkTeal,  plateT * 0.86);
  // Crisp aligned keyplate locks dark shadows & keeps every printed letter & dial razor-legible
  col = mix(col, inkKey, dKey * 0.76);

  // Subtle 16% semantic chroma anchor + crisp typography preservation
  col = mix(col, adjustSat(base, 1.18), 0.14 + textPreserve * 0.20);

  // Heavy uncoated paper tooth relief + subtle organic pulp flecks
  float paperFleck = step(0.987, hash21(floor(fragPx * 0.5)));
  col += (paperRelief * 0.088 + (paperFine - 0.5) * 0.052) * vec3(1.0, 0.965, 0.89);
  col = mix(col, vec3(0.66, 0.60, 0.50), paperFleck * 0.30);

  // Crisp calligraphic indigo-black screenprint keyplate outline
  float keyOutline = clamp(max(boldHeroSil * 0.88, depthEdge * 0.78) + colorEdge * 0.22, 0.0, 0.92);
  col = mix(col, inkKey, keyOutline);
  col *= mix(0.92, 1.01, vig);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export class ArtStylePipeline {
  constructor(renderer, initialStyle = 'kodachrome') {
    this.renderer = renderer;
    this.styleId = ART_STYLE_IDS.includes(initialStyle) ? initialStyle : 'kodachrome';

    // Painterly toon ramps: 5-band rich gouache vs silky watercolor vs crisp 4-band Risograph
    this.celRampTex  = makeGradientTexture([68, 128, 184, 228, 255], true);
    this.softRampTex = makeGradientTexture([88, 126, 168, 206, 236, 255], false);
    this.risoRampTex = makeGradientTexture([58, 146, 222, 255], true);

    this._sceneRef = null;
    this._meshRestores = [];
    this._syncedMaterials = [];
    this._ownedMaterials = [];
    this._ownedGeometries = [];
    this._addedOverlays = [];

    this._rt = null;
    this._postScene = new THREE.Scene();
    this._postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this._postMat = new THREE.ShaderMaterial({
      vertexShader: POST_VERT,
      fragmentShader: POST_FRAG,
      toneMapped: false,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tDiffuse: { value: null },
        tDepth: { value: null },
        uResolution: { value: new THREE.Vector2(1440, 900) },
        uNear: { value: 0.1 },
        uFar: { value: 120.0 },
        uExposure: { value: 1.05 },
        uStyleMode: { value: 1 },
        uTime: { value: 0 },
      },
    });
    this._postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this._postMat);
    this._postQuad.frustumCulled = false;
    this._postScene.add(this._postQuad);

    this._syncBodyClass();
  }

  getStyleMeta(id = this.styleId) {
    return ART_STYLES.find((s) => s.id === id) || ART_STYLES[0];
  }

  getStyleModeInt(id = this.styleId) {
    if (id === 'illustration') return 1;
    if (id === 'watercolor') return 2;
    if (id === 'risograph') return 3;
    return 0;
  }

  _syncBodyClass() {
    if (typeof document === 'undefined' || !document.body) return;
    for (const s of ART_STYLES) {
      document.body.classList.toggle(`style-${s.id}`, s.id === this.styleId);
    }
  }

  _ensureRenderTarget() {
    const size = new THREE.Vector2();
    this.renderer.getDrawingBufferSize(size);
    const w = Math.max(2, Math.floor(size.x));
    const h = Math.max(2, Math.floor(size.y));

    if (this._rt && this._rt.width === w && this._rt.height === h) return;

    if (this._rt) {
      this._rt.depthTexture?.dispose?.();
      this._rt.dispose();
    }

    const depthTexture = new THREE.DepthTexture(w, h);
    depthTexture.type = THREE.UnsignedIntType;
    depthTexture.minFilter = THREE.NearestFilter;
    depthTexture.magFilter = THREE.NearestFilter;

    this._rt = new THREE.WebGLRenderTarget(w, h, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.HalfFloatType,
      depthBuffer: true,
      depthTexture,
    });

    this._postMat.uniforms.tDiffuse.value = this._rt.texture;
    this._postMat.uniforms.tDepth.value = depthTexture;
    this._postMat.uniforms.uResolution.value.set(w, h);
  }

  restoreScene() {
    for (const item of this._addedOverlays) {
      item.parent?.remove?.(item.obj);
      if (item.parent?.userData) item.parent.userData._artOutlined = false;
    }
    this._addedOverlays = [];

    for (const rec of this._meshRestores) {
      if (rec.mesh) rec.mesh.material = rec.origMaterial;
    }
    this._meshRestores = [];
    this._syncedMaterials = [];
    this._activeMatMap = null;
    this._activeLineMat = null;
    this._activeRamp = null;

    for (const m of this._ownedMaterials) m?.dispose?.();
    this._ownedMaterials = [];
    for (const g of this._ownedGeometries) g?.dispose?.();
    this._ownedGeometries = [];
    this._sceneRef = null;
  }

  setStyle(styleId, scene = this._sceneRef) {
    if (!ART_STYLE_IDS.includes(styleId)) return false;
    this.styleId = styleId;
    this._syncBodyClass();
    if (scene) {
      this.applyToScene(scene);
    }
    return true;
  }

  cycleStyle(scene = this._sceneRef) {
    const idx = ART_STYLE_IDS.indexOf(this.styleId);
    const next = ART_STYLE_IDS[(idx + 1) % ART_STYLE_IDS.length];
    this.setStyle(next, scene);
    return next;
  }

  _shouldSkipMaterial(mat) {
    if (!mat) return true;
    if (mat.transparent && mat.opacity === 0) return true;
    if (mat.depthWrite === false) return true;
    if (!mat.isMeshStandardMaterial && !mat.isMeshPhysicalMaterial && !mat.isMeshPhongMaterial) return true;
    return false;
  }

  _shouldAddCreaseLines(mesh) {
    // Watercolor skips mechanical EdgesGeometry lines completely — relies purely on organic 2B pencil & wet tide-lines!
    if (this.styleId === 'watercolor') return false;
    if (!mesh || !mesh.isMesh || mesh.isInstancedMesh) return false;
    if (mesh.userData?._artStyleOverlay) return false;
    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    if (!mat) return false;
    if (mat.transparent && (mat.opacity < 0.72 || mat.depthWrite === false)) return false;
    const geo = mesh.geometry;
    if (!geo || !geo.attributes?.position) return false;
    if (!geo.boundingBox) geo.computeBoundingBox();
    const bb = geo.boundingBox;
    if (!bb) return false;
    const sx = bb.max.x - bb.min.x;
    const sy = bb.max.y - bb.min.y;
    const sz = bb.max.z - bb.min.z;
    const maxDim = Math.max(sx, sy, sz);
    const minDim = Math.min(sx, sy, sz);
    if (maxDim < 0.06 || maxDim > 7.5) return false;
    if (minDim < 0.002 && maxDim > 2.2) return false;
    const gType = geo.type || '';
    if (gType.includes('Sphere') || gType.includes('Tube') || gType.includes('Torus') || gType.includes('Lathe')) {
      return false;
    }
    return true;
  }

  applyToScene(scene) {
    this.restoreScene();
    this._sceneRef = scene;
    if (!scene || this.styleId === 'kodachrome') return;

    const mode = this.getStyleModeInt(this.styleId);
    const ramp =
      this.styleId === 'watercolor'
        ? this.softRampTex
        : this.styleId === 'risograph'
          ? this.risoRampTex
          : this.celRampTex;

    const lineColorHex = this.styleId === 'risograph' ? 0x182334 : 0x31241a;
    const lineOpacity = this.styleId === 'risograph' ? 0.38 : 0.34;

    const sharedLineMat = new THREE.LineBasicMaterial({
      color: lineColorHex,
      transparent: true,
      opacity: lineOpacity,
      depthWrite: false,
    });
    this._ownedMaterials.push(sharedLineMat);
    this._activeLineMat = sharedLineMat;
    this._activeRamp = ramp;
    this._activeMatMap = new Map();

    this.styleSubtree(scene);
    this._postMat.uniforms.uStyleMode.value = mode;
  }

  styleSubtree(rootObj) {
    if (!rootObj || this.styleId === 'kodachrome' || !this._activeMatMap) return;
    const ramp = this._activeRamp;
    const matMap = this._activeMatMap;
    const sharedLineMat = this._activeLineMat;

    const getOrCreateStyledMat = (origMat) => {
      if (this._shouldSkipMaterial(origMat)) return origMat;
      if (origMat.userData?._isArtStyled) return origMat;
      if (matMap.has(origMat)) return matMap.get(origMat);

      const metalness = origMat.metalness ?? 0;
      const isBrightMetal = metalness >= 0.72 && origMat.color && (origMat.color.r + origMat.color.g + origMat.color.b) > 1.35;
      const isBrass = metalness >= 0.55 && origMat.color && origMat.color.r > origMat.color.b * 1.35;

      // Rich illustrated metallic tints (sterling silver -> cool shaded pewter + hand-painted white gouache specular band!)
      const tintRgb = isBrightMetal
        ? new THREE.Color(0.46, 0.53, 0.62)
        : isBrass
          ? new THREE.Color(0.90, 0.80, 0.54)
          : metalness > 0.35
            ? new THREE.Color(0.78, 0.80, 0.82)
            : this.styleId === 'watercolor'
              ? new THREE.Color(1.04, 1.03, 1.01)
              : new THREE.Color(0.97, 0.96, 0.95);

      const toon = new THREE.MeshToonMaterial({
        color: origMat.color ? origMat.color.clone().multiply(tintRgb) : new THREE.Color(0xffffff),
        map: origMat.map || null,
        emissive: origMat.emissive ? origMat.emissive.clone() : new THREE.Color(0x000000),
        emissiveMap: origMat.emissiveMap || null,
        emissiveIntensity: origMat.emissiveIntensity ?? 1.0,
        transparent: Boolean(origMat.transparent),
        opacity: origMat.opacity ?? 1.0,
        alphaTest: origMat.alphaTest ?? 0,
        side: origMat.side ?? THREE.FrontSide,
        vertexColors: Boolean(origMat.vertexColors),
        fog: origMat.fog !== false,
        gradientMap: ramp,
      });

      // Hand-painted illustrated sterling silver / chrome & brass cel reflection bands (works under any scene exposure!)
      if (isBrightMetal || isBrass) {
        toon.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <dithering_fragment>',
            isBrightMetal
              ? `
            vec3 vDir = normalize(vViewPosition);
            vec3 nDir = normalize(normal);
            vec3 lDir = normalize(vec3(0.45, 0.70, 0.55));
            vec3 hDir = normalize(lDir + vDir);
            float ndl = dot(nDir, lDir);
            float ndh = max(0.0, dot(nDir, hDir));
            float ndv = max(0.0, dot(nDir, vDir));
            // Classic hand-painted 3-band editorial sterling silver: dark pewter shadow -> cool steel body -> crisp gouache gleam!
            vec3 agDark  = vec3(0.14, 0.17, 0.22);
            vec3 agMid   = vec3(0.42, 0.48, 0.56);
            vec3 agLight = vec3(0.76, 0.81, 0.87);
            vec3 agBand  = mix(agDark, agMid, smoothstep(-0.15, 0.25, ndl));
            agBand = mix(agBand, agLight, smoothstep(0.45, 0.62, ndl));
            float specStripe = smoothstep(0.84, 0.89, ndh);
            float rimGleam   = pow(1.0 - ndv, 2.8) * 0.45;
            agBand = mix(agBand, vec3(0.98, 0.99, 1.0), clamp(specStripe * 0.92 + rimGleam, 0.0, 0.95));
            gl_FragColor.rgb = mix(gl_FragColor.rgb * 0.42, agBand, 0.78);
            #include <dithering_fragment>
            `
              : `
            vec3 vDir = normalize(vViewPosition);
            vec3 nDir = normalize(normal);
            vec3 lDir = normalize(vec3(0.45, 0.72, 0.52));
            vec3 hDir = normalize(lDir + vDir);
            float ndh = max(0.0, dot(nDir, hDir));
            float specBand = smoothstep(0.83, 0.88, ndh) * 0.42;
            float fresRim = pow(1.0 - max(0.0, dot(nDir, vDir)), 2.6) * 0.20;
            gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0, 0.93, 0.70), clamp(specBand + fresRim, 0.0, 0.72));
            #include <dithering_fragment>
            `
          );
        };
        toon.customProgramCacheKey = () => `art-metal-spec-v2-${isBrightMetal ? 'ag' : 'au'}`;
      }

      toon.userData._origMetalness = metalness;
      toon.userData._isArtStyled = true;
      this._ownedMaterials.push(toon);
      this._syncedMaterials.push({ origMat, styledMat: toon, tintRgb });
      matMap.set(origMat, toon);
      return toon;
    };

    const meshesToOutline = [];
    rootObj.traverse((obj) => {
      if (!obj.isMesh || obj.userData?._artStyleOverlay) return;
      const orig = obj.material;
      if (!orig) return;

      if (!obj.userData?._artOutlined && this._shouldAddCreaseLines(obj)) {
        meshesToOutline.push(obj);
      }

      if (Array.isArray(orig)) {
        let changed = false;
        const nextArr = orig.map((m) => {
          const sm = getOrCreateStyledMat(m);
          if (sm !== m) changed = true;
          return sm;
        });
        if (changed) {
          this._meshRestores.push({ mesh: obj, origMaterial: orig });
          obj.material = nextArr;
        }
      } else {
        const sm = getOrCreateStyledMat(orig);
        if (sm !== orig) {
          this._meshRestores.push({ mesh: obj, origMaterial: orig });
          obj.material = sm;
        }
      }
    });

    const thresholdDeg = 32;
    for (const mesh of meshesToOutline) {
      try {
        const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, thresholdDeg);
        if (!edgesGeo.attributes?.position || edgesGeo.attributes.position.count === 0) {
          edgesGeo.dispose();
          continue;
        }
        const lines = new THREE.LineSegments(edgesGeo, sharedLineMat);
        lines.userData._artStyleOverlay = true;
        lines.raycast = () => {};
        lines.scale.setScalar(1.0015);
        mesh.userData._artOutlined = true;
        mesh.add(lines);
        this._ownedGeometries.push(edgesGeo);
        this._addedOverlays.push({ parent: mesh, obj: lines });
      } catch {}
    }
  }

  _syncDynamicMaterials() {
    for (let i = 0; i < this._syncedMaterials.length; i++) {
      const { origMat, styledMat, tintRgb } = this._syncedMaterials[i];
      if (origMat.map !== styledMat.map) {
        styledMat.map = origMat.map;
        styledMat.needsUpdate = true;
      }
      if (origMat.color) {
        styledMat.color.copy(origMat.color).multiply(tintRgb);
      }
      if (origMat.emissive && !styledMat.userData._hoverActive) {
        styledMat.emissive.copy(origMat.emissive);
        styledMat.emissiveIntensity = origMat.emissiveIntensity ?? 1.0;
      }
      if (origMat.opacity !== styledMat.opacity) {
        styledMat.opacity = origMat.opacity;
      }
    }
  }

  render(scene, camera, elapsed = 0) {
    if (this.styleId === 'kodachrome') {
      this.renderer.render(scene, camera);
      return;
    }

    if (scene !== this._sceneRef) {
      this.applyToScene(scene);
    }
    this._syncDynamicMaterials();
    this._ensureRenderTarget();

    const prevTarget = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(this._rt);
    this.renderer.clear();
    this.renderer.render(scene, camera);
    this.renderer.setRenderTarget(prevTarget);

    const u = this._postMat.uniforms;
    u.uNear.value = camera.near || 0.1;
    u.uFar.value = camera.far || 120.0;
    u.uExposure.value = this.renderer.toneMappingExposure || 1.05;
    u.uStyleMode.value = this.getStyleModeInt(this.styleId);
    u.uTime.value = elapsed;

    this.renderer.render(this._postScene, this._postCamera);
  }

  dispose() {
    this.restoreScene();
    this.celRampTex?.dispose?.();
    this.softRampTex?.dispose?.();
    this.risoRampTex?.dispose?.();
    this._rt?.depthTexture?.dispose?.();
    this._rt?.dispose?.();
    this._postQuad?.geometry?.dispose?.();
    this._postMat?.dispose?.();
  }
}
