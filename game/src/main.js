// main.js — the engine that ties the adventure together: click-to-walk with a pending
// hotspot action, hover labels that answer at once, a dialogue queue with choices, the
// inventory strip, keyboard play (arrows, Tab, Enter, H), and the render loop that paints
// scene, characters and UI every frame. Screenshot mode (?shot=…) stages a real moment
// from shots.js and holds it still.

import { FLOOR, STAGE, WALK_SPEED, clamp } from './config.js';
import { SCENES, LINES } from './story.js';
import { paintScene } from './paint.js';
import { paintBram, paintCat, paintMira } from './characters.js';
import {
  dialogueBoxY, paintDialogue, paintEndingCard, paintHotspotHighlight, paintHotspotLabel,
  paintInventoryStrip, paintObjectiveRibbon, paintToast,
} from './ui.js';
import { chooseDialogue, createState, examineItem, hintFor, interact, objectiveFor } from './puzzles.js';
import { stageShot } from './shots.js';
import { MusicBox } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const music = new MusicBox();

let state = createState();
let mira = { x: 430, y: 556, facing: 1, walkPhase: 0, target: null, pendingHotspot: null };
let dialogue = null; // { speaker, text, choices?, hoverChoice? }
let dialogueQueue = [];
let pendingChoices = null;
let selectedItem = null;
let hoverHotspot = null;
let hoverItem = null;
let toast = null;
let toastUntil = 0;
let showEnding = false;
let endingArmed = false;
let pinnedLabels = [];
let frozenTime = null;

if (shotName) {
  const staged = stageShot(shotName);
  state = staged.state;
  mira = { x: staged.miraX, y: staged.miraY, facing: staged.facing, walkPhase: 0, target: null, pendingHotspot: null };
  dialogue = staged.dialogue;
  pinnedLabels = staged.pinnedLabels;
  toast = staged.toast;
  toastUntil = Infinity;
  frozenTime = 2.4;
} else {
  queueLines(LINES.intro);
}

function queueLines(lines, choices = null) {
  dialogueQueue.push(...lines);
  if (choices) pendingChoices = choices;
  if (!dialogue) advanceDialogue();
}

function advanceDialogue() {
  if (dialogueQueue.length) {
    const [speaker, text] = dialogueQueue.shift();
    dialogue = { speaker, text };
    statusEl.textContent = `${speaker}: ${text}`;
  } else if (pendingChoices) {
    dialogue = { speaker: 'Mira', text: 'What shall I ask Bram?', choices: pendingChoices, hoverChoice: -1 };
    pendingChoices = null;
  } else {
    dialogue = null;
    if (endingArmed) {
      endingArmed = false;
      showEnding = true;
    }
  }
}

function applyEvent(event) {
  if (!event) return;
  if (event.toast) {
    toast = event.toast;
    toastUntil = performance.now() / 1000 + 3.2;
  }
  if (event.chime === 'big') music.chime(true);
  else if (event.chime === 'small') music.chime(false);
  else if (event.chime === 'thunk') music.thunk();
  if (event.goto) {
    state.scene = event.goto;
    mira.x = event.goto === 'conservatory' ? 1080 : 170;
    mira.y = 556;
    mira.facing = event.goto === 'conservatory' ? -1 : 1;
    mira.target = null;
    hoverHotspot = null;
  }
  if (event.ending) endingArmed = true;
  if (event.lines) queueLines(event.lines, event.choices || null);
}

function sceneHotspots() {
  return SCENES[state.scene].hotspots;
}

