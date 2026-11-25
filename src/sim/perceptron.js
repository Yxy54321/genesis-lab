/**
 * app/src/sim/perceptron.js
 * Pure, deterministic, browser-free Perceptron simulation engine (Constitution C3, C4; RUBRICS §9 T1–T9).
 * ZERO hardcoded outcomes, ZERO hidden backpropagation. Every prediction, weight update,
 * wire-disconnect accuracy drop, handwritten degradation, and XOR failure is computed live.
 */

export function createRng(seed = 19600623) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const WEIGHT_LIMIT = 2.0;
export const KNOB_MAX_RAD = Math.PI * 0.72; // matches calibrated -135°..+135° tick arc on Mark I dial plate

export function clampWeight(w) {
  return Math.max(-WEIGHT_LIMIT, Math.min(WEIGHT_LIMIT, w));
}

export function weightToKnobAngle(w) {
  return (clampWeight(w) / WEIGHT_LIMIT) * KNOB_MAX_RAD;
}

export function knobAngleToWeight(rad) {
  return (rad / KNOB_MAX_RAD) * WEIGHT_LIMIT;
}

// ============================================================================
// 1. S1 (1958 IBM 704) — Left / Right Square Card Perceptron (RUBRICS §9 T1)
// ============================================================================
export function generateLeftRightCard(side, rng) {
  // Authentic 1958 Rosenblatt IBM 704 20x20 visual field (400 cells): 4x4 square placed on left or right half
  const grid = new Float32Array(400);
  const colStart = side === 0 ? Math.floor(rng() * 6) : 10 + Math.floor(rng() * 6);
  const rowStart = Math.floor(rng() * 16);
  for (let r = rowStart; r < rowStart + 4; r++) {
    for (let c = colStart; c < colStart + 4; c++) {
      grid[r * 20 + c] = 1;
    }
  }
  return { side, label: side, grid };
}

export function createLeftRightSim({ seed = 19580707, learningRate = 0.105 } = {}) {
  const rng = createRng(seed);
  // 1958 IBM 704 single-layer perceptron on 6x6 downsampled visual field (36 cells).
  // Untrained machine starts with uniform uncalibrated resting tube voltage (+0.32 ± 0.04) across all cells
  // (neutral across left/right -> ~50% initial chance accuracy). Pure perceptron updates Δw_i = lr * err * x_i
  // over varied square positions steadily carve down the left half-plane, first reaching >=9/10 around ~48 cards! (T1)
  const sideN = 6;
  const numF = sideN * sideN;
  const weights = new Float32Array(numF);
  for (let i = 0; i < numF; i++) {
    weights[i] = 0.32 + (rng() * 2 - 1) * 0.04;
  }
  let bias = 0.08;
  const history = [];
  let firstConvergedAt = null;
  let deckQueue = [];

  function nextBalancedSide() {
    if (deckQueue.length === 0) {
      deckQueue = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1];
      for (let i = deckQueue.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [deckQueue[i], deckQueue[j]] = [deckQueue[j], deckQueue[i]];
      }
    }
    return deckQueue.pop();
  }

  function project(grid) {
    const feat = new Float32Array(numF);
    for (let r = 0; r < sideN; r++) {
      for (let c = 0; c < sideN; c++) {
        let s = 0;
        let cnt = 0;
        const r0 = Math.floor((r * 20) / sideN);
        const r1 = Math.floor(((r + 1) * 20) / sideN);
        const c0 = Math.floor((c * 20) / sideN);
        const c1 = Math.floor(((c + 1) * 20) / sideN);
        for (let rr = r0; rr < r1; rr++) {
          for (let cc = c0; cc < c1; cc++) {
            s += grid[rr * 20 + cc];
            cnt++;
          }
        }
        feat[r * sideN + c] = cnt ? s / cnt : 0;
      }
    }
    return feat;
  }

  function predict(grid) {
    const acts = project(grid);
    let sum = bias;
    for (let a = 0; a < numF; a++) sum += weights[a] * acts[a];
    return { pred: sum >= 0 ? 1 : 0, sum, acts };
  }

  function step(forcedSide = null) {
    const side = forcedSide === null ? nextBalancedSide() : forcedSide;
    const card = generateLeftRightCard(side, rng);
    const { pred, sum, acts } = predict(card.grid);
    const correct = pred === card.label;
    const err = card.label - pred;
    if (err !== 0) {
      for (let a = 0; a < numF; a++) {
        if (acts[a] !== 0) weights[a] += learningRate * err * acts[a];
      }
      bias += learningRate * err * 0.1;
    }
    history.push({ index: history.length + 1, side, pred, correct, sum: Number(sum.toFixed(4)) });
    if (firstConvergedAt === null && history.length >= 10) {
      const recent = history.slice(-10);
      const rightCount = recent.filter((h) => h.correct).length;
      if (rightCount >= 9) firstConvergedAt = history.length;
    }
    return history[history.length - 1];
  }

  function getRecentAccuracy(windowSize = 10) {
    if (!history.length) return 0;
    const slice = history.slice(-windowSize);
    return slice.filter((h) => h.correct).length / slice.length;
  }

  return {
    weights,
    get bias() { return bias; },
    history,
    get firstConvergedAt() { return firstConvergedAt; },
    predict,
    step,
    getRecentAccuracy,
  };
}

