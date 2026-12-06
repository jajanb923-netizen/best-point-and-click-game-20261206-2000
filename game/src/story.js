// story.js — the whole adventure as data: four painted rooms, their hotspots, the objects
// Mira can carry, and every line anyone says. The puzzle chain is told by the story itself:
// a thirsty moonflower, the fireflies its bloom gathers, a star chart only firefly light can
// read, and the three clock dials that chart numbers. Nothing is solved by combining
// everything with everything; each step is the obvious next kindness.

export const ITEMS = {
  lantern: { name: 'Storm lantern', short: 'Lantern', blurb: 'Warm, stubborn, and older than the conservatory roof.' },
  notebook: { name: 'Field notebook', short: 'Notebook', blurb: 'Every clue Mira earns gets written down here. Press H to re-read it.' },
  can: { name: 'Copper watering can', short: 'Watering can', blurb: 'Empty, for now. The fountain is right there.' },
  canFull: { name: 'Can of fountain water', short: 'Full can', blurb: 'Moonlit water, sloshing gently. Something thirsty is waiting.' },
  jar: { name: 'Empty glass jar', short: 'Glass jar', blurb: 'A jam jar, washed clean. It hums faintly near flowers.' },
  jarFull: { name: 'Jar of fireflies', short: 'Fireflies', blurb: 'A pocketful of slow green stars. Perfect reading light.' },
  key: { name: 'Brass workshop key', short: 'Brass key', blurb: 'Heavy, warm, and stamped with a tiny gear.' },
  pollen: { name: 'Moonflower pollen', short: 'Pollen', blurb: 'Gold dust that smells of rain. Bram will know what it is for.' },
};

// Each hotspot: where it is (x, y, w, h on the 1280x604 scene), where Mira stands to use it,
// and the label the cursor shows. `verb` is what the cursor promises: Look, Talk, Take, Use, Go.
export const SCENES = {
  conservatory: {
    title: 'The Midnight Conservatory',
    objective: 'Objective: find out why the great clock-flower has stopped.',
    hotspots: [
      { id: 'fountain', label: 'Moonlit fountain', verb: 'Use', x: 52, y: 300, w: 238, h: 196, standX: 300, standY: 540 },
      { id: 'moonflower', label: 'Great clock-flower', verb: 'Look', x: 512, y: 96, w: 256, h: 360, standX: 520, standY: 548 },
      { id: 'bram', label: 'Bram, the gardener', verb: 'Talk', x: 828, y: 268, w: 128, h: 252, standX: 800, standY: 548 },
      { id: 'bench', label: 'Bench with a jam jar', verb: 'Take', x: 964, y: 420, w: 196, h: 104, standX: 1010, standY: 556 },
      { id: 'cat', label: 'Pip the cat', verb: 'Talk', x: 1006, y: 372, w: 96, h: 62, standX: 1010, standY: 556 },
      { id: 'notice', label: 'Notice board', verb: 'Look', x: 330, y: 250, w: 118, h: 128, standX: 392, standY: 532 },
      { id: 'canSpot', label: 'Copper watering can', verb: 'Take', x: 402, y: 468, w: 92, h: 66, standX: 440, standY: 552 },
      { id: 'doorObservatory', label: 'Door to the observatory', verb: 'Go', x: 1162, y: 238, w: 104, h: 286, standX: 1148, standY: 552 },
    ],
  },
  observatory: {
    title: 'The Observatory Library',
    objective: 'Objective: read what the stars wrote down.',
    hotspots: [
      { id: 'telescope', label: 'Brass telescope', verb: 'Look', x: 470, y: 150, w: 330, h: 300, standX: 560, standY: 548 },
      { id: 'starchart', label: 'Star chart', verb: 'Look', x: 856, y: 150, w: 238, h: 218, standX: 950, standY: 540 },
      { id: 'desk', label: 'Desk with a drawer', verb: 'Use', x: 120, y: 386, w: 252, h: 140, standX: 300, standY: 552 },
      { id: 'shelves', label: 'Towering bookshelves', verb: 'Look', x: 24, y: 92, w: 300, h: 300, standX: 210, standY: 540 },
      { id: 'globe', label: 'Spinning globe', verb: 'Use', x: 1026, y: 330, w: 116, h: 170, standX: 1040, standY: 552 },
      { id: 'doorConservatory', label: 'Back to the conservatory', verb: 'Go', x: 14, y: 400, w: 86, h: 150, standX: 120, standY: 556 },
      { id: 'doorWorkshop', label: 'Locked workshop door', verb: 'Go', x: 1158, y: 252, w: 108, h: 272, standX: 1136, standY: 552 },
    ],
  },
  workshop: {
    title: 'The Clockwork Workshop',
    objective: 'Objective: set the three dials the way the star chart sang.',
    hotspots: [
      { id: 'dial1', label: 'First bell dial', verb: 'Use', x: 330, y: 300, w: 118, h: 118, standX: 392, standY: 548 },
      { id: 'dial2', label: 'Moon dial', verb: 'Use', x: 566, y: 300, w: 118, h: 118, standX: 628, standY: 548 },
      { id: 'dial3', label: 'Star dial', verb: 'Use', x: 802, y: 300, w: 118, h: 118, standX: 864, standY: 548 },
      { id: 'lever', label: 'Great brass lever', verb: 'Use', x: 978, y: 330, w: 104, h: 190, standX: 960, standY: 552 },
      { id: 'gears', label: 'Sleeping gears', verb: 'Look', x: 120, y: 120, w: 300, h: 260, standX: 280, standY: 544 },
      { id: 'furnace', label: 'Banked furnace', verb: 'Look', x: 1086, y: 300, w: 160, h: 224, standX: 1060, standY: 556 },
      { id: 'doorBack', label: 'Back to the observatory', verb: 'Go', x: 16, y: 392, w: 88, h: 158, standX: 128, standY: 556 },
      { id: 'gate', label: 'Gate to the dawn garden', verb: 'Go', x: 560, y: 84, w: 180, h: 196, standX: 650, standY: 540 },
    ],
  },
  dawn: {
    title: 'The Dawn Garden',
    objective: 'Objective: watch the sun come up. You earned it.',
    hotspots: [
      { id: 'bramDawn', label: 'Bram, at sunrise', verb: 'Talk', x: 806, y: 262, w: 128, h: 258, standX: 776, standY: 548 },
      { id: 'sunflower', label: 'First sunflower', verb: 'Look', x: 196, y: 210, w: 150, h: 280, standX: 320, standY: 548 },
      { id: 'pond', label: 'Dawn pond', verb: 'Look', x: 420, y: 440, w: 330, h: 110, standX: 580, standY: 556 },
      { id: 'catDawn', label: 'Pip, victorious', verb: 'Talk', x: 660, y: 446, w: 104, h: 66, standX: 700, standY: 556 },
    ],
  },
};

