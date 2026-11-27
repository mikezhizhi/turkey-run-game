// Everything the player sees: an autumn farm at sunset, a running turkey,
// the farmer closing in behind, and the screens around the run.
// All art is drawn on the canvas — no images, no fonts fetched.

import { FIELD, PALETTE, FONT, LIVES, ESCAPE_DISTANCE } from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    offsetX = (canvas.width - FIELD.width * scale) / 2;
    offsetY = (canvas.height - FIELD.height * scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  function drawBackground(state) {
    const scroll = state.scroll;
    // Sunset sky.
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
    // Low sun with a soft halo.
    const sunX = 1020;
    const sunY = 150;
    const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 150);
    halo.addColorStop(0, 'rgba(255, 243, 176, 0.9)');
    halo.addColorStop(1, 'rgba(255, 243, 176, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
    ctx.fillStyle = PALETTE.sunCore;
    ellipse(ctx, sunX, sunY, 52, 52);
    // Drifting clouds.
    ctx.fillStyle = 'rgba(255, 240, 210, 0.85)';
    for (let i = 0; i < 4; i += 1) {
      const cx = ((i * 430 - scroll * 0.08) % 1500 + 1500) % 1500 - 110;
      const cy = 70 + i * 42;
      ellipse(ctx, cx, cy, 62, 18);
      ellipse(ctx, cx + 44, cy + 6, 44, 14);
      ellipse(ctx, cx - 46, cy + 8, 38, 12);
    }
    // Far hills.
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY);
    for (let x = 0; x <= FIELD.width; x += 40) {
      const y = FIELD.groundY - 96 - Math.sin((x + scroll * 0.15) * 0.004) * 46;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
    // The farmhouse and the red barn on the far ridge.
    const barnX = 240 - ((scroll * 0.22) % 1600);
    drawBarn(barnX < -200 ? barnX + 1600 : barnX, FIELD.groundY - 150);
    const houseX = 980 - ((scroll * 0.22 + 700) % 1600);
    drawFarmhouse(houseX < -220 ? houseX + 1600 : houseX, FIELD.groundY - 132);
    // Near hills with trees.
    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY);
    for (let x = 0; x <= FIELD.width; x += 40) {
      const y = FIELD.groundY - 34 - Math.sin((x + scroll * 0.35) * 0.006 + 2) * 22;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 7; i += 1) {
      const tx = ((i * 260 - scroll * 0.45) % 1560 + 1560) % 1560 - 80;
      drawTree(tx, FIELD.groundY - 18, 0.8 + (i % 3) * 0.22);
    }
    // Ground: dirt with a grass strip, fence posts scrolling by.
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 16);
    ctx.fillStyle = PALETTE.grassLight;
    for (let x = 0; x < FIELD.width; x += 26) {
      const gx = x - (scroll % 26);
      ctx.fillRect(gx, FIELD.groundY + 2, 3, 9);
    }
    ctx.fillStyle = PALETTE.dirt;
    for (let i = 0; i < 9; i += 1) {
      const px = ((i * 190 - scroll) % 1710 + 1710) % 1710 - 60;
      ellipse(ctx, px, FIELD.groundY + 74, 46, 7);
    }
    // A fence along the back of the field.
    ctx.strokeStyle = PALETTE.fence;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY - 26);
    ctx.lineTo(FIELD.width, FIELD.groundY - 26);
    ctx.moveTo(0, FIELD.groundY - 44);
    ctx.lineTo(FIELD.width, FIELD.groundY - 44);
    ctx.stroke();
    ctx.fillStyle = PALETTE.fence;
    for (let x = -((scroll * 0.9) % 120); x < FIELD.width + 120; x += 120) {
      ctx.fillRect(x, FIELD.groundY - 58, 10, 58);
    }
  }

  function drawBarn(x, y) {
    ctx.fillStyle = PALETTE.barn;
    ctx.fillRect(x, y + 34, 150, 96);
    ctx.fillStyle = PALETTE.barnRoof;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 40);
    ctx.lineTo(x + 75, y - 18);
    ctx.lineTo(x + 160, y + 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a1c12';
    ctx.fillRect(x + 55, y + 74, 40, 56);
    ctx.strokeStyle = '#f2e3c6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 55, y + 74);
    ctx.lineTo(x + 95, y + 130);
    ctx.moveTo(x + 95, y + 74);
    ctx.lineTo(x + 55, y + 130);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(x + 14, y + 52, 22, 20);
    ctx.fillRect(x + 114, y + 52, 22, 20);
  }

  function drawFarmhouse(x, y) {
    ctx.fillStyle = PALETTE.farmhouse;
    ctx.fillRect(x, y + 30, 130, 84);
    ctx.fillStyle = '#7a4a26';
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 34);
    ctx.lineTo(x + 65, y - 6);
    ctx.lineTo(x + 138, y + 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(x + 18, y + 48, 20, 20);
    ctx.fillRect(x + 92, y + 48, 20, 20);
    ctx.fillStyle = '#5d4126';
    ctx.fillRect(x + 56, y + 62, 20, 52);
    ctx.fillStyle = '#8a8a8a';
    ctx.fillRect(x + 102, y - 2, 12, 30);
  }

  function drawTree(x, y, s) {
    ctx.fillStyle = '#5d4126';
    ctx.fillRect(x - 5 * s, y - 34 * s, 10 * s, 34 * s);
    ctx.fillStyle = '#c96a2e';
    ellipse(ctx, x, y - 52 * s, 30 * s, 26 * s);
    ctx.fillStyle = '#e8722a';
    ellipse(ctx, x - 18 * s, y - 38 * s, 18 * s, 14 * s);
    ellipse(ctx, x + 20 * s, y - 40 * s, 16 * s, 13 * s);
  }

  function drawTurkey(t, blink) {
    const x = t.x;
    const y = t.y;
    const phase = t.runPhase;
    const legSwing = t.onGround ? Math.sin(phase) * 12 : 8;
    const bob = t.onGround ? Math.abs(Math.sin(phase)) * -4 : 0;
    const slide = t.sliding;
    ctx.save();
    ctx.translate(x, y + bob);
    if (slide) ctx.translate(0, 26);
    if (t.invulnerable > 0 && Math.floor(t.invulnerable * 12) % 2 === 0) ctx.globalAlpha = 0.35;
    // Legs, mid-stride.
    ctx.strokeStyle = PALETTE.turkeyLeg;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, 62);
    ctx.lineTo(-6 + legSwing, 76);
    ctx.moveTo(8, 62);
    ctx.lineTo(8 - legSwing, 76);
    ctx.stroke();
    // Tail fan.
    ctx.save();
    ctx.translate(-26, 26);
    for (let i = 0; i < 5; i += 1) {
      const angle = -0.9 + i * 0.45;
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = PALETTE.turkeyTail[i % PALETTE.turkeyTail.length];
      ellipse(ctx, 0, -26, 9, 30);
      ctx.fillStyle = 'rgba(255, 240, 200, 0.5)';
      ellipse(ctx, 0, -44, 4, 8);
      ctx.restore();
    }
    ctx.restore();
    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ellipse(ctx, 0, 34, 32, 30);
    ctx.fillStyle = PALETTE.turkeyBelly;
    ellipse(ctx, 8, 42, 20, 18);
    // Wing, flapping harder in the air.
    const flap = t.onGround ? Math.sin(phase) * 0.25 : -0.9 + Math.sin(phase * 2.2) * 0.5;
    ctx.save();
    ctx.translate(-4, 28);
    ctx.rotate(flap);
    ctx.fillStyle = PALETTE.turkeyWing;
    ellipse(ctx, -12, 0, 20, 12);
    ctx.restore();
    // Neck and head.
    ctx.strokeStyle = PALETTE.turkeyNeck;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(18, 18);
    ctx.quadraticCurveTo(28, -6, 24, -14);
    ctx.stroke();
    ctx.fillStyle = PALETTE.turkeyHead;
    ellipse(ctx, 25, -20, 13, 12);
    // Beak, snood and wattle.
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(34, -24);
    ctx.lineTo(48, -18);
    ctx.lineTo(34, -14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyWattle;
    ellipse(ctx, 30, -8, 4, 8);
    if (!blink) {
      ctx.fillStyle = '#1c1410';
      ellipse(ctx, 28, -23, 2.4, 2.4);
    }
    ctx.restore();
  }

  function drawFarmer(state) {
    // The farmer runs behind the turkey; the gap closes as he catches up.
    const t = state.turkey;
    const gap = state.farmerGap;
    const x = t.x - gap;
    const y = FIELD.groundY - 96;
    const phase = t.runPhase * 1.05;
    const legSwing = Math.sin(phase) * 14;
    const armSwing = Math.cos(phase) * 10;
    ctx.save();
    ctx.translate(x, y);
    // Legs.
    ctx.strokeStyle = PALETTE.farmerBoot;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 62);
    ctx.lineTo(-4 + legSwing, 92);
    ctx.moveTo(6, 62);
    ctx.lineTo(6 - legSwing, 92);
    ctx.stroke();
    // Overalls.
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-14, 34, 28, 34);
    // Shirt and arms.
    ctx.fillStyle = PALETTE.farmerShirt;
    roundRect(ctx, -17, 12, 34, 28, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(12, 20);
    ctx.lineTo(26 + armSwing, 34);
    ctx.moveTo(-12, 20);
    ctx.lineTo(-24 - armSwing, 6);
    ctx.stroke();
    // Head with straw hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ellipse(ctx, 0, 0, 13, 13);
    ctx.fillStyle = PALETTE.farmerHat;
    ellipse(ctx, 0, -8, 20, 6);
    ctx.fillRect(-8, -22, 16, 14);
    // Angry eyes and moustache.
    ctx.fillStyle = '#1c1410';
    ellipse(ctx, 5, -2, 2, 2);
    ctx.fillStyle = '#6e4423';
    ctx.fillRect(2, 6, 12, 3);
    // Pitchfork held high, waving.
    ctx.save();
    ctx.translate(-24 - armSwing, 6);
    ctx.rotate(-0.5 + Math.sin(phase) * 0.08);
    ctx.strokeStyle = '#8a8a8a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -66);
    ctx.moveTo(-8, -66);
    ctx.lineTo(-8, -80);
    ctx.moveTo(0, -66);
    ctx.lineTo(0, -82);
    ctx.moveTo(8, -66);
    ctx.lineTo(8, -80);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    // Shout bubble when he is close.
    if (state.farmerCatch > 0.55 && !state.over) {
      ctx.save();
      ctx.fillStyle = '#fff6e6';
      ctx.strokeStyle = '#3a2415';
      ctx.lineWidth = 2;
      roundRect(ctx, x - 30, y - 92, 96, 34, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3a2415';
      ctx.font = `bold 17px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('DINNER!', x + 18, y - 70);
      ctx.restore();
    }
  }

  function drawObstacle(o) {
    ctx.save();
    ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
    if (o.kind === 'hay') {
      ctx.fillStyle = PALETTE.hay;
      ellipse(ctx, 0, 0, 38, 36);
      ctx.strokeStyle = PALETTE.hayDark;
      ctx.lineWidth = 3;
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.ellipse(0, 0, 30 - Math.abs(i) * 4, 28 - Math.abs(i) * 5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = PALETTE.hayDark;
      ellipse(ctx, -14, -12, 5, 4);
      ellipse(ctx, 12, 8, 5, 4);
    } else if (o.kind === 'fence') {
      ctx.fillStyle = PALETTE.fence;
      ctx.fillRect(-30, -30, 10, 60);
      ctx.fillRect(20, -30, 10, 60);
      ctx.fillRect(-32, -26, 64, 9);
      ctx.fillRect(-32, -2, 64, 9);
      ctx.beginPath();
      ctx.moveTo(-30, -30);
      ctx.lineTo(-25, -40);
      ctx.lineTo(-20, -30);
      ctx.moveTo(20, -30);
      ctx.lineTo(25, -40);
      ctx.lineTo(30, -30);
      ctx.fill();
    } else if (o.kind === 'pumpkin') {
      ctx.fillStyle = PALETTE.pumpkin;
      ellipse(ctx, 0, 4, 28, 22);
      ctx.strokeStyle = '#b34d12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, -16);
      ctx.quadraticCurveTo(-12, 4, -10, 24);
      ctx.moveTo(10, -16);
      ctx.quadraticCurveTo(12, 4, 10, 24);
      ctx.stroke();
      ctx.fillStyle = '#4d7c3a';
      ctx.fillRect(-3, -26, 6, 10);
    } else if (o.kind === 'oven') {
      // The dreaded oven, door open, fire inside.
      ctx.fillStyle = PALETTE.oven;
      roundRect(ctx, -46, -58, 92, 116, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.ovenDoor;
      roundRect(ctx, -34, -30, 68, 74, 6);
      ctx.fill();
      const flicker = Math.sin(Date.now() / 90) * 4;
      ctx.fillStyle = PALETTE.ovenFire;
      ellipse(ctx, 0, 6, 20 + flicker, 14);
      ctx.fillStyle = '#ffd94d';
      ellipse(ctx, 0, 10, 11, 8);
      ctx.fillStyle = '#8a8a8a';
      ctx.fillRect(-8, -58, 16, -18);
      ctx.fillStyle = 'rgba(220, 220, 220, 0.5)';
      ellipse(ctx, 0, -88, 10, 16);
      ellipse(ctx, 6, -104, 8, 12);
      ctx.fillStyle = '#dfe5ec';
      ctx.font = `bold 13px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('OVEN', 0, -38);
    } else if (o.kind === 'scarecrow') {
      ctx.strokeStyle = PALETTE.scarecrow;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, -40);
      ctx.lineTo(0, 54);
      ctx.moveTo(-30, -18);
      ctx.lineTo(30, -18);
      ctx.stroke();
      ctx.fillStyle = '#3e6b8e';
      roundRect(ctx, -24, -34, 48, 34, 6);
      ctx.fill();
      ctx.fillStyle = '#e8b98a';
      ellipse(ctx, 0, -46, 12, 12);
      ctx.fillStyle = PALETTE.farmerHat;
      ellipse(ctx, 0, -54, 18, 5);
      ctx.fillStyle = PALETTE.hay;
      ctx.fillRect(-26, -18, 6, 26);
      ctx.fillRect(20, -18, 6, 26);
      ctx.fillStyle = '#e5534b';
      ctx.font = `bold 11px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('SLIDE!', 0, -66);
    } else if (o.kind === 'knife') {
      ctx.save();
      ctx.rotate(o.spin);
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(-6, -48);
      ctx.lineTo(6, -48);
      ctx.lineTo(0, -8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.knifeHandle;
      roundRect(ctx, -7, -6, 14, 34, 4);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPickup(p) {
    const y = p.y + Math.sin(p.bob) * 5;
    ctx.save();
    ctx.translate(p.x + 12, y + 12);
    if (p.kind === 'corn') {
      ctx.fillStyle = PALETTE.corn;
      ellipse(ctx, 0, 0, 10, 16);
      ctx.strokeStyle = '#d9a92e';
      ctx.lineWidth = 1.5;
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.moveTo(i * 5, -13);
        ctx.lineTo(i * 5, 13);
        ctx.stroke();
      }
      ctx.fillStyle = PALETTE.cornHusk;
      ctx.beginPath();
      ctx.moveTo(-8, 6);
      ctx.lineTo(-14, 20);
      ctx.lineTo(-2, 14);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(8, 6);
      ctx.lineTo(14, 20);
      ctx.lineTo(2, 14);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === 'pie') {
      ctx.fillStyle = PALETTE.pie;
      ctx.beginPath();
      ctx.moveTo(-16, 10);
      ctx.lineTo(16, 10);
      ctx.lineTo(0, -14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f2e3c6';
      ctx.fillRect(-16, 8, 32, 6);
      ctx.fillStyle = '#e5534b';
      ellipse(ctx, 0, -2, 4, 4);
    } else {
      // Golden feather: worth a life back.
      ctx.fillStyle = PALETTE.feather;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.quadraticCurveTo(14, -4, 8, 14);
      ctx.quadraticCurveTo(0, 20, -6, 10);
      ctx.quadraticCurveTo(-12, -6, 0, -18);
      ctx.fill();
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(2, 16);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      if (!p.active) continue;
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ellipse(ctx, p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawHud(state, best, muted) {
    const progress = Math.min(1, state.distance / ESCAPE_DISTANCE);
    // Top bar.
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 16, 14, 1248, 64, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, 16, 14, 1248, 64, 14);
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 26px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${Math.floor(state.score)}`, 34, 48);
    ctx.font = `bold 22px ${FONT}`;
    ctx.fillText(`🌽 ${state.corn}`, 300, 46);
    ctx.fillText(`🏃 ${Math.floor(state.distance)} m / ${ESCAPE_DISTANCE} m`, 430, 46);
    // Escape progress bar.
    ctx.fillStyle = '#5a3a2a';
    roundRect(ctx, 700, 30, 260, 16, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.good;
    roundRect(ctx, 700, 30, 260 * progress, 16, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 15px ${FONT}`;
    ctx.fillText('WILD FOREST →', 700, 66);
    // Lives as hearts.
    for (let i = 0; i < LIVES; i += 1) {
      const hx = 1000 + i * 34;
      ctx.fillStyle = i < state.lives ? PALETTE.heart : PALETTE.heartEmpty;
      ctx.beginPath();
      ctx.moveTo(hx, 52);
      ctx.bezierCurveTo(hx - 12, 38, hx - 22, 48, hx, 62);
      ctx.bezierCurveTo(hx + 22, 48, hx + 12, 38, hx, 52);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `16px ${FONT}`;
    ctx.fillText(`BEST ${best}`, 1120, 46);
    // Farmer proximity: how close dinner is.
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 16, 90, 280, 40, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.danger;
    roundRect(ctx, 26, 102, 130 * state.farmerCatch, 16, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 14px ${FONT}`;
    ctx.fillText('👨‍🌾 FARMER', 168, 116);
    // Sound state, on its own dark pill so it reads against the sky.
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 1090, 90, 174, 40, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `15px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(muted ? 'M: sound OFF' : 'M: sound ON', 1177, 116);
    ctx.textAlign = 'left';
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(30, 14, 8, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 92px ${FONT}`;
    ctx.shadowColor = '#7a2a10';
    ctx.shadowBlur = 18;
    ctx.fillText('GOBBLE DASH', FIELD.width / 2, 190);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffd94d';
    ctx.font = `bold 34px ${FONT}`;
    ctx.fillText('🦃 The Great Turkey Escape 🦃', FIELD.width / 2, 240);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `21px ${FONT}`;
    ctx.fillText('Thanksgiving is coming. The farmer wants you for dinner.', FIELD.width / 2, 286);
    ctx.fillText('Run 1,200 metres to the Wild Forest — dodge the oven, the knives and the hay,', FIELD.width / 2, 318);
    ctx.fillText('grab the corn, and don\'t let him catch you.', FIELD.width / 2, 348);
    // Controls card.
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 330, 384, 620, 132, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, 330, 384, 620, 132, 16);
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 22px ${FONT}`;
    ctx.fillText('SPACE / ↑ / CLICK — jump (twice in the air)', FIELD.width / 2, 424);
    ctx.fillText('↓ / S or lower screen — slide under scarecrows', FIELD.width / 2, 458);
    ctx.fillText('P — pause · M — sound · R — restart', FIELD.width / 2, 492);
    // Start prompt, blinking.
    if (Math.floor(state.time * 2) % 2 === 0) {
      ctx.fillStyle = '#ffd94d';
      ctx.font = `bold 30px ${FONT}`;
      ctx.fillText('▶ PRESS SPACE OR CLICK TO RUN', FIELD.width / 2, 578);
    }
    if (best > 0) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `20px ${FONT}`;
      ctx.fillText(`Best score: ${best}`, FIELD.width / 2, 622);
    }
    ctx.textAlign = 'left';
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(30, 14, 8, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 64px ${FONT}`;
    ctx.fillText('PAUSED', FIELD.width / 2, 330);
    ctx.font = `24px ${FONT}`;
    ctx.fillText('Press P or click to keep running', FIELD.width / 2, 380);
    ctx.textAlign = 'left';
  }

  function drawOver(state, best) {
    ctx.fillStyle = state.escaped ? 'rgba(20, 60, 25, 0.55)' : 'rgba(40, 10, 8, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    if (state.escaped) {
      ctx.fillStyle = '#7ddc5a';
      ctx.font = `bold 84px ${FONT}`;
      ctx.fillText('YOU ESCAPED!', FIELD.width / 2, 220);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `26px ${FONT}`;
      ctx.fillText('You made it to the Wild Forest. No Thanksgiving dinner for you,', FIELD.width / 2, 276);
      ctx.fillText('gobble-gobble — you are free!', FIELD.width / 2, 310);
    } else {
      ctx.fillStyle = PALETTE.danger;
      ctx.font = `bold 84px ${FONT}`;
      ctx.fillText('CAUGHT!', FIELD.width / 2, 220);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `26px ${FONT}`;
      ctx.fillText('The farmer got you… and the oven was already hot.', FIELD.width / 2, 276);
      ctx.fillText('The turkey shall be avenged — run again!', FIELD.width / 2, 310);
    }
    // Stats card.
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 400, 350, 480, 180, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, 400, 350, 480, 180, 16);
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 28px ${FONT}`;
    ctx.fillText(`SCORE  ${Math.floor(state.score)}`, FIELD.width / 2, 398);
    ctx.font = `22px ${FONT}`;
    ctx.fillText(`Distance  ${Math.floor(state.distance)} m   ·   Corn  ${state.corn}`, FIELD.width / 2, 438);
    ctx.fillText(`Best  ${best}`, FIELD.width / 2, 474);
    if (Math.floor(state.time * 2) % 2 === 0) {
      ctx.fillStyle = '#ffd94d';
      ctx.font = `bold 28px ${FONT}`;
      ctx.fillText('▶ PRESS SPACE OR CLICK TO RUN AGAIN', FIELD.width / 2, 590);
    }
    ctx.textAlign = 'left';
  }

  function draw(state, screen, best, muted) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2b1a10';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 40 : 0;
    const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 30 : 0;
    ctx.setTransform(scale, 0, 0, scale, offsetX + shakeX * scale, offsetY + shakeY * scale);
    drawBackground(state);
    if (screen === SCREEN_TITLE) {
      // The demo turkey runs across the title's lower field, clear of the card.
      const demo = { ...state.turkey, x: 180 };
      drawTurkey(demo, Math.floor(state.time * 1.5) % 4 === 0);
      drawTitle(state, best);
    } else {
      for (const o of state.obstacles) if (o.active) drawObstacle(o);
      for (const p of state.pickups) if (p.active) drawPickup(p);
      drawFarmer(state);
      drawTurkey(state.turkey, Math.floor(state.time * 1.5) % 4 === 0);
      drawParticles(state);
      drawHud(state, best, muted);
      if (screen === SCREEN_PAUSED) drawPaused();
      if (screen === SCREEN_OVER) drawOver(state, best);
    }
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(255, 60, 40, ${state.flash * 0.8})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
  }

  return { draw };
}
