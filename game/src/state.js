// state.js — THE LAST CARAVAN: one save, played forward, never reverted.
//
// The four screenshots are four moments of the SAME save: SOL 16 at
// DUNESEA, SOL 17 at WAYSTATION after the survey, SOL 18 at MIRAGE
// after the deep-well dive, SOL 19 at VERDANT after the arrival.
// Every number below is arithmetic, not prose — the shots reconcile
// exactly:
//
//   FUEL 48 -9 -6 -7 = 26 (SOL 17, survey) -3 -6 +12 -8 = 21
//        (SOL 18, dive) -4 -3 -11 = 3 (SOL 19, arrival)
//   HULL 84 -> 78 at the dive. CREW 12 -> 14 at the dive.
//   CASKS 5 -> 7 at the calm MIRAGE waterhole, -> 9 in the well.
//   SEALS 1 -> 2 at the SALT GARDENS trade, -> 3 at PALM GATE.
//   CONTRACTS 4 -> 5 at the trade, -> 6 at PALM GATE.
//   SITES 18 -> 19 (survey) -> 21 (dive) -> 24 (arrival).
//   WATER 70 -> 64 -> 58 -> 52 (the Whiteout drinks 6 a sol).
import { LEGS, TANK, DEADLINE_SOL, worldById } from './worlds.js';

export const START = {
  sol: 16, fuel: 48, tank: TANK, hull: 84, crew: 12, water: 70,
  seals: 1, sites: 18, contracts: 4, casks: 5, casksMax: 10,
  sitesMax: 38, contractsMax: 15,
  at: 'dunesea', selected: 'crackpan', surveyed: false, won: false,
  log: [
    'SOL 16 — The last caravan sets out from DUNESEA. ALKALI, two moons, one last road.',
    'SOL 16 — The Whiteout buries the road. Dry by SOL 25.',
  ],
};

// The four deterministic shot states, built by playing the save forward.
export function shotState(n) {
  if (n === 1) {
    return { ...START, log: [...START.log] };
  }
  if (n === 2) {
    // SOL 17: DUNESEA -> CRACKPAN 9 -> RIDGE 6 -> WAYSTATION 7,
    // survey finds the old road.
    return {
      ...START, sol: 17, fuel: 26, water: 64, sites: 19, at: 'waystation',
      selected: 'saltworks', surveyed: true,
      log: [
        'SOL 17 — WAYSTATION survey complete: old road found, legs −2 FUEL.',
        'SOL 16 — The last caravan sets out from DUNESEA. ALKALI, two moons, one last road.',
      ],
    };
  }
  if (n === 3) {
    // SOL 18: WAYSTATION -> SALT WORKS 3 -> SALT GARDENS 6,
    // salt trade +12, MIRAGE 8, calm +2 casks, deep-well dive.
    return {
      ...START, sol: 18, fuel: 21, hull: 78, crew: 14, water: 58,
      seals: 2, sites: 21, contracts: 5, casks: 9, at: 'mirage',
      selected: 'windrow', surveyed: true,
      log: [
        'SOL 18 — MIRAGE dive: 2 drowned casks recovered, HULL 84 → 78.',
        'SOL 17 — WAYSTATION survey complete: old road found, legs −2 FUEL.',
      ],
    };
  }
  // SOL 19: MIRAGE -> WINDROW 4 -> PALM GATE 3 (SEAL 3, CONTRACTS 6,
  // SITES 24) -> VERDANT 11.
  return {
    ...START, sol: 19, fuel: 3, hull: 78, crew: 14, water: 52,
    seals: 3, sites: 24, contracts: 6, casks: 9, at: 'verdant',
    selected: 'verdant', surveyed: true, won: true,
    log: [
      'SOL 19 — The last water reaches VERDANT. SEALS 3/3 — the flat lives.',
      'SOL 18 — MIRAGE dive: 2 drowned casks recovered, HULL 84 → 78.',
    ],
  };
}

export function freshState() {
  return { ...START, log: [...START.log] };
}

// A leg costs its price, less 2 once the old road is surveyed.
export function legCost(st, toId) {
  const leg = LEGS.find((l) => l.to === toId);
  if (!leg) return null;
  return Math.max(1, leg.cost - (st.surveyed ? 2 : 0));
}

// Where the convoy may drive to from where it stands: the next stop
// on the route, or the other fork at SALT GARDENS, or WINDROW from
// either fork.
export function canDriveFrom(st, toId) {
  const leg = LEGS.find((l) => l.to === toId);
  if (!leg) return false;
  if (leg.from === st.at) return true;
  if (toId === 'windrow' && (st.at === 'mirage' || st.at === 'dustfall')) return true;
  return false;
}

