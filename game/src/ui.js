// ui.js — everything the player reads: the objective ribbon, hotspot labels that promise a
// verb, the dialogue ribbon with its choices, and the inventory strip along the bottom where
// every carried object is drawn as its own little painting. Text is big and high-contrast so
// the game reads at a glance, even shrunk into a contact sheet.

import { FONTS, PALETTE, STAGE } from './config.js';
import { ITEMS } from './story.js';

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

/** Top ribbon: game title on the left, current objective on the right. */
export function paintObjectiveRibbon(ctx, objective) {
  ctx.fillStyle = 'rgba(13,20,40,0.88)';
  ctx.fillRect(0, 0, STAGE.width, 54);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, 54, STAGE.width, 3);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.paper;
  ctx.font = '800 24px Georgia, serif';
  ctx.fillText('🌙 Mira & the Midnight Conservatory', 22, 37);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe1a0';
  ctx.font = FONTS.objective;
  ctx.fillText(objective, STAGE.width - 22, 37);
}

/** A glowing outline + verb label over a hotspot the cursor (or Tab key) is considering. */
export function paintHotspotHighlight(ctx, hotspot, t, pinned = false) {
  const pulse = 0.65 + 0.35 * Math.sin(t * 4);
  ctx.save();
  ctx.strokeStyle = `rgba(255,214,120,${pulse})`;
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 8]);
  ctx.lineDashOffset = -t * 30;
  roundedRect(ctx, hotspot.x, hotspot.y, hotspot.w, hotspot.h, 18);
  ctx.stroke();
  ctx.setLineDash([]);
  // Sparkles at the corners say "this answers back".
  ctx.fillStyle = '#ffe9b0';
  for (const [cx, cy] of [[hotspot.x, hotspot.y], [hotspot.x + hotspot.w, hotspot.y], [hotspot.x, hotspot.y + hotspot.h], [hotspot.x + hotspot.w, hotspot.y + hotspot.h]]) {
    const r = 6 + Math.sin(t * 5 + cx) * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 1.8);
    ctx.lineTo(cx + r * 0.55, cy - r * 0.55);
    ctx.lineTo(cx + r * 1.8, cy);
    ctx.lineTo(cx + r * 0.55, cy + r * 0.55);
    ctx.lineTo(cx, cy + r * 1.8);
    ctx.lineTo(cx - r * 0.55, cy + r * 0.55);
    ctx.lineTo(cx - r * 1.8, cy);
    ctx.lineTo(cx - r * 0.55, cy - r * 0.55);
    ctx.closePath();
    ctx.fill();
  }
  paintHotspotLabel(ctx, hotspot, pinned);
  ctx.restore();
}

/** The verb + name pill floating over a hotspot, e.g. "💬 Talk to Bram, the gardener". */
export function paintHotspotLabel(ctx, hotspot, pinned = false) {
  const icons = { Look: '👁', Talk: '💬', Take: '✋', Use: '⚙', Go: '➜' };
  const text = `${icons[hotspot.verb] || '•'} ${hotspot.verb}: ${hotspot.label}`;
  ctx.font = FONTS.hotspot;
  const w = ctx.measureText(text).width + 36;
  const cx = Math.max(w / 2 + 8, Math.min(STAGE.width - w / 2 - 8, hotspot.x + hotspot.w / 2));
  const y = Math.max(66, hotspot.y - 52);
  ctx.fillStyle = pinned ? 'rgba(90,52,18,0.95)' : 'rgba(13,20,40,0.94)';
  roundedRect(ctx, cx - w / 2, y, w, 42, 21);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  roundedRect(ctx, cx - w / 2, y, w, 42, 21);
  ctx.stroke();
  ctx.fillStyle = PALETTE.paper;
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, y + 29);
}

/** Where the dialogue box sits: slim for a line, taller only as choices need. */
export function dialogueBoxY(choiceCount) {
  if (!choiceCount) return 500;
  return 596 - (104 + choiceCount * 30);
}

