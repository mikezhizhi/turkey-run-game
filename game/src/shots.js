// Screenshot staging: ?shot=start|play|feast|end (with &seed=N) paints one
// scene instead of running the loop, twice, then sets window.__shotReady.
// The staged scenes are real states of the game's own simulation.

import { FIELD } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * Build one staged scene. Returns { screen, best } for the renderer.
 * `world` is the live simulation; staging mutates it, so screenshots are
 * taken from a fresh page load each time.
 */
export function stageShot(name, world) {
  const { state } = world;
  if (name === 'start') {
    return { screen: SCREEN_TITLE, best: 1240 };
  }
  if (name === 'play') {
    // A mid-run moment: some speed, a few obstacles ahead, corn in the air.
    world.reset();
    state.distance = 412;
    state.score = 486;
    state.corn = 9;
    state.level = 3;
    state.farmerCatch = 0.45;
    state.farmerGap = 150;
    state.turkey.y = FIELD.groundY - 76 - 120;
    state.turkey.vy = 120;
    state.turkey.onGround = false;
    state.turkey.jumps = 1;
    world.step(0, false, false, false);
    // Hand-place the set dressing for a readable action frame.
    const obs = state.obstacles;
    const hay = obs[0];
    hay.active = true;
    hay.kind = 'hay';
    hay.w = 78;
    hay.h = 74;
    hay.x = 760;
    hay.y = FIELD.groundY - 74;
    hay.vy = 0;
    const oven = obs[1];
    oven.active = true;
    oven.kind = 'oven';
    oven.w = 96;
    oven.h = 118;
    oven.x = 1060;
    oven.y = FIELD.groundY - 118;
    oven.vy = 0;
    const p1 = state.pickups[0];
    p1.active = true;
    p1.kind = 'corn';
    p1.x = 330;
    p1.y = FIELD.groundY - 210;
    const p2 = state.pickups[1];
    p2.active = true;
    p2.kind = 'corn';
    p2.x = 385;
    p2.y = FIELD.groundY - 240;
    const p3 = state.pickups[2];
    p3.active = true;
    p3.kind = 'feather';
    p3.x = 880;
    p3.y = FIELD.groundY - 300;
    return { screen: SCREEN_PLAY, best: 1240 };
  }
  if (name === 'feast') {
    // The catch-the-corn moment: mid double-jump, farmer lunging close.
    world.reset();
    state.distance = 861;
    state.score = 1120;
    state.corn = 24;
    state.level = 5;
    state.farmerCatch = 0.72;
    state.farmerGap = 128;
    state.turkey.y = FIELD.groundY - 76 - 190;
    state.turkey.vy = -260;
    state.turkey.onGround = false;
    state.turkey.jumps = 2;
    world.step(0, false, false, false);
    const knife = state.obstacles[0];
    knife.active = true;
    knife.kind = 'knife';
    knife.w = 30;
    knife.h = 96;
    knife.x = 640;
    knife.y = 120;
    knife.vy = 560;
    knife.spin = 0.6;
    const scare = state.obstacles[1];
    scare.active = true;
    scare.kind = 'scarecrow';
    scare.w = 70;
    scare.h = 108;
    scare.x = 980;
    scare.y = FIELD.groundY - 114;
    scare.vy = 0;
    const pie = state.pickups[0];
    pie.active = true;
    pie.kind = 'pie';
    pie.x = 420;
    pie.y = FIELD.groundY - 260;
    const corn = state.pickups[1];
    corn.active = true;
    corn.kind = 'corn';
    corn.x = 350;
    corn.y = FIELD.groundY - 230;
    return { screen: SCREEN_PLAY, best: 1240 };
  }
  if (name === 'end') {
    // The escape: the turkey made it, stats on the card.
    world.reset();
    state.distance = 1200;
    state.score = 2840;
    state.corn = 41;
    state.over = true;
    state.escaped = true;
    state.turkey.y = FIELD.groundY - 76;
    return { screen: SCREEN_OVER, best: 2840 };
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