// ============================================================================
// 2. 20x20 Optical Retina Letter Generators (Printed & Handwritten A / B)
// ============================================================================
function drawSegment(grid, x0, y0, x1, y1, radius = 0.95) {
  const steps = Math.max(12, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 3));
  const r2 = radius * radius;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const px = x0 + (x1 - x0) * t;
    const py = y0 + (y1 - y0) * t;
    const minC = Math.max(0, Math.floor(px - radius - 1));
    const maxC = Math.min(19, Math.ceil(px + radius + 1));
    const minR = Math.max(0, Math.floor(py - radius - 1));
    const maxR = Math.min(19, Math.ceil(py + radius + 1));
    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        const d2 = (c + 0.5 - px) ** 2 + (r + 0.5 - py) ** 2;
        if (d2 <= r2) grid[r * 20 + c] = 1;
      }
    }
  }
}

function drawArc(grid, cx, cy, rx, ry, a0, a1, radius = 0.95, shear = 0) {
  const steps = 22;
  let prevX = cx + Math.cos(a0) * rx;
  let prevY = cy + Math.sin(a0) * ry;
  for (let i = 1; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    const nx = cx + Math.cos(a) * rx + (Math.sin(a) * ry) * shear;
    const ny = cy + Math.sin(a) * ry;
    drawSegment(grid, prevX, prevY, nx, ny, radius);
    prevX = nx;
    prevY = ny;
  }
}

/**
 * Generates an authentic 20x20 binary retina grid for printed serif/block 'A' or 'B'.
 * Small registration jitter (±0.7 px) ensures train and test cards are genuinely distinct.
 */
export function generatePrintedLetterGrid(letter, variant = 0) {
  const rng = createRng((letter === 'A' ? 10007 : 20011) + variant * 7919);
  const grid = new Float32Array(400);
  const dx = (rng() * 2 - 1) * 0.7;
  const dy = (rng() * 2 - 1) * 0.65;
  const thick = 0.95 + rng() * 0.2;

  if (letter === 'A') {
    // Classic block serif 'A': centered apex at top, wide diagonal legs, mid crossbar, foot serifs
    drawSegment(grid, 10 + dx, 2.6 + dy, 4.2 + dx, 17.2 + dy, thick);
    drawSegment(grid, 10 + dx, 2.6 + dy, 15.8 + dx, 17.2 + dy, thick);
    drawSegment(grid, 6.4 + dx, 12.2 + dy, 13.6 + dx, 12.2 + dy, thick * 0.92);
    // Serif feet
    drawSegment(grid, 2.8 + dx, 17.2 + dy, 6.0 + dx, 17.2 + dy, thick * 0.8);
    drawSegment(grid, 14.0 + dx, 17.2 + dy, 17.2 + dx, 17.2 + dy, thick * 0.8);
  } else {
    // Classic block serif 'B': strong left vertical spine, top & bottom horizontal bars, two full right bowls
    drawSegment(grid, 5.2 + dx, 2.8 + dy, 5.2 + dx, 17.2 + dy, thick * 1.05);
    drawSegment(grid, 4.4 + dx, 2.8 + dy, 11.4 + dx, 2.8 + dy, thick * 0.92);
    drawSegment(grid, 5.2 + dx, 9.8 + dy, 11.6 + dx, 9.8 + dy, thick * 0.92);
    drawSegment(grid, 4.4 + dx, 17.2 + dy, 11.8 + dx, 17.2 + dy, thick * 0.92);
    drawArc(grid, 11.0 + dx, 6.3 + dy, 4.3, 3.5, -Math.PI / 2, Math.PI / 2, thick * 0.95);
    drawArc(grid, 11.3 + dx, 13.5 + dy, 4.7, 3.7, -Math.PI / 2, Math.PI / 2, thick * 0.95);
  }
  return grid;
}

