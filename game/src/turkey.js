// The turkey: physics, stumble, and a canvas-drawn bird (body, fanned
// tail, wattle, beak, running legs). No image files needed.

import {
  TURKEY_X, TURKEY_W, TURKEY_H, TURKEY_DUCK_H,
  GRAVITY, JUMP_VELOCITY, DOUBLE_JUMP_VELOCITY, GROUND_Y,
} from './config.js';

export function createTurkey() {
  return {
    x: TURKEY_X,
    y: GROUND_Y - TURKEY_H,
    w: TURKEY_W,
    h: TURKEY_H,
    vy: 0,
    grounded: true,
    jumpsUsed: 0,
    ducking: false,
    stumble: 0,      // frames of wobble after a hit
    invincible: 0,   // frames of mercy after a hit
    runPhase: 0,
    blink: 0,
  };
}

export function turkeyHitbox(turkey) {
  const h = turkey.ducking ? TURKEY_DUCK_H : TURKEY_H;
  return { x: turkey.x + 8, y: turkey.y + (TURKEY_H - h), w: turkey.w - 16, h };
}

export function turkeyJump(turkey) {
  if (turkey.grounded) {
    turkey.vy = JUMP_VELOCITY;
    turkey.grounded = false;
    turkey.jumpsUsed = 1;
    return true;
  }
  if (turkey.jumpsUsed < 2) {
    turkey.vy = DOUBLE_JUMP_VELOCITY;
    turkey.jumpsUsed = 2;
    return true;
  }
  return false;
}

export function updateTurkey(turkey, input, speed) {
  turkey.ducking = input.duckHeld && turkey.grounded;
  if (turkey.stumble > 0) turkey.stumble -= 1;
  if (turkey.invincible > 0) turkey.invincible -= 1;
  if (turkey.blink > 0) turkey.blink -= 1;

  turkey.vy += GRAVITY;
  turkey.y += turkey.vy;
  if (turkey.y >= GROUND_Y - TURKEY_H) {
    turkey.y = GROUND_Y - TURKEY_H;
    turkey.vy = 0;
    turkey.grounded = true;
    turkey.jumpsUsed = 0;
  }
  turkey.runPhase += speed * 0.09;
}

export function drawTurkey(ctx, turkey, time) {
  const box = turkeyHitbox(turkey);
  const cx = box.x + box.w / 2;
  const feetY = box.y + box.h;
  const bob = turkey.grounded ? Math.sin(turkey.runPhase) * 3 : 0;
  const wobble = turkey.stumble > 0 ? Math.sin(time * 0.9) * 0.12 : 0;

  ctx.save();
  ctx.translate(cx, feetY);
  ctx.rotate(wobble);
  if (turkey.invincible > 0 && Math.floor(time / 4) % 2 === 0) ctx.globalAlpha = 0.45;

  const legSwing = turkey.grounded ? Math.sin(turkey.runPhase) * 10 : 6;
  // Legs
  ctx.strokeStyle = '#e07840';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -2); ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -2); ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();

  // Fanned tail
  ctx.fillStyle = '#7a4a21';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.32);
    ctx.beginPath();
    ctx.ellipse(-26, -34, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#c98a3d';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.32);
    ctx.beginPath();
    ctx.ellipse(-26, -34, 5, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body
  ctx.fillStyle = '#8d5a2b';
  ctx.beginPath();
  ctx.ellipse(0, -30 + bob, 30, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a96f35';
  ctx.beginPath();
  ctx.ellipse(-4, -26 + bob, 20, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing
  ctx.fillStyle = '#6d4218';
  ctx.beginPath();
  ctx.ellipse(-6, -28 + bob, 16, 11, -0.4 + Math.sin(turkey.runPhase) * 0.12, 0, Math.PI * 2);
  ctx.fill();

  // Neck and head
  ctx.strokeStyle = '#c96f4a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(18, -48 + bob);
  ctx.quadraticCurveTo(30, -58 + bob, 28, -70 + bob);
  ctx.stroke();
  ctx.fillStyle = '#d98a68';
  ctx.beginPath();
  ctx.arc(28, -72 + bob, 12, 0, Math.PI * 2);
  ctx.fill();
  // Beak
  ctx.fillStyle = '#ffb703';
  ctx.beginPath();
  ctx.moveTo(36, -74 + bob);
  ctx.lineTo(50, -69 + bob);
  ctx.lineTo(36, -65 + bob);
  ctx.closePath();
  ctx.fill();
  // Wattle
  ctx.fillStyle = '#d90429';
  ctx.beginPath();
  ctx.ellipse(38, -62 + bob, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(31, -75 + bob, 2.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