/** Dialogue ribbon over the foot of the scene: speaker name, line, and click-to-continue. */
export function paintDialogue(ctx, dialogue, t) {
  if (!dialogue) return;
  const { speaker, text, choices } = dialogue;
  const boxY = dialogueBoxY(choices ? choices.length : 0);
  const boxH = 596 - boxY;
  ctx.fillStyle = 'rgba(13,20,40,0.93)';
  roundedRect(ctx, 90, boxY, 1100, boxH, 20);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  roundedRect(ctx, 90, boxY, 1100, boxH, 20);
  ctx.stroke();
  // Speaker tag.
  const tagColors = { Mira: '#1f7a7d', Bram: '#2e7d4f', Pip: '#e07b39' };
  ctx.font = FONTS.speaker;
  const tagW = ctx.measureText(speaker.toUpperCase()).width + 34;
  ctx.fillStyle = tagColors[speaker] || '#5b4385';
  roundedRect(ctx, 118, boxY - 18, tagW, 36, 18);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.fillText(speaker.toUpperCase(), 118 + tagW / 2, boxY + 7);
  ctx.font = FONTS.dialogue;
  ctx.fillStyle = PALETTE.paper;
  ctx.textAlign = 'left';
  const lines = wrapText(ctx, text, 1030);
  lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, 126, boxY + 46 + i * 34));
  if (choices) {
    choices.forEach((choice, i) => {
      const cy = boxY + 92 + i * 30;
      const hovered = dialogue.hoverChoice === i;
      ctx.fillStyle = hovered ? 'rgba(242,193,78,0.28)' : 'rgba(255,243,214,0.08)';
      roundedRect(ctx, 126, cy - 23, 1028, 29, 14);
      ctx.fill();
      ctx.font = '700 21px Georgia, serif';
      ctx.fillStyle = hovered ? '#ffe1a0' : PALETTE.paper;
      ctx.fillText(`${i + 1}.  ${choice.text}`, 146, cy);
    });
  } else {
    const blink = 0.45 + 0.55 * Math.abs(Math.sin(t * 2.6));
    ctx.globalAlpha = blink;
    ctx.font = '700 17px Verdana, sans-serif';
    ctx.fillStyle = '#ffe1a0';
    ctx.textAlign = 'right';
    ctx.fillText('click / Space ▸', 1158, boxY + boxH - 16);
    ctx.globalAlpha = 1;
  }
}

