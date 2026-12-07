// config.js — every fixed number and line of text in the game: the canvas size,
// the scene layout, the three hotspots, the items and the dialogue script.
// Nothing here touches the DOM; it is data the other modules read.

export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 560;
export const WALK_SPEED = 170; // pixels per second
export const SEED = 20261206;

// Where Mara starts, and how far she may walk.
export const WALK = { minX: 90, maxX: 1190 };

// The three hotspots the screenshots must show. Each has a painted anchor on
// the canvas (x, y, radius), a label for the hover cursor, and the action the
// world runs when Mara reaches it.
export const HOTSPOTS = {
  lamp: {
    id: 'lamp',
    label: 'The lighthouse lamp',
    x: 1010, y: 300, r: 90,
    standX: 1010, standY: GROUND_Y,
  },
  bram: {
    id: 'bram',
    label: 'Talk to Old Bram',
    x: 330, y: 470, r: 70,
    standX: 400, standY: GROUND_Y,
  },
  chest: {
    id: 'chest',
    label: 'The locked sea chest',
    x: 610, y: 520, r: 62,
    standX: 610, standY: GROUND_Y,
  },
};

// Items. Mara starts with two in her inventory strip, as the bounty asks.
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', glyph: '🗝', blurb: 'Heavy, salt-stained, fits the sea chest.' },
  tinderbox: { id: 'tinderbox', name: 'Tinderbox', glyph: '✦', blurb: 'Flint, steel and dry char cloth.' },
  wick: { id: 'wick', name: 'Spare Wick', glyph: '➰', blurb: 'A fresh wick, still smelling of tar.' },
};

// What Bram says. He remembers what Mara has already done: each line is
// picked by the milestones she has reached, so the same click answers
// differently as the night goes on.
export const BRAM_LINES = {
  first: [
    ['Bram', 'Mara! The lamp is dark and the ships are out there. The wick burned down to nothing.'],
    ['Bram', 'The spare wick is in the sea chest by the cottage. That brass key on your belt opens it.'],
    ['Mara', 'And then? The lamp needs more than a wick.'],
    ['Bram', 'Fit the wick, then strike your tinderbox. I will watch the light from here, like always.'],
  ],
  afterChest: [
    ['Bram', 'You have the wick. Good hands, Mara. Now fit it to the lamp before the storm turns.'],
  ],
  afterWick: [
    ['Bram', 'The wick is in. One spark, Mara. One spark and the sea can see us again.'],
  ],
  lit: [
    ['Bram', 'There she is. Thirty years I kept that light, and tonight it is yours.'],
    ['Mara', 'It was never mine alone, Bram. It was ours.'],
  ],
  reminder: [
    ['Bram', 'The chest, Mara. The key, the wick, the spark — in that order.'],
  ],
};

export const INTRO_LINES = [
  ['Mara', 'The lamp is dark. Somewhere out in the storm, ships are looking for a light that is not there.'],
  ['Mara', 'Old Bram is waiting by the cottage. The sea chest by the door holds the spare wick — if I can open it.'],
];

export const NARRATION = {
  needTalk: 'The lamp is dry and wickless. Bram will know what it needs — talk to him first.',
  needWick: 'The lamp needs a wick first. The sea chest by the cottage holds one.',
  wickFitted: 'The fresh wick sits in the lamp, waiting for a spark.',
  chestLocked: 'Locked fast. The brass key on my belt should fit.',
  chestOpen: 'The chest swings open. Inside, wrapped in oilcloth: a spare wick.',
  lampLit: 'The lamp catches — and the beam sweeps out over the black sea.',
  alreadyLit: 'The light is burning steady. The ships can see us now.',
  nothingHere: 'Nothing more to do here.',
};

// Shot scripts: ?shot=1..4 drives the game to a fixed, readable state for
// screenshots. Each step is [action, argument]: walk to an x, click a
// hotspot, use an item on a hotspot, or wait.
export const SHOTS = {
  1: { lines: INTRO_LINES, steps: [] },
  2: { lines: BRAM_LINES.first, steps: [['walk', 400], ['click', 'bram']] },
  3: { lines: [['Mara', 'The chest swings open. Inside, wrapped in oilcloth: a spare wick.']], steps: [['walk', 610], ['use', 'key', 'chest']] },
  4: { lines: [['Mara', 'The lamp catches — and the beam sweeps out over the black sea.']], steps: [['walk', 400], ['click', 'bram'], ['walk', 610], ['use', 'key', 'chest'], ['walk', 1010], ['use', 'wick', 'lamp'], ['use', 'tinderbox', 'lamp']] },
};
