// The simulation: a turkey runs right while the farm scrolls left. Obstacles arrive from
// the right; jump the fences, hay bales, traps and falling knives, slide under the low
// branches, grab corn, pumpkins and golden feathers. Every hit lets the farmer behind close
// the gap; when the gap hits zero the farmer catches the turkey and the run ends.

import {
  DANGER,
  FIELD,
  LEVEL,
  OBSTACLE,
  PICKUP,
  PLAYER,
  PLAYER_X,
  POOL_SIZE,
  SPAWN,
  STEP,
  WORLD,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_PICKUP = 4;
export const EVENT_LEVEL = 8;

export const KIND_OBSTACLE = 'obstacle';
export const KIND_CORN = 'corn';
export const KIND_PUMPKIN = 'pumpkin';
export const KIND_FEATHER = 'feather';

const OBSTACLE_KEYS = ['fence', 'hay', 'trap', 'branch', 'knife'];

export function createWorld(random) {
  const state = {
    time: 0,
    distance: 0,
    score: 0,
    level: 1,
    gap: DANGER.start,
    over: false,
    /** Seconds of invulnerability left after a hit. */
    invulnerable: 0,
    player: {
      x: PLAYER_X,
      y: FIELD.groundY - PLAYER.height,
      width: PLAYER.width,
      height: PLAYER.height,
      vy: 0,
      grounded: true,
      sliding: false,
      slideLeft: 0,
      coyoteLeft: 0,
      bufferLeft: 0,
      /** Run-cycle phase, for the leg animation. */
      runPhase: 0,
      /** 0 = running, 1 = jumping, 2 = sliding, 3 = hurt. */
      pose: 0,
    },
    items: [],
    particles: [],
    leaves: [],
    spawnTimer: 1.0,
    pickupTimer: 0.6,
    shake: 0,
  };

  for (let index = 0; index < POOL_SIZE; index += 1) {
    state.items.push({ active: false, kind: KIND_OBSTACLE, name: '', x: 0, y: 0, width: 0, height: 0, vy: 0, passed: false, seed: 0, stuck: false, stuckLeft: 0 });
  }
  for (let index = 0; index < 40; index += 1) {
    state.leaves.push({ x: random.range(0, FIELD.width), y: random.range(0, FIELD.groundY), speed: random.range(12, 34), sway: random.range(0, Math.PI * 2), size: random.range(4, 9), hue: random.pick([0, 1]) });
  }

  function speed() {
    return Math.min(WORLD.baseSpeed + (state.level - 1) * WORLD.speedPerLevel, WORLD.maxSpeed);
  }

  function spawnParticle(x, y, vx, vy, life, size, color) {
    state.particles.push({ x, y, vx, vy, life, maxLife: life, size, color });
    if (state.particles.length > 120) state.particles.shift();
  }

  function burst(x, y, count, color, power) {
    for (let index = 0; index < count; index += 1) {
      const angle = random.range(0, Math.PI * 2);
      const force = random.range(power * 0.4, power);
      spawnParticle(x, y, Math.cos(angle) * force, Math.sin(angle) * force - 60, random.range(0.35, 0.8), random.range(3, 7), color);
    }
  }

  function freeItem() {
    for (let index = 0; index < state.items.length; index += 1) {
      if (!state.items[index].active) return state.items[index];
    }
    return null;
  }

  function spawnObstacle() {
    const item = freeItem();
    if (!item) return;
    const name = random.pick(OBSTACLE_KEYS);
    const def = OBSTACLE[name];
    item.active = true;
    item.kind = KIND_OBSTACLE;
    item.name = name;
    item.width = def.width;
    item.height = def.height;
    item.x = FIELD.width + 40;
    item.passed = false;
    item.seed = random.next();
    if (name === 'branch') {
      item.y = FIELD.groundY - def.top;
    } else if (name === 'knife') {
      item.y = -def.height;
      item.vy = random.range(520, 640) + (state.level - 1) * 22;
      item.stuck = false;
      item.stuckLeft = 0;
      // Aim the fall ahead of the turkey: it sticks in the dirt there and becomes a
      // jump obstacle, so it never falls on the turkey out of nowhere.
      const fallTime = (FIELD.groundY - item.y) / item.vy;
      const landingX = PLAYER_X + PLAYER.width + random.range(200, 450);
      item.x = landingX + speed() * fallTime;
    } else {
      item.y = FIELD.groundY - def.height;
      item.vy = 0;
    }
  }

  function spawnPickup() {
    const item = freeItem();
    if (!item) return;
    const roll = random.next();
    const kind = roll < 0.62 ? KIND_CORN : roll < 0.88 ? KIND_PUMPKIN : KIND_FEATHER;
    const def = PICKUP[kind === KIND_CORN ? 'corn' : kind === KIND_PUMPKIN ? 'pumpkin' : 'feather'];
    item.active = true;
    item.kind = kind;
    item.name = kind;
    item.width = def.size;
    item.height = def.size;
    item.x = FIELD.width + 40;
    // Corn floats low (grab while running), pumpkins sit on the ground line, feathers float high (grab mid-jump).
    item.y = kind === KIND_FEATHER ? FIELD.groundY - 190 - random.range(0, 60) : kind === KIND_PUMPKIN ? FIELD.groundY - def.size : FIELD.groundY - 96 - random.range(0, 50);
    item.vy = 0;
    item.passed = false;
    item.seed = random.next();
  }

  function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  function playerBox() {
    const player = state.player;
    const height = player.sliding ? PLAYER.slideHeight : PLAYER.height;
    return { x: player.x + 6, y: player.y + (PLAYER.height - height), width: player.width - 12, height };
  }

  function hit() {
    state.gap -= DANGER.hitCost;
    state.invulnerable = DANGER.invulnerable;
    state.shake = 0.35;
    state.player.pose = 3;
    burst(state.player.x + 30, state.player.y + 20, 14, '#e8dcc8', 260);
    burst(state.player.x + 30, state.player.y + 20, 8, '#a0522d', 200);
    if (state.gap <= 0) {
      state.gap = 0;
      state.over = true;
      return EVENT_HIT | EVENT_OVER;
    }
    return EVENT_HIT;
  }

  /**
   * Advance the world one fixed step. `action` is -1 (slow down), 0 (run), 1 (speed up);
   * `jump` and `slide` are held buttons. `attract` runs the title-screen demo: the turkey
   * runs on its own and nothing can hurt it.
   */
  function step(dt, action, jump, slide, attract) {
    if (state.over) return EVENT_OVER;
    state.time += dt;
    const player = state.player;
    const scroll = speed() * (1 + action * 0.15);
    state.distance += (scroll * dt) / WORLD.pxPerMetre;
    state.score = Math.floor(state.distance) + state.pickupScore + state.passScore;
    const level = Math.min(LEVEL.max, 1 + Math.floor(state.distance / LEVEL.metres));
    let events = 0;
    if (level > state.level) {
      state.level = level;
      events |= EVENT_LEVEL;
    }
    if (state.invulnerable > 0) state.invulnerable -= dt;
    if (state.shake > 0) state.shake -= dt;

    // --- player vertical physics ---
    if (jump) player.bufferLeft = PLAYER.buffer;
    else if (player.bufferLeft > 0) player.bufferLeft -= dt;
    if (player.grounded) player.coyoteLeft = PLAYER.coyote;
    else if (player.coyoteLeft > 0) player.coyoteLeft -= dt;
    if (player.bufferLeft > 0 && player.coyoteLeft > 0) {
      player.vy = PLAYER.jumpVelocity;
      player.grounded = false;
      player.coyoteLeft = 0;
      player.bufferLeft = 0;
      player.sliding = false;
      burst(player.x + 30, FIELD.groundY, 6, '#c9a227', 120);
    }
    if (!player.grounded) {
      player.vy += PLAYER.gravity * dt;
      player.y += player.vy * dt;
      if (player.y >= FIELD.groundY - PLAYER.height) {
        player.y = FIELD.groundY - PLAYER.height;
        player.vy = 0;
        player.grounded = true;
        burst(player.x + 30, FIELD.groundY, 8, '#c9a227', 140);
      }
    }
    // --- sliding ---
    if (slide && player.grounded && !player.sliding) {
      player.sliding = true;
      player.slideLeft = PLAYER.slideTime;
    }
    if (player.sliding) {
      player.slideLeft -= dt;
      if (player.slideLeft <= 0 || !player.grounded) player.sliding = false;
    }
    player.runPhase += dt * (scroll / 28);
    player.pose = state.invulnerable > 0 && state.player.pose === 3 ? 3 : !player.grounded ? 1 : player.sliding ? 2 : 0;
    if (player.pose === 3 && state.invulnerable <= 0) player.pose = 0;

    // --- the farmer closes in when the turkey is hurt, falls back on clean running ---
    if (!attract) {
      state.gap = Math.min(DANGER.start, state.gap + DANGER.recoverPerSecond * dt);
    }

    // --- spawning ---
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnObstacle();
      state.spawnTimer = Math.max(SPAWN.minInterval, SPAWN.interval - (state.level - 1) * SPAWN.intervalPerLevel) + random.range(0, SPAWN.intervalJitter);
    }
    state.pickupTimer -= dt;
    if (state.pickupTimer <= 0) {
      spawnPickup();
      state.pickupTimer = SPAWN.pickupInterval + random.range(0, SPAWN.pickupJitter);
    }

    // --- items: scroll, fall, collide, retire ---
    const box = playerBox();
    for (let index = 0; index < state.items.length; index += 1) {
      const item = state.items[index];
      if (!item.active) continue;
      item.x -= scroll * dt;
      if (item.name === 'knife' && !item.stuck) {
        item.y += item.vy * dt;
        // A knife that reaches the dirt sticks there, blade up, and stays a jump
        // obstacle for a while instead of vanishing.
        if (item.y + item.height >= FIELD.groundY) {
          item.stuck = true;
          item.stuckLeft = 2.2;
          item.height = 40;
          item.y = FIELD.groundY - item.height;
          item.vy = 0;
          burst(item.x + item.width / 2, FIELD.groundY, 5, '#8d5a2b', 90);
        }
      } else if (item.name === 'knife' && item.stuck) {
        item.stuckLeft -= dt;
        if (item.stuckLeft <= 0) {
          item.active = false;
          continue;
        }
      }
      if (item.x + item.width < -60 || item.y > FIELD.groundY + 80) {
        item.active = false;
        continue;
      }
      if (item.kind === KIND_OBSTACLE) {
        if (!item.passed && item.x + item.width < player.x) {
          item.passed = true;
          state.passScore += 1;
        }
        if (!attract && state.invulnerable <= 0 && overlaps(box, item)) {
          item.active = false;
          events |= hit();
          if (events & EVENT_OVER) return events;
        }
      } else if (!attract && overlaps(box, item)) {
        const def = PICKUP[item.kind === KIND_CORN ? 'corn' : item.kind === KIND_PUMPKIN ? 'pumpkin' : 'feather'];
        state.pickupScore += def.points;
        burst(item.x + item.width / 2, item.y + item.height / 2, 10, '#ffd166', 180);
        item.active = false;
        events |= EVENT_PICKUP;
      }
    }

    // --- particles and drifting leaves ---
    for (let index = state.particles.length - 1; index >= 0; index -= 1) {
      const particle = state.particles[index];
      particle.life -= dt;
      if (particle.life <= 0) {
        state.particles.splice(index, 1);
        continue;
      }
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 300 * dt;
    }
    for (let index = 0; index < state.leaves.length; index += 1) {
      const leaf = state.leaves[index];
      leaf.x -= (scroll * 0.25 + leaf.speed) * dt;
      leaf.y += Math.sin(state.time * 1.5 + leaf.sway) * 12 * dt + 6 * dt;
      if (leaf.x < -12) {
        leaf.x = FIELD.width + 10;
        leaf.y = random.range(40, FIELD.groundY - 80);
      }
      if (leaf.y > FIELD.groundY) leaf.y = 40;
    }
    // Dust puffs at the turkey's feet while it runs.
    if (player.grounded && Math.floor(state.time * 12) !== Math.floor((state.time - dt) * 12)) {
      spawnParticle(player.x + 8, FIELD.groundY - 2, -random.range(20, 60), -random.range(10, 40), 0.4, random.range(3, 6), '#c9a227');
    }
    return events;
  }

  function reset() {
    state.time = 0;
    state.distance = 0;
    state.score = 0;
    state.pickupScore = 0;
    state.passScore = 0;
    state.level = 1;
    state.gap = DANGER.start;
    state.over = false;
    state.invulnerable = 0;
    state.shake = 0;
    state.spawnTimer = 1.0;
    state.pickupTimer = 0.6;
    state.player.x = PLAYER_X;
    state.player.y = FIELD.groundY - PLAYER.height;
    state.player.vy = 0;
    state.player.grounded = true;
    state.player.sliding = false;
    state.player.pose = 0;
    state.player.runPhase = 0;
    for (let index = 0; index < state.items.length; index += 1) state.items[index].active = false;
    state.particles.length = 0;
  }

  state.pickupScore = 0;
  state.passScore = 0;
  return { state, step, reset, speed };
}