/** One inventory object, painted small: lantern, notebook, can, jar, key, pollen. */
export function paintItemIcon(ctx, itemId, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (itemId === 'lantern') {
    const glass = ctx.createRadialGradient(0, 2, 2, 0, 2, 24);
    glass.addColorStop(0, '#fff3d6');
    glass.addColorStop(1, '#ff9d45');
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.roundRect(-15, -16, 30, 38, 7);
    ctx.fill();
    ctx.strokeStyle = '#2c2118';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-15, -16, 30, 38, 7);
    ctx.stroke();
    ctx.fillStyle = '#2c2118';
    ctx.fillRect(-17, -22, 34, 8);
    ctx.fillRect(-17, 20, 34, 7);
    ctx.beginPath();
    ctx.arc(0, -22, 10, Math.PI, 0);
    ctx.stroke();
  } else if (itemId === 'notebook') {
    ctx.fillStyle = '#7a3049';
    ctx.beginPath();
    ctx.roundRect(-20, -26, 40, 52, 5);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(-13, -20, 29, 40);
    ctx.strokeStyle = 'rgba(90,70,50,0.7)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-8, -12 + i * 9);
      ctx.lineTo(11, -12 + i * 9);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.gold;
    ctx.font = '16px serif';
    ctx.textAlign = 'center';
    ctx.fillText('☾', 1, 18);
  } else if (itemId === 'can' || itemId === 'canFull') {
    ctx.fillStyle = '#b87333';
    ctx.beginPath();
    ctx.moveTo(-20, 24);
    ctx.lineTo(-15, -14);
    ctx.lineTo(16, -14);
    ctx.lineTo(21, 24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#9a5c28';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, -15, 15, Math.PI, 0);
    ctx.stroke();
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(18, -6);
    ctx.lineTo(42, -24);
    ctx.stroke();
    ctx.fillStyle = '#9a5c28';
    ctx.beginPath();
    ctx.ellipse(45, -26, 9, 6, -0.6, 0, Math.PI * 2);
    ctx.fill();
    if (itemId === 'canFull') {
      ctx.fillStyle = '#7fc4e8';
      ctx.beginPath();
      ctx.ellipse(0, -13, 15, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(48, -14, 4, 0, Math.PI * 2);
      ctx.arc(52, -4, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (itemId === 'jar' || itemId === 'jarFull') {
    ctx.fillStyle = itemId === 'jarFull' ? 'rgba(220,255,190,0.85)' : 'rgba(200,235,230,0.5)';
    ctx.beginPath();
    ctx.roundRect(-17, -14, 34, 42, 8);
    ctx.fill();
    ctx.strokeStyle = '#eafff5';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-17, -14, 34, 42, 8);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-19, -24, 38, 11);
    if (itemId === 'jarFull') {
      ctx.fillStyle = '#fff6a0';
      for (const [dx, dy] of [[-8, 2], [7, -4], [0, 14], [10, 16], [-10, 18]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 4.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (itemId === 'key') {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(-18, 0, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(38, 0);
    ctx.moveTo(24, 0);
    ctx.lineTo(24, 15);
    ctx.moveTo(38, 0);
    ctx.lineTo(38, 18);
    ctx.stroke();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.arc(-24, -9, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'pollen') {
    ctx.fillStyle = '#8a5a34';
    ctx.beginPath();
    ctx.moveTo(-16, 26);
    ctx.quadraticCurveTo(-24, -6, -8, -18);
    ctx.lineTo(10, -18);
    ctx.quadraticCurveTo(24, -4, 16, 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.ellipse(1, -18, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    for (const [dx, dy] of [[-8, -30], [6, -36], [14, -26]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Bottom strip: carried objects in brass-rimmed slots, the selected one lifted and lit. */
export function paintInventoryStrip(ctx, inventory, selectedItem, hoverItem, t) {
  const top = STAGE.inventoryTop;
  ctx.fillStyle = 'rgba(13,20,40,0.96)';
  ctx.fillRect(0, top, STAGE.width, STAGE.height - top);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, top, STAGE.width, 3);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe1a0';
  ctx.font = '800 18px Verdana, sans-serif';
  ctx.fillText('🎒 INVENTORY', 22, top + 34);
  ctx.font = '600 15px Verdana, sans-serif';
  ctx.fillStyle = 'rgba(255,243,214,0.75)';
  ctx.fillText('click an object, then a hotspot', 22, top + 58);
  ctx.fillText('Tab: hotspots · H: hint · M: music', 22, top + 80);

  const slotW = 118;
  const startX = 300;
  inventory.forEach((itemId, i) => {
    const x = startX + i * (slotW + 14);
    const selected = itemId === selectedItem;
    const hovered = itemId === hoverItem;
    const lift = selected ? -8 : hovered ? -4 : 0;
    if (selected) {
      const g = ctx.createRadialGradient(x + slotW / 2, top + 52, 4, x + slotW / 2, top + 52, 86);
      g.addColorStop(0, 'rgba(255,214,120,0.55)');
      g.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 30, top - 30, slotW + 60, 150);
    }
    ctx.fillStyle = selected ? '#3d2c14' : '#1c2947';
    roundedRect(ctx, x, top + 12 + lift, slotW, 92, 14);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : 'rgba(201,151,63,0.65)';
    ctx.lineWidth = selected ? 4 : 2.5;
    roundedRect(ctx, x, top + 12 + lift, slotW, 92, 14);
    ctx.stroke();
    paintItemIcon(ctx, itemId, x + slotW / 2, top + 48 + lift, 0.92);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = FONTS.inventory;
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[itemId].short, x + slotW / 2, top + 96 + lift);
  });
  // Empty slots hint there is more to find.
  for (let i = inventory.length; i < 6; i++) {
    const x = startX + i * (slotW + 14);
    if (x + slotW > STAGE.width - 16) break;
    ctx.strokeStyle = 'rgba(255,243,214,0.18)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 7]);
    roundedRect(ctx, x, top + 12, slotW, 92, 14);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (selectedItem) {
    ctx.textAlign = 'right';
    ctx.font = '700 18px Georgia, serif';
    ctx.fillStyle = '#ffe1a0';
    const pulse = 0.7 + 0.3 * Math.sin(t * 4);
    ctx.globalAlpha = pulse;
    ctx.fillText(`Using: ${ITEMS[selectedItem].name} → click a hotspot`, STAGE.width - 22, top + 34);
    ctx.globalAlpha = 1;
  }
}

/** Small toast for pickups and solved steps, e.g. "+ Jar of fireflies". */
export function paintToast(ctx, toast) {
  if (!toast) return;
  ctx.font = '800 23px Verdana, sans-serif';
  const w = ctx.measureText(toast).width + 52;
  const x = (STAGE.width - w) / 2;
  ctx.fillStyle = 'rgba(24,60,38,0.95)';
  roundedRect(ctx, x, 68, w, 48, 24);
  ctx.fill();
  ctx.strokeStyle = '#9fe8a8';
  ctx.lineWidth = 3;
  roundedRect(ctx, x, 68, w, 48, 24);
  ctx.stroke();
  ctx.fillStyle = '#eaffea';
  ctx.textAlign = 'center';
  ctx.fillText(toast, STAGE.width / 2, 100);
}

/** The ending card over the dawn garden, once Bram has had his say. */
export function paintEndingCard(ctx, stats) {
  ctx.fillStyle = 'rgba(13,20,40,0.55)';
  ctx.fillRect(0, 54, STAGE.width, STAGE.sceneHeight - 54);
  ctx.fillStyle = 'rgba(255,248,232,0.97)';
  roundedRect(ctx, 340, 150, 600, 330, 24);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 5;
  roundedRect(ctx, 340, 150, 600, 330, 24);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7a4a12';
  ctx.font = FONTS.title;
  ctx.fillText('☀ The Dawn Is Back ☀', 640, 216);
  ctx.font = '600 22px Georgia, serif';
  ctx.fillStyle = '#4a3a28';
  const lines = [
    'The clock-flower blooms, the bells ring,',
    'and the conservatory exhales morning.',
    '',
    `Puzzles solved: ${stats.solved} of 5 · Hotspots explored: ${stats.explored}`,
    stats.promised ? 'Bram remembers your promise. So does Pip.' : 'Bram is already planning tomorrow’s watering.',
    '',
    'Click anywhere to keep wandering the garden,',
    'or press R to play the night again.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 262 + i * 31));
}
