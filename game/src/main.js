// main.js — THE LAST CARAVAN: boot, keyboard, the live flat, the shots.
//
// Live play: WASD / arrows thrust the convoy with drift. 1-9 and 0
// select a world in route order, ENTER drives the priced leg. SPACE
// surveys at WAYSTATION, E trades salt at SALT GARDENS, R dives the
// deep well at MIRAGE, G rides the whiteout edge to the selected
// world for 0 FUEL. Reach VERDANT with SEALS 3/3 to carry the last
// water home.
//
// ?shot=1..4 renders one deterministic frame of the shared save:
// 1 cover (SOL 16, DUNESEA), 2 survey (SOL 17, WAYSTATION), 3 well
// (SOL 18, MIRAGE deep well), 4 arrival (SOL 19, VERDANT). Shots
// never animate: the same URL always paints the same pixels.
import { render } from './render.js';
import { worldById } from './worlds.js';
import { shotState, freshState, driveTo, survey, dive, saltTrade, whiteoutRide, ROUTE_KEYS } from './state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fit() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
fit();
window.addEventListener('resize', fit);

const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot') || 0);

function announce(st) {
  const here = worldById(st.at);
  status.textContent = st.won
    ? `The last water reaches Verdant. Seals 3 of 3. The flat lives. Fuel ${st.fuel} of ${st.tank}.`
    : `Sol ${st.sol}. At ${here ? here.name : 'the flat'}. Fuel ${st.fuel} of ${st.tank}. Seals ${st.seals} of 3.`;
}

if (shot >= 1 && shot <= 4) {
  // Deterministic frame: fixed clock, no animation, no input.
  const st = shotState(shot);
  const view = shot === 2 ? 'survey' : shot === 3 ? 'well' : shot === 4 ? 'arrival' : 'map';
  const draw = () => {
    ctx.save();
    const s = Math.min(canvas.width / 1280, canvas.height / 720);
    ctx.scale(s, s);
    ctx.translate((canvas.width / s - 1280) / 2, (canvas.height / s - 720) / 2);
    render(ctx, st, view, 0);
    ctx.restore();
  };
  draw();
  announce(st);
} else {
  // Live play.
  const st = freshState();
  const here = worldById(st.at);
  const convoy = { x: here.x, y: here.y, vx: 0, vy: 0 };
  const keys = new Set();
  let last = performance.now();

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.key.toLowerCase());
    const digit = e.key >= '1' && e.key <= '9' ? Number(e.key) - 1 : e.key === '0' ? 9 : -1;
    if (digit >= 0 && digit < ROUTE_KEYS.length) {
      st.selected = ROUTE_KEYS[digit];
    } else if (e.key === 'Enter') {
      const before = st.at;
      driveTo(st, st.selected);
      if (st.at !== before) snapConvoy();
    } else if (e.key === ' ') {
      survey(st);
    } else if (e.key.toLowerCase() === 'e') {
      saltTrade(st);
    } else if (e.key.toLowerCase() === 'r') {
      dive(st);
    } else if (e.key.toLowerCase() === 'g') {
      const before = st.at;
      whiteoutRide(st, st.selected);
      if (st.at !== before) snapConvoy();
    }
    announce(st);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

  // Driving a leg moves the convoy to the new world: the free-driving
  // position snaps to the arrival, so the map never shows the convoy
  // somewhere the save says it is not.
  function snapConvoy() {
    const w = worldById(st.at);
    if (!w) return;
    convoy.x = w.x; convoy.y = w.y; convoy.vx = 0; convoy.vy = 0;
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // Thrust with drift; the Whiteout wind nudges the convoy down-flat.
    const thrust = 260;
    if (keys.has('w') || keys.has('arrowup')) convoy.vy -= thrust * dt;
    if (keys.has('s') || keys.has('arrowdown')) convoy.vy += thrust * dt;
    if (keys.has('a') || keys.has('arrowleft')) convoy.vx -= thrust * dt;
    if (keys.has('d') || keys.has('arrowright')) convoy.vx += thrust * dt;
    convoy.vx *= 0.96; convoy.vy *= 0.96;
    // A gentle whiteout wind — slow enough that the convoy stays on
    // the flat for a whole session (driving a leg snaps it back).
    convoy.x = Math.max(30, Math.min(850, convoy.x + convoy.vx * dt + 2 * dt));
    convoy.y = Math.max(90, Math.min(610, convoy.y + convoy.vy * dt + 1.5 * dt));
    ctx.save();
    const s = Math.min(canvas.width / 1280, canvas.height / 720);
    ctx.scale(s, s);
    ctx.translate((canvas.width / s - 1280) / 2, (canvas.height / s - 720) / 2);
    render(ctx, st, 'map', now, { x: convoy.x, y: convoy.y, angle: Math.atan2(convoy.vy + 4, convoy.vx + 6) });
    ctx.restore();
    requestAnimationFrame(frame);
  }
  announce(st);
  requestAnimationFrame(frame);
}
