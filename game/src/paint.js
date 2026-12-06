// paint.js — every background is painted here, in code, layer by layer: sky, glass, stone,
// plants, props, then light. No image files: gradients, bezier leaves and seeded stars give
// each room a focal point (the clock-flower, the telescope, the dials, the sun) and a painted,
// storybook voice. Animated details (fireflies, fountain water, gears) run off the same clock.

import { PALETTE, seededRandom } from './config.js';

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function verticalGradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

function paintStars(ctx, seed, count, maxY, t) {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * 1280;
    const y = rand() * maxY;
    const r = 0.8 + rand() * 1.9;
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.7 + i * 1.7));
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = '#fff6dd';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function paintMoon(ctx, x, y, r) {
  glow(ctx, x, y, r * 3.4, 'rgba(247,234,208,0.55)', 0.8);
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,170,140,0.5)';
  for (const [dx, dy, cr] of [[-0.3, -0.2, 0.18], [0.25, 0.3, 0.14], [0.4, -0.35, 0.1]]) {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r, cr * r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintLeaf(ctx, x, y, length, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.5, -length * 0.32, length, 0);
  ctx.quadraticCurveTo(length * 0.5, length * 0.32, 0, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,40,25,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.lineTo(length - 6, 0);
  ctx.stroke();
  ctx.restore();
}

function paintPlantCluster(ctx, x, y, scale, seed, t) {
  const rand = seededRandom(seed);
  const sway = Math.sin(t * 0.8 + seed) * 0.03;
  for (let i = 0; i < 9; i++) {
    const angle = -Math.PI / 2 + (rand() - 0.5) * 1.7 + sway;
    const length = (52 + rand() * 78) * scale;
    paintLeaf(ctx, x + (rand() - 0.5) * 46 * scale, y, length, angle, i % 2 ? PALETTE.leaf : PALETTE.leafLight);
  }
  for (let i = 0; i < 6; i++) {
    const fx = x + (rand() - 0.5) * 110 * scale;
    const fy = y - rand() * 66 * scale;
    ctx.fillStyle = ['#f2c14e', '#e4572e', '#ef7aa0', '#fff3d6'][i % 4];
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * 7 * scale, fy + Math.sin(a) * 7 * scale, 6 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a12';
    ctx.beginPath();
    ctx.arc(fx, fy, 4 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintFireflies(ctx, t, count, seed, area) {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const baseX = area.x + rand() * area.w;
    const baseY = area.y + rand() * area.h;
    const x = baseX + Math.sin(t * 0.6 + i * 2.3) * 26;
    const y = baseY + Math.cos(t * 0.8 + i * 1.9) * 16;
    const pulse = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i * 2.7));
    glow(ctx, x, y, 17, 'rgba(190,255,150,0.8)', pulse * 0.75);
    ctx.fillStyle = '#eaffb0';
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintStoneFloor(ctx, topColor, bottomColor) {
  ctx.fillStyle = verticalGradient(ctx, 448, 604, [[0, topColor], [1, bottomColor]]);
  ctx.fillRect(0, 448, 1280, 156);
  ctx.strokeStyle = 'rgba(8,14,28,0.4)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 10; i++) {
    const xTop = 140 + i * 100;
    const xBottom = -80 + i * 145;
    ctx.beginPath();
    ctx.moveTo(xTop, 448);
    ctx.lineTo(xBottom, 604);
    ctx.stroke();
  }
  for (const y of [478, 516, 562]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  glow(ctx, 640, 520, 520, 'rgba(255,214,140,0.35)', 0.5);
}

// ---------- Scene 1: the conservatory ----------

function paintGlasshouse(ctx, t) {
  ctx.fillStyle = verticalGradient(ctx, 0, 470, [[0, '#0d1b3d'], [0.55, '#1b3560'], [1, '#27506b']]);
  ctx.fillRect(0, 0, 1280, 470);
  paintStars(ctx, 41, 130, 380, t);
  paintMoon(ctx, 150, 104, 44);
  // Arched glass panes: five tall arches with pale frames and a soft sheen.
  for (let i = 0; i < 5; i++) {
    const x = 36 + i * 252;
    ctx.strokeStyle = 'rgba(180,220,225,0.75)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x, 452);
    ctx.lineTo(x, 190);
    ctx.quadraticCurveTo(x + 105, 28, x + 210, 190);
    ctx.lineTo(x + 210, 452);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(180,220,225,0.35)';
    ctx.lineWidth = 3;
    for (const y of [210, 310, 400]) {
      ctx.beginPath();
      ctx.moveTo(x + 4, y);
      ctx.lineTo(x + 206, y);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x + 105, 74);
    ctx.lineTo(x + 105, 452);
    ctx.stroke();
  }
  // Moonlight shafts.
  ctx.save();
  ctx.globalAlpha = 0.1;
  ctx.fillStyle = '#cfe8ff';
  for (const x of [120, 470, 900]) {
    ctx.beginPath();
    ctx.moveTo(x, 40);
    ctx.lineTo(x + 90, 40);
    ctx.lineTo(x + 300, 470);
    ctx.lineTo(x + 90, 470);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function paintClockFlower(ctx, t, bloomed) {
  const cx = 640;
  const sway = Math.sin(t * 0.6) * 5;
  // Roots and stem.
  ctx.strokeStyle = '#2c5f3e';
  ctx.lineWidth = 20;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, 486);
  ctx.quadraticCurveTo(cx - 24, 380, cx + sway, 268);
  ctx.stroke();
  ctx.strokeStyle = '#3f7d50';
  ctx.lineWidth = 7;
  for (const dx of [-86, -48, 52, 92]) {
    ctx.beginPath();
    ctx.moveTo(cx, 486);
    ctx.quadraticCurveTo(cx + dx * 0.6, 462, cx + dx, 492);
    ctx.stroke();
  }
  paintLeaf(ctx, cx - 8, 400, 150, Math.PI + 0.5, PALETTE.leaf);
  paintLeaf(ctx, cx + 8, 372, 162, -0.45, PALETTE.leafLight);
  paintLeaf(ctx, cx - 6, 330, 118, Math.PI + 0.25, PALETTE.leafLight);
  paintLeaf(ctx, cx + 6, 306, 124, -0.2, PALETTE.leaf);
  // Soil mound with little stones and mushrooms.
  ctx.fillStyle = '#3a2c20';
  ctx.beginPath();
  ctx.ellipse(cx, 492, 168, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#574233';
  ctx.beginPath();
  ctx.ellipse(cx, 484, 140, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const [mx, s] of [[cx - 118, 1], [cx + 126, 0.8]]) {
    ctx.fillStyle = '#e8dcc4';
    ctx.fillRect(mx - 4 * s, 468, 8 * s, 16 * s);
    ctx.fillStyle = '#c94f38';
    ctx.beginPath();
    ctx.arc(mx, 468, 15 * s, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.arc(mx - 5 * s, 460, 3 * s, 0, Math.PI * 2);
    ctx.arc(mx + 6 * s, 463, 2.4 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  const headY = 196;
  if (!bloomed) {
    // Closed bud: layered plum petals with a brass clock face sleeping at its heart.
    glow(ctx, cx + sway, headY, 150, 'rgba(150,120,220,0.4)', 0.55);
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(cx + sway, headY + 66);
      ctx.rotate(i * 0.34);
      ctx.fillStyle = i % 2 ? '#5b4385' : '#6d539b';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-44, -96, 0, -168);
      ctx.quadraticCurveTo(44, -96, 0, 0);
      ctx.fill();
      ctx.strokeStyle = 'rgba(30,18,55,0.55)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
    paintClockFace(ctx, cx + sway, headY + 6, 44, 11, 58, false);
  } else {
    // Bloomed: great golden petals open around a glowing clock face; fireflies gather.
    glow(ctx, cx + sway, headY, 250, 'rgba(255,190,90,0.75)', 0.85);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.sin(t * 0.5) * 0.03;
      ctx.save();
      ctx.translate(cx + sway, headY);
      ctx.rotate(a);
      ctx.fillStyle = i % 2 ? '#f2a541' : '#f7c65c';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(38, -58, 132, -26);
      ctx.quadraticCurveTo(58, 26, 0, 0);
      ctx.fill();
      ctx.strokeStyle = 'rgba(146,84,16,0.5)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
    paintClockFace(ctx, cx + sway, headY, 58, 12, 0, true);
    paintFireflies(ctx, t, 26, 7, { x: 420, y: 90, w: 440, h: 300 });
  }
}

function paintClockFace(ctx, x, y, r, hour, minute, lit) {
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x, y, r + 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lit ? '#fff6dd' : '#d9d2c2';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.sin(a) * (r - 10), y - Math.cos(a) * (r - 10), i % 3 === 0 ? 4 : 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  const hourA = ((hour % 12) / 12) * Math.PI * 2;
  const minA = (minute / 60) * Math.PI * 2;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(hourA) * r * 0.52, y - Math.cos(hourA) * r * 0.52);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(minA) * r * 0.78, y - Math.cos(minA) * r * 0.78);
  ctx.stroke();
  ctx.fillStyle = PALETTE.rose;
  ctx.beginPath();
  ctx.arc(x, y, 6, 0, Math.PI * 2);
  ctx.fill();
}

function paintFountain(ctx, t) {
  const cx = 168;
  // Basin.
  ctx.fillStyle = '#7d8b96';
  ctx.beginPath();
  ctx.ellipse(cx, 466, 128, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5f707c';
  ctx.fillRect(cx - 128, 466, 256, 34);
  ctx.beginPath();
  ctx.ellipse(cx, 500, 128, 30, 0, 0, Math.PI);
  ctx.fill();
  // Water surface with moon glitter.
  ctx.fillStyle = '#3f7fa6';
  ctx.beginPath();
  ctx.ellipse(cx, 462, 116, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,246,221,0.75)';
  const rand = seededRandom(99);
  for (let i = 0; i < 22; i++) {
    const x = cx - 100 + rand() * 200;
    const y = 448 + rand() * 26;
    ctx.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 2 + i));
    ctx.fillRect(x, y, 12 + rand() * 16, 3);
  }
  ctx.globalAlpha = 1;
  // Central pillar and cherub-ish spout (a stone frog, conservatory tradition).
  ctx.fillStyle = '#8b99a4';
  ctx.fillRect(cx - 17, 368, 34, 96);
  ctx.beginPath();
  ctx.ellipse(cx, 368, 52, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6f9a6a';
  ctx.beginPath();
  ctx.ellipse(cx, 338, 30, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx - 16, 318, 10, 0, Math.PI * 2);
  ctx.arc(cx + 16, 318, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(cx - 16, 316, 5.5, 0, Math.PI * 2);
  ctx.arc(cx + 16, 316, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(cx - 16, 317, 2.6, 0, Math.PI * 2);
  ctx.arc(cx + 16, 317, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3f6b3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, 340, 13, 0.25, Math.PI - 0.25);
  ctx.stroke();
  // Falling water arcs, animated droplets.
  ctx.strokeStyle = 'rgba(170,220,245,0.85)';
  ctx.lineWidth = 4;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + dir * 24, 344);
    ctx.quadraticCurveTo(cx + dir * 92, 380, cx + dir * 104, 458);
    ctx.stroke();
  }
  ctx.fillStyle = '#cfeeff';
  for (let i = 0; i < 26; i++) {
    const dir = i % 2 ? 1 : -1;
    const phase = ((t * 0.55 + i * 0.137) % 1);
    const x = cx + dir * (24 + phase * 82);
    const y = 344 + phase * phase * 116;
    ctx.globalAlpha = 0.9 - phase * 0.4;
    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function paintBenchAndJar(ctx, jarTaken) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(972, 492, 14, 44);
  ctx.fillRect(1122, 492, 14, 44);
  ctx.fillStyle = PALETTE.wood;
  for (const y of [452, 474]) {
    roundedRect(ctx, 958, y, 196, 15, 6);
    ctx.fill();
  }
  ctx.fillStyle = '#7d5638';
  roundedRect(ctx, 958, 428, 196, 14, 6);
  ctx.fill();
  if (!jarTaken) {
    // The jam jar, catching the moonlight.
    glow(ctx, 1096, 404, 44, 'rgba(190,255,200,0.5)', 0.7);
    ctx.fillStyle = 'rgba(200,235,230,0.55)';
    roundedRect(ctx, 1078, 382, 38, 48, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,255,250,0.9)';
    ctx.lineWidth = 3;
    roundedRect(ctx, 1078, 382, 38, 48, 8);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(1076, 372, 42, 12);
  }
}

function paintNoticeBoard(ctx) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(382, 372, 14, 84);
  ctx.fillStyle = '#8a6844';
  roundedRect(ctx, 330, 250, 118, 128, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 5;
  roundedRect(ctx, 330, 250, 118, 128, 8);
  ctx.stroke();
  const notes = [[342, 264, 42, 52, '#fff3d6'], [392, 260, 44, 40, '#ffd9a0'], [348, 326, 88, 40, '#e8f3d8']];
  for (const [x, y, w, h, color] of notes) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = PALETTE.rose;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 7, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,50,40,0.6)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x + 7, y + 18 + i * 10);
      ctx.lineTo(x + w - 7, y + 18 + i * 10);
      ctx.stroke();
    }
  }
}

function paintArchedDoor(ctx, x, y, w, h, label, warm) {
  ctx.fillStyle = warm ? '#7a4a26' : '#4c3a5e';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.quadraticCurveTo(x + w / 2, y - w * 0.32, x + w, y + w / 2);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (w / 4) * i, y + 26);
    ctx.lineTo(x + (w / 4) * i, y + h - 6);
    ctx.stroke();
  }
  // Round window with warm light, and a brass knob.
  glow(ctx, x + w / 2, y + 74, 58, warm ? 'rgba(255,190,90,0.8)' : 'rgba(170,190,255,0.6)', 0.8);
  ctx.fillStyle = warm ? '#ffd98a' : '#b9c8e8';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 74, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 74, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 24, y + 74);
  ctx.lineTo(x + w / 2 + 24, y + 74);
  ctx.moveTo(x + w / 2, y + 50);
  ctx.lineTo(x + w / 2, y + 98);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x + w - 20, y + h * 0.55, 8, 0, Math.PI * 2);
  ctx.fill();
  if (label) {
    ctx.fillStyle = 'rgba(16,24,46,0.85)';
    roundedRect(ctx, x + w / 2 - 62, y + h + 8, 124, 30, 14);
    ctx.fill();
    ctx.fillStyle = PALETTE.paper;
    ctx.font = '700 17px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + h + 29);
  }
}

