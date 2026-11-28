// Turkey Run: the game loop, the state machine (title → playing →
// paused → caught / escaped), collisions, scoring, and the deterministic
// screenshot scenes (?shot=start|play|chase|end&seed=N).

import {
  VIEW_W, VIEW_H, GROUND_Y, START_SPEED, MAX_SPEED, SPEED_GAIN,
  START_LIVES, ESCAPE_DISTANCE_M, PX_PER_M,
  FARMER_MAX_GAP,
  STUMBLE_GAP_LOSS, CORN_GAP_GAIN,
} from './config.js';
import { makeRandom } from './random.js';
import { createInput } from './input.js';
import { createTurkey, updateTurkey, drawTurkey, turkeyHitbox, turkeyJump } from './turkey.js';
import { createFarmer, updateFarmer, drawFarmer, farmerX } from './farmer.js';
import { createObstacles, updateObstacles, drawObstacles, obstacleHitbox } from './obstacles.js';
import { createPickups, updatePickups, drawPickups, pickupScore } from './pickups.js';
import { stageFor, drawWorld } from './world.js';
import { drawTitle, drawHud, drawPause, drawEnd } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '7');

const input = createInput(canvas);

function freshRun(random) {
  return {
    state: 'title',
    outcome: null,
    score: 0,
    distanceM: 0,
    scroll: 0,
    speed: START_SPEED,
    lives: START_LIVES,
    corn: 0,
    best: 0,
    time: 0,
    flash: 0,
    turkey: createTurkey(),
    farmer: createFarmer(),
    obstacles: createObstacles(),
    pickups: createPickups(),
    random,
    buttons: {},
  };
}

let g = freshRun(makeRandom(seed));

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function hitObstacle(g, obstacle) {
  const turkey = g.turkey;
  if (turkey.invincible > 0) return;
  g.lives -= 1;
  turkey.stumble = 26;
  turkey.invincible = 80;
  turkey.blink = 80;
  g.farmer.gap -= STUMBLE_GAP_LOSS;
  g.farmer.angry = 50;
  g.flash = 42;
  g.speed = Math.max(START_SPEED, g.speed - 1.6);
  if (g.lives <= 0) {
    g.state = 'over';
    g.outcome = 'caught';
  }
}

function updatePlaying(g) {
  g.time += 1;
  if (g.flash > 0) g.flash -= 1;

  if (input.pausePressed) {
    g.state = 'paused';
    return;
  }
  if (input.jumpPressed) turkeyJump(g.turkey);

  g.speed = Math.min(MAX_SPEED, g.speed + SPEED_GAIN);
  const stage = stageFor(g.distanceM);
  g.scroll += g.speed;
  g.distanceM = g.scroll / PX_PER_M;
  g.score = Math.floor(g.distanceM * 10) + g.corn * 0;

  updateTurkey(g.turkey, input, g.speed);
  updateObstacles(g.obstacles, g.random, g.speed, g.distanceM, stage.name, g.time);
  updatePickups(g.pickups, g.random, g.speed, g.time);

  // Farmer closes in whenever the turkey dawdles; corn pushes him back.
  g.farmer.gap = Math.min(FARMER_MAX_GAP, g.farmer.gap + 0.02);
  const caught = updateFarmer(g.farmer, g.speed, 1);
  if (caught) {
    g.state = 'over';
    g.outcome = 'caught';
    return;
  }

  const tBox = turkeyHitbox(g.turkey);
  for (const obstacle of g.obstacles.list) {
    const oBox = obstacleHitbox(obstacle);
    if (!obstacle.passed && obstacle.x + obstacle.w < g.turkey.x) {
      obstacle.passed = true;
      g.score += 10; // cleanly cleared
    }
    if (overlaps(tBox, oBox)) hitObstacle(g, obstacle);
    if (g.state !== 'playing') return;
  }

  for (const pickup of g.pickups.list) {
    const pBox = { x: pickup.x - 14, y: pickup.y - 22, w: 28, h: 44 };
    if (!pickup.taken && overlaps(tBox, pBox)) {
      pickup.taken = true;
      g.score += pickupScore(pickup.kind);
      if (pickup.kind === 'feather') {
        g.lives = Math.min(START_LIVES, g.lives + 1);
      } else {
        g.corn += 1;
        g.farmer.gap = Math.min(FARMER_MAX_GAP, g.farmer.gap + CORN_GAP_GAIN);
      }
    }
  }

  if (g.distanceM >= ESCAPE_DISTANCE_M) {
    g.state = 'over';
    g.outcome = 'escaped';
    g.score += 500; // escape bonus
  }
}