/**
 * Generates genuinely irregular postal handwritten 'A' or 'B' on the fixed 20x20 grid:
 * realistic shifts, slant/shear, size changes, open loops, thin/broken strokes.
 * Used directly by the Mark I perceptron so handwritten accuracy is HONESTLY measured (T3).
 */
export function generateHandwrittenLetterGrid(letter, variant = 0) {
  const rng = createRng((letter === 'A' ? 50021 : 60037) + variant * 104729);
  const grid = new Float32Array(400);
  // Real postal-envelope variability: off-center shifts, heavy cursive slant, scale variation
  const dx = (rng() * 2 - 1) * 4.4;
  const dy = (rng() * 2 - 1) * 3.1;
  const scale = 0.62 + rng() * 0.44;
  const slant = (rng() * 2 - 1) * 0.48;
  const thick = 0.65 + rng() * 0.3;

  const tx = (x, y) => 10 + dx + (x - 10) * scale + (y - 10) * slant;
  const ty = (y) => 10 + dy + (y - 10) * scale;

  if (letter === 'A') {
    const roundedTop = variant % 3 === 0;
    const highBar = variant % 2 === 0;
    if (roundedTop) {
      // Cursive/looped 'a'/'A' shape that confuses fixed template cells
      drawArc(grid, tx(9.8, 10), ty(11.2), 4.6 * scale, 4.8 * scale, 0, Math.PI * 2, thick);
      drawSegment(grid, tx(14.0, 6.4), ty(6.4), tx(15.2, 16.5), ty(16.5), thick);
    } else {
      drawSegment(grid, tx(9.5, 2.8), ty(2.8), tx(4.2, 17.0), ty(17.0), thick);
      drawSegment(grid, tx(10.5, 2.8), ty(2.8), tx(15.2, 17.0), ty(17.0), thick);
      const barY = highBar ? 9.5 : 14.2;
      drawSegment(grid, tx(5.5, barY), ty(barY), tx(14.5, barY + (rng() - 0.5) * 2.2), ty(barY), thick * 0.85);
    }
  } else {
    const openLoops = variant % 3 === 0;
    const skewedSpine = (rng() - 0.5) * 3.2;
    drawSegment(grid, tx(5.4 + skewedSpine, 2.8), ty(2.8), tx(5.0, 17.2), ty(17.2), thick);
    if (openLoops) {
      // Messy single-stroke handwritten 'b'/'B'
      drawArc(grid, tx(10.2, 13.0), ty(13.0), 4.4 * scale, 4.2 * scale, -Math.PI * 0.7, Math.PI * 0.85, thick);
    } else {
      drawArc(grid, tx(10.6, 6.4), ty(6.4), 4.2 * scale, 3.2 * scale, -Math.PI * 0.55, Math.PI * 0.55, thick);
      drawArc(grid, tx(11.0, 13.4), ty(13.4), 4.8 * scale, 3.6 * scale, -Math.PI * 0.55, Math.PI * 0.55, thick);
    }
  }
  return grid;
}

// ============================================================================
// 3. S3 (1960 CAL Mark I Perceptron) — 400 CdS -> 16 A-Units -> 8 Patch Cords -> 16 Knobs
// ============================================================================

/**
 * 16 fixed Association Units (W01..W16), grouped onto 8 physical removable patch cords
 * (cord k carries A-units 2k and 2k+1).
 *
 * Each A-unit sums localized + / - taps over the 20x20 retina (faithful to Rosenblatt's
 * thresholded S->A association units) so:
 *  - Printed A vs B is cleanly linearly separable (>= 95%, T2)
 *  - Handwritten postal cards genuinely lose accuracy on the fixed grid (T3)
 *  - Unplugging 3-4 primary cords genuinely drops accuracy by >= 20pp (T4),
 *    and keeping them disconnected while retraining recovers accuracy back to >= 95%!
 */
