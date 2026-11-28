/**
 * app/src/runtime/physics.js
 * Lightweight deterministic rigid-body, spring-damper, rotational inertia, pendulum,
 * and coastal buoyancy physics integrators for interactive 3D props (100% offline, zero deps).
 */

export const MATERIAL_PHYSICS = Object.freeze({
  oak_wood:        { density_kg_m3: 720,  friction: 0.42, restitution: 0.22 },
  walnut_wood:     { density_kg_m3: 640,  friction: 0.38, restitution: 0.24 },
  hammered_steel:  { density_kg_m3: 7850, friction: 0.35, restitution: 0.30 },
  sterling_silver: { density_kg_m3: 10360, friction: 0.22, restitution: 0.38 },
  ceramic:         { density_kg_m3: 2400, friction: 0.36, restitution: 0.18 },
  bakelite:        { density_kg_m3: 1350, friction: 0.48, restitution: 0.25 },
  cardstock:       { density_kg_m3: 800,  friction: 0.52, restitution: 0.12 },
  braided_cable:   { density_kg_m3: 1600, friction: 0.62, restitution: 0.08 },
  glass:           { density_kg_m3: 2500, friction: 0.24, restitution: 0.28 },
  styrofoam:       { density_kg_m3: 45,   friction: 0.58, restitution: 0.32 },
  brass:           { density_kg_m3: 8500, friction: 0.28, restitution: 0.35 },
});

/**
 * Second-order damped harmonic oscillator (mechanical switches, levers, hinges, detent knobs, typewriter carriage).
 * Exact closed-form analytical solution of: m * x'' + c * x' + k * (x - target) = 0
 * Unconditionally stable for ANY dt, mass, stiffness, and damping — zero explicit-Euler blow-up or wild oscillation!
 */
export class DampedSpring1D {
  constructor({ value = 0, target = value, stiffness = 140, damping = 18, mass = 1.0 } = {}) {
    this.value = value;
    this.target = target;
    this.velocity = 0;
    this.stiffness = Math.max(0.001, stiffness);
    this.damping = Math.max(0, damping);
    this.mass = Math.max(0.05, mass);
  }

  impulse(dv) {
    this.velocity += dv;
  }

  snap(v) {
    this.value = v;
    this.target = v;
    this.velocity = 0;
  }

  step(dt) {
    const h = Math.min(Math.max(dt, 0.0001), 0.1);
    const x0 = this.value - this.target;
    const v0 = this.velocity;
    if (Math.abs(x0) < 1e-4 && Math.abs(v0) < 1e-4) {
      this.value = this.target;
      this.velocity = 0;
      return this.value;
    }

    const w0 = Math.sqrt(this.stiffness / this.mass);
    const zeta = this.damping / (2 * Math.sqrt(this.stiffness * this.mass));
    let xNext;
    let vNext;

    if (zeta < 0.999) {
      // Underdamped exact solution
      const wd = w0 * Math.sqrt(1 - zeta * zeta);
      const decay = Math.exp(-zeta * w0 * h);
      const cosT = Math.cos(wd * h);
      const sinT = Math.sin(wd * h);
      const A = x0;
      const B = (v0 + zeta * w0 * x0) / wd;
      xNext = decay * (A * cosT + B * sinT);
      vNext = decay * ((B * wd - A * zeta * w0) * cosT - (A * wd + B * zeta * w0) * sinT);
    } else if (zeta <= 1.001) {
      // Critically damped exact solution
      const decay = Math.exp(-w0 * h);
      const A = x0;
      const B = v0 + w0 * x0;
      xNext = decay * (A + B * h);
      vNext = decay * (v0 - w0 * B * h);
    } else {
      // Overdamped exact solution (strictly decaying exponentials r1 < 0, r2 < 0)
      const wd = w0 * Math.sqrt(zeta * zeta - 1);
      const r1 = -zeta * w0 + wd;
      const r2 = -zeta * w0 - wd;
      const c1 = (v0 - r2 * x0) / (r1 - r2);
      const c2 = x0 - c1;
      const e1 = Math.exp(r1 * h);
      const e2 = Math.exp(r2 * h);
      xNext = c1 * e1 + c2 * e2;
      vNext = c1 * r1 * e1 + c2 * r2 * e2;
    }

    this.value = this.target + xNext;
    this.velocity = vNext;
    if (Math.abs(this.value - this.target) < 1e-4 && Math.abs(this.velocity) < 1e-4) {
      this.value = this.target;
      this.velocity = 0;
    }
    return this.value;
  }
}

/**
 * 1-DOF Rotational Rigid Body with viscous + Coulomb friction (e.g., S2 silver cream pitcher, S5 bakelite knobs).
 */
export class RotationalBody1D {
  constructor({
    angle = 0,
    velocity = 0,
    inertia = 0.04,
    viscousDrag = 0.06,
    coulombFriction = 0.08,
    minAngle = -Infinity,
    maxAngle = Infinity,
  } = {}) {
    this.angle = angle;
    this.velocity = velocity;
    this.inertia = Math.max(0.002, inertia);
    this.viscousDrag = viscousDrag;
    this.coulombFriction = coulombFriction;
    this.minAngle = minAngle;
    this.maxAngle = maxAngle;
    this.lastAccel = 0;
  }

  applyAngularImpulse(impulse) {
    this.velocity += impulse / this.inertia;
  }

