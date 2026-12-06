// puzzles.js — the adventure's brain: state, the five-step puzzle chain, and what every
// hotspot says or does. Bram and Pip remember what Mira did (flags), so later dialogue
// answers earlier kindness. Each solution is the story's obvious next step:
// fountain water -> moonflower bloom -> fireflies -> star chart -> dials 3-1-4 -> dawn.

import { CHOICES, EXAMINE, ITEMS, LINES } from './story.js';

export function createState() {
  return {
    scene: 'conservatory',
    inventory: ['lantern', 'notebook'],
    dials: [0, 0, 0],
    flags: {
      bramMet: false, promised: false, askedCat: false,
      canTaken: false, canFull: false, bloomed: false,
      jarTaken: false, jarFull: false, drawerOpen: false, keyTaken: false,
      workshopOpen: false, chartRead: false, clockAwake: false, gateOpen: false,
      dawnTalked: false, ended: false,
    },
    explored: new Set(),
    solved: 0,
  };
}

function give(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}
function take(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
}
function swap(state, from, to) {
  take(state, from);
  give(state, to);
}
function say(speaker, text) {
  return { lines: [[speaker, text]] };
}

/** The objective ribbon always names the current step of the chain. */
export function objectiveFor(state) {
  const f = state.flags;
  if (state.scene === 'dawn') return 'Objective: watch the sun come up. You earned it.';
  if (!f.bramMet) return 'Objective: ask Bram why the clock-flower stopped.';
  if (!f.bloomed && !f.canTaken) return 'Objective: take the copper watering can.';
  if (!f.bloomed && !f.canFull) return 'Objective: fill the can at the fountain.';
  if (!f.bloomed) return 'Objective: water the great clock-flower, slowly.';
  if (!f.jarFull && !f.jarTaken) return 'Objective: find something to carry fireflies in.';
  if (!f.jarFull) return 'Objective: catch fireflies at the blooming flower.';
  if (!f.chartRead) return 'Objective: read the star chart by firefly light.';
  if (!f.workshopOpen && !f.keyTaken) return 'Objective: find the workshop key.';
  if (!f.workshopOpen) return 'Objective: unlock the workshop door.';
  if (!f.clockAwake) return 'Objective: set the dials — bells, moon, stars.';
  if (!f.gateOpen) return 'Objective: pull the great lever.';
  return 'Objective: walk through the dawn gate.';
}

/** H re-reads the notebook: a hint for exactly the step Mira is on. */
export function hintFor(state) {
  const f = state.flags;
  if (!f.bramMet) return 'Notebook: “Start by asking the gardener. Bram knows every root here.”';
  if (!f.canTaken) return 'Notebook: “Copper can, by the flower bed. Bram’s knees have retired.”';
  if (!f.canFull && !f.bloomed) return 'Notebook: “Fill the can at the fountain — click the can, then the fountain.”';
  if (!f.bloomed) return 'Notebook: “Pour fountain water slow over the clock-flower’s roots.”';
  if (!f.jarTaken) return 'Notebook: “A jam jar on the bench. Fireflies love a clean jar.”';
  if (!f.jarFull) return 'Notebook: “Use the jar on the blooming flower to gather fireflies.”';
  if (!f.chartRead) return 'Notebook: “The observatory star chart needs firefly light, not lantern light.”';
  if (!f.keyTaken) return 'Notebook: “Check the observatory desk drawer. Keys live in drawers.”';
  if (!f.workshopOpen) return 'Notebook: “Brass key, workshop door, east side of the observatory.”';
  if (!f.clockAwake) return 'Notebook: “Three bells, one moon, four stars — dials to 3, 1, 4. Click a dial to turn it.”';
  if (!f.gateOpen) return 'Notebook: “Dials set? Then the big red lever. Obviously.”';
  return 'Notebook: “Dawn. Walk into it.”';
}

/**
 * Use a hotspot (optionally with a selected inventory item). Returns an event for the engine:
 * { lines, choices, toast, chime: 'small'|'big'|'thunk', goto, ending }.
 */
