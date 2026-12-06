// characters.js — Mira, Bram and Pip, drawn to read by silhouette at a glance: Mira's teal
// coat and red scarf, Bram's tall green coat and straw hat, Pip's orange tail. Walking swings
// their legs and bobs their coats; Mira's storm lantern throws a real pool of light.

import { PALETTE } from './config.js';

function shadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(6,10,20,0.38)';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, w, w * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Mira: bob hair, teal coat, red scarf, satchel, and the lantern she never puts down. */
export function paintMira(ctx, x, groundY, scale, facing, walkPhase, t) {
  const bob = walkPhase ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(t * 1.8) * 1.6;
  const swing = walkPhase ? Math.sin(walkPhase) * 17 : 0;
  shadow(ctx, x, groundY, 40 * scale);
  ctx.save();
  ctx.translate(x, groundY - bob * scale);
  ctx.scale(facing * scale, scale);
  // Legs and boots.
  ctx.strokeStyle = '#33415e';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -64);
  ctx.lineTo(-6 + swing, -8);
  ctx.moveTo(8, -64);
  ctx.lineTo(10 - swing, -8);
  ctx.stroke();
  ctx.fillStyle = '#46301f';
  ctx.beginPath();
  ctx.ellipse(-2 + swing, -6, 14, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(14 - swing, -6, 14, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Teal coat with a flared skirt and brass buttons.
  const coat = ctx.createLinearGradient(0, -168, 0, -52);
  coat.addColorStop(0, '#2a9d8f');
  coat.addColorStop(1, '#17616b');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-24, -164);
  ctx.quadraticCurveTo(0, -176, 26, -164);
  ctx.quadraticCurveTo(34, -104, 40, -56);
  ctx.quadraticCurveTo(0, -42, -38, -56);
  ctx.quadraticCurveTo(-32, -106, -24, -164);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(8,40,46,0.6)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  for (const y of [-146, -122, -98]) {
    ctx.beginPath();
    ctx.arc(9, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Satchel strap and bag.
  ctx.strokeStyle = '#6b4632';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-20, -158);
  ctx.lineTo(24, -88);
  ctx.stroke();
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath();
  ctx.roundRect(10, -96, 34, 30, 7);
  ctx.fill();
  ctx.fillStyle = '#6b4632';
  ctx.fillRect(10, -96, 34, 10);
  // Back arm.
  ctx.strokeStyle = '#17616b';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-20, -152);
  ctx.quadraticCurveTo(-36, -116, -28 + swing * 0.5, -88);
  ctx.stroke();
  // Head: dark bob behind, warm face in front, fringe and side panels over it.
  ctx.fillStyle = '#33231d';
  ctx.beginPath();
  ctx.roundRect(-29, -226, 62, 76, 28);
  ctx.fill();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(3, -190, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#33231d';
  ctx.beginPath();
  ctx.arc(3, -198, 27, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(16, -206, 3, -204);
  ctx.quadraticCurveTo(-12, -206, -24, -198);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-28, -204, 11, 48, 5);
  ctx.roundRect(21, -204, 11, 48, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(21, -208, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a16';
  ctx.beginPath();
  ctx.arc(6, -190, 3.6, 0, Math.PI * 2);
  ctx.arc(19, -190, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a85f3d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(13, -178, 8, 0.3, Math.PI * 0.75);
  ctx.stroke();
  ctx.fillStyle = 'rgba(228,87,46,0.45)';
  ctx.beginPath();
  ctx.arc(22, -180, 6, 0, Math.PI * 2);
  ctx.fill();
  // Red scarf, tails fluttering behind her.
  ctx.fillStyle = PALETTE.rose;
  ctx.beginPath();
  ctx.ellipse(0, -164, 24, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  const flutter = Math.sin(t * 3.2) * 5 + (walkPhase ? 8 : 0);
  ctx.beginPath();
  ctx.moveTo(-16, -162);
  ctx.quadraticCurveTo(-44 - flutter, -146, -52 - flutter, -112);
  ctx.quadraticCurveTo(-34, -118, -24, -104);
  ctx.quadraticCurveTo(-22, -134, -6, -154);
  ctx.closePath();
  ctx.fill();
  // Front arm holding the lantern out ahead of her.
  ctx.strokeStyle = '#1f7a7d';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(20, -150);
  ctx.quadraticCurveTo(44, -128, 52, -104);
  ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(53, -102, 8, 0, Math.PI * 2);
  ctx.fill();
  paintLantern(ctx, 58, -100, t);
  ctx.restore();
  // Lantern light over the scene, in world space.
  const lx = x + facing * 58 * scale;
  const ly = groundY - 78 * scale - bob * scale;
  const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 190 * scale);
  g.addColorStop(0, 'rgba(255,205,120,0.5)');
  g.addColorStop(1, 'rgba(255,205,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(lx - 200 * scale, ly - 200 * scale, 400 * scale, 400 * scale);
}

function paintLantern(ctx, x, y, t) {
  const sway = Math.sin(t * 2.4) * 0.07;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.strokeStyle = '#3a2c20';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 4, 11, Math.PI, 0);
  ctx.stroke();
  const glass = ctx.createRadialGradient(0, 26, 2, 0, 26, 24);
  glass.addColorStop(0, '#fff3d6');
  glass.addColorStop(0.55, '#ffcf7a');
  glass.addColorStop(1, '#ff9d45');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.roundRect(-15, 8, 30, 38, 7);
  ctx.fill();
  ctx.strokeStyle = '#3a2c20';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-15, 8, 30, 38, 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-15, 27);
  ctx.lineTo(15, 27);
  ctx.moveTo(0, 8);
  ctx.lineTo(0, 46);
  ctx.stroke();
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(-17, 2, 34, 8);
  ctx.fillRect(-17, 44, 34, 7);
  ctx.restore();
}

/** Bram: tall, green-coated, straw-hatted, with a beard like a friendly hedge. */
export function paintBram(ctx, x, groundY, scale, t, holdingCan) {
  const breathe = Math.sin(t * 1.4) * 2;
  shadow(ctx, x, groundY, 44 * scale);
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#3d4a38';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -78);
  ctx.lineTo(-14, -10);
  ctx.moveTo(14, -78);
  ctx.lineTo(20, -10);
  ctx.stroke();
  ctx.fillStyle = '#33241a';
  ctx.beginPath();
  ctx.ellipse(-10, -7, 16, 8, 0, 0, Math.PI * 2);
  ctx.ellipse(24, -7, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  const coat = ctx.createLinearGradient(0, -196, 0, -64);
  coat.addColorStop(0, '#4a7d4f');
  coat.addColorStop(1, '#2c5535');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-30, -192 + breathe);
  ctx.quadraticCurveTo(0, -206 + breathe, 32, -192 + breathe);
  ctx.quadraticCurveTo(40, -120, 44, -68);
  ctx.quadraticCurveTo(0, -54, -42, -68);
  ctx.quadraticCurveTo(-38, -124, -30, -192 + breathe);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(16,40,22,0.6)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Apron pockets with seed packets.
  ctx.fillStyle = '#cbb98a';
  ctx.beginPath();
  ctx.roundRect(-26, -116, 24, 30, 5);
  ctx.roundRect(6, -116, 24, 30, 5);
  ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.fillRect(-20, -124, 12, 14);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(12, -124, 12, 14);
  // Arms: one on his hip, one holding his own can or resting.
  ctx.strokeStyle = '#35603d';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(-28, -182 + breathe);
  ctx.quadraticCurveTo(-54, -140, -36, -106);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(30, -182 + breathe);
  ctx.quadraticCurveTo(54, -146, 48, -108);
  ctx.stroke();
  ctx.fillStyle = '#d99e6a';
  ctx.beginPath();
  ctx.arc(-35, -104, 9, 0, Math.PI * 2);
  ctx.arc(48, -106, 9, 0, Math.PI * 2);
  ctx.fill();
  if (holdingCan) {
    ctx.save();
    ctx.translate(52, -58);
    ctx.scale(0.82, 0.82);
    ctx.fillStyle = '#8a97a3';
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.lineTo(-18, -40);
    ctx.lineTo(20, -40);
    ctx.lineTo(26, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6e7c88';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(22, -30);
    ctx.lineTo(54, -50);
    ctx.stroke();
    ctx.restore();
  }
  // Head, beard, kind eyes under a straw hat.
  ctx.fillStyle = '#d99e6a';
  ctx.beginPath();
  ctx.arc(0, -224 + breathe, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(-24, -216 + breathe);
  ctx.quadraticCurveTo(-26, -168 + breathe, 0, -158 + breathe);
  ctx.quadraticCurveTo(26, -168 + breathe, 24, -216 + breathe);
  ctx.quadraticCurveTo(10, -200 + breathe, 0, -202 + breathe);
  ctx.quadraticCurveTo(-12, -200 + breathe, -24, -216 + breathe);
  ctx.fill();
  ctx.fillStyle = '#241a16';
  ctx.beginPath();
  ctx.arc(-10, -228 + breathe, 3.6, 0, Math.PI * 2);
  ctx.arc(11, -228 + breathe, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8e2d4';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-18, -238 + breathe);
  ctx.lineTo(-3, -240 + breathe);
  ctx.moveTo(4, -240 + breathe);
  ctx.lineTo(19, -238 + breathe);
  ctx.stroke();
  ctx.fillStyle = '#e8c97a';
  ctx.beginPath();
  ctx.ellipse(0, -248 + breathe, 52, 13, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -250 + breathe, 30, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2e7d4f';
  ctx.fillRect(-30, -254 + breathe, 60, 9);
  ctx.restore();
}

/** Pip the cat: orange, striped, tail up, in charge of the whole conservatory. */
export function paintCat(ctx, x, groundY, scale, t, sitting = true) {
  shadow(ctx, x, groundY, 34 * scale);
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  const tailWave = Math.sin(t * 2.2) * 8;
  ctx.strokeStyle = '#e07b39';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-30, -18);
  ctx.quadraticCurveTo(-56, -44, -48 + tailWave, -84);
  ctx.stroke();
  ctx.strokeStyle = '#b85a24';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-52 + tailWave * 0.7, -66);
  ctx.lineTo(-42 + tailWave * 0.7, -62);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#ef8f4a';
  ctx.beginPath();
  ctx.ellipse(0, -26, 38, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.ellipse(14, -16, 20, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c96a2e';
  ctx.lineWidth = 5;
  for (const dx of [-20, -6, 8]) {
    ctx.beginPath();
    ctx.moveTo(dx, -50);
    ctx.quadraticCurveTo(dx + 4, -36, dx, -24);
    ctx.stroke();
  }
  // Paws.
  ctx.fillStyle = '#ef8f4a';
  ctx.beginPath();
  ctx.ellipse(24, -5, 13, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(-16, -5, 13, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head with ears, green eyes, whiskers.
  const hy = sitting ? -64 : -58;
  ctx.fillStyle = '#ef8f4a';
  ctx.beginPath();
  ctx.moveTo(8, hy - 14);
  ctx.lineTo(12, hy - 38);
  ctx.lineTo(28, hy - 20);
  ctx.moveTo(40, hy - 20);
  ctx.lineTo(54, hy - 38);
  ctx.lineTo(56, hy - 12);
  ctx.fill();
  ctx.fillStyle = '#f2b8c6';
  ctx.beginPath();
  ctx.moveTo(15, hy - 19);
  ctx.lineTo(17, hy - 31);
  ctx.lineTo(24, hy - 20);
  ctx.moveTo(45, hy - 20);
  ctx.lineTo(51, hy - 31);
  ctx.lineTo(52, hy - 17);
  ctx.fill();
  ctx.fillStyle = '#ef8f4a';
  ctx.beginPath();
  ctx.arc(32, hy, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.ellipse(38, hy + 10, 15, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  const blink = Math.sin(t * 0.9) > 0.985;
  ctx.fillStyle = '#2e7d4f';
  if (!blink) {
    ctx.beginPath();
    ctx.ellipse(24, hy - 4, 4.6, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(44, hy - 4, 4.6, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14261a';
    ctx.beginPath();
    ctx.ellipse(24, hy - 4, 1.8, 4.6, 0, 0, Math.PI * 2);
    ctx.ellipse(44, hy - 4, 1.8, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#c94f6e';
  ctx.beginPath();
  ctx.moveTo(34, hy + 6);
  ctx.lineTo(42, hy + 6);
  ctx.lineTo(38, hy + 11);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  for (const dy of [-2, 3, 8]) {
    ctx.beginPath();
    ctx.moveTo(48, hy + dy);
    ctx.lineTo(74, hy + dy - 3);
    ctx.moveTo(28, hy + dy);
    ctx.lineTo(4, hy + dy - 3);
    ctx.stroke();
  }
  ctx.restore();
}