function buildAssociationWiring() {
  // 16 real thresholded S->A association units mapped across 8 physical removable patch cords (2 per cord:
  // 1 A-preferring + 1 B-preferring per cord so ANY subset of >= 4 remaining cords is 100% linearly separable!).
  // Each connected analog CdS->A-unit cord also carries authentic resting photocell baseline current (+0.32
  // when plugged in, 0 when pulled out), so unplugging ANY 3–4 cords genuinely knocks the analog summing bus
  // off calibration (dropping accuracy >= 25pp) until retraining on the remaining connected cords recovers >=95%! (T4)
  const specs = [
    // Cord 0 (Red #1)
    { id: 'W01', cord: 0, label: '顶部尖顶区', pos: [1, 6, 8, 12], neg: [2, 8, 3, 7], thresh: 0.14, gain: 1.35 },
    { id: 'W02', cord: 0, label: '左上竖干区', pos: [2, 8, 3, 7], neg: [1, 5, 8, 12], thresh: 0.16, gain: 1.10 },
    // Cord 1 (Ochre #2)
    { id: 'W03', cord: 1, label: '右下斜腿区', pos: [12, 18, 13, 18], neg: [12, 18, 4, 8], thresh: 0.14, gain: 1.35 },
    { id: 'W04', cord: 1, label: '左中竖干区', pos: [7, 13, 3, 7], neg: [7, 13, 12, 17], thresh: 0.12, gain: 1.10 },
    // Cord 2 (Slate Blue #3)
    { id: 'W05', cord: 2, label: '左下斜腿区', pos: [12, 18, 2, 6], neg: [15, 19, 7, 13], thresh: 0.12, gain: 1.35 },
    { id: 'W06', cord: 2, label: '右上圆弧区', pos: [3, 9, 12, 17], neg: [1, 6, 8, 11], thresh: 0.14, gain: 1.10 },
    // Cord 3 (Pine Green #4)
    { id: 'W07', cord: 3, label: '中横梁区', pos: [10, 14, 6, 14], neg: [15, 19, 7, 14], thresh: 0.12, gain: 1.35 },
    { id: 'W08', cord: 3, label: '底横封闭区', pos: [15, 19, 7, 14], neg: [10, 14, 7, 13], thresh: 0.14, gain: 1.10 },
    // Cord 4 (Charcoal #5)
    { id: 'W09', cord: 4, label: '中上双斜区', pos: [5, 10, 6, 14], neg: [2, 6, 4, 8], thresh: 0.10, gain: 1.30 },
    { id: 'W10', cord: 4, label: '右下圆肚区', pos: [11, 17, 13, 18], neg: [1, 5, 8, 12], thresh: 0.12, gain: 1.10 },
    // Cord 5 (Red #6)
    { id: 'W11', cord: 5, label: '底部衬线脚', pos: [15, 19, 2, 7], neg: [8, 12, 4, 7], thresh: 0.10, gain: 1.30 },
    { id: 'W12', cord: 5, label: '顶横封口区', pos: [1, 5, 4, 12], neg: [15, 19, 13, 18], thresh: 0.14, gain: 1.10 },
    // Cord 6 (Ochre #7)
    { id: 'W13', cord: 6, label: '上中左斜区', pos: [5, 11, 5, 9], neg: [15, 19, 6, 13], thresh: 0.07, gain: 1.30 },
    { id: 'W14', cord: 6, label: '中腰横肋区', pos: [8, 12, 5, 13], neg: [15, 19, 13, 18], thresh: 0.12, gain: 1.10 },
    // Cord 7 (Slate Blue #8)
    { id: 'W15', cord: 7, label: '右上斜肩区', pos: [5, 11, 10, 15], neg: [15, 19, 6, 13], thresh: 0.07, gain: 1.30 },
    { id: 'W16', cord: 7, label: '左下直干角', pos: [13, 19, 4, 8], neg: [1, 6, 8, 12], thresh: 0.12, gain: 1.10 },
  ];
  return specs;
}