export function interact(state, hotspotId, selectedItem) {
  const f = state.flags;
  state.explored.add(`${state.scene}:${hotspotId}`);
  const withItem = (itemId) => selectedItem === itemId;

  switch (hotspotId) {
    case 'bram': {
      if (!f.bramMet) {
        f.bramMet = true;
        return { lines: LINES.bramFirst, choices: CHOICES.bram, choiceFor: 'bram' };
      }
      if (f.chartRead) return { lines: LINES.bramAfterChart, choices: CHOICES.bram, choiceFor: 'bram' };
      if (f.bloomed) return { lines: LINES.bramAfterBloom, choices: CHOICES.bram, choiceFor: 'bram' };
      return { lines: LINES.bramAgain, choices: CHOICES.bram, choiceFor: 'bram' };
    }
    case 'cat':
      return { lines: f.bloomed ? LINES.catAfterBloom : LINES.cat };
    case 'notice':
      return say('Mira', EXAMINE.notice);
    case 'canSpot': {
      if (f.canTaken) return say('Mira', 'The flower bed keeps the can’s footprint, like a tiny copper ghost.');
      f.canTaken = true;
      give(state, 'can');
      return {
        lines: [['Mira', 'One copper watering can, slightly dented, entirely heroic.']],
        toast: '+ Copper watering can', chime: 'small',
      };
    }
    case 'fountain': {
      if (withItem('can') || (state.inventory.includes('can') && !f.canFull)) {
        f.canFull = true;
        swap(state, 'can', 'canFull');
        return {
          lines: [['Mira', 'Filled to the brim with moonlit water. The stone frog approves.']],
          toast: '💧 Can filled at the fountain', chime: 'small',
        };
      }
      if (f.canFull) return say('Mira', 'The can is already full. The flower is waiting, and so is dawn.');
      return say('Mira', EXAMINE.fountain);
    }
    case 'moonflower': {
      if (withItem('jar') || (state.inventory.includes('jar') && f.bloomed && !f.jarFull)) {
        if (!f.bloomed) return say('Mira', 'No fireflies yet. They only come for a bloom.');
        f.jarFull = true;
        swap(state, 'jar', 'jarFull');
        state.solved += 1;
        return {
          lines: [
            ['Mira', 'Come on, little stars. One evening in a jar, then freedom.'],
            ['Mira', 'Got them. A pocketful of slow green light.'],
          ],
          toast: '✨ Jar of fireflies', chime: 'big',
        };
      }
      if (withItem('canFull') || (state.inventory.includes('canFull') && !f.bloomed)) {
        f.bloomed = true;
        f.canFull = false;
        swap(state, 'canFull', 'can');
        give(state, 'pollen');
        state.solved += 1;
        return {
          lines: [
            ['Mira', 'Slowly now… over the roots, the way Bram said.'],
            ['Bram', 'There she goes! Look at that bloom, Mira!'],
            ['Mira', 'And every firefly in the glasshouse has come to see it.'],
          ],
          toast: '🌸 The clock-flower blooms!', chime: 'big',
        };
      }
      if (withItem('can')) return say('Mira', 'An empty can helps nobody. Fountain first.');
      return say('Mira', f.bloomed ? EXAMINE.moonflowerWet : EXAMINE.moonflowerDry);
    }
    case 'bench': {
      if (!f.jarTaken) {
        f.jarTaken = true;
        give(state, 'jar');
        return {
          lines: [['Mira', 'A clean jam jar. Perfect for borrowing light.']],
          toast: '+ Glass jar', chime: 'small',
        };
      }
      return say('Mira', 'A good bench. Pip has claimed it in perpetuity.');
    }
    case 'doorObservatory':
      return { goto: 'observatory', lines: [['Mira', 'The observatory. Smells of paper, brass and far away.']] };
    case 'doorConservatory':
      return { goto: 'conservatory' };
    case 'doorBack':
      return { goto: 'observatory' };
    case 'shelves':
      return say('Mira', EXAMINE.shelves);
    case 'telescope':
      return {
        lines: [
          ['Mira', EXAMINE.telescope],
          ['Mira', f.chartRead ? 'Three bells, one moon, four stars. Still true.' : 'The chart on the wall must name that sentence. If only I could read it.'],
        ],
      };
    case 'globe':
      return say('Mira', EXAMINE.globe);
    case 'desk': {
      if (!f.drawerOpen) {
        f.drawerOpen = true;
        return {
          lines: [['Mira', 'The drawer sticks… then gives, with a wooden sigh.']],
          toast: 'Drawer opened', chime: 'small',
        };
      }
      if (!f.keyTaken) {
        f.keyTaken = true;
        give(state, 'key');
        return {
          lines: [['Mira', 'A brass key stamped with a tiny gear. Workshop, surely.']],
          toast: '+ Brass workshop key', chime: 'small',
        };
      }
      return say('Mira', 'Pencils, string, and a label that says “DO NOT LABEL”.');
    }
    case 'starchart': {
      if (f.chartRead) return say('Mira', '“Three bells, one moon, four stars.” Written in the notebook, underlined twice.');
      if (withItem('jarFull') || state.inventory.includes('jarFull')) {
        f.chartRead = true;
        state.solved += 1;
        return {
          lines: [
            ['Mira', 'Firefly light on old ink… there. The chart wakes up.'],
            ['Mira', '“Three bells, one moon, four stars.” That is a number wearing a poem. 3, 1, 4.'],
          ],
          toast: '★ Star chart read: 3 · 1 · 4', chime: 'big',
        };
      }
      return {
        lines: [
          ['Mira', 'Too faded for lantern light. The ink wants a softer, greener glow.'],
          ['Mira', 'Bram said the flower’s fireflies can read it.'],
        ],
      };
    }
    case 'doorWorkshop': {
      if (f.workshopOpen) return { goto: 'workshop' };
      if (withItem('key') || state.inventory.includes('key')) {
        f.workshopOpen = true;
        state.solved += 1;
        return {
          goto: 'workshop',
          lines: [['Mira', 'The brass key turns like it has been waiting politely for years.']],
          toast: '🔓 Workshop unlocked', chime: 'big',
        };
      }
      return {
        lines: [['Mira', 'Locked, with a gear-shaped keyhole. The key must live somewhere sensible. A drawer, perhaps.']],
        chime: 'thunk',
      };
    }
    case 'dial1':
    case 'dial2':
    case 'dial3': {
      const index = Number(hotspotId.slice(-1)) - 1;
      if (f.clockAwake) return say('Mira', 'Set, locked, and humming. Best not to fiddle.');
      state.dials[index] = (state.dials[index] + 1) % 10;
      const names = ['bells', 'moon', 'stars'];
      const match = state.dials.join('-') === '3-1-4';
      return {
        lines: [['Mira', `${names[index]} dial: ${state.dials[index]}.${match ? ' All three sing in tune — now the lever!' : ''}`]],
        toast: `Dials: ${state.dials.join(' · ')}`,
        chime: match ? 'big' : 'small',
      };
    }
    case 'lever': {
      if (f.clockAwake) return say('Mira', 'Already pulled. The gears are doing the rest.');
      if (state.dials.join('-') !== '3-1-4') {
        return {
          lines: [
            ['Mira', 'The lever refuses, with a deep metallic grumble.'],
            ['Mira', f.chartRead ? 'Bells, moon, stars: 3, 1, 4. Set the dials first.' : 'The dials want a number I have not earned yet.'],
          ],
          chime: 'thunk',
        };
      }
      f.clockAwake = true;
      f.gateOpen = true;
      state.solved += 1;
      return {
        lines: [
          ['Mira', 'Three… one… four. And — pull!'],
          ['Bram', 'Bells! Mira, do you hear that? The whole roof is ringing!'],
          ['Mira', 'The dawn gate is open. Bram, Pip — morning is this way.'],
        ],
        toast: '🔔 The clock wakes! Dawn gate open!', chime: 'big',
      };
    }
    case 'gears':
      return say('Mira', f.clockAwake ? 'Awake and turning, tooth over tooth, like a slow round of applause.' : EXAMINE.gears);
    case 'furnace':
      return say('Mira', EXAMINE.furnace);
    case 'gate': {
      if (!f.gateOpen) return { lines: [['Mira', 'Barred, and dark beyond. Dawn is on the other side of a number.']], chime: 'thunk' };
      return { goto: 'dawn', lines: [['Mira', 'Oh. Oh, look at that.']] };
    }
    case 'bramDawn': {
      if (!f.dawnTalked) {
        f.dawnTalked = true;
        const memory = f.promised
          ? 'You promised me a dawn, Mira. And here it is, delivered on time.'
          : f.askedCat
            ? 'Pip supervised, you watered, I worried. A perfect team.'
            : 'You watered, you read the stars, you pulled the lever. Fine work.';
        return {
          lines: [
            ['Bram', memory],
            ['Mira', 'Same time tomorrow, Bram?'],
            ['Bram', 'The flower and I will be here. Bring the can.'],
          ],
          ending: true,
        };
      }
      return { lines: [['Bram', 'Tea first. Then we talk about the oops shelf.']], ending: true };
    }
    case 'catDawn':
      return { lines: [['Pip', 'Mrrrow.'], ['Mira', 'Yes. We did that. Mostly you.']] };
    case 'sunflower':
      return say('Mira', EXAMINE.sunflower);
    case 'pond':
      return say('Mira', EXAMINE.pond);
    default:
      return say('Mira', 'Hmm. Nothing answers, but it answers politely.');
  }
}

