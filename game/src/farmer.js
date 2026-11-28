// The farmer: he runs behind the turkey the whole way, waving his
// carving fork. His gap to the turkey is the run's real health bar —
// when it closes, the dinner is served.

import { GROUND_Y, FARMER_START_GAP, FARMER_MAX_GAP, FARMER_CATCH_GAP } from './config.js';

export function createFarmer() {
  return {
    gap: FARMER_START_GAP,
    runPhase: 0,
    angry: 0, // frames of red-faced shouting after the turkey escapes a grab
  };
}

export function farmerX(farmer, turkeyX) {
  return turkeyX - farmer.gap - 70;
}

export function updateFarmer(farmer, speed, dt) {
  farmer.runPhase += speed * 0.11;
  if (farmer.angry > 0) farmer.angry -= 1;
  // He never falls further back than his max gap: he always keeps up.
  if (farmer.gap > FARMER_MAX_GAP) farmer.gap = FARMER_MAX_GAP;
  return farmer.gap <= FARMER_CATCH_GAP;
}

export function drawFarmer(ctx, farmer, turkeyX, time) {
  const x = farmerX(farmer, turkeyX);
  const feetY = GROUND_Y;
  const bob = Math.abs(Math.sin(farmer.runPhase)) * 4;
  const swing = Math.sin(farmer.runPhase) * 12;

  ctx.save();
  ctx.translate(x, feetY - bob);

  // Legs (overalls)
  ctx.strokeStyle = '#2b4c7e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -26); ctx.lineTo(-8 + swing, 0);
  ctx.moveTo(8, -26); ctx.lineTo(8 - swing, 0);
  ctx.stroke();

  // Body: plaid shirt and overalls
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-18, -62, 36, 38);
  ctx.strokeStyle = '#7e2418';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, -50); ctx.lineTo(18, -50);
  ctx.moveTo(-18, -38); ctx.lineTo(18, -38);
  ctx.moveTo(0, -62); ctx.lineTo(0, -24);
  ctx.stroke();
  ctx.fillStyle = '#2b4c7e';
  ctx.fillRect(-16, -34, 32, 12);

  // Arms: one pumping, one waving the carving fork ahead
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-14, -56); ctx.lineTo(-26, -40 + swing * 0.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -56); ctx.lineTo(34, -72 - Math.sin(time * 0.25) * 6);
  ctx.stroke();

  // Carving fork
  ctx.strokeStyle = '#dfe6e9';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(34, -72); ctx.lineTo(52, -96);
  ctx.moveTo(46, -90); ctx.lineTo(56, -102);
  ctx.moveTo(50, -86); ctx.lineTo(60, -98);
  ctx.stroke();
  ctx.strokeStyle = '#6d4c41';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(30, -66); ctx.lineTo(36, -74);
  ctx.stroke();

  // Head and straw hat
  ctx.fillStyle = '#f1c27d';
  ctx.beginPath();
  ctx.arc(0, -74, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0a458';
  ctx.beginPath();
  ctx.ellipse(0, -84, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-11, -98, 22, 12);
  // Angry brows / moustache
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(-9, -80, 7, 3);
  ctx.fillRect(2, -80, 7, 3);
  ctx.beginPath();
  ctx.ellipse(0, -66, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Shout lines when angry
  if (farmer.angry > 0) {
    ctx.fillStyle = '#d90429';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('!', 22, -100);
  }

  ctx.restore();
}