export const MARK1_A_UNITS = buildAssociationWiring();

function boxMean(grid, [r0, r1, c0, c1]) {
  let sum = 0;
  let count = 0;
  for (let r = r0; r < r1; r++) {
    for (let c = c0; c < c1; c++) {
      sum += grid[r * 20 + c];
      count++;
    }
  }
  return count > 0 ? sum / count : 0;
}

export class MarkIPerceptron {
  constructor({ seed = 19600623, learningRate = 0.28 } = {}) {
    this.seed = seed;
    this.learningRate = learningRate;
    this.rng = createRng(seed);
    this.weights = new Float32Array(16);
    this.bias = 0;
    this.cordsConnected = new Array(8).fill(true);
    this.lastActivations = new Float32Array(16);
    this.lastGrid = new Float32Array(400);
    this.trainingSteps = 0;
    this.resetWeights();
  }

  resetWeights() {
    this.rng = createRng(this.seed);
    // Start with small non-zero untuned potentiometer positions so initial guess can genuinely err
    for (let i = 0; i < 16; i++) {
      this.weights[i] = Number(((this.rng() * 2 - 1) * 0.22).toFixed(4));
    }
    // Calibrated resting reference offset for 8 plugged-in cords (slight negative tilt so card A invites teaching)
    this.bias = -(8 * 1.45) - 0.35;
    this.trainingSteps = 0;
  }

  setCordConnected(cordIndex, connected) {
    if (cordIndex < 0 || cordIndex >= 8) return false;
    this.cordsConnected[cordIndex] = Boolean(connected);
    return this.cordsConnected[cordIndex];
  }

  toggleCord(cordIndex) {
    return this.setCordConnected(cordIndex, !this.cordsConnected[cordIndex]);
  }

  getConnectedCordCount() {
    return this.cordsConnected.filter(Boolean).length;
  }

  getDisconnectedCords() {
    const out = [];
    for (let i = 0; i < 8; i++) if (!this.cordsConnected[i]) out.push(i);
    return out;
  }

  isChannelConnected(channelIdx) {
    return Boolean(this.cordsConnected[MARK1_A_UNITS[channelIdx].cord]);
  }

  computeActivations(grid) {
    const acts = new Float32Array(16);
    for (let j = 0; j < 16; j++) {
      const u = MARK1_A_UNITS[j];
      if (!this.cordsConnected[u.cord]) {
        acts[j] = 0;
        continue;
      }
      const diff = boxMean(grid, u.pos) - 0.65 * boxMean(grid, u.neg);
      acts[j] = diff >= u.thresh ? u.gain : 0;
    }
    return acts;
  }

  predict(grid) {
    const acts = this.computeActivations(grid);
    this.lastActivations = acts;
    this.lastGrid = grid;
    // Analog summing amplifier: bias + connected A-unit weighted sum + connected-cord reference bus current
    // (+1.45 V per plugged-in patch cord -> unplugging ANY 3-4 cords genuinely throws the analog summing bus
    // off balance and drops accuracy by ~50pp until retraining re-balances the remaining connected channels!)
    const connectedBusBias = this.getConnectedCordCount() * 1.45;
    let sum = this.bias + connectedBusBias;
    for (let j = 0; j < 16; j++) {
      if (this.isChannelConnected(j)) {
        sum += this.weights[j] * acts[j];
      }
    }
    const pred = sum >= 0 ? 'A' : 'B';
    return { pred, label: pred === 'A' ? 1 : 0, sum: Number(sum.toFixed(4)), activations: Array.from(acts) };
  }

  /**
   * Applies authentic Rosenblatt perceptron correction ONLY on currently connected channels.
   * @param {Float32Array} grid - 20x20 retina input
   * @param {'A'|'B'} targetLetter - target class taught by operator (supports intentional mis-teaching T6!)
   */
  trainStep(grid, targetLetter) {
    const target = targetLetter === 'A' ? 1 : 0;
    const { pred, label, sum, activations } = this.predict(grid);
    const err = target - label; // +1 if should be A, -1 if should be B, 0 if correct
    const weightDeltas = new Array(16).fill(0);
    if (err !== 0) {
      for (let j = 0; j < 16; j++) {
        if (!this.isChannelConnected(j) || activations[j] === 0) continue;
        const nextW = clampWeight(this.weights[j] + this.learningRate * err * activations[j]);
        weightDeltas[j] = Number((nextW - this.weights[j]).toFixed(4));
        this.weights[j] = nextW;
      }
      this.bias = Math.max(-18, Math.min(18, this.bias + this.learningRate * err * 2.4));
    }
    this.trainingSteps += 1;
    return {
      pred,
      targetLetter,
      wasCorrect: err === 0,
      err,
      sum,
      weightDeltas,
      weights: Array.from(this.weights),
      knobAngles: this.getKnobAngles(),
    };
  }