/** A dialogue choice with Bram; he remembers promises and cat questions at dawn. */
export function chooseDialogue(state, choiceId) {
  const f = state.flags;
  if (choiceId === 'askFlower') {
    return {
      lines: [
        ['Bram', 'She blooms for fountain water, carried by hand and poured slow.'],
        ['Bram', 'Then her fireflies read the star chart, and the chart numbers the workshop dials.'],
        ['Mira', 'Water, fireflies, stars, gears. A perfectly normal evening.'],
      ],
    };
  }
  if (choiceId === 'askCat') {
    f.askedCat = true;
    return {
      lines: [
        ['Bram', 'Pip supervises. It is a full-time post and she is excellent at it.'],
        ['Pip', 'Mrrp.'],
      ],
    };
  }
  if (choiceId === 'promise') {
    f.promised = true;
    return {
      lines: [
        ['Bram', 'Then I shall hold you to it, and put the kettle on for sunrise.'],
        ['Mira', 'Deal. Dawn, delivered.'],
      ],
    };
  }
  return { lines: [['Bram', 'Mind the roots, and mind Pip. In that order.']] };
}

/** Examining an inventory object (right-click, or click it twice). */
export function examineItem(itemId) {
  return say('Mira', `${ITEMS[itemId].name}. ${ITEMS[itemId].blurb}`);
}