export const LINES = {
  intro: [
    ['Mira', 'Midnight, and the great clock-flower has stopped. No bloom, no bells, no dawn.'],
    ['Mira', 'Right. Lantern lit, notebook open. Let us ask the gardener what broke.'],
  ],
  bramFirst: [
    ['Bram', 'Evening, Mira. Or is it morning? Hard to tell, with the flower asleep.'],
    ['Mira', 'What happened to the clock-flower, Bram?'],
    ['Bram', 'Thirst, mostly. She only blooms for fountain water, carried by hand.'],
    ['Bram', 'And my knees have filed a formal complaint about the carrying.'],
  ],
  bramAgain: [
    ['Bram', 'Fountain water, in the copper can, poured slow over her roots. That is the whole recipe.'],
  ],
  bramAfterBloom: [
    ['Bram', 'Look at her. You remembered the slow pour. She remembers kindness, that one.'],
    ['Bram', 'Her fireflies can read the old star chart, if you ask them nicely. In a jar.'],
  ],
  bramAfterChart: [
    ['Bram', 'Three bells, one moon, four stars. The workshop dials have waited years to hear that.'],
  ],
  cat: [
    ['Pip', 'Mrrp.'],
    ['Mira', 'Supervising, as always. Carry on, Pip.'],
  ],
  catAfterBloom: [
    ['Pip', 'Mrrrow!'],
    ['Mira', 'Yes, I saw the fireflies too. We are both very impressed with me.'],
  ],
};

export const CHOICES = {
  bram: [
    { id: 'askFlower', text: '“Why has the clock-flower stopped?”' },
    { id: 'askCat', text: '“Has Pip been helping?”' },
    { id: 'promise', text: '“I will get the dawn back. Promise.”' },
    { id: 'leave', text: '“Back to work, then.”' },
  ],
};

export const EXAMINE = {
  notice: '“CONSERVATORY RULES: 1. Water the flower. 2. Mind the cat. 3. Dawn is not optional.”',
  moonflowerDry: 'A bud the size of a carriage clock, shut tight. Its roots are bone dry.',
  moonflowerWet: 'It blooms like a slow sunrise, and every firefly in the glasshouse comes to look.',
  fountain: 'Moonlight, caught in a stone bowl. The water is cold and faintly musical.',
  shelves: 'Botany, astronomy, and one shelf labelled simply “OOPS”. Mira does not touch that one.',
  telescope: 'Through the eyepiece: one very smug moon, and stars arranged like a sentence.',
  globe: 'Mira spins the globe. It stops, as always, on the conservatory. Rude, but fair.',
  gears: 'Gears the size of cartwheels, asleep mid-tooth. They are waiting for a number.',
  furnace: 'Banked coals, breathing slow. The workshop is warm as a held hand.',
  sunflower: 'The first sunflower of the day, turning its face up like it invented morning.',
  pond: 'The pond holds the whole sky, upside down, and does not spill a drop.',
};