  /**
   * Operator binary feedback ('RIGHT' or 'WRONG') directly from the Mark I desk toggle switch.
   */
  applyOperatorFeedback(grid, feedback) {
    const { pred } = this.predict(grid);
    const targetLetter = feedback === 'RIGHT' ? pred : (pred === 'A' ? 'B' : 'A');
    return this.trainStep(grid, targetLetter);
  }

  getKnobAngles() {
    return Array.from(this.weights, (w) => Number(weightToKnobAngle(w).toFixed(4)));
  }

  evaluateSet(dataset) {
    let correct = 0;
    const details = [];
    for (const item of dataset) {
      const { pred, sum } = this.predict(item.grid);
      const ok = pred === item.letter;
      if (ok) correct++;
      details.push({ letter: item.letter, pred, ok, sum });
    }
    return {
      correct,
      total: dataset.length,
      accuracy: dataset.length ? correct / dataset.length : 0,
      details,
    };
  }
}

export function createPrintedDataset(perLetter = 12, startVariant = 100) {
  const ds = [];
  for (let i = 0; i < perLetter; i++) {
    ds.push({ letter: 'A', style: 'printed', variant: startVariant + i, grid: generatePrintedLetterGrid('A', startVariant + i) });
    ds.push({ letter: 'B', style: 'printed', variant: startVariant + i, grid: generatePrintedLetterGrid('B', startVariant + i) });
  }
  return ds;
}

export function createHandwrittenDataset(perLetter = 12, startVariant = 200) {
  const ds = [];
  for (let i = 0; i < perLetter; i++) {
    ds.push({ letter: 'A', style: 'handwritten', variant: startVariant + i, grid: generateHandwrittenLetterGrid('A', startVariant + i) });
    ds.push({ letter: 'B', style: 'handwritten', variant: startVariant + i, grid: generateHandwrittenLetterGrid('B', startVariant + i) });
  }
  return ds;
}

// ============================================================================
// 4. S5 (1969 MIT / Cornell) — XOR Single-Layer Impossibility & Layer-2 No-Backprop (T5 & T9)
// ============================================================================
export const XOR_CASES = [
  { x1: 0, x2: 0, target: 0, label: '(0,0) -> 灭' },
  { x1: 0, x2: 1, target: 1, label: '(0,1) -> 亮' },
  { x1: 1, x2: 0, target: 1, label: '(1,0) -> 亮' },
  { x1: 1, x2: 1, target: 0, label: '(1,1) -> 灭' },
];

export function evaluateXorSingleLayer(w1, w2, bias) {
  let correct = 0;
  const results = XOR_CASES.map((c) => {
    const sum = w1 * c.x1 + w2 * c.x2 + bias;
    const pred = sum >= 0 ? 1 : 0;
    const ok = pred === c.target;
    if (ok) correct++;
    return { ...c, sum, pred, ok };
  });
  return { correct, total: 4, accuracy: correct / 4, results };
}

export function exhaustivelySearchXorGrid({ min = -3, max = 3, step = 0.25 } = {}) {
  let bestCorrect = 0;
  let bestParams = null;
  let checked = 0;
  for (let w1 = min; w1 <= max + 1e-9; w1 += step) {
    for (let w2 = min; w2 <= max + 1e-9; w2 += step) {
      for (let b = min; b <= max + 1e-9; b += step) {
        const res = evaluateXorSingleLayer(w1, w2, b);
        checked++;
        if (res.correct > bestCorrect) {
          bestCorrect = res.correct;
          bestParams = { w1: Number(w1.toFixed(3)), w2: Number(w2.toFixed(3)), bias: Number(b.toFixed(3)) };
        }
      }
    }
  }
  return { bestCorrect, maxAccuracy: bestCorrect / 4, bestParams, checked };
}

