// Entry point for Emberwing — Glowmoth Run. Wires the canvas, input, sound
// and world together, runs the fixed-step loop, and stages the ?shot=
// screenshot scenes for the maker's screenshots.
import { FIELD, STEP } from './config.js';
import { EmberwingWorld, EVENT_SPARK, EVENT_GRAZE, EVENT_PULSE, EVENT_HIT, EVENT_WAVE, EVENT_OVER } from './world.js';
import { renderGame, SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER } from './render.js';
import { InputState } from './input.js';
import { SoundBank } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale);
  canvas.height = Math.round(FIELD.height * scale);
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;

const world = new EmberwingWorld(seed);
const input = new InputState(canvas);
const sounds = new SoundBank();

let screen = SCREEN_TITLE;
let best = 0;
let time = 0;
let accumulator = 0;
let lastTimestamp = performance.now();

if (shotName) {
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  best = staged.best;
  world.state.best = best;
  renderGame(ctx, world.state, screen, 0);
} else {
  requestAnimationFrame(frame);
}

function announce(text) {
  if (status) status.textContent = text;
}

function handleEvents(events) {
  if (events & EVENT_SPARK) sounds.playSpark(world.state.combo);
  if (events & EVENT_GRAZE) sounds.playGraze();
  if (events & EVENT_PULSE) sounds.playPulse();
  if (events & EVENT_HIT) {
    sounds.playHit();
    announce(`Hit! ${world.state.lives} lives left.`);
  }
  if (events & EVENT_WAVE) {
    sounds.playWaveClear();
    announce(`Wave ${world.state.wave} — faster wisps ahead!`);
  }
  if (events & EVENT_OVER) {
    sounds.playGameOver();
    sounds.stopMusic();
    screen = SCREEN_OVER;
    best = Math.max(best, world.state.score);
    announce(`Game over. Final score ${world.state.score}.`);
  }
}

function frame(timestamp) {
  const elapsed = Math.min(0.1, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  time += elapsed;
  accumulator += elapsed;

  if (screen === SCREEN_TITLE && input.consumeStart()) {
    sounds.ensure();
    sounds.startMusic();
    world.reset();
    screen = SCREEN_PLAY;
    announce('Wave 1. Gather sparks, dodge wisps!');
  } else if (screen === SCREEN_OVER && input.consumeStart()) {
    sounds.ensure();
    sounds.startMusic();
    world.reset();
    screen = SCREEN_PLAY;
  } else {
    input.consumeStart();
  }

  while (accumulator >= STEP) {
    accumulator -= STEP;
    if (screen === SCREEN_PLAY) {
      const pulse = input.consumePulse();
      if (input.hasKeyboardMove()) {
        handleEvents(world.step(STEP, input.moveVector(), pulse));
      } else if (input.mouseX !== null && input.mouseY !== null) {
        const scaleX = FIELD.width / canvas.width;
        const scaleY = FIELD.height / canvas.height;
        world.steerToward(input.mouseX * scaleX, input.mouseY * scaleY, STEP);
        handleEvents(world.step(STEP, { x: 0, y: 0 }, pulse));
      } else {
        handleEvents(world.step(STEP, { x: 0, y: 0 }, pulse));
      }
    }
  }

  renderGame(ctx, world.state, screen, time);
  requestAnimationFrame(frame);
}
