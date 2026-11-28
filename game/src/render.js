// Screens and HUD: the title screen, the in-run HUD (score, distance,
// lives, speed and stage), the pause veil, and the caught / escaped end
// screens with a restart button. Buttons are drawn on the canvas and
// hit-tested by main.js.

import { VIEW_W, VIEW_H, GROUND_Y, ESCAPE_DISTANCE_M } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(43, 29, 18, 0.82)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function button(ctx, x, y, w, h, label, hot) {
  ctx.fillStyle = hot ? '#ff9f1c' : '#2e7d32';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  return { x, y, w, h };
}

export function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(43, 29, 18, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 240, 84, 800, 470);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 74px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TURKEY RUN', VIEW_W / 2, 178);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Escape from Thanksgiving!', VIEW_W / 2, 226);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('The farmer is coming with his carving fork.', VIEW_W / 2, 268);
  ctx.fillText('Run 1000 m to the forest — jump the fences,', VIEW_W / 2, 298);
  ctx.fillText('duck the swinging knives, dodge the oven,', VIEW_W / 2, 328);
  ctx.fillText('and grab the corn on the way.', VIEW_W / 2, 358);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('SPACE / CLICK — jump (twice for a double jump)', VIEW_W / 2, 408);
  ctx.fillText('DOWN — duck under the knives    •    P — pause', VIEW_W / 2, 440);
  if (best > 0) {
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`Best score so far: ${best}`, VIEW_W / 2, 478);
  }
  ctx.textAlign = 'left';
  return {
    startButton: button(ctx, 490, 500, 300, 62, '▶  START RUN', false),
  };
}

export function drawHud(ctx, state) {
  // Top bar
  ctx.fillStyle = 'rgba(43, 29, 18, 0.72)';
  ctx.beginPath();
  ctx.roundRect(16, 14, 560, 58, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE ${state.score}`, 32, 52);
  ctx.fillStyle = '#ffd23f';
  ctx.fillText(`${Math.floor(state.distanceM)} m / ${ESCAPE_DISTANCE_M} m`, 250, 52);
  // Lives as hearts
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < state.lives ? '#e63946' : 'rgba(255,255,255,0.25)';
    ctx.font = '28px sans-serif';
    ctx.fillText('♥', 480 + i * 34, 52);
  }
  // Distance progress
  const barX = 16;
  const barY = 82;
  const barW = 560;
  ctx.fillStyle = 'rgba(43, 29, 18, 0.72)';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#7cb342';
  const progress = Math.min(1, state.distanceM / ESCAPE_DISTANCE_M);
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW * progress, 14, 7);
  ctx.fill();
  // Stage label + speed
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.stageLabel, VIEW_W - 24, 44);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '18px sans-serif';
  ctx.fillText(`speed ${state.speed.toFixed(1)}`, VIEW_W - 24, 70);
  ctx.textAlign = 'left';

  // Farmer proximity warning
  if (state.farmerGap < 110) {
    const blink = Math.floor(state.time / 12) % 2 === 0;
    if (blink) {
      ctx.fillStyle = '#d90429';
      ctx.font = 'bold 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ THE FARMER IS RIGHT BEHIND YOU! ⚠', VIEW_W / 2, 150);
      ctx.textAlign = 'left';
    }
  }

  // "SPOTTED" flash after a stumble
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(217, 4, 41, ${Math.min(0.35, state.flash / 60)})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(43, 29, 18, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 56px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2 - 10);
  ctx.font = '22px sans-serif';
  ctx.fillText('Press P or click to keep running', VIEW_W / 2, VIEW_H / 2 + 36);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, state) {
  const escaped = state.outcome === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(31, 77, 36, 0.55)' : 'rgba(90, 10, 10, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 290, 130, 700, 400);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#a5d6a7' : '#ff8a80';
  ctx.font = 'bold 62px sans-serif';
  ctx.fillText(escaped ? 'YOU ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 226);
  ctx.fillStyle = '#ffffff';
  ctx.font = '24px sans-serif';
  ctx.fillText(
    escaped
      ? 'The turkey made it to the forest — no Thanksgiving dinner today!'
      : 'The farmer got his turkey… better luck next run.',
    VIEW_W / 2, 276,
  );
  ctx.font = 'bold 28px sans-serif';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText(`Score: ${state.score}    Distance: ${Math.floor(state.distanceM)} m`, VIEW_W / 2, 336);
  ctx.fillStyle = '#ffffff';
  ctx.font = '22px sans-serif';
  ctx.fillText(`Corn collected: ${state.corn}    Best score: ${Math.max(state.best, state.score)}`, VIEW_W / 2, 376);
  ctx.fillText('Press R or click RESTART to run again', VIEW_W / 2, 414);
  ctx.textAlign = 'left';
  return {
    restartButton: button(ctx, 490, 448, 300, 62, '↻  RESTART', false),
  };
}
