// Turkey Run: every tunable number lives here, so the game can be tuned
// without touching the actors. Canvas is a fixed 1280x720 stage.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 620;

export const TURKEY_X = 260;
export const TURKEY_W = 64;
export const TURKEY_H = 74;
export const TURKEY_DUCK_H = 46;

export const GRAVITY = 0.75;
export const JUMP_VELOCITY = -14.2;
export const DOUBLE_JUMP_VELOCITY = -12.0;

export const START_SPEED = 6.0;
export const MAX_SPEED = 13.5;
export const SPEED_GAIN = 0.0045;

export const START_LIVES = 3;
export const ESCAPE_DISTANCE_M = 1000;
export const PX_PER_M = 50;

// Stages along the run. Each stage changes the scenery, the obstacle
// mix and the farmer's mood.
export const STAGES = [
  { name: 'FARMYARD', from: 0, sky: '#8ec8ee', far: '#7fb069', near: '#5d9b4a',
    ground: '#c9a35c', dirt: '#a97e42', label: 'THE FARMYARD' },
  { name: 'BARN', from: 300, sky: '#e8b25a', far: '#8a6b45', near: '#6d4f30',
    ground: '#b98d4f', dirt: '#966f38', label: 'THE OLD BARN' },
  { name: 'KITCHEN', from: 600, sky: '#d97b4f', far: '#7a4a3a', near: '#5d362b',
    ground: '#8a5a40', dirt: '#6d4229', label: 'THE KITCHEN — THE OVEN!' },
  { name: 'FOREST', from: 850, sky: '#7ec8a0', far: '#2e6b34', near: '#1f4d24',
    ground: '#7a9b52', dirt: '#5c7a3c', label: 'THE FOREST — ALMOST FREE!' },
];

// Obstacles: kind, width, height, whether the turkey must jump it or duck
// under it, and the stages it appears in.
export const OBSTACLE_KINDS = {
  fence:   { w: 26,  h: 66,  move: 'jump', stages: ['FARMYARD', 'BARN', 'FOREST'] },
  hay:     { w: 84,  h: 58,  move: 'jump', stages: ['FARMYARD', 'BARN'] },
  puddle:  { w: 120, h: 14,  move: 'jump', stages: ['FARMYARD', 'BARN', 'FOREST'] },
  knife:   { w: 30,  h: 150, move: 'duck', stages: ['BARN', 'KITCHEN', 'FOREST'] },
  oven:    { w: 110, h: 130, move: 'jump', stages: ['KITCHEN'] },
  pot:     { w: 70,  h: 52,  move: 'jump', stages: ['KITCHEN'] },
};

export const PICKUP_KINDS = {
  corn:       { score: 50,  color: '#ffd23f' },
  goldenCorn: { score: 150, color: '#ff9f1c' },
  feather:    { score: 25,  color: '#ffffff' }, // also restores one life
};

// The farmer starts this far behind the turkey (pixels). A stumble pulls
// him closer; corn and clean jumps push him back.
export const FARMER_START_GAP = 230;
export const FARMER_MAX_GAP = 280;
export const FARMER_CATCH_GAP = 46;
export const STUMBLE_GAP_LOSS = 64;
export const CORN_GAP_GAIN = 9;
