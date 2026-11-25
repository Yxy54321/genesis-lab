import { ExperienceRuntime } from './runtime/engine.js';
import { ChapterShell } from './runtime/chapter-shell.js';
import { createS0OpeningScene } from './chapter1/s0-opening.js';
import { createS1Ibm704Scene } from './chapter1/s1-ibm704.js';
import { createS2CoffeeScene } from './chapter1/s2-coffee.js';
import { createS3Mark1Scene } from './chapter1/s3-mark1.js';
import { createS4SanJuanScene } from './chapter1/s4-sanjuan.js';
import { createS5XorScene } from './chapter1/s5-xor.js';
import { createS6CycScene } from './chapter1/s6-cyc.js';
import { createS7LateScene } from './chapter1/s7-late.js';
import { createS8BayScene } from './chapter1/s8-bay.js';
import { createS9EpilogueScene } from './chapter1/s9-epilogue.js';
import { createS3StyleTargetScene } from './chapter1/s3-style-target.js';
import { createStyleProbesScene } from './chapter1/style-probes.js';
import { createSmokeScene } from './chapter1/smoke-scene.js';

const params = new URLSearchParams(window.location.search);
const initialScene = params.get('scene') || 'S0';

const SCENES = {
  S0: createS0OpeningScene,
  S1: createS1Ibm704Scene,
  S2: createS2CoffeeScene,
  S3: createS3Mark1Scene,
  S4: createS4SanJuanScene,
  S5: createS5XorScene,
  S6: createS6CycScene,
  S7: createS7LateScene,
  S8: createS8BayScene,
  S9: createS9EpilogueScene,
  s3_target: createS3StyleTargetScene,
  style_probes: createStyleProbesScene,
  smoke: createSmokeScene,
};

const container = document.getElementById('viewport');
const runtime = new ExperienceRuntime({
  container,
  scenes: SCENES,
  initialScene: SCENES[initialScene] ? initialScene : 'S0',
  shellClass: ChapterShell,
});

export { runtime };