  step(dt) {
    const h = Math.min(Math.max(dt, 0.0001), 0.05);
    const prevVel = this.velocity;
    if (Math.abs(this.velocity) > 1e-5) {
      const sign = Math.sign(this.velocity);
      // Unconditionally stable exponential viscous damping + exact Coulomb dry friction arrest
      const damped = this.velocity * Math.exp(-(this.viscousDrag / this.inertia) * h);
      const coulombDv = (this.coulombFriction / this.inertia) * h;
      const nextVel = Math.abs(damped) <= coulombDv ? 0 : damped - sign * coulombDv;
      this.velocity = Math.sign(nextVel) !== sign ? 0 : nextVel;
    } else {
      this.velocity = 0;
    }
    this.angle += this.velocity * h;
    if (this.angle < this.minAngle) {
      this.angle = this.minAngle;
      this.velocity = -this.velocity * 0.18;
    } else if (this.angle > this.maxAngle) {
      this.angle = this.maxAngle;
      this.velocity = -this.velocity * 0.18;
    }
    this.lastAccel = (this.velocity - prevVel) / h;
    return this.angle;
  }
}

/**
 * Damped gravity pendulum (S3 unplugged dangling braided patch cords).
 * θ'' = -(g / L) * sin(θ) - damping * θ'
 */
export class Pendulum1D {
  constructor({ angle = 0, velocity = 0, length = 0.36, gravity = 9.81, damping = 1.65 } = {}) {
    this.angle = angle;
    this.velocity = velocity;
    this.length = Math.max(0.08, length);
    this.gravity = gravity;
    this.damping = damping;
  }

  kick(angularVel) {
    this.velocity = Math.max(-10, Math.min(10, this.velocity + angularVel));
  }

  step(dt) {
    const totalH = Math.min(Math.max(dt, 0.0001), 0.06);
    const steps = Math.max(1, Math.ceil(totalH / 0.008));
    const h = totalH / steps;
    const dampMul = Math.exp(-this.damping * h);
    for (let i = 0; i < steps; i++) {
      const alpha = -(this.gravity / this.length) * Math.sin(this.angle);
      this.velocity = (this.velocity + alpha * h) * dampMul;
      this.angle += this.velocity * h;
    }
    return this.angle;
  }
}

/**
 * 3D Falling & Bouncing Rigid Body under gravity with restitution and planar Coulomb friction
 * (S1 punch cards dropping into output hopper, S6 counterexample props & tumbling exception cards).
 */
export class FallingRigidBody {
  constructor({
    x = 0, y = 0, z = 0,
    vx = 0, vy = 0, vz = 0,
    rx = 0, ry = 0, rz = 0,
    avx = 0, avy = 0, avz = 0,
    floorY = 0,
    gravity = 9.81,
    restitution = 0.24,
    friction = 0.48,
    settled = false,
  } = {}) {
    this.x = x; this.y = y; this.z = z;
    this.vx = vx; this.vy = vy; this.vz = vz;
    this.rx = rx; this.ry = ry; this.rz = rz;
    this.avx = avx; this.avy = avy; this.avz = avz;
    this.floorY = floorY;
    this.gravity = gravity;
    this.restitution = restitution;
    this.friction = friction;
    this.settled = settled;
    this.bounces = 0;
  }

  get resting() { return this.settled; }
  get bounced() { return this.bounces > 0; }

  dropFrom({ x, y, z, vx = 0, vy = 0, vz = 0, avx = 0, avy = 0, avz = 0, floorY = this.floorY }) {
    this.x = x; this.y = y; this.z = z;
    this.vx = vx; this.vy = vy; this.vz = vz;
    this.avx = avx; this.avy = avy; this.avz = avz;
    this.floorY = floorY;
    this.settled = false;
    this.bounces = 0;
  }

  step(dt) {
    if (this.settled) return this;
    const h = Math.min(Math.max(dt, 0.0001), 0.04);
    this.vy -= this.gravity * h;
    this.x += this.vx * h;
    this.y += this.vy * h;
    this.z += this.vz * h;
    this.rx += this.avx * h;
    this.ry += this.avy * h;
    this.rz += this.avz * h;

    if (this.y <= this.floorY) {
      this.y = this.floorY;
      if (Math.abs(this.vy) > 0.22) {
        this.vy = -this.vy * this.restitution;
        this.bounces += 1;
      } else {
        this.vy = 0;
      }
      const damp = Math.max(0, 1 - this.friction * 10 * h);
      this.vx *= damp;
      this.vz *= damp;
      this.avx *= damp;
      this.avy *= damp;
      this.avz *= damp;
      if (
        this.vy === 0 &&
        Math.hypot(this.vx, this.vz) < 0.015 &&
        Math.hypot(this.avx, this.avy, this.avz) < 0.04
      ) {
        this.vx = this.vz = 0;
        this.avx = this.avy = this.avz = 0;
        this.settled = true;
      }
    }
    return this;
  }
}

/**
 * Hydrostatic coastal buoyancy oscillator (S8 Chesapeake Bay distant sloop).
 */
export function evaluateBuoyancyPose(elapsed, { baseY = 0.15, heaveAmp = 0.028, rollAmp = 0.032, pitchAmp = 0.014 } = {}) {
  const wave1 = Math.sin(elapsed * 0.95);
  const wave2 = Math.sin(elapsed * 0.58 + 1.2);
  const roll = Math.cos(elapsed * 0.78) * rollAmp;
  const pitch = Math.sin(elapsed * 0.62 + 0.7) * pitchAmp;
  return {
    y: baseY + (wave1 * 0.65 + wave2 * 0.35) * heaveAmp,
    roll,
    pitch,
    rollZ: roll,
    pitchX: pitch,
  };
}
