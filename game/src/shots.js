// The screenshot scenes behind ?shot=start|play|chase|end. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by a simple autopilot, so
// the frame is what a short game really looks like and the same seed always gives the same
// frame. The autopilot jumps when a jump obstacle is close and the turkey is grounded, and
// slides when a branch is close; the chase scene deliberately eats the first two obstacles
// so the farmer is right behind the turkey, and the end scene reacts so late it gets caught.

import { STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 24;
const CHASE_SECONDS = 12;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** How far ahead, in seconds, the autopilot looks for trouble. */
const HORIZON_PLAY = 0.85;
const HORIZON_CHASE = 0.6;
const HORIZON_END = 0.08;

/** Jump when a ground obstacle will reach the turkey in about this many seconds: the
 * jump's high window is ~0.8 s, so a time-based trigger clears wide and narrow
 * obstacles alike at any scroll speed, where a fixed distance cannot. */
const JUMP_AHEAD_SECONDS = 0.25;

/**
 * Decide jump/slide for the next step: look at the nearest obstacle ahead, and act when it
 * is inside the lookahead window. A knife sticks in the dirt ahead and is jumped like
 * any low obstacle; a branch is slid under; everything else on the ground is jumped.
 */
function autopilot(state, horizon, speed, brain) {
  const player = state.player;
  const lookAhead = speed * horizon;
  let nearest = null;
  let nearestDistance = Infinity;
  for (let index = 0; index < state.items.length; index += 1) {
    const item = state.items[index];
    if (!item.active || item.kind !== 'obstacle') continue;
    const distance = item.x - (player.x + player.width);
    if (distance < -item.width || distance > lookAhead) continue;
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = item;
    }
  }
  if (!nearest) return { jump: false, slide: false };
  // The chase scene's drama: ignore the first two obstacles outright, so the farmer
  // closes in before the turkey starts playing well. A skipped obstacle stays ignored
  // until it passes or hits.
  if (brain.missesLeft > 0) {
    if (brain.skipped !== nearest) {
      brain.skipped = nearest;
      brain.missesLeft -= 1;
    }
    return { jump: false, slide: false };
  }
  const distance = nearestDistance;
  if (nearest.name === 'branch') {
    return { jump: false, slide: distance < speed * 0.35 };
  }
  const jumpAt = speed * JUMP_AHEAD_SECONDS;
  return { jump: player.grounded && distance < jumpAt, slide: false };
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the best score
 * to show. Any unknown name stages the title scene.
 */
export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name !== 'play' && name !== 'chase' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      world.step(STEP, 0, false, false, true);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : name === 'chase' ? CHASE_SECONDS : PLAY_SECONDS;
  const horizon = name === 'end' ? HORIZON_END : name === 'chase' ? HORIZON_CHASE : HORIZON_PLAY;
  const brain = { missesLeft: name === 'chase' ? 2 : 0, skipped: null };
  let over = false;
  for (let index = 0; index < limit / STEP; index += 1) {
    const decision = autopilot(state, horizon, world.speed(), brain);
    if (world.step(STEP, 0, decision.jump, decision.slide, false) & EVENT_OVER) {
      over = true;
      break;
    }
  }
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: state.score };
}