function hotspotAt(x, y) {
  const list = sceneHotspots();
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function inventoryItemAt(x, y) {
  if (y < STAGE.inventoryTop) return null;
  const slotW = 118;
  const startX = 300;
  for (let i = 0; i < state.inventory.length; i++) {
    const sx = startX + i * (slotW + 14);
    if (x >= sx && x <= sx + slotW && y >= STAGE.inventoryTop + 4 && y <= STAGE.inventoryTop + 112) {
      return state.inventory[i];
    }
  }
  return null;
}

function walkTo(x, y, hotspot = null) {
  mira.target = { x: clamp(x, 60, 1220), y: clamp(y, FLOOR.top + 44, FLOOR.bottom - 6) };
  mira.pendingHotspot = hotspot;
  if (Math.abs(mira.target.x - mira.x) > 4) mira.facing = mira.target.x > mira.x ? 1 : -1;
}

function useHotspot(hotspot) {
  const item = selectedItem;
  selectedItem = null;
  applyEvent(interact(state, hotspot.id, item));
}

function onSceneClick(x, y) {
  music.start();
  if (showEnding) {
    showEnding = false;
    return;
  }
  if (dialogue) {
    if (dialogue.choices) {
      const boxY = dialogueBoxY(dialogue.choices.length);
      dialogue.choices.forEach((choice, i) => {
        const cy = boxY + 92 + i * 30;
        if (x >= 126 && x <= 1154 && y >= cy - 23 && y <= cy + 6) {
          dialogue = null;
          applyEvent(chooseDialogue(state, choice.id));
        }
      });
      return;
    }
    advanceDialogue();
    return;
  }
  const itemId = inventoryItemAt(x, y);
  if (itemId) {
    if (itemId === 'notebook') {
      queueLines([['Mira', hintFor(state)]]);
      return;
    }
    if (selectedItem === itemId) {
      selectedItem = null;
      applyEvent(examineItem(itemId));
    } else {
      selectedItem = itemId;
      music.chime(false);
    }
    return;
  }
  if (y >= STAGE.inventoryTop) return;
  const hotspot = hotspotAt(x, y);
  if (hotspot) {
    const near = Math.abs(mira.x - hotspot.standX) < 26 && Math.abs(mira.y - hotspot.standY) < 30;
    if (near) useHotspot(hotspot);
    else walkTo(hotspot.standX, hotspot.standY, hotspot);
  } else {
    walkTo(x, Math.max(y, FLOOR.top + 60));
  }
}

function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / STAGE.width, rect.height / STAGE.height);
  const offsetX = (rect.width - STAGE.width * scale) / 2;
  const offsetY = (rect.height - STAGE.height * scale) / 2;
  return {
    x: (event.clientX - rect.left - offsetX) / scale,
    y: (event.clientY - rect.top - offsetY) / scale,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toStage(event);
  hoverItem = inventoryItemAt(x, y);
  hoverHotspot = dialogue || y >= STAGE.inventoryTop ? null : hotspotAt(x, y);
  if (dialogue && dialogue.choices) {
    const boxY = dialogueBoxY(dialogue.choices.length);
    dialogue.hoverChoice = -1;
    dialogue.choices.forEach((choice, i) => {
      const cy = boxY + 92 + i * 30;
      if (x >= 126 && x <= 1154 && y >= cy - 23 && y <= cy + 6) dialogue.hoverChoice = i;
    });
  }
  canvas.style.cursor = hoverHotspot || hoverItem || dialogue ? 'pointer' : 'crosshair';
});

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toStage(event);
  if (event.button === 2) {
    const itemId = inventoryItemAt(x, y);
    if (itemId) applyEvent(examineItem(itemId));
    return;
  }
  onSceneClick(x, y);
});
canvas.addEventListener('contextmenu', (event) => event.preventDefault());

const keys = new Set();
window.addEventListener('keydown', (event) => {
  music.start();
  const key = event.key.toLowerCase();
  if (key === 'tab') {
    event.preventDefault();
    const list = sceneHotspots();
    const index = hoverHotspot ? list.indexOf(hoverHotspot) : -1;
    hoverHotspot = list[(index + 1) % list.length];
    statusEl.textContent = `${hoverHotspot.verb}: ${hoverHotspot.label}`;
    return;
  }
  if (dialogue && dialogue.choices && ['1', '2', '3', '4'].includes(key)) {
    const choice = dialogue.choices[Number(key) - 1];
    if (choice) {
      dialogue = null;
      applyEvent(chooseDialogue(state, choice.id));
    }
    return;
  }
  if (key === ' ' || key === 'enter') {
    event.preventDefault();
    if (dialogue && !dialogue.choices) advanceDialogue();
    else if (!dialogue && hoverHotspot) walkTo(hoverHotspot.standX, hoverHotspot.standY, hoverHotspot);
    return;
  }
  if (key === 'h' && !dialogue) queueLines([['Mira', hintFor(state)]]);
  if (key === 'm') queueLines([['Mira', music.toggleMute() ? 'Music off. The fireflies hum instead.' : 'Music on. A waltz for watering.']]);
  if (key === 'r' && (showEnding || state.scene === 'dawn')) restartNight();
  if (key === 'escape') {
    selectedItem = null;
    if (dialogue && !dialogue.choices) advanceDialogue();
  }
  keys.add(key);
});
window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));

