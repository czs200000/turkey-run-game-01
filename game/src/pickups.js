// Pickups: corn on the cob (score), golden corn (big score) and the
// occasional feather, which patches the turkey up by one life.

import { PICKUP_KINDS, GROUND_Y, VIEW_W } from './config.js';
import { pick, range } from './random.js';

export function createPickups() {
  return { list: [], spawnIn: 140 };
}

export function updatePickups(pickups, random, speed, time) {
  pickups.spawnIn -= speed * 0.55;
  if (pickups.spawnIn <= 0) {
    const roll = random();
    const kind = roll < 0.62 ? 'corn' : roll < 0.86 ? 'goldenCorn' : 'feather';
    const low = kind === 'feather';
    pickups.list.push({
      kind,
      x: VIEW_W + 40,
      y: low ? GROUND_Y - 190 : GROUND_Y - 120 - range(random, 0, 90),
      taken: false,
      bob: range(random, 0, Math.PI * 2),
    });
    pickups.spawnIn = range(random, 260, 560);
  }
  for (const pickup of pickups.list) {
    pickup.x -= speed;
    pickup.bob += 0.06;
  }
  pickups.list = pickups.list.filter((p) => p.x > -60 && !p.taken);
}

export function drawPickups(ctx, pickups, time) {
  for (const pickup of pickups.list) {
    const bobY = Math.sin(pickup.bob) * 5;
    const y = pickup.y + bobY;
    if (pickup.kind === 'feather') {
      ctx.save();
      ctx.translate(pickup.x, y);
      ctx.rotate(Math.sin(time * 0.05 + pickup.bob) * 0.35);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b0bec5';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -18); ctx.lineTo(0, 18);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#d90429';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('+1 ❤', pickup.x, y + 34);
      ctx.textAlign = 'left';
    } else {
      const golden = pickup.kind === 'goldenCorn';
      ctx.fillStyle = golden ? '#ff9f1c' : '#ffd23f';
      ctx.beginPath();
      ctx.ellipse(pickup.x, y, 12, 20, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = golden ? '#e07b00' : '#d9a400';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(pickup.x, y, 12, 20, 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#7cb342';
      ctx.beginPath();
      ctx.ellipse(pickup.x - 8, y + 16, 7, 12, -0.5, 0, Math.PI * 2);
      ctx.fill();
      if (golden) {
        ctx.fillStyle = '#fff176';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('★', pickup.x, y - 26);
        ctx.textAlign = 'left';
      }
    }
  }
}

export function pickupScore(kind) {
  return PICKUP_KINDS[kind].score;
}