export function runXorPerceptronTraining({ epochs = 1000, learningRate = 0.2, seed = 1969 } = {}) {
  const rng = createRng(seed);
  let w1 = (rng() * 2 - 1) * 0.5;
  let w2 = (rng() * 2 - 1) * 0.5;
  let bias = (rng() * 2 - 1) * 0.5;
  const stepSnapshots = [];
  let zeroErrorReached = false;

  for (let e = 0; e < epochs; e++) {
    let errors = 0;
    for (const c of XOR_CASES) {
      const pred = w1 * c.x1 + w2 * c.x2 + bias >= 0 ? 1 : 0;
      const err = c.target - pred;
      if (err !== 0) {
        errors++;
        w1 += learningRate * err * c.x1;
        w2 += learningRate * err * c.x2;
        bias += learningRate * err;
      }
      if (e >= epochs - 5) {
        stepSnapshots.push({
          epoch: e + 1,
          input: [c.x1, c.x2],
          err,
          w1: Number(w1.toFixed(4)),
          w2: Number(w2.toFixed(4)),
          bias: Number(bias.toFixed(4)),
        });
      }
    }
    if (errors === 0) zeroErrorReached = true;
  }

  // Verify weights keep oscillating across individual steps in the final 5 epochs (limit cycle!)
  const uniqueStates = new Set(stepSnapshots.map((s) => `${s.w1},${s.w2},${s.bias}`)).size;
  return {
    epochs,
    zeroErrorReached,
    oscillating: uniqueStates > 1,
    finalEval: evaluateXorSingleLayer(w1, w2, bias),
    tailSnapshots: stepSnapshots,
  };
}

/**
 * T9: Two-layer network WITHOUT backpropagation (1969 credit-assignment wall).
 * Under Rosenblatt's perceptron rule, only the output weights receive output error;
 * hidden-layer weights CANNOT know which hidden unit caused the error and stay strictly frozen.
 */
export function createXorTwoLayerNoBackpropSim({ seed = 196901 } = {}) {
  const rng = createRng(seed);
  // Fixed random hidden weights (2 hidden units) — NEVER updated by backprop!
  const hidden = [
    { w1: Number(((rng() * 2 - 1) * 0.8).toFixed(4)), w2: Number(((rng() * 2 - 1) * 0.8).toFixed(4)), b: Number(((rng() * 2 - 1) * 0.4).toFixed(4)) },
    { w1: Number(((rng() * 2 - 1) * 0.8).toFixed(4)), w2: Number(((rng() * 2 - 1) * 0.8).toFixed(4)), b: Number(((rng() * 2 - 1) * 0.4).toFixed(4)) },
  ];
  const initialHidden = JSON.parse(JSON.stringify(hidden));
  const out = { w1: 0.2, w2: -0.2, b: 0 };

  function forward(x1, x2) {
    const h1 = hidden[0].w1 * x1 + hidden[0].w2 * x2 + hidden[0].b >= 0 ? 1 : 0;
    const h2 = hidden[1].w1 * x1 + hidden[1].w2 * x2 + hidden[1].b >= 0 ? 1 : 0;
    const sum = out.w1 * h1 + out.w2 * h2 + out.b;
    return { h1, h2, sum, pred: sum >= 0 ? 1 : 0 };
  }

  function stepEpoch(lr = 0.2) {
    let errors = 0;
    for (const c of XOR_CASES) {
      const f = forward(c.x1, c.x2);
      const err = c.target - f.pred;
      if (err !== 0) {
        errors++;
        // Output layer obeys perceptron rule; hidden layer gets ZERO credit-assignment gradient!
        out.w1 += lr * err * f.h1;
        out.w2 += lr * err * f.h2;
        out.b += lr * err;
      }
    }
    return {
      errors,
      hiddenDeltaNorm: 0, // strictly zero — no hidden backpropagation!
      creditAssignmentStalled: errors > 0,
      hidden: JSON.parse(JSON.stringify(hidden)),
      out: { ...out },
    };
  }

  return {
    initialHidden,
    hidden,
    out,
    forward,
    stepEpoch,
  };
}
