// shots.js — the four screenshot scenes behind ?shot=cover|observatory|workshop|dawn.
// Each one puts the real game into a real mid-adventure moment (same state, same painters,
// same UI the player sees), so the frame is what playing actually looks like: painted scene,
// character, three labelled hotspots, a dialogue line, and the inventory strip.

import { createState } from './puzzles.js';

/**
 * Build the staged moment: { state, miraX, miraY, facing, dialogue, pinnedLabels, toast }.
 * pinnedLabels are hotspot ids whose verb labels stay up, the way hovering shows them.
 */
export function stageShot(name) {
  const state = createState();
  if (name === 'observatory') {
    state.scene = 'observatory';
    state.inventory = ['lantern', 'notebook', 'jarFull', 'key'];
    Object.assign(state.flags, {
      bramMet: true, canTaken: true, bloomed: true, jarTaken: true, jarFull: true,
      drawerOpen: true, keyTaken: true, chartRead: true,
    });
    return {
      state, miraX: 700, miraY: 556, facing: 1,
      dialogue: { speaker: 'Mira', text: '“Three bells, one moon, four stars.” That is a number wearing a poem: 3, 1, 4.' },
      pinnedLabels: ['telescope', 'starchart', 'desk'],
      toast: null,
    };
  }
  if (name === 'workshop') {
    state.scene = 'workshop';
    state.inventory = ['lantern', 'notebook', 'jarFull', 'key'];
    state.dials = [3, 1, 4];
    Object.assign(state.flags, {
      bramMet: true, bloomed: true, jarFull: true, chartRead: true,
      keyTaken: true, workshopOpen: true, clockAwake: true, gateOpen: true,
    });
    return {
      state, miraX: 748, miraY: 560, facing: 1,
      dialogue: { speaker: 'Mira', text: 'Three bells, one moon, four stars — the bells are ringing and the dawn gate is open!' },
      pinnedLabels: ['dial1', 'lever', 'gate'],
      toast: null,
    };
  }
  if (name === 'dawn') {
    state.scene = 'dawn';
    state.inventory = ['lantern', 'notebook', 'can', 'jarFull'];
    Object.assign(state.flags, {
      bramMet: true, promised: true, bloomed: true, jarFull: true,
      chartRead: true, clockAwake: true, gateOpen: true,
    });
    state.solved = 5;
    return {
      state, miraX: 560, miraY: 562, facing: 1,
      dialogue: {
        speaker: 'Bram',
        text: 'You promised me a dawn, Mira. And here it is, delivered on time.',
        choices: [
          { id: 'tea', text: '“Tea first. Then we talk about the oops shelf.”' },
          { id: 'tomorrow', text: '“Same time tomorrow, Bram?”' },
        ],
        hoverChoice: 1,
      },
      pinnedLabels: ['bramDawn', 'sunflower', 'catDawn'],
      toast: null,
    };
  }
  // Cover: the conservatory at the moment of the bloom — Bram mid-sentence, fireflies up,
  // three hotspots labelled, three objects carried.
  state.inventory = ['lantern', 'notebook', 'can'];
  Object.assign(state.flags, { bramMet: true, promised: true, canTaken: true, bloomed: true });
  return {
    state, miraX: 500, miraY: 562, facing: 1,
    dialogue: { speaker: 'Bram', text: 'There she goes! The clock-flower blooms — now her fireflies can read the star chart.' },
    pinnedLabels: ['fountain', 'moonflower', 'bram'],
    toast: null,
  };
}
