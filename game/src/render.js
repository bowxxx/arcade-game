// All drawing for Emberwing: the lantern grove backdrop, the glowmoth, shade
// wisps, pollen sparks, the HUD (score top centre, wave top left, lives top
// right) and the title / game-over screens. Canvas 2D only, no image assets.
import { FIELD, MOTH } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function drawGlow(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawBackground(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  sky.addColorStop(0, '#0a0e1a');
  sky.addColorStop(0.6, '#12233a');
  sky.addColorStop(1, '#1d3a2a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Distant fireflies drifting in the grove.
  for (let i = 0; i < 40; i += 1) {
    const x = (i * 173.3 + time * (6 + (i % 5))) % FIELD.width;
    const y = 40 + ((i * 97.7) % (FIELD.height - 120));
    const twinkle = 0.25 + 0.25 * Math.sin(time * 2 + i);
    ctx.fillStyle = `rgba(255, 214, 120, ${twinkle})`;
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Grove floor: soft grass mounds at the bottom.
  ctx.fillStyle = '#0d2b1d';
  ctx.beginPath();
  ctx.moveTo(0, FIELD.height);
  for (let x = 0; x <= FIELD.width; x += 60) {
    ctx.quadraticCurveTo(x + 30, FIELD.height - 26 - ((x / 60) % 2) * 10, x + 60, FIELD.height);
  }
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.closePath();
  ctx.fill();
}

function drawMoth(ctx, moth, time) {
  const blink = moth.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;
  if (blink) return;
  drawGlow(ctx, moth.x, moth.y, 64, 'rgba(255, 190, 80, 0.35)');
  if (moth.pulseFlash > 0) {
    drawGlow(ctx, moth.x, moth.y, MOTH.pulseRadius * moth.pulseFlash, 'rgba(255, 220, 130, 0.5)');
    ctx.strokeStyle = `rgba(255, 230, 150, ${0.8 * moth.pulseFlash})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(moth.x, moth.y, MOTH.pulseRadius * moth.pulseFlash, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Wings flap with time; body is a warm amber lantern shape.
  const flap = Math.sin(time * 14) * 0.5;
  ctx.fillStyle = '#ffd76e';
  ctx.beginPath();
  ctx.ellipse(moth.x - 14, moth.y - 4 - flap * 8, 15, 9, -0.5 - flap * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(moth.x + 14, moth.y - 4 - flap * 8, 15, 9, 0.5 + flap * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9d2e';
  ctx.beginPath();
  ctx.ellipse(moth.x, moth.y, 8, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(moth.x, moth.y - 4, 4, 0, Math.PI * 2);
  ctx.fill();
  // Antennae.
  ctx.strokeStyle = '#ffd76e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(moth.x - 3, moth.y - 14);
  ctx.quadraticCurveTo(moth.x - 8, moth.y - 24, moth.x - 12, moth.y - 26);
  ctx.moveTo(moth.x + 3, moth.y - 14);
  ctx.quadraticCurveTo(moth.x + 8, moth.y - 24, moth.x + 12, moth.y - 26);
  ctx.stroke();
}

function drawWisp(ctx, wisp, time) {
  drawGlow(ctx, wisp.x, wisp.y, 44, 'rgba(150, 90, 255, 0.4)');
  ctx.fillStyle = '#7b4dff';
  ctx.beginPath();
  ctx.arc(wisp.x, wisp.y, wisp.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b794ff';
  ctx.beginPath();
  ctx.arc(wisp.x - 5, wisp.y - 4, 5, 0, Math.PI * 2);
  ctx.arc(wisp.x + 5, wisp.y - 4, 5, 0, Math.PI * 2);
  ctx.fill();
  // Menacing eyes.
  ctx.fillStyle = '#ff3355';
  ctx.beginPath();
  ctx.arc(wisp.x - 5, wisp.y + 1, 2.5, 0, Math.PI * 2);
  ctx.arc(wisp.x + 5, wisp.y + 1, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Ragged tail.
  ctx.strokeStyle = 'rgba(123, 77, 255, 0.8)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(wisp.x, wisp.y + wisp.radius);
  ctx.quadraticCurveTo(wisp.x + Math.sin(time * 5 + wisp.phase) * 10, wisp.y + wisp.radius + 14, wisp.x, wisp.y + wisp.radius + 24);
  ctx.stroke();
}

function drawSpark(ctx, spark, time) {
  const pulse = 0.7 + 0.3 * Math.sin(time * 6 + spark.phase);
  drawGlow(ctx, spark.x, spark.y, 26 * pulse, 'rgba(255, 230, 120, 0.55)');
  ctx.fillStyle = '#ffe97a';
  ctx.beginPath();
  for (let i = 0; i < 4; i += 1) {
    const angle = (i * Math.PI) / 2 + spark.phase * 0.2;
    const outer = spark.radius + 4;
    ctx.lineTo(spark.x + Math.cos(angle) * outer, spark.y + Math.sin(angle) * outer);
    ctx.lineTo(spark.x + Math.cos(angle + Math.PI / 4) * 4, spark.y + Math.sin(angle + Math.PI / 4) * 4);
  }
  ctx.closePath();
  ctx.fill();
}

function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(6, 10, 20, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, 64);
  ctx.textBaseline = 'middle';
  // Wave, top left.
  ctx.fillStyle = '#9fd8ff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`WAVE ${state.wave}`, 20, 32);
  // Score, top centre.
  ctx.fillStyle = '#ffe97a';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SCORE ${state.score}`, FIELD.width / 2, 32);
  // Lives as lantern hearts, top right.
  ctx.textAlign = 'right';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#ff6b81';
  let hearts = '';
  for (let i = 0; i < state.lives; i += 1) hearts += '♥ ';
  ctx.fillText(hearts.trim() || '—', FIELD.width - 20, 26);
  ctx.fillStyle = '#ffb3c0';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`${Math.max(0, state.lives)} ${state.lives === 1 ? 'LIFE' : 'LIVES'} LEFT`, FIELD.width - 20, 52);
  // Wave progress: how many wisps of this wave are still to come or alive.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#cfe8ff';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`WISPS CLEARED ${state.wispsCleared}`, 20, 52);
  // Combo meter under the score.
  if (state.combo > 0) {
    ctx.fillStyle = '#ff9d2e';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`COMBO x${(1 + state.combo * 0.5).toFixed(1)}`, FIELD.width / 2, 56);
  }
  // Pulse cooldown bar, bottom centre.
  const cooldown = state.moth.pulseCooldown;
  const maxCooldown = 1.6;
  const width = 180;
  const x = (FIELD.width - width) / 2;
  const y = FIELD.height - 22;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(x, y, width, 8);
  ctx.fillStyle = cooldown <= 0 ? '#ffe97a' : '#7fb2d9';
  ctx.fillRect(x, y, width * (1 - cooldown / maxCooldown), 8);
  ctx.fillStyle = '#cfe8ff';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(cooldown <= 0 ? 'PULSE READY — SPACE / CLICK' : 'PULSE RECHARGING…', FIELD.width / 2, y - 12);
}

function drawTitle(ctx, state, time) {
  ctx.fillStyle = 'rgba(6, 10, 20, 0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe97a';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('EMBERWING', FIELD.width / 2, 200);
  ctx.fillStyle = '#9fd8ff';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText('— Glowmoth Run —', FIELD.width / 2, 246);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Guide the glowmoth. Gather pollen sparks. Dodge the shade wisps.', FIELD.width / 2, 310);
  ctx.fillText('Graze a wisp for bonus points — but never touch one.', FIELD.width / 2, 340);
  ctx.fillText('SPACE or CLICK fires a lantern pulse that clears nearby wisps.', FIELD.width / 2, 370);
  ctx.fillStyle = '#ffd76e';
  ctx.font = 'bold 22px system-ui, sans-serif';
  const blink = Math.floor(time * 2) % 2 === 0;
  if (blink) ctx.fillText('Press ENTER or CLICK to start', FIELD.width / 2, 440);
  ctx.fillStyle = '#cfe8ff';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('Arrows / WASD or mouse to fly  •  3 lives  •  Waves get faster', FIELD.width / 2, 490);
}

function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(10, 4, 12, 0.62)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff6b81';
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.fillText('GAME OVER', FIELD.width / 2, 220);
  ctx.fillStyle = '#ffe97a';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(`FINAL SCORE  ${state.score}`, FIELD.width / 2, 300);
  ctx.fillStyle = '#ffffff';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText(`You reached WAVE ${state.wave}  •  Best ${Math.max(state.best, state.score)}`, FIELD.width / 2, 350);
  ctx.fillStyle = '#9fd8ff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Press ENTER or CLICK to fly again', FIELD.width / 2, 420);
}

export function renderGame(ctx, state, screen, time) {
  // The canvas may be larger than the fixed FIELD (it scales to the window),
  // so map FIELD coordinates onto the canvas bitmap before drawing anything.
  ctx.setTransform(ctx.canvas.width / FIELD.width, 0, 0, ctx.canvas.height / FIELD.height, 0, 0);
  drawBackground(ctx, time);
  for (const spark of state.sparks) drawSpark(ctx, spark, time);
  for (const wisp of state.wisps) drawWisp(ctx, wisp, time);
  drawMoth(ctx, state.moth, time);
  drawHud(ctx, state);
  if (screen === SCREEN_TITLE) drawTitle(ctx, state, time);
  if (screen === SCREEN_OVER) drawGameOver(ctx, state);
}
