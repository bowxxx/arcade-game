// The rules of Emberwing: waves of shade wisps drift down the lantern grove,
// pollen sparks drift with them, and the glowmoth gathers sparks, grazes
// wisps for bonus points, and spends its lantern pulse to clear a crowd.
// A wave ends when every wisp of the wave has been cleared or has passed;
// each new wave is faster and denser. Pure logic — no drawing, no sound.
import { FIELD, MOTH, WISP, SPARK, SCORING, WAVES, STEP } from './config.js';

export const EVENT_NONE = 0;
export const EVENT_SPARK = 1;
export const EVENT_GRAZE = 2;
export const EVENT_PULSE = 4;
export const EVENT_HIT = 8;
export const EVENT_WAVE = 16;
export const EVENT_OVER = 32;

export function mulberry32(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomIn(random, min, max) {
  return min + random() * (max - min);
}

export class EmberwingWorld {
  constructor(seed = 1) {
    this.seed = seed;
    this.random = mulberry32(seed);
    this.state = null;
    this.reset();
  }

  reset() {
    this.random = mulberry32(this.seed);
    this.state = {
      score: 0,
      best: 0,
      lives: MOTH.startLives,
      wave: 1,
      combo: 0,
      comboTimer: 0,
      moth: {
        x: FIELD.width / 2,
        y: FIELD.height - 90,
        radius: MOTH.radius,
        pulseCooldown: 0,
        invulnerable: 0,
        pulseFlash: 0,
      },
      wisps: [],
      sparks: [],
      wispsSpawned: 0,
      wispsCleared: 0,
      spawnTimer: 0,
      time: 0,
      over: false,
    };
    this._seedWave();
  }

  waveWispTotal() {
    return WAVES.wispsPerWave + (this.state.wave - 1) * WAVES.wispsAddedPerWave;
  }

  _seedWave() {
    const state = this.state;
    const count = Math.min(WAVES.sparksPerWave, 6 + state.wave * 2);
    for (let i = 0; i < count; i += 1) {
      state.sparks.push(this._makeSpark(randomIn(this.random, 30, FIELD.width - 30), randomIn(this.random, -120, 120)));
    }
  }

  _makeWisp() {
    const state = this.state;
    const speed = Math.min(
      WISP.maxSpeed,
      WISP.baseSpeed + (state.wave - 1) * WISP.speedPerWave + randomIn(this.random, 0, 30),
    );
    return {
      x: randomIn(this.random, 30, FIELD.width - 30),
      y: -30,
      radius: WISP.radius,
      speed,
      drift: randomIn(this.random, -40, 40),
      phase: randomIn(this.random, 0, Math.PI * 2),
      grazed: false,
      active: true,
    };
  }

  _makeSpark(x, y) {
    return {
      x,
      y,
      radius: SPARK.radius,
      drift: randomIn(this.random, -14, 14),
      phase: randomIn(this.random, 0, Math.PI * 2),
      active: true,
    };
  }

  _spawnTick(dt) {
    const state = this.state;
    if (state.wispsSpawned >= this.waveWispTotal()) return;
    state.spawnTimer -= dt;
    if (state.spawnTimer > 0) return;
    const interval = Math.max(
      WISP.minSpawnIntervalSeconds,
      WISP.spawnIntervalSeconds - (state.wave - 1) * 0.12,
    );
    state.spawnTimer = interval * randomIn(this.random, 0.7, 1.3);
    state.wisps.push(this._makeWisp());
    state.wispsSpawned += 1;
    if (this.random() < 0.6) {
      state.sparks.push(this._makeSpark(randomIn(this.random, 30, FIELD.width - 30), -20));
    }
  }

  // One fixed step. `move` is a normalized {x, y} steering vector (or null for
  // mouse steering, handled by the caller through setMothTarget), `pulse` fires
  // the lantern pulse when true. Returns a bitmask of EVENT_* flags.
  step(dt, move, pulse) {
    const state = this.state;
    if (state.over) return EVENT_NONE;
    let events = EVENT_NONE;
    state.time += dt;
    const moth = state.moth;
    moth.pulseCooldown = Math.max(0, moth.pulseCooldown - dt);
    moth.invulnerable = Math.max(0, moth.invulnerable - dt);
    moth.pulseFlash = Math.max(0, moth.pulseFlash - dt * 3);

    if (move && (move.x !== 0 || move.y !== 0)) {
      moth.x = Math.min(FIELD.width - moth.radius, Math.max(moth.radius, moth.x + move.x * MOTH.speed * dt));
      moth.y = Math.min(FIELD.height - moth.radius, Math.max(moth.radius, moth.y + move.y * MOTH.speed * dt));
    }

    if (pulse && moth.pulseCooldown <= 0) {
      moth.pulseCooldown = MOTH.pulseCooldownSeconds;
      moth.pulseFlash = 1;
      events |= EVENT_PULSE;
      let cleared = 0;
      for (const wisp of state.wisps) {
        if (!wisp.active) continue;
        const distance = Math.hypot(wisp.x - moth.x, wisp.y - moth.y);
        if (distance < MOTH.pulseRadius + wisp.radius) {
          wisp.active = false;
          cleared += 1;
        }
      }
      if (cleared > 0) {
        state.wispsCleared += cleared;
        state.score += cleared * SCORING.wispPulsePoints;
        state.combo = Math.min(SCORING.maxCombo, state.combo + cleared * 0.5);
        state.comboTimer = 3;
      }
    }

    this._spawnTick(dt);

    for (const wisp of state.wisps) {
      if (!wisp.active) continue;
      wisp.phase += dt * 2;
      wisp.y += wisp.speed * dt;
      wisp.x += (wisp.drift + Math.sin(wisp.phase) * 30) * dt;
      if (wisp.x < wisp.radius) wisp.x = wisp.radius;
      if (wisp.x > FIELD.width - wisp.radius) wisp.x = FIELD.width - wisp.radius;
      const distance = Math.hypot(wisp.x - moth.x, wisp.y - moth.y);
      if (!wisp.grazed && distance < SPARK.grazeDistance + wisp.radius && distance > moth.radius + wisp.radius) {
        wisp.grazed = true;
        state.score += SPARK.grazePoints;
        events |= EVENT_GRAZE;
      }
      if (distance < moth.radius + wisp.radius - 4) {
        if (moth.invulnerable <= 0) {
          wisp.active = false;
          state.wispsCleared += 1;
          state.lives -= 1;
          state.combo = 0;
          moth.invulnerable = MOTH.invulnerableSeconds;
          events |= EVENT_HIT;
          if (state.lives <= 0) {
            state.over = true;
            state.best = Math.max(state.best, state.score);
            events |= EVENT_OVER;
            return events;
          }
        }
      }
      if (wisp.y > FIELD.height + 40) {
        wisp.active = false;
        state.wispsCleared += 1;
      }
    }

    for (const spark of state.sparks) {
      if (!spark.active) continue;
      spark.phase += dt * 2;
      spark.y += SPARK.fallSpeed * dt;
      spark.x += Math.sin(spark.phase) * 12 * dt;
      const distance = Math.hypot(spark.x - moth.x, spark.y - moth.y);
      if (distance < moth.radius + spark.radius + 6) {
        spark.active = false;
        const multiplier = 1 + state.combo * SCORING.comboStep;
        state.score += Math.round(SPARK.basePoints * multiplier);
        state.combo = Math.min(SCORING.maxCombo, state.combo + 1);
        state.comboTimer = 3;
        events |= EVENT_SPARK;
      } else if (spark.y > FIELD.height + 20) {
        spark.active = false;
      }
    }

    state.wisps = state.wisps.filter((wisp) => wisp.active);
    state.sparks = state.sparks.filter((spark) => spark.active);

    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 0;
    }

    if (state.wispsSpawned >= this.waveWispTotal() && state.wisps.length === 0) {
      state.score += SCORING.waveClearBonus * state.wave;
      state.wave += 1;
      state.wispsSpawned = 0;
      state.wispsCleared = 0;
      state.spawnTimer = 0.5;
      this._seedWave();
      events |= EVENT_WAVE;
    }
    return events;
  }

  // Mouse steering: glide the moth toward a target point each step.
  steerToward(targetX, targetY, dt) {
    const moth = this.state.moth;
    const dx = targetX - moth.x;
    const dy = targetY - moth.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 4) return;
    const speed = Math.min(MOTH.speed, distance / dt);
    const stepDistance = Math.min(distance, speed * dt);
    moth.x = Math.min(FIELD.width - moth.radius, Math.max(moth.radius, moth.x + (dx / distance) * stepDistance));
    moth.y = Math.min(FIELD.height - moth.radius, Math.max(moth.radius, moth.y + (dy / distance) * stepDistance));
  }
}