function restartNight() {
  state = createState();
  mira = { x: 430, y: 556, facing: 1, walkPhase: 0, target: null, pendingHotspot: null };
  dialogue = null;
  dialogueQueue = [];
  pendingChoices = null;
  selectedItem = null;
  showEnding = false;
  queueLines(LINES.intro);
}

function update(dt) {
  if (frozenTime !== null) return;
  // Arrow keys walk Mira directly and cancel any pending errand.
  let dx = 0;
  let dy = 0;
  if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
  if (keys.has('arrowright') || keys.has('d')) dx += 1;
  if (keys.has('arrowup') || keys.has('w')) dy -= 1;
  if (keys.has('arrowdown') || keys.has('s')) dy += 1;
  if ((dx || dy) && !dialogue) {
    mira.target = null;
    mira.pendingHotspot = null;
    mira.x = clamp(mira.x + dx * WALK_SPEED * dt, 60, 1220);
    mira.y = clamp(mira.y + dy * WALK_SPEED * 0.55 * dt, FLOOR.top + 44, FLOOR.bottom - 6);
    if (dx) mira.facing = dx;
    mira.walkPhase += dt * 11;
    return;
  }
  if (mira.target && !dialogue) {
    const tx = mira.target.x - mira.x;
    const ty = mira.target.y - mira.y;
    const dist = Math.hypot(tx, ty);
    const step = WALK_SPEED * dt;
    if (dist <= step) {
      mira.x = mira.target.x;
      mira.y = mira.target.y;
      mira.target = null;
      mira.walkPhase = 0;
      if (mira.pendingHotspot) {
        const hotspot = mira.pendingHotspot;
        mira.pendingHotspot = null;
        useHotspot(hotspot);
      }
    } else {
      mira.x += (tx / dist) * step;
      mira.y += (ty / dist) * step;
      mira.facing = tx >= 0 ? 1 : -1;
      mira.walkPhase += dt * 11;
    }
  } else {
    mira.walkPhase = 0;
  }
}

function miraScale() {
  return 0.84 + ((mira.y - FLOOR.top) / (FLOOR.bottom - FLOOR.top)) * 0.26;
}

function paintCharacters(t) {
  const drawBram = () => {
    if (state.scene === 'conservatory') paintBram(ctx, 892, 552, 0.94, t, false);
    if (state.scene === 'dawn') paintBram(ctx, 870, 556, 0.96, t, true);
  };
  const bramY = state.scene === 'dawn' ? 556 : 552;
  const bramHere = state.scene === 'conservatory' || state.scene === 'dawn';
  if (bramHere && bramY < mira.y) drawBram();
  paintMira(ctx, mira.x, mira.y, miraScale(), mira.facing, mira.walkPhase, t);
  if (bramHere && bramY >= mira.y) drawBram();
  if (state.scene === 'conservatory') paintCat(ctx, 1022, 442, 0.82, t);
  if (state.scene === 'dawn') paintCat(ctx, 706, 548, 0.95, t);
  if (state.scene === 'observatory') paintCat(ctx, 196, 430, 0.7, t);
}

function render(nowMs) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.round(rect.width * dpr);
  const height = Math.round(rect.height * dpr);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const scale = Math.min(width / STAGE.width, height / STAGE.height);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0a1020';
  ctx.fillRect(0, 0, width, height);
  ctx.setTransform(scale, 0, 0, scale, (width - STAGE.width * scale) / 2, (height - STAGE.height * scale) / 2);

  const t = frozenTime !== null ? frozenTime : nowMs / 1000;
  paintScene(ctx, state.scene, t, state);
  paintCharacters(t);

  // Pinned labels (screenshot moments) plus the live hover highlight.
  for (const id of pinnedLabels) {
    const hotspot = sceneHotspots().find((h) => h.id === id);
    if (hotspot) paintHotspotLabel(ctx, hotspot, true);
  }
  if (hoverHotspot && !dialogue) paintHotspotHighlight(ctx, hoverHotspot, t);

  paintObjectiveRibbon(ctx, objectiveFor(state));
  if (toast && nowMs / 1000 < toastUntil) paintToast(ctx, toast);
  paintDialogue(ctx, dialogue, t);
  paintInventoryStrip(ctx, state.inventory, selectedItem, hoverItem, t);
  if (showEnding) {
    paintEndingCard(ctx, {
      solved: Math.min(5, state.solved),
      explored: state.explored.size,
      promised: state.flags.promised,
    });
  }
}

let lastMs = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastMs) / 1000);
  lastMs = nowMs;
  update(dt);
  render(nowMs);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