function draw(g) {
  const stage = stageFor(g.distanceM);
  drawWorld(ctx, stage, g.scroll, g.time);
  drawPickups(ctx, g.pickups, g.time);
  drawObstacles(ctx, g.obstacles);
  drawTurkey(ctx, g.turkey, g.time);
  if (g.state !== 'title') drawFarmer(ctx, g.farmer, g.turkey.x, g.time);

  if (g.state === 'title') {
    g.buttons = drawTitle(ctx, g.best);
  } else if (g.state === 'playing') {
    drawHud(ctx, {
      score: g.score,
      distanceM: g.distanceM,
      lives: g.lives,
      speed: g.speed,
      stageLabel: stage.label,
      farmerGap: g.farmer.gap,
      time: g.time,
      flash: g.flash,
    });
  } else if (g.state === 'paused') {
    drawHud(ctx, {
      score: g.score,
      distanceM: g.distanceM,
      lives: g.lives,
      speed: g.speed,
      stageLabel: stage.label,
      farmerGap: g.farmer.gap,
      time: g.time,
      flash: 0,
    });
    drawPause(ctx);
  } else if (g.state === 'over') {
    g.buttons = drawEnd(ctx, {
      outcome: g.outcome,
      score: g.score,
      distanceM: g.distanceM,
      corn: g.corn,
      best: g.best,
    });
  }
}

function inside(button, x, y) {
  return button && x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h;
}

function frame() {
  if (g.state === 'title') {
    g.time += 1;
    if (input.actionPressed || (input.clicked && inside(g.buttons.startButton, input.clickX, input.clickY))) {
      g.state = 'playing';
    }
  } else if (g.state === 'playing') {
    updatePlaying(g);
  } else if (g.state === 'paused') {
    if (input.pausePressed || input.actionPressed || input.clicked) g.state = 'playing';
  } else if (g.state === 'over') {
    g.time += 1;
    if (input.actionPressed || (input.clicked && inside(g.buttons.restartButton, input.clickX, input.clickY))) {
      const best = Math.max(g.best, g.score);
      g = freshRun(makeRandom((seed + g.time) >>> 0));
      g.best = best;
      g.state = 'playing';
    }
  }

  draw(g);
  input.endFrame();
  if (!shot) requestAnimationFrame(frame);
}

// Screenshot scenes: deterministic setups, drawn once, no animation loop.
function setupShot() {
  if (shot === 'start') {
    g.state = 'title';
    g.best = 1250;
  } else if (shot === 'play') {
    g.state = 'playing';
    g.distanceM = 432;
    g.scroll = 432 * PX_PER_M;
    g.score = 4870;
    g.corn = 12;
    g.speed = 9.2;
    g.farmer.gap = 150;
    // A fixed mid-run tableau: fence ahead, corn trail, knife overhead.
    g.obstacles.list = [
      { kind: 'fence', x: 820, y: GROUND_Y - 66, w: 26, h: 66, swing: 0, swingSpeed: 0, passed: false },
      { kind: 'hay', x: 1050, y: GROUND_Y - 58, w: 84, h: 58, swing: 0, swingSpeed: 0, passed: false },
    ];
    g.pickups.list = [
      { kind: 'corn', x: 560, y: GROUND_Y - 150, taken: false, bob: 0 },
      { kind: 'corn', x: 640, y: GROUND_Y - 170, taken: false, bob: 1 },
      { kind: 'goldenCorn', x: 720, y: GROUND_Y - 150, taken: false, bob: 2 },
    ];
    g.turkey.y = GROUND_Y - 74 - 60;
    g.turkey.vy = -4;
    g.turkey.grounded = false;
  } else if (shot === 'chase') {
    g.state = 'playing';
    g.distanceM = 718;
    g.scroll = 718 * PX_PER_M;
    g.score = 7920;
    g.corn = 21;
    g.speed = 11.4;
    g.farmer.gap = 52;
    g.farmer.angry = 40;
    g.flash = 20;
    g.obstacles.list = [
      { kind: 'knife', x: 700, y: GROUND_Y - 150, w: 30, h: 150, swing: 0.5, swingSpeed: 0.05, passed: false },
      { kind: 'oven', x: 1020, y: GROUND_Y - 130, w: 110, h: 130, swing: 0, swingSpeed: 0, passed: false },
    ];
    g.pickups.list = [
      { kind: 'feather', x: 880, y: GROUND_Y - 190, taken: false, bob: 0 },
    ];
  } else if (shot === 'end') {
    g.state = 'over';
    g.outcome = 'escaped';
    g.distanceM = 1000;
    g.scroll = 1000 * PX_PER_M;
    g.score = 12480;
    g.corn = 34;
    g.lives = 2;
  }
  draw(g);
}

if (shot) {
  setupShot();
} else {
  requestAnimationFrame(frame);
}