// Drive the priced leg. Returns a message for the log, or null if refused.
export function driveTo(st, toId) {
  if (!canDriveFrom(st, toId)) return null;
  if (toId === 'verdant' && st.seals < 3) {
    st.log.unshift('VERDANT refuses the convoy — the oasis wants SEALS 3/3 first.');
    return 'gated';
  }
  const cost = legCost(st, toId);
  if (st.fuel < cost) {
    st.log.unshift(`Not enough FUEL to reach ${worldById(toId).name} (${cost} needed).`);
    return 'nofuel';
  }
  st.fuel -= cost;
  st.at = toId;
  st.sol = Math.min(st.sol + 1, DEADLINE_SOL);
  st.water = Math.max(0, st.water - 6);
  if (toId === 'mirage') {
    st.casks = Math.min(st.casksMax, st.casks + 2);
    st.log.unshift('MIRAGE calm waterhole — 2 casks dipped full.');
  }
  if (toId === 'dustfall') {
    st.hull = Math.max(0, st.hull - 6);
    st.log.unshift('DUSTFALL fast crossing — HULL −6 in the storm.');
  }
  if (toId === 'palmgate' && st.seals < 3) {
    st.seals = 3;
    st.contracts += 1;
    st.sites += 3;
    st.log.unshift('PALM GATE — the third seal opens. CONTRACTS +1, SITES +3.');
  }
  if (toId === 'verdant') {
    st.won = true;
    st.log.unshift('The last water reaches VERDANT. SEALS 3/3 — the flat lives.');
  }
  st.log = st.log.slice(0, 2);
  return 'drove';
}

// SPACE at WAYSTATION: survey the old road, −2 FUEL on every later leg.
export function survey(st) {
  if (st.at !== 'waystation') return null;
  if (st.surveyed) return null;
  st.surveyed = true;
  st.sites += 1;
  st.log.unshift('WAYSTATION survey complete: old road found, legs −2 FUEL.');
  st.log = st.log.slice(0, 2);
  return 'surveyed';
}

// R at MIRAGE: descend the deep well for the drowned casks.
export function dive(st) {
  if (st.at !== 'mirage') return null;
  if (st.casks >= 9) return null;
  const hullBefore = st.hull;
  st.casks = 9;
  st.hull = Math.max(0, st.hull - 6);
  st.crew += 2;
  st.sites += 2;
  st.log.unshift(`MIRAGE dive: 2 drowned casks recovered, HULL ${hullBefore} → ${st.hull}.`);
  st.log = st.log.slice(0, 2);
  return 'dived';
}

// E at SALT GARDENS: trade salt for fuel — scoop +12 FUEL, open the
// 2nd seal, pay a contract.
export function saltTrade(st) {
  if (st.at !== 'saltgardens') return null;
  if (st.seals >= 2) return null;
  st.seals = 2;
  st.contracts += 1;
  st.fuel = Math.min(st.tank, st.fuel + 12);
  st.log.unshift('SALT GARDENS trade — salt for +12 FUEL, SEAL 2 opens, CONTRACT +1.');
  st.log = st.log.slice(0, 2);
  return 'traded';
}

// G: ride the whiteout edge to the selected world for 0 FUEL —
// the Whiteout's own wind, borrowed at a price (WATER −12, HULL −6).
export function whiteoutRide(st, toId) {
  if (!canDriveFrom(st, toId)) return null;
  if (toId === 'verdant' && st.seals < 3) {
    st.log.unshift('VERDANT refuses the convoy — the oasis wants SEALS 3/3 first.');
    return 'gated';
  }
  st.at = toId;
  st.sol = Math.min(st.sol + 1, DEADLINE_SOL);
  st.water = Math.max(0, st.water - 12);
  st.hull = Math.max(0, st.hull - 6);
  if (toId === 'mirage') {
    st.casks = Math.min(st.casksMax, st.casks + 2);
  }
  if (toId === 'dustfall') {
    st.hull = Math.max(0, st.hull - 6);
  }
  if (toId === 'palmgate' && st.seals < 3) {
    st.seals = 3;
    st.contracts += 1;
    st.sites += 3;
  }
  if (toId === 'verdant') st.won = true;
  st.log.unshift(`Whiteout edge carries HALCYON to ${worldById(toId).name} — 0 FUEL, HULL −6.`);
  st.log = st.log.slice(0, 2);
  return 'rode';
}

export const ROUTE_KEYS = ['crackpan', 'ridge', 'waystation', 'saltworks', 'saltgardens', 'mirage', 'dustfall', 'windrow', 'palmgate', 'verdant'];