function paintWateringCanProp(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#b87333';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-20, -44);
  ctx.lineTo(22, -44);
  ctx.lineTo(28, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d18a4a';
  ctx.fillRect(-20, -44, 42, 9);
  ctx.strokeStyle = '#9a5c28';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(2, -46, 20, Math.PI, 0);
  ctx.stroke();
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(24, -34);
  ctx.lineTo(58, -56);
  ctx.stroke();
  ctx.fillStyle = '#9a5c28';
  ctx.beginPath();
  ctx.ellipse(62, -58, 11, 7, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function paintConservatory(ctx, t, state) {
  paintGlasshouse(ctx, t);
  paintStoneFloor(ctx, '#33506b', '#1d3247');
  paintPlantCluster(ctx, 330, 486, 1.05, 12, t);
  paintPlantCluster(ctx, 952, 492, 0.95, 23, t);
  paintPlantCluster(ctx, 112, 512, 1.25, 34, t);
  paintFountain(ctx, t);
  paintNoticeBoard(ctx);
  paintClockFlower(ctx, t, state.flags.bloomed);
  paintBenchAndJar(ctx, state.flags.jarTaken);
  if (!state.flags.canTaken) paintWateringCanProp(ctx, 446, 534, 1);
  paintArchedDoor(ctx, 1162, 238, 104, 286, 'OBSERVATORY', true);
  paintFireflies(ctx, t, state.flags.bloomed ? 14 : 8, 55, { x: 60, y: 180, w: 1160, h: 300 });
  paintForegroundLeaves(ctx, t);
}

function paintForegroundLeaves(ctx, t) {
  ctx.save();
  ctx.globalAlpha = 0.85;
  for (let i = 0; i < 5; i++) {
    paintLeaf(ctx, -36, 604 - i * 5, 132 - i * 12, -0.5 - i * 0.16 + Math.sin(t * 0.7 + i) * 0.02, '#173d2a');
    paintLeaf(ctx, 1316, 604 - i * 5, 132 - i * 12, Math.PI + 0.5 + i * 0.16, '#173d2a');
  }
  ctx.restore();
}

// ---------- Scene 2: the observatory library ----------

function paintBookshelves(ctx) {
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(24, 92, 300, 330);
  const rand = seededRandom(1234);
  const spineColors = ['#a63d2f', '#2e6f73', '#c9973f', '#5b4385', '#3f7d50', '#b87333', '#7a3b5e', '#33506b'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const y = 112 + shelf * 78;
    let x = 38;
    while (x < 300) {
      const w = 15 + rand() * 15;
      const h = 52 + rand() * 16;
      ctx.fillStyle = spineColors[Math.floor(rand() * spineColors.length)];
      ctx.fillRect(x, y + 66 - h, w, h);
      ctx.fillStyle = 'rgba(255,240,200,0.65)';
      ctx.fillRect(x + 3, y + 66 - h + 8, w - 6, 3);
      x += w + 3;
      if (rand() < 0.08) x += 18;
    }
    ctx.fillStyle = '#6b4632';
    ctx.fillRect(30, y + 66, 288, 9);
  }
  // A ladder leaning on the shelves.
  ctx.strokeStyle = '#8a6844';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(286, 430);
  ctx.lineTo(336, 120);
  ctx.moveTo(330, 430);
  ctx.lineTo(372, 120);
  ctx.stroke();
  ctx.lineWidth = 6;
  for (let i = 0; i < 6; i++) {
    const y = 398 - i * 48;
    ctx.beginPath();
    ctx.moveTo(292 + i * 7.5, y);
    ctx.lineTo(336 + i * 7.5, y);
    ctx.stroke();
  }
}

function paintRoundWindow(ctx, t) {
  const cx = 640;
  const cy = 188;
  const r = 128;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = verticalGradient(ctx, cy - r, cy + r, [[0, '#0d1b3d'], [1, '#2a4a72']]);
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  paintStars(ctx, 77, 70, cy + r, t);
  paintMoon(ctx, cx + 58, cy - 52, 30);
  ctx.restore();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 6;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r);
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();
  }
}

function paintTelescope(ctx, t) {
  const sway = Math.sin(t * 0.4) * 0.008;
  ctx.save();
  ctx.translate(640, 392);
  ctx.rotate(sway);
  // Tripod.
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  for (const dx of [-96, 0, 96]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(dx, 118);
    ctx.stroke();
  }
  // Brass tube aimed at the round window.
  ctx.save();
  ctx.rotate(-0.62);
  const tube = ctx.createLinearGradient(0, -34, 0, 34);
  tube.addColorStop(0, '#e8bc6a');
  tube.addColorStop(0.5, '#c9973f');
  tube.addColorStop(1, '#8a6420');
  ctx.fillStyle = tube;
  roundedRect(ctx, -170, -32, 360, 64, 26);
  ctx.fill();
  ctx.fillStyle = '#8a6420';
  ctx.fillRect(-60, -36, 22, 72);
  ctx.fillRect(96, -36, 22, 72);
  ctx.fillStyle = '#2a4a72';
  ctx.beginPath();
  ctx.ellipse(192, 0, 13, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(200,230,255,0.8)';
  ctx.beginPath();
  ctx.ellipse(188, -9, 5, 12, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Finder scope and eyepiece.
  ctx.fillStyle = '#a87c2e';
  roundedRect(ctx, 20, -58, 130, 20, 9);
  ctx.fill();
  ctx.fillRect(-196, -10, 30, 20);
  ctx.restore();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  glow(ctx, 792, 262, 90, 'rgba(255,214,140,0.5)', 0.6);
}

function paintStarChart(ctx, t, lit) {
  const x = 856;
  const y = 150;
  const w = 238;
  const h = 218;
  ctx.fillStyle = '#5d4028';
  roundedRect(ctx, x - 12, y - 12, w + 24, h + 24, 10);
  ctx.fill();
  ctx.fillStyle = lit ? '#233a63' : '#2c3550';
  ctx.fillRect(x, y, w, h);
  if (lit) glow(ctx, x + w / 2, y + h / 2, 190, 'rgba(190,255,170,0.55)', 0.8);
  // Constellation: three bells, one moon, four stars — drawn as the clue itself.
  const bells = [[x + 44, y + 52], [x + 92, y + 36], [x + 138, y + 56]];
  const stars4 = [[x + 40, y + 168], [x + 92, y + 188], [x + 146, y + 172], [x + 196, y + 190]];
  ctx.strokeStyle = lit ? 'rgba(255,230,160,0.95)' : 'rgba(190,200,225,0.45)';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  bells.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.lineTo(x + 196, y + 104);
  stars4.forEach(([px, py]) => ctx.lineTo(px, py));
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [px, py] of bells) {
    ctx.fillStyle = lit ? PALETTE.gold : '#8b93a8';
    ctx.beginPath();
    ctx.moveTo(px - 15, py + 13);
    ctx.quadraticCurveTo(px - 13, py - 16, px, py - 18);
    ctx.quadraticCurveTo(px + 13, py - 16, px + 15, py + 13);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px, py + 18, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // The one moon.
  ctx.fillStyle = lit ? PALETTE.moon : '#9aa3b8';
  ctx.beginPath();
  ctx.arc(x + 196, y + 104, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lit ? '#233a63' : '#2c3550';
  ctx.beginPath();
  ctx.arc(x + 208, y + 96, 18, 0, Math.PI * 2);
  ctx.fill();
  for (const [px, py] of stars4) {
    ctx.fillStyle = lit ? '#fff6dd' : '#8b93a8';
    ctx.save();
    ctx.translate(px, py);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 ? 6 : 15;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = lit ? PALETTE.paper : 'rgba(220,228,245,0.55)';
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(lit ? '“Three bells · one moon · four stars”' : 'A chart too faded to read…', x + w / 2, y + h - 14);
}

function paintDesk(ctx, drawerOpen, keyTaken) {
  ctx.fillStyle = '#5d4028';
  ctx.fillRect(120, 430, 252, 18);
  ctx.fillRect(132, 448, 26, 78);
  ctx.fillRect(334, 448, 26, 78);
  ctx.fillStyle = '#6f4c30';
  ctx.fillRect(196, 448, 128, 62);
  ctx.strokeStyle = '#46301f';
  ctx.lineWidth = 4;
  ctx.strokeRect(196, 448, 128, 62);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(260, 479, 7, 0, Math.PI * 2);
  ctx.fill();
  if (drawerOpen && !keyTaken) {
    glow(ctx, 260, 440, 70, 'rgba(255,214,140,0.8)', 0.9);
    // The brass key, waiting in the open drawer.
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(238, 434, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(250, 434);
    ctx.lineTo(292, 434);
    ctx.moveTo(278, 434);
    ctx.lineTo(278, 448);
    ctx.moveTo(292, 434);
    ctx.lineTo(292, 450);
    ctx.stroke();
  }
  // Papers, an inkwell, a candle.
  ctx.fillStyle = '#fff3d6';
  ctx.save();
  ctx.translate(168, 424);
  ctx.rotate(-0.08);
  ctx.fillRect(-34, -8, 68, 14);
  ctx.restore();
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(306, 410, 18, 20);
  glow(ctx, 142, 398, 66, 'rgba(255,180,90,0.75)', 0.85);
  ctx.fillStyle = '#e8dcc4';
  ctx.fillRect(136, 398, 12, 32);
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath();
  ctx.ellipse(142, 390, 6, 11, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintGlobe(ctx, t) {
  const cx = 1086;
  const cy = 404;
  ctx.strokeStyle = '#5d4028';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 52);
  ctx.lineTo(cx, cy + 96);
  ctx.moveTo(cx - 38, cy + 98);
  ctx.lineTo(cx + 38, cy + 98);
  ctx.stroke();
  const spin = Math.sin(t * 0.25) * 8;
  const g = ctx.createRadialGradient(cx - 20, cy - 24, 8, cx, cy, 58);
  g.addColorStop(0, '#7fb6c9');
  g.addColorStop(1, '#2e6f8e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#57a773';
  for (const [dx, dy, w, h] of [[-26 + spin, -18, 34, 22], [8 + spin * 0.6, 12, 40, 26], [-6, 30, 24, 14]]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy + dy, w / 2, h / 2, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 60, -0.4, Math.PI + 0.4);
  ctx.stroke();
}

export function paintObservatory(ctx, t, state) {
  ctx.fillStyle = verticalGradient(ctx, 0, 604, [[0, '#3a2a44'], [0.6, '#4a3350'], [1, '#33243e']]);
  ctx.fillRect(0, 0, 1280, 604);
  // Wall panelling.
  ctx.strokeStyle = 'rgba(20,12,30,0.5)';
  ctx.lineWidth = 3;
  for (let x = 80; x < 1280; x += 160) {
    ctx.strokeRect(x, 40, 120, 390);
  }
  paintStoneFloor(ctx, '#5d4630', '#3d2c1e');
  // Rug.
  ctx.fillStyle = '#7a3049';
  ctx.beginPath();
  ctx.ellipse(640, 548, 330, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(640, 548, 296, 36, 0, 0, Math.PI * 2);
  ctx.stroke();
  paintBookshelves(ctx);
  paintRoundWindow(ctx, t);
  paintStarChart(ctx, t, state.flags.chartRead);
  paintDesk(ctx, state.flags.drawerOpen, state.flags.keyTaken);
  paintTelescope(ctx, t);
  paintGlobe(ctx, t);
  paintArchedDoor(ctx, 1158, 252, 108, 272, state.flags.workshopOpen ? 'WORKSHOP' : 'WORKSHOP 🔒', false);
  // Hanging lamp.
  ctx.strokeStyle = '#2c1e14';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 34);
  ctx.stroke();
  glow(ctx, 640, 58, 120, 'rgba(255,190,100,0.65)', 0.8);
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath();
  ctx.arc(640, 56, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(606, 48);
  ctx.quadraticCurveTo(640, 16, 674, 48);
  ctx.closePath();
  ctx.fill();
}

// ---------- Scene 3: the clockwork workshop ----------

function paintGear(ctx, x, y, r, teeth, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  for (let i = 0; i < teeth; i++) {
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-r * 0.11, -r * 1.14, r * 0.22, r * 0.3);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(20,14,10,0.55)';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillRect(-r * 0.09, -r * 0.62, r * 0.18, r * 0.62);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintDial(ctx, x, y, value, symbol, solved) {
  // Pedestal.
  ctx.fillStyle = '#4c3a2c';
  ctx.fillRect(x - 14, y + 118, 146, 66);
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(x - 24, y + 104, 166, 18);
  // Brass dial ring.
  glow(ctx, x + 59, y + 59, 104, solved ? 'rgba(255,210,110,0.85)' : 'rgba(255,190,100,0.4)', solved ? 0.95 : 0.55);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + 59, y + 59, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.arc(x + 59, y + 59, 50, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillStyle = i === value ? PALETTE.gold : 'rgba(255,240,200,0.5)';
    ctx.beginPath();
    ctx.arc(x + 59 + Math.sin(a) * 42, y + 59 - Math.cos(a) * 42, i === value ? 5 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.paper;
  ctx.font = '800 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(value), x + 59, y + 80);
  // Symbol plaque under the dial: bell, moon, star.
  ctx.fillStyle = 'rgba(16,24,46,0.88)';
  roundedRect(ctx, x + 59 - 52, y + 128, 104, 34, 16);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '800 19px Verdana, sans-serif';
  ctx.fillText(symbol, x + 59, y + 151);
}

function paintLever(ctx, pulled) {
  const bx = 1030;
  const by = 520;
  ctx.fillStyle = '#4c3a2c';
  roundedRect(ctx, bx - 52, by - 26, 104, 52, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  const tipX = pulled ? bx + 74 : bx - 58;
  const tipY = pulled ? by - 66 : by - 168;
  ctx.beginPath();
  ctx.moveTo(bx, by - 10);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  glow(ctx, tipX, tipY, 52, 'rgba(255,120,80,0.7)', 0.8);
  ctx.fillStyle = '#c94f38';
  ctx.beginPath();
  ctx.arc(tipX, tipY, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.arc(tipX - 8, tipY - 8, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(bx, by - 10, 15, 0, Math.PI * 2);
  ctx.fill();
}

function paintFurnace(ctx, t) {
  ctx.fillStyle = '#5a3a34';
  roundedRect(ctx, 1096, 316, 148, 208, 16);
  ctx.fill();
  ctx.fillStyle = '#6e463e';
  for (let y = 336; y < 510; y += 30) ctx.fillRect(1096, y, 148, 5);
  ctx.fillStyle = '#3d2c1e';
  ctx.fillRect(1140, 252, 58, 70);
  // Fire door.
  glow(ctx, 1170, 446, 110, 'rgba(255,140,60,0.8)', 0.9);
  ctx.fillStyle = '#241612';
  ctx.beginPath();
  ctx.moveTo(1122, 500);
  ctx.lineTo(1122, 430);
  ctx.quadraticCurveTo(1170, 392, 1218, 430);
  ctx.lineTo(1218, 500);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    const fx = 1140 + i * 16;
    const fh = 34 + Math.sin(t * 6 + i * 2.1) * 12;
    ctx.fillStyle = i % 2 ? '#ff9d45' : '#f2c14e';
    ctx.beginPath();
    ctx.moveTo(fx - 9, 498);
    ctx.quadraticCurveTo(fx, 498 - fh * 1.7, fx + 9, 498);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#3a241c';
  ctx.fillRect(1114, 494, 112, 10);
}

export function paintWorkshop(ctx, t, state) {
  ctx.fillStyle = verticalGradient(ctx, 0, 604, [[0, '#2e2438'], [0.6, '#3d2c3a'], [1, '#2c2118']]);
  ctx.fillRect(0, 0, 1280, 604);
  // Brick courses.
  ctx.strokeStyle = 'rgba(12,8,16,0.45)';
  ctx.lineWidth = 3;
  for (let y = 44; y < 452; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  paintStoneFloor(ctx, '#4c3a2c', '#2e2118');
  // Sleeping gears across the back wall; they turn once the clock wakes.
  const speed = state.flags.clockAwake ? 0.5 : 0.03;
  paintGear(ctx, 196, 196, 118, 12, t * speed, '#8a6420');
  paintGear(ctx, 356, 128, 74, 10, -t * speed * 1.5 + 0.4, '#a87c2e');
  paintGear(ctx, 1006, 168, 96, 11, -t * speed * 1.2, '#7a5a24');
  paintGear(ctx, 1136, 96, 54, 9, t * speed * 1.8, '#96702c');
  // Pipes along the ceiling with valve wheels.
  ctx.strokeStyle = '#6e5a44';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(0, 52);
  ctx.lineTo(1280, 52);
  ctx.stroke();
  ctx.strokeStyle = '#c94f38';
  ctx.lineWidth = 6;
  for (const vx of [250, 640, 1030]) {
    ctx.beginPath();
    ctx.arc(vx, 86, 22, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + t * (state.flags.clockAwake ? 0.8 : 0);
      ctx.beginPath();
      ctx.moveTo(vx, 86);
      ctx.lineTo(vx + Math.cos(a) * 22, 86 + Math.sin(a) * 22);
      ctx.stroke();
    }
  }
  // The dawn gate, centre back: barred and dark, or open onto morning.
  const gx = 560;
  const gy = 84;
  if (state.flags.gateOpen) {
    const dawn = ctx.createLinearGradient(0, gy, 0, gy + 300);
    dawn.addColorStop(0, '#ffd98a');
    dawn.addColorStop(0.6, '#ffab6b');
    dawn.addColorStop(1, '#e4572e');
    ctx.fillStyle = dawn;
    ctx.beginPath();
    ctx.moveTo(gx, gy + 300);
    ctx.lineTo(gx, gy + 80);
    ctx.quadraticCurveTo(gx + 90, gy - 30, gx + 180, gy + 80);
    ctx.lineTo(gx + 180, gy + 300);
    ctx.closePath();
    ctx.fill();
    glow(ctx, gx + 90, gy + 170, 240, 'rgba(255,190,110,0.9)', 0.95);
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.arc(gx + 90, gy + 196, 42, 0, Math.PI * 2);
    ctx.fill();
    // Open gate leaves swung wide.
    ctx.fillStyle = 'rgba(60,40,26,0.92)';
    ctx.fillRect(gx - 46, gy + 70, 42, 230);
    ctx.fillRect(gx + 184, gy + 70, 42, 230);
  } else {
    ctx.fillStyle = '#1c1626';
    ctx.beginPath();
    ctx.moveTo(gx, gy + 300);
    ctx.lineTo(gx, gy + 80);
    ctx.quadraticCurveTo(gx + 90, gy - 30, gx + 180, gy + 80);
    ctx.lineTo(gx + 180, gy + 300);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5a4a66';
    ctx.lineWidth = 9;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(gx + 24 + i * 33, gy + 44);
      ctx.lineTo(gx + 24 + i * 33, gy + 296);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(gx + 6, gy + 170);
    ctx.lineTo(gx + 174, gy + 170);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(gx, gy + 300);
  ctx.lineTo(gx, gy + 80);
  ctx.quadraticCurveTo(gx + 90, gy - 30, gx + 180, gy + 80);
  ctx.lineTo(gx + 180, gy + 300);
  ctx.stroke();

  paintDial(ctx, 330, 300, state.dials[0], '🔔 BELLS', state.flags.clockAwake);
  paintDial(ctx, 566, 300, state.dials[1], '☾ MOON', state.flags.clockAwake);
  paintDial(ctx, 802, 300, state.dials[2], '★ STARS', state.flags.clockAwake);
  paintLever(ctx, state.flags.clockAwake);
  paintFurnace(ctx, t);
  paintArchedDoor(ctx, 16, 392, 88, 158, null, true);
}

// ---------- Scene 4: the dawn garden ----------

export function paintDawnGarden(ctx, t, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, '#7fb6d9');
  sky.addColorStop(0.45, '#f7c98b');
  sky.addColorStop(0.8, '#ffab6b');
  sky.addColorStop(1, '#ff8f5e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 470);
  // Rising sun with rays.
  glow(ctx, 640, 392, 380, 'rgba(255,220,150,0.95)', 1);
  ctx.save();
  ctx.translate(640, 392);
  ctx.rotate(t * 0.02);
  ctx.fillStyle = 'rgba(255,230,170,0.35)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(70, -13);
    ctx.lineTo(230, 0);
    ctx.lineTo(70, 13);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(640, 392, 66, 0, Math.PI * 2);
  ctx.fill();
  // Clouds lit pink.
  ctx.fillStyle = 'rgba(255,220,210,0.9)';
  for (const [cx, cy, s] of [[220, 110, 1], [1010, 84, 1.25], [820, 170, 0.8], [420, 64, 0.7]]) {
    for (const [dx, dy, r] of [[0, 0, 42], [44, 8, 32], [-46, 10, 30], [8, -18, 30]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Birds heading out for the day.
  ctx.strokeStyle = '#4a3a4e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const bx = 180 + i * 150 + Math.sin(t * 0.5 + i) * 14;
    const by = 140 + (i % 3) * 44 + Math.cos(t * 0.9 + i * 2) * 7;
    const flap = Math.sin(t * 7 + i * 1.8) * 9;
    ctx.beginPath();
    ctx.moveTo(bx - 17, by + flap);
    ctx.quadraticCurveTo(bx - 6, by - 8, bx, by);
    ctx.quadraticCurveTo(bx + 6, by - 8, bx + 17, by + flap);
    ctx.stroke();
  }
  // Hills and the conservatory silhouette.
  ctx.fillStyle = '#5d8a5a';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.quadraticCurveTo(320, 340, 660, 424);
  ctx.quadraticCurveTo(980, 486, 1280, 404);
  ctx.lineTo(1280, 604);
  ctx.lineTo(0, 604);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(38,64,72,0.9)';
  ctx.beginPath();
  ctx.moveTo(52, 452);
  ctx.lineTo(52, 330);
  ctx.quadraticCurveTo(150, 238, 248, 330);
  ctx.lineTo(248, 452);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,170,0.8)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(76 + i * 48, 452);
    ctx.lineTo(76 + i * 48, 316);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(150, 386, 15, 0, Math.PI * 2);
  ctx.fill();
  // Meadow floor.
  ctx.fillStyle = verticalGradient(ctx, 452, 604, [[0, '#6fae63'], [1, '#3f7d4a']]);
  ctx.fillRect(0, 470, 1280, 134);
  // The dawn pond reflecting the sun.
  ctx.fillStyle = '#7fb6c9';
  ctx.beginPath();
  ctx.ellipse(585, 520, 190, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,240,200,0.85)';
  const rand = seededRandom(31);
  for (let i = 0; i < 18; i++) {
    ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(t * 2.2 + i * 1.4));
    ctx.fillRect(470 + rand() * 230, 492 + rand() * 52, 16 + rand() * 26, 4);
  }
  ctx.globalAlpha = 1;
  // Sunflowers and flower drifts.
  paintSunflower(ctx, 268, 492, 1.25, t);
  paintSunflower(ctx, 1058, 500, 1.05, t + 2);
  paintSunflower(ctx, 1146, 522, 0.85, t + 4);
  paintPlantCluster(ctx, 140, 566, 1.3, 61, t);
  paintPlantCluster(ctx, 940, 574, 1.2, 72, t);
  paintPlantCluster(ctx, 420, 588, 1.1, 83, t);
}

function paintSunflower(ctx, x, groundY, scale, t) {
  const sway = Math.sin(t * 0.9 + x) * 6 * scale;
  ctx.strokeStyle = '#2e7d4f';
  ctx.lineWidth = 9 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, groundY);
  ctx.quadraticCurveTo(x + sway * 0.4, groundY - 90 * scale, x + sway, groundY - 168 * scale);
  ctx.stroke();
  paintLeaf(ctx, x, groundY - 70 * scale, 62 * scale, Math.PI + 0.6, PALETTE.leaf);
  paintLeaf(ctx, x, groundY - 104 * scale, 56 * scale, -0.5, PALETTE.leafLight);
  const hx = x + sway;
  const hy = groundY - 186 * scale;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(a);
    ctx.fillStyle = i % 2 ? '#f2a541' : '#f7c65c';
    ctx.beginPath();
    ctx.moveTo(18 * scale, 0);
    ctx.quadraticCurveTo(44 * scale, -13 * scale, 66 * scale, 0);
    ctx.quadraticCurveTo(44 * scale, 13 * scale, 18 * scale, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#6b4632';
  ctx.beginPath();
  ctx.arc(hx, hy, 27 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  const rand = seededRandom(Math.floor(x));
  for (let i = 0; i < 26; i++) {
    const a = rand() * Math.PI * 2;
    const r = rand() * 21 * scale;
    ctx.beginPath();
    ctx.arc(hx + Math.cos(a) * r, hy + Math.sin(a) * r, 2.6 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Paint the named scene's background for this frame. Characters and UI are drawn over it. */
export function paintScene(ctx, sceneId, t, state) {
  if (sceneId === 'conservatory') paintConservatory(ctx, t, state);
  else if (sceneId === 'observatory') paintObservatory(ctx, t, state);
  else if (sceneId === 'workshop') paintWorkshop(ctx, t, state);
  else paintDawnGarden(ctx, t, state);
}
