// worlds.js — THE LAST CARAVAN: the salt flats of ALKALI, its places,
// and its priced legs.
//
// The map is an alien salt flat seen from above. One open flat runs
// from DUNESEA (top-left) to VERDANT (bottom-right); at SALT GARDENS
// it forks — MIRAGE (north, calm) or DUSTFALL (south, fast) — and the
// forks rejoin at WINDROW. BURIED is a waystation THE WHITEOUT already
// swallowed: it is on the map as a warning, not a destination.
//
// Every leg is priced in FUEL. The ten rows are the route table the
// player plans against: 81 FUEL of flat against a 58 tank.
export const WORLDS = [
  { id: 'dunesea', name: 'DUNESEA', x: 150, y: 150, kind: 'start',
    note: 'Where the last caravan sets out' },
  { id: 'crackpan', name: 'CRACKPAN', x: 295, y: 205, kind: 'pan',
    note: 'Cracked salt, hard driving' },
  { id: 'ridge', name: 'RIDGE', x: 405, y: 145, kind: 'dune',
    note: 'Dune ridge — the high road' },
  { id: 'waystation', name: 'WAYSTATION', x: 480, y: 235, kind: 'town',
    note: 'Ruined waystation — survey the old road here' },
  { id: 'saltworks', name: 'SALT WORKS', x: 565, y: 165, kind: 'works',
    note: 'Salt vats and drying pans' },
  { id: 'saltgardens', name: 'SALT GARDENS', x: 625, y: 265, kind: 'gardens',
    note: 'Salt mounds — trade salt for fuel here' },
  { id: 'mirage', name: 'MIRAGE', x: 525, y: 385, kind: 'calm',
    note: 'A real waterhole, +2 casks — and a deep well' },
  { id: 'dustfall', name: 'DUSTFALL', x: 705, y: 395, kind: 'fast',
    note: 'Storm shelter — fast crossing, HULL −6' },
  { id: 'windrow', name: 'WINDROW', x: 640, y: 480, kind: 'row',
    note: 'Windrows of white salt' },
  { id: 'palmgate', name: 'PALM GATE', x: 745, y: 490, kind: 'gate',
    note: 'The last green — the third seal' },
  { id: 'verdant', name: 'VERDANT', x: 805, y: 570, kind: 'oasis',
    note: 'The last oasis — the caravan whole, or nothing' },
  { id: 'buried', name: 'BURIED', x: 205, y: 445, kind: 'lost',
    note: 'BURIED — the Whiteout took it at dawn' },
];

// The dust trail, as a smooth path through the world points.
// stem: DUNESEA -> VERDANT via WAYSTATION and PALM GATE; north/south
// forks branch off SALT GARDENS and rejoin at WINDROW.
export const TRAIL_STEM = [
  [150, 150], [220, 180], [295, 205], [350, 175], [405, 145],
  [445, 190], [480, 235], [520, 200], [565, 165], [595, 215],
  [625, 265], [680, 300], [720, 380], [690, 440], [640, 480],
  [690, 485], [745, 490], [775, 530], [805, 570],
];
export const TRAIL_NORTH = [
  [625, 265], [590, 320], [525, 385], [570, 430], [640, 480],
];
export const TRAIL_SOUTH = [
  [625, 265], [670, 330], [705, 395], [680, 440], [640, 480],
];

// Priced legs, in route order. Each row is the leg INTO the named
// world from the previous stop; the fork rows are alternatives —
// the convoy drives one of them, never both.
export const LEGS = [
  { to: 'crackpan', cost: 9, from: 'dunesea' },
  { to: 'ridge', cost: 6, from: 'crackpan' },
  { to: 'waystation', cost: 7, from: 'ridge' },
  { to: 'saltworks', cost: 5, from: 'waystation' },
  { to: 'saltgardens', cost: 8, from: 'saltworks' },
  { to: 'mirage', cost: 10, from: 'saltgardens', fork: 'north' },
  { to: 'dustfall', cost: 12, from: 'saltgardens', fork: 'south' },
  { to: 'windrow', cost: 6, from: 'mirage', fork: 'north' },
  { to: 'palmgate', cost: 5, from: 'windrow' },
  { to: 'verdant', cost: 13, from: 'palmgate' },
];
// The south fork's WINDROW leg costs the same 6; it is the same row.
export const LEG_TOTAL = 81;
export const TANK = 58;
export const DEADLINE_SOL = 25;

export function worldById(id) {
  return WORLDS.find((w) => w.id === id);
}

export function legTo(id) {
  return LEGS.find((l) => l.to === id);
}
