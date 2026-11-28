// The world: a parallax farm that changes as the turkey runs — farmyard
// fences, the old barn, the glowing kitchen, then the forest freedom.
// The stage is chosen from the distance the turkey has covered.

import { VIEW_W, VIEW_H, GROUND_Y, STAGES } from './config.js';

export function stageFor(distanceM) {
  let stage = STAGES[0];
  for (const candidate of STAGES) {
    if (distanceM >= candidate.from) stage = candidate;
  }
  return stage;
}

export function drawWorld(ctx, stage, scroll, time) {
  // Sky
  ctx.fillStyle = stage.sky;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  // Sun with a slow pulse, kept clear of the HUD's stage label.
  const sunX = 700;
  const sunY = 84;
  ctx.fillStyle = 'rgba(255, 236, 160, 0.55)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 62 + Math.sin(time * 0.02) * 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffdf6b';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + 120 - scroll * 0.08) % (VIEW_W + 320) + VIEW_W + 320) % (VIEW_W + 320) - 160;
    const cy = 70 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 40, cy + 6, 44, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far tree line, rooted on the ground.
  ctx.fillStyle = stage.far;
  for (let i = 0; i < 10; i += 1) {
    const tx = ((i * 173 - scroll * 0.25) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
    ctx.beginPath();
    ctx.moveTo(tx, GROUND_Y);
    ctx.lineTo(tx + 34, GROUND_Y - 230);
    ctx.lineTo(tx + 68, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }

  // Near scenery depends on the stage.
  if (stage.name === 'FARMYARD' || stage.name === 'FOREST') {
    ctx.fillStyle = stage.near;
    for (let i = 0; i < 7; i += 1) {
      const tx = ((i * 260 - scroll * 0.5) % (VIEW_W + 300) + VIEW_W + 300) % (VIEW_W + 300) - 150;
      ctx.fillRect(tx, GROUND_Y - 120, 10, 120);
      ctx.beginPath();
      ctx.arc(tx + 5, GROUND_Y - 150, 42, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage.name === 'BARN') {
    const bx = ((900 - scroll * 0.5) % (VIEW_W + 700) + VIEW_W + 700) % (VIEW_W + 700) - 350;
    ctx.fillStyle = '#8d2f23';
    ctx.fillRect(bx, GROUND_Y - 210, 260, 210);
    ctx.fillStyle = '#6d1f16';
    ctx.beginPath();
    ctx.moveTo(bx - 16, GROUND_Y - 210);
    ctx.lineTo(bx + 130, GROUND_Y - 300);
    ctx.lineTo(bx + 276, GROUND_Y - 210);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(bx + 96, GROUND_Y - 120, 68, 120);
    ctx.strokeStyle = '#f5e6c8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(bx + 96, GROUND_Y - 120); ctx.lineTo(bx + 164, GROUND_Y - 120);
    ctx.moveTo(bx + 130, GROUND_Y - 120); ctx.lineTo(bx + 130, GROUND_Y);
    ctx.stroke();
  } else if (stage.name === 'KITCHEN') {
    // Kitchen windows glow on the horizon.
    for (let i = 0; i < 4; i += 1) {
      const wx = ((i * 360 + 200 - scroll * 0.5) % (VIEW_W + 400) + VIEW_W + 400) % (VIEW_W + 400) - 200;
      ctx.fillStyle = '#5d362b';
      ctx.fillRect(wx, GROUND_Y - 170, 150, 170);
      ctx.fillStyle = '#ffb74d';
      ctx.fillRect(wx + 20, GROUND_Y - 140, 44, 56);
      ctx.fillRect(wx + 86, GROUND_Y - 140, 44, 56);
      ctx.fillStyle = '#ff6d00';
      ctx.beginPath();
      ctx.arc(wx + 75, GROUND_Y - 60, 18 + Math.sin(time * 0.1 + i) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Ground
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage.dirt;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  // Scrolling dirt speckles and grass tufts
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 24; i += 1) {
    const px = ((i * 97 - scroll) % (VIEW_W + 120) + VIEW_W + 120) % (VIEW_W + 120) - 60;
    const py = GROUND_Y + 24 + ((i * 53) % 66);
    ctx.beginPath();
    ctx.ellipse(px, py, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = stage.near;
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i += 1) {
    const gx = ((i * 151 - scroll * 1.0) % (VIEW_W + 160) + VIEW_W + 160) % (VIEW_W + 160) - 80;
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y + 2);
    ctx.lineTo(gx - 5, GROUND_Y - 12);
    ctx.moveTo(gx + 5, GROUND_Y + 2);
    ctx.lineTo(gx + 10, GROUND_Y - 10);
    ctx.stroke();
  }
}
