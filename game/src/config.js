// Configuration tuning constants for THE LANTERN KEEPER point-and-click adventure game.
export const FIELD = { width: 960, height: 540 };

export const STEP = 1 / 60;

export const WALK_SPEED = 150;

export const ARRIVE_DIST = 10;

export const PLAYER = { radius: 16, startX: 480, startY: 430 };

export const ITEMS = {
  oilcan: { id: 'oilcan', label: 'Oil Can', color: '#c98a2e', blurb: 'A dented brass oil can, still half full.' },
  fish: { id: 'fish', label: 'Smoked Fish', color: '#d8b48f', blurb: 'A smoked herring. Somebody will want this.' },
  key: { id: 'key', label: 'Brass Key', color: '#e8c15a', blurb: "A small brass key, warm from a gull's beak." },
  flint: { id: 'flint', label: 'Flint Striker', color: '#9aa3b2', blurb: 'Flint and steel. One good strike makes a spark.' }
};

export const SCORE = { fish: 50, key: 50, flint: 100, fill: 100, light: 300 };

export const SCENES = ['cottage', 'lamp'];

export const HOTSPOTS = {
  cottage: [
    { id: 'chest', label: 'Sea Chest', x: 205, y: 380, r: 58, verb: 'Open' },
    { id: 'gull', label: 'Captain Beak', x: 770, y: 210, r: 46, verb: 'Talk' },
    { id: 'fishbucket', label: 'Fish Bucket', x: 620, y: 430, r: 42, verb: 'Take' },
    { id: 'oilcan', label: 'Oil Can', x: 340, y: 300, r: 40, verb: 'Take' },
    { id: 'stairs', label: 'Winding Stairs', x: 880, y: 400, r: 52, verb: 'Climb' }
  ],
  lamp: [
    { id: 'lamp', label: 'The Great Lamp', x: 480, y: 250, r: 90, verb: 'Use' },
    { id: 'logbook', label: "Keeper's Logbook", x: 180, y: 380, r: 48, verb: 'Read' },
    { id: 'window', label: 'Storm Window', x: 800, y: 210, r: 50, verb: 'Look' },
    { id: 'stairsDown', label: 'Winding Stairs', x: 880, y: 430, r: 52, verb: 'Climb' }
  ]
};

export const DIALOGUE = {
  intro: "The lamp is dark, and the storm is coming. I have until nightfall to light it.",
  gullFirst: "Squawk! A fish for the captain, and the captain trades you something shiny.",
  gullHungry: "Squawk! No fish, no trade. The captain does not work for free.",
  gullFed: "Squawk! A fair trade! Take this little brass key — it opens things that matter.",
  gullAfter: "Squawk! The captain remembers a kindness. Now go — light that lamp!",
  chestLocked: "Locked tight. The brass key would fit this — if I had one.",
  chestOpen: "Inside: my grandfather's flint striker. One spark is all the lamp needs.",
  chestEmpty: "Nothing left but dust and old rope.",
  fishTaken: "A smoked herring. The gull on the sill has been eyeing it all day.",
  fishGone: "The bucket is empty now.",
  oilTaken: "Oil can, half full. Enough for one good lighting.",
  oilGone: "The shelf is bare where the oil can stood.",
  lampEmpty: "The great lamp stands dark and empty. It needs oil first, then a spark.",
  lampFilled: "The lamp is full of oil now. One strike of the flint and it will burn.",
  lampLit: "The lamp catches! Light pours over Eldermere — the ships will see it tonight.",
  lampWrong: "That will not help the lamp. It needs oil first, then a spark.",
  logbook: "Grandfather's log: 'Oil before spark. Never spark before oil. The lamp remembers.'",
  windowLook: "Black clouds over the sea. The first ships will round the point by dark.",
  stairsUp: "Up the winding stairs, to the lamp room.",
  stairsDown: "Down to the cottage, where the oil and tools are.",
  needOil: "The lamp is empty. I need oil before any spark will take.",
  needFlint: "Oil is in, but I have nothing to light it with. The flint striker, then.",
  winTitle: "THE LIGHT IS LIT",
  winLine: "Eldermere is safe tonight — and every night after, while Wren keeps the lamp."
};

export const COLORS = {
  bg: '#0d1b2e',
  cottageWall: '#3a2f28',
  cottageFloor: '#241a14',
  cottageWarm: '#f2a541',
  cottageDim: '#8a6a4a',
  lampGlass: '#ffd479',
  sea: '#123a4d',
  seaDark: '#0a2436',
  storm: '#5a6b7a',
  text: '#f5ead6',
  dimText: '#b8a88f',
  dialogueBg: 'rgba(12, 20, 34, 0.88)',
  dialogueEdge: '#f2a541',
  good: '#7ddc8a',
  danger: '#ff7a6e',
  hotspot: '#ffd479',
  player: '#e8b23a',
  playerCoat: '#e8b23a',
  scarf: '#c0392b',
  hair: '#4a2f1d',
  panel: 'rgba(10, 18, 32, 0.78)',
  panelEdge: 'rgba(242, 165, 65, 0.45)'
};
