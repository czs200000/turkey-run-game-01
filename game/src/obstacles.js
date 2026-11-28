// Obstacles: fences, hay bales, puddles, swinging carving knives, the
// oven and kitchen pots. Spawning follows the current stage; the knife
// swings, so its hitbox moves with its angle.

import { OBSTACLE_KINDS, GROUND_Y, VIEW_W } from './config.js';
import { pick, range } from './random.js';

export function createObstacles() {
  return { list: [], spawnIn: 70 };
}

function kindsForStage(stageName) {
  return Object.keys(OBSTACLE_KINDS).filter(
    (kind) => OBSTACLE_KINDS[kind].stages.includes(stageName),
  );
}

export function updateObstacles(obstacles, random, speed, distanceM, stageName, time) {
  obstacles.spawnIn -= speed * 0.55;
  if (obstacles.spawnIn <= 0) {
    const kind = pick(random, kindsForStage(stageName));
    const def = OBSTACLE_KINDS[kind];
    obstacles.list.push({
      kind,
      x: VIEW_W + 60,
      y: GROUND_Y - def.h,
      w: def.w,
      h: def.h,
      swing: kind === 'knife' ? range(random, 0, Math.PI) : 0,
      swingSpeed: 0.045 + random() * 0.03,
      passed: false,
    });
    // Closer together as the run gets faster, but never unfair.
    obstacles.spawnIn = range(random, 300, 520) - Math.min(120, distanceM * 0.08);
    if (obstacles.spawnIn < 210) obstacles.spawnIn = 210;
  }

  for (const obstacle of obstacles.list) {
    obstacle.x -= speed;
    if (obstacle.kind === 'knife') obstacle.swing += obstacle.swingSpeed;
  }
  obstacles.list = obstacles.list.filter((o) => o.x + o.w > -80);
}

export function obstacleHitbox(obstacle) {
  if (obstacle.kind === 'knife') {
    // The blade hangs from a pivot at the top and swings like a pendulum.
    const pivotX = obstacle.x + obstacle.w / 2;
    const pivotY = obstacle.y - 40;
    const angle = Math.sin(obstacle.swing) * 0.7;
    const tipX = pivotX + Math.sin(angle) * 150;
    const tipY = pivotY + Math.cos(angle) * 150;
    const minX = Math.min(pivotX, tipX) - 8;
    const maxX = Math.max(pivotX, tipX) + 8;
    return { x: minX, y: pivotY, w: maxX - minX, h: tipY - pivotY, tipX, tipY, pivotX, pivotY, angle };
  }
  return { x: obstacle.x + 4, y: obstacle.y + 4, w: obstacle.w - 8, h: obstacle.h - 4 };
}

export function drawObstacles(ctx, obstacles) {
  for (const obstacle of obstacles.list) {
    if (obstacle.kind === 'fence') {
      ctx.fillStyle = '#8d6e63';
      ctx.fillRect(obstacle.x, obstacle.y, 6, obstacle.h);
      ctx.fillRect(obstacle.x + obstacle.w - 6, obstacle.y, 6, obstacle.h);
      ctx.fillStyle = '#a1887f';
      ctx.fillRect(obstacle.x - 4, obstacle.y + 8, obstacle.w + 8, 9);
      ctx.fillRect(obstacle.x - 4, obstacle.y + 32, obstacle.w + 8, 9);
    } else if (obstacle.kind === 'hay') {
      ctx.fillStyle = '#e9c46a';
      ctx.beginPath();
      ctx.ellipse(obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h - 16,
        obstacle.w / 2, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b0893c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h - 16,
        obstacle.w / 2 - 10, 18, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(obstacle.x + 14, obstacle.y + 18);
      ctx.lineTo(obstacle.x + obstacle.w - 14, obstacle.y + 18);
      ctx.stroke();
    } else if (obstacle.kind === 'puddle') {
      ctx.fillStyle = '#4a90d9';
      ctx.beginPath();
      ctx.ellipse(obstacle.x + obstacle.w / 2, GROUND_Y - 4, obstacle.w / 2, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7ec8f0';
      ctx.beginPath();
      ctx.ellipse(obstacle.x + obstacle.w / 2 - 14, GROUND_Y - 5, 26, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (obstacle.kind === 'knife') {
      const box = obstacleHitbox(obstacle);
      ctx.strokeStyle = '#5d4037';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(box.pivotX, box.pivotY - 14);
      ctx.lineTo(box.pivotX, box.pivotY);
      ctx.stroke();
      ctx.strokeStyle = '#cfd8dc';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(box.pivotX, box.pivotY);
      ctx.lineTo(box.tipX, box.tipY);
      ctx.stroke();
      ctx.fillStyle = '#6d4c41';
      ctx.beginPath();
      ctx.arc(box.pivotX, box.pivotY - 8, 7, 0, Math.PI * 2);
      ctx.fill();
      // Warning glint at the tip
      ctx.fillStyle = '#fff176';
      ctx.beginPath();
      ctx.arc(box.tipX, box.tipY, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (obstacle.kind === 'oven') {
      ctx.fillStyle = '#37474f';
      ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
      ctx.fillStyle = '#ff6d00';
      ctx.fillRect(obstacle.x + 12, obstacle.y + 18, obstacle.w - 24, 44);
      ctx.fillStyle = '#ffd54f';
      ctx.beginPath();
      ctx.ellipse(obstacle.x + obstacle.w / 2, obstacle.y + 40, 26, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#eceff1';
      ctx.fillRect(obstacle.x + 12, obstacle.y + 76, obstacle.w - 24, 8);
      ctx.fillStyle = '#d90429';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOT!', obstacle.x + obstacle.w / 2, obstacle.y + 112);
      ctx.textAlign = 'left';
      // Heat shimmer
      ctx.strokeStyle = 'rgba(255, 109, 0, 0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(obstacle.x + 20, obstacle.y - 8);
      ctx.quadraticCurveTo(obstacle.x + 30, obstacle.y - 26, obstacle.x + 22, obstacle.y - 40);
      ctx.moveTo(obstacle.x + obstacle.w - 24, obstacle.y - 8);
      ctx.quadraticCurveTo(obstacle.x + obstacle.w - 34, obstacle.y - 26, obstacle.x + obstacle.w - 26, obstacle.y - 40);
      ctx.stroke();
    } else if (obstacle.kind === 'pot') {
      ctx.fillStyle = '#455a64';
      ctx.beginPath();
      ctx.ellipse(obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h - 8, obstacle.w / 2, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(obstacle.x, obstacle.y + 8, obstacle.w, obstacle.h - 16);
      ctx.fillStyle = '#90a4ae';
      ctx.fillRect(obstacle.x - 6, obstacle.y + 6, 10, 8);
      ctx.fillRect(obstacle.x + obstacle.w - 4, obstacle.y + 6, 10, 8);
      ctx.fillStyle = '#fff3e0';
      ctx.beginPath();
      ctx.ellipse(obstacle.x + obstacle.w / 2, obstacle.y + 10, obstacle.w / 2 - 8, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
