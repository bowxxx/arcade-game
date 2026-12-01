// Screenshot scenes behind ?shot=start|play|end. Each scene plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a
// simple autopilot (chase the nearest spark, keep clear of wisps, pulse when
// a wisp gets close), so every frame is what a real game looks like and the
// same seed always gives the same frame.
import { FIELD, STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 30;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** Steer the moth: toward the nearest spark, away from the nearest wisp. */
function autopilot(state, reckless) {
  const moth = state.moth;
  let spark = null;
  let sparkDistance = Infinity;
  for (const item of state.sparks) {
    const distance = Math.hypot(item.x - moth.x, item.y - moth.y);
    if (distance < sparkDistance) {
      sparkDistance = distance;
      spark = item;
    }
  }
  let threat = null;
  let threatDistance = Infinity;
  if (!reckless) {
    for (const wisp of state.wisps) {
      const distance = Math.hypot(wisp.x - moth.x, wisp.y - moth.y);
      if (distance < threatDistance) {
        threatDistance = distance;
        threat = wisp;
      }
    }
  }
  let x = 0;
  let y = 0;
  if (spark) {
    x += (spark.x - moth.x) / Math.max(1, sparkDistance);
    y += (spark.y - moth.y) / Math.max(1, sparkDistance);
  }
  if (threat && threatDistance < 170) {
    const away = 170 - threatDistance;
    x -= ((threat.x - moth.x) / Math.max(1, threatDistance)) * (away / 60);
    y -= ((threat.y - moth.y) / Math.max(1, threatDistance)) * (away / 60);
  }
  const length = Math.hypot(x, y);
  if (length < 0.01) return { x: 0, y: 0 };
  return { x: x / length, y: y / length };
}

function pulseNow(state) {
  const moth = state.moth;
  if (moth.pulseCooldown > 0) return false;
  for (const wisp of state.wisps) {
    if (Math.hypot(wisp.x - moth.x, wisp.y - moth.y) < 120) return true;
  }
  return false;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP, { x: 0, y: 0 }, false);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const reckless = name === 'end';
  for (let i = 0; i < limit / STEP; i += 1) {
    // The end scene's pilot is reckless: it chases sparks, ignores wisps and
    // never pulses, so it is caught out within a few waves — like a hurried
    // player — and the frame shows a real game over with a final score.
    const events = world.step(STEP, autopilot(world.state, reckless), reckless ? false : pulseNow(world.state));
    if (events & EVENT_OVER) break;
  }
  const over = world.state.over;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
