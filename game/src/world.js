// The simulation: the turkey runs, the farmer chases, obstacles and corn
// scroll in. Pure numbers in, events out; the renderer only paints state.

import {
  ESCAPE_DISTANCE, FARMER, FIELD, LEVEL, LIVES, POOL, SCORE, SPAWN, SPEED, TURKEY,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_CORN = 8;
export const EVENT_PIE = 16;
export const EVENT_FEATHER = 32;
export const EVENT_LAND = 64;
export const EVENT_FARMER_CLOSE = 128;

const OBSTACLE_KINDS = ['hay', 'fence', 'pumpkin', 'oven', 'scarecrow', 'knife'];

// Width / height of each obstacle kind, in pixels.
const OBSTACLE_SIZE = {
  hay: { w: 70, h: 74 },
  fence: { w: 58, h: 66 },
  pumpkin: { w: 54, h: 46 },
  oven: { w: 92, h: 104 },
  scarecrow: { w: 70, h: 108 },
  knife: { w: 30, h: 88 },
};

export function createWorld(random) {
  const state = {
    time: 0,
    distance: 0,
    speed: SPEED.start,
    score: 0,
    corn: 0,
    lives: 3,
    level: 1,
    over: false,
    escaped: false,
    // The farmer's gap behind the turkey, in pixels. Hits close it.
    farmerGap: FARMER.gapStart,
    farmerCatch: 0,
    turkey: {
      x: TURKEY.x,
      y: FIELD.groundY - TURKEY.height,
      vy: 0,
      jumps: 0,
      sliding: false,
      slideTimer: 0,
      invulnerable: 0,
      runPhase: 0,
      onGround: true,
    },
    obstacles: [],
    pickups: [],
    particles: [],
    spawnTimer: 1.0,
    cornTimer: 0.6,
    pieTimer: SPAWN.pieInterval,
    featherTimer: SPAWN.featherInterval,
    scroll: 0,
    shake: 0,
    flash: 0,
  };

  for (let i = 0; i < POOL.obstacles; i += 1) {
    state.obstacles.push({ active: false, kind: 'hay', x: 0, y: 0, w: 0, h: 0, vy: 0, spin: 0, passed: false });
  }
  for (let i = 0; i < POOL.pickups; i += 1) {
    state.pickups.push({ active: false, kind: 'corn', x: 0, y: 0, bob: 0 });
  }
  for (let i = 0; i < POOL.particles; i += 1) {
    state.particles.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 4, color: '#fff' });
  }

  function freeObstacle() {
    return state.obstacles.find((o) => !o.active);
  }

  function freePickup() {
    return state.pickups.find((p) => !p.active);
  }

  function burst(x, y, color, count, speed) {
    let made = 0;
    for (const p of state.particles) {
      if (made >= count) break;
      if (p.active) continue;
      p.active = true;
      p.x = x;
      p.y = y;
      const a = random.range(0, Math.PI * 2);
      const s = random.range(speed * 0.4, speed);
      p.vx = Math.cos(a) * s;
      p.vy = Math.sin(a) * s - 120;
      p.life = 0;
      p.maxLife = random.range(0.35, 0.7);
      p.size = random.range(3, 8);
      p.color = color;
      made += 1;
    }
  }

  function spawnObstacleGroup() {
    const level = state.level;
    const roll = random.next();
    // The oven and the falling knife only appear once the run warms up.
    const kinds = level >= 3 ? OBSTACLE_KINDS : OBSTACLE_KINDS.slice(0, 4);
    const kind = kinds[Math.floor(roll * kinds.length)];
    const size = OBSTACLE_SIZE[kind];
    const slot = freeObstacle();
    if (!slot) return;
    slot.active = true;
    slot.kind = kind;
    slot.w = size.w;
    slot.h = size.h;
    slot.x = FIELD.width + 40;
    slot.passed = false;
    slot.spin = 0;
    if (kind === 'knife') {
      // A carving knife drops from the sky onto the path.
      slot.y = -size.h;
      slot.vy = random.range(520, 640) + level * 20;
    } else if (kind === 'scarecrow') {
      // Low-hanging arms: slide underneath.
      slot.y = FIELD.groundY - size.h - 6;
      slot.vy = 0;
    } else {
      slot.y = FIELD.groundY - size.h;
      slot.vy = 0;
    }
    // Sometimes a second obstacle trails the first, forcing a jump-slide combo.
    if (level >= 2 && random.chance(0.25)) {
      const second = freeObstacle();
      if (second) {
        const k2 = random.pick(['hay', 'pumpkin', 'fence']);
        const s2 = OBSTACLE_SIZE[k2];
        second.active = true;
        second.kind = k2;
        second.w = s2.w;
        second.h = s2.h;
        second.x = FIELD.width + 40 + random.range(280, 360);
        second.y = FIELD.groundY - s2.h;
        second.vy = 0;
        second.spin = 0;
        second.passed = false;
      }
    }
  }

  function spawnPickup(kind, x, y) {
    const p = freePickup();
    if (!p) return;
    p.active = true;
    p.kind = kind;
    p.x = x;
    p.y = y;
    p.bob = random.range(0, Math.PI * 2);
  }

  function spawnCornRun() {
    // A little arc of corn to jump for.
    const baseY = FIELD.groundY - 120;
    const x0 = FIELD.width + 40;
    const arc = random.pick([0, 1, 2]);
    for (let i = 0; i < 4; i += 1) {
      const lift = arc === 0 ? 0 : arc === 1 ? Math.sin((i / 3) * Math.PI) * 90 : 60;
      spawnPickup('corn', x0 + i * 44, baseY - lift);
    }
  }

  /** The hittable box of an obstacle. The scarecrow's arms are high: only
   *  its head and arms can hit you, so a sliding turkey passes underneath. */
  function obstacleBox(o) {
    if (o.kind === 'scarecrow') return { x: o.x + 8, y: o.y, w: o.w - 16, h: 56 };
    return { x: o.x + 14, y: o.y + 12, w: o.w - 28, h: o.h - 20 };
  }

  function turkeyBox() {
    const t = state.turkey;
    const h = t.sliding ? TURKEY.slideHeight : TURKEY.height;
    return { x: t.x - 6, y: t.y + (TURKEY.height - h), w: TURKEY.width - 18, h };
  }

  function hitTurkey() {
    const t = state.turkey;
    if (t.invulnerable > 0 || state.over) return 0;
    state.lives -= 1;
    t.invulnerable = 1.6;
    state.farmerGap = Math.max(FARMER.catchGap, state.farmerGap - FARMER.lunge);
    state.farmerCatch = 1 - (state.farmerGap - FARMER.catchGap) / (FARMER.gapStart - FARMER.catchGap);
    state.shake = 0.35;
    state.flash = 0.25;
    burst(t.x + 30, t.y + 30, '#ff5a4a', 14, 260);
    let events = EVENT_HIT;
    if (state.lives <= 0 || state.farmerGap <= FARMER.catchGap) {
      state.over = true;
      state.escaped = false;
      events |= EVENT_OVER;
    } else if (state.farmerCatch > 0.6) {
      events |= EVENT_FARMER_CLOSE;
    }
    return events;
  }

  function reset() {
    state.time = 0;
    state.distance = 0;
    state.speed = SPEED.start;
    state.score = 0;
    state.corn = 0;
    state.lives = 3;
    state.level = 1;
    state.over = false;
    state.escaped = false;
    state.farmerGap = FARMER.gapStart;
    state.farmerCatch = 0;
    state.turkey.x = TURKEY.x;
    state.turkey.y = FIELD.groundY - TURKEY.height;
    state.turkey.vy = 0;
    state.turkey.jumps = 0;
    state.turkey.sliding = false;
    state.turkey.slideTimer = 0;
    state.turkey.invulnerable = 0;
    state.turkey.runPhase = 0;
    state.turkey.onGround = true;
    for (const o of state.obstacles) o.active = false;
    for (const p of state.pickups) p.active = false;
    for (const p of state.particles) p.active = false;
    state.spawnTimer = 1.1;
    state.cornTimer = 0.7;
    state.pieTimer = SPAWN.pieInterval;
    state.featherTimer = SPAWN.featherInterval;
    state.scroll = 0;
    state.shake = 0;
    state.flash = 0;
  }

  function step(dt, jump, slideHeld, attract) {
    state.time += dt;
    const t = state.turkey;

    if (attract) {
      // The title screen's demo: the turkey runs in place, no danger.
      t.runPhase += dt * 11;
      state.scroll += SPEED.start * dt;
      return 0;
    }
    if (state.over) {
      // The end screen settles: particles drift, the farmer stops.
      for (const p of state.particles) {
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) { p.active = false; continue; }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 500 * dt;
      }
      return 0;
    }

    // Speed and level grow with distance.
    state.level = Math.min(LEVEL.max, Math.floor(state.distance / LEVEL.metres) + 1);
    state.speed = Math.min(SPEED.max, SPEED.start + state.distance * SPEED.perMetre);
    state.distance += (state.speed * dt) / SPEED.pxPerMetre;
    state.score += SCORE.perMetre * (state.speed * dt) / SPEED.pxPerMetre;
    state.scroll += state.speed * dt;

    // The farmer eases back when the turkey runs clean, and closes in on hits.
    const targetGap = FARMER.gapStart - state.farmerCatch * (FARMER.gapStart - FARMER.catchGap);
    state.farmerGap += (targetGap - state.farmerGap) * dt * 0.8;
    if (state.farmerCatch > 0) state.farmerCatch = Math.max(0, state.farmerCatch - dt * 0.02);

    // --- Turkey physics ---
    if (jump) {
      if (t.onGround) {
        t.vy = TURKEY.jumpVelocity;
        t.jumps = 1;
        t.onGround = false;
        t.sliding = false;
      } else if (t.jumps < 2) {
        t.vy = TURKEY.doubleJumpVelocity;
        t.jumps = 2;
        burst(t.x + 30, t.y + TURKEY.height, '#fff6e6', 6, 140);
      }
    }
    t.sliding = slideHeld && t.onGround;
    if (t.sliding) t.slideTimer += dt;
    else t.slideTimer = 0;

    t.vy = Math.min(TURKEY.maxFall, t.vy + TURKEY.gravity * dt);
    const wasAirborne = !t.onGround;
    t.y += t.vy * dt;
    if (t.y >= FIELD.groundY - TURKEY.height) {
      t.y = FIELD.groundY - TURKEY.height;
      if (wasAirborne && t.vy > 500) burst(t.x + 30, FIELD.groundY, '#c9a06a', 5, 120);
      t.vy = 0;
      t.jumps = 0;
      t.onGround = true;
    } else {
      t.onGround = false;
    }
    t.runPhase += dt * (6 + state.speed / 70);
    if (t.invulnerable > 0) t.invulnerable -= dt;
    if (state.shake > 0) state.shake -= dt;
    if (state.flash > 0) state.flash -= dt;

    // --- Spawning ---
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnObstacleGroup();
      const interval = Math.max(
        SPAWN.intervalMin,
        SPAWN.intervalStart - (state.level - 1) * SPAWN.intervalPerLevel,
      );
      state.spawnTimer = interval * random.range(0.85, 1.2);
    }
    state.cornTimer -= dt;
    if (state.cornTimer <= 0) {
      spawnCornRun();
      state.cornTimer = SPAWN.cornInterval + random.range(0, SPAWN.cornJitter);
    }
    state.pieTimer -= dt;
    if (state.pieTimer <= 0) {
      spawnPickup('pie', FIELD.width + 40, FIELD.groundY - 170);
      state.pieTimer = SPAWN.pieInterval * random.range(0.9, 1.3);
    }
    state.featherTimer -= dt;
    if (state.featherTimer <= 0) {
      spawnPickup('feather', FIELD.width + 40, FIELD.groundY - 260);
      state.featherTimer = SPAWN.featherInterval * random.range(0.9, 1.2);
    }

    // --- Movement and collisions ---
    let events = 0;
    const box = turkeyBox();
    for (const o of state.obstacles) {
      if (!o.active) continue;
      o.x -= state.speed * dt;
      if (o.kind === 'knife') {
        o.y += o.vy * dt;
        o.spin += dt * 9;
        if (o.y > FIELD.groundY - o.h) o.y = FIELD.groundY - o.h;
      }
      if (o.x + o.w < -80) {
        o.active = false;
        continue;
      }
      // Dodged cleanly: a little bonus once it passes the turkey.
      if (!o.passed && o.x + o.w < t.x - 8) {
        o.passed = true;
        state.score += SCORE.dodge;
      }
      const ob = obstacleBox(o);
      const overlap = box.x < ob.x + ob.w && box.x + box.w > ob.x
        && box.y < ob.y + ob.h && box.y + box.h > ob.y;
      if (overlap) {
        o.active = false;
        events |= hitTurkey();
        if (state.over) return events;
      }
    }
    for (const p of state.pickups) {
      if (!p.active) continue;
      p.x -= state.speed * dt;
      p.bob += dt * 5;
      if (p.x < -60) {
        p.active = false;
        continue;
      }
      const py = p.y + Math.sin(p.bob) * 5;
      const hit = box.x < p.x + 26 && box.x + box.w > p.x - 6
        && box.y < py + 26 && box.y + box.h > py - 6;
      if (hit) {
        p.active = false;
        if (p.kind === 'corn') {
          state.corn += 1;
          state.score += SCORE.corn;
          events |= EVENT_CORN;
          burst(p.x + 10, py + 10, '#f2c94c', 8, 180);
        } else if (p.kind === 'pie') {
          state.score += SCORE.pie;
          events |= EVENT_PIE;
          burst(p.x + 10, py + 10, '#d98a4a', 10, 200);
        } else {
          state.score += SCORE.feather;
          state.lives = Math.min(LIVES, state.lives + 1);
          events |= EVENT_FEATHER;
          burst(p.x + 10, py + 10, '#ffd94d', 16, 260);
        }
      }
    }
    for (const p of state.particles) {
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) { p.active = false; continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 600 * dt;
    }

    // --- Escape! ---
    if (state.distance >= ESCAPE_DISTANCE) {
      state.over = true;
      state.escaped = true;
      events |= EVENT_ESCAPED | EVENT_OVER;
    }
    return events;
  }

  return { state, step, reset, burst };
}
