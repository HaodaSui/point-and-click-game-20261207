// The Last Light of Marrow Bay — constants: canvas, palette, hotspots, story text.
// One clear job: every number and line the other modules share lives here.

export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  wallDark: '#3a2a1c',
  wallLight: '#5a4230',
  floorDark: '#2c1e12',
  floorLight: '#4a3220',
  fireOrange: '#ff9a3c',
  fireYellow: '#ffd76a',
  lampGlow: '#ffce6b',
  seaNight: '#16283d',
  seaStorm: '#0e1c2c',
  beamGold: '#ffe9a8',
  cream: '#f3e4c2',
  ink: '#241a12',
  muted: '#b39a78',
};

// Hotspots are circles or rects in canvas space, each with a label the cursor shows.
export const HOTSPOTS = {
  lantern: { kind: 'circle', x: 640, y: 470, r: 62, label: 'Brass lantern' },
  oilcan: { kind: 'circle', x: 790, y: 238, r: 44, label: 'Oil can' },
  drawer: { kind: 'rect', x: 880, y: 470, w: 150, h: 84, label: 'Desk drawer' },
  chart: { kind: 'rect', x: 470, y: 120, w: 150, h: 110, label: 'Sea chart' },
  window: { kind: 'rect', x: 1020, y: 90, w: 200, h: 210, label: 'Storm window' },
  cat: { kind: 'circle', x: 218, y: 520, r: 48, label: 'Bramble the cat' },
  fireplace: { kind: 'rect', x: 60, y: 330, w: 190, h: 200, label: 'Fireplace' },
};

// Inventory slots drawn in the strip at the bottom of the scene.
export const INVENTORY = {
  y: 640, height: 64, slotSize: 52, slotGap: 14, startX: 36,
};

export const ITEMS = {
  oil: { id: 'oil', name: 'Oil can', blurb: 'Lamp oil, half full. Smells of the sea.' },
  flint: { id: 'flint', name: 'Flint striker', blurb: 'Steel and flint. One good spark.' },
};

// Mara's lines. Every hotspot answers back; the puzzle hints live in her words.
export const LINES = {
  intro: 'Storm’s coming in off the bay, and the Meridian Star is out there. The lighthouse lamp is dark — I have to light it before the rocks find her.',
  lanternDry: 'The brass lantern is dry as bone. It needs oil before it will burn.',
  lanternFilled: 'Oil’s in. Now it needs a spark.',
  lanternLit: 'There she burns — warm and steady. Time to carry her up to the lamp room.',
  oilTaken: 'Oil can, half full. The shelf always keeps one spare.',
  oilAlready: 'I already have the oil. No sense carrying two cans.',
  flintTaken: 'Flint and steel, from the drawer. One good strike and we’ll have fire.',
  flintAlready: 'The striker is already in my pocket.',
  drawerEmpty: 'Only dust and a bent nail in the drawer now.',
  drawerLockedHint: 'The drawer sticks… there. Something small and hard — a flint striker.',
  chart: 'The chart of Marrow Bay. Every rock is marked in my grandmother’s hand. The Meridian Star sails the deep channel — if the light holds.',
  windowDark: 'Rain hammers the glass. Out past the breakwater the lighthouse stands dark, and somewhere beyond it, the Meridian Star.',
  windowLit: 'The beam is turning! Out there in the black water, a ship’s lantern answers.',
  cat: 'Bramble purrs like a kettle. “You keep the fire, I’ll keep the light,” I tell him.',
  fireplace: 'The fire pops and sighs. It has kept this cottage warm for forty winters.',
  useOilWrong: 'Oil goes in the lantern, not on the floor.',
  useFlintWrong: 'A spark needs something to catch. The lantern, once it’s filled.',
  needOilFirst: 'The lantern is empty — oil first, then a spark.',
  beamReady: 'Lantern lit. Up the stairs, Mara — the lamp room is waiting.',
  win: 'The beam is lit! The Meridian Star turns for home, and Marrow Bay keeps its promise: no ship is lost while the light burns.',
  again: 'Click anywhere to keep the light.',
};

export const OBJECTIVE =
  'Light the lighthouse before the storm takes the Meridian Star.';

// Fixed shot states for screenshots (?shot=start|play|puzzle|end). Deterministic:
// every shot freezes the scene clock so a screenshot is the same every run.
export const SHOTS = {
  start: { screen: 'title', time: 0 },
  play: { screen: 'play', time: 2.4, hasOil: true, hasFlint: true, line: 'intro' },
  puzzle: { screen: 'play', time: 4.0, hasOil: true, hasFlint: true, lanternFilled: true, lanternLit: true, line: 'lanternLit' },
  end: { screen: 'win', time: 6.0, hasOil: true, hasFlint: true, lanternFilled: true, lanternLit: true, beamLit: true, line: 'win' },
};
