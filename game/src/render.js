// render.js — THE LAST CARAVAN: the salt flats of ALKALI, the convoy,
// the rover HUD.
//
// The map must read as a PLACE in one frame, not a diagram: a white
// salt flat under an alien sky — two moons and a ringed planet over
// the horizon — cracked pans, dune ridges, ruined waystations, a dust
// trail the convoy chose, and the WHITEOUT wall eating the flat from
// the top-right. The fiction is drawn — the flat IS the route — and
// the right panel only prices what the eye already sees.
import { WORLDS, TRAIL_STEM, TRAIL_NORTH, TRAIL_SOUTH, LEGS, LEG_TOTAL, TANK, DEADLINE_SOL, worldById } from './worlds.js';

const MAP_W = 880, MAP_H = 640;
const PANEL_X = 895, PANEL_W = 375;

function smoothPath(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
}

function text(ctx, s, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

// Map labels: dark ink on the pale flat, outlined in salt white.
function outlined(ctx, s, x, y, size, color) {
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(250, 244, 228, 0.9)';
  ctx.strokeText(s, x, y);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

// ---- the alien sky: a dusk band over the flat's horizon ----

function drawSky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, '#241a3d');
  g.addColorStop(0.6, '#4a2c52');
  g.addColorStop(1, '#8a5a4a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, MAP_W, 64);
  // Stars.
  ctx.fillStyle = 'rgba(255, 244, 220, 0.9)';
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 42; i++) {
    const x = rnd() * MAP_W, y = rnd() * 44, r = 0.8 + rnd() * 1.2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Two moons: one pale, one small and amber — in the clear middle
  // of the band, between the title (left) and the threat (right).
  ctx.fillStyle = '#e8e0c8';
  ctx.beginPath(); ctx.arc(330, 26, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(120, 100, 80, 0.5)';
  ctx.beginPath(); ctx.arc(326, 23, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(335, 29, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e0a55a';
  ctx.beginPath(); ctx.arc(390, 20, 7, 0, Math.PI * 2); ctx.fill();
  // A ringed planet, small on the horizon — a space anchor, not the
  // picture: the flat below is the picture.
  ctx.fillStyle = '#c98d5a';
  ctx.beginPath(); ctx.arc(500, 30, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a86a42';
  ctx.beginPath(); ctx.ellipse(500, 34, 17, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(240, 210, 170, 0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(500, 30, 30, 8, -0.18, 0, Math.PI * 2); ctx.stroke();
  // The horizon line where sky meets salt.
  ctx.strokeStyle = '#d8cdb2';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 64); ctx.lineTo(MAP_W, 64); ctx.stroke();
}

// ---- the salt flat ----

function drawFlat(ctx) {
  const g = ctx.createLinearGradient(0, 64, 0, MAP_H);
  g.addColorStop(0, '#e9e1ca');
  g.addColorStop(0.55, '#ded3b4');
  g.addColorStop(1, '#cbbd97');
  ctx.fillStyle = g;
  ctx.fillRect(0, 64, MAP_W, MAP_H - 64);
  // Dune ridges: tan mounds along the flat's edges.
  ctx.fillStyle = 'rgba(178, 148, 102, 0.55)';
  for (const [x, y, r] of [[40, 620, 90], [120, 90, 70], [860, 120, 80], [60, 330, 60], [850, 600, 70]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Cracked pans: dark crack polylines across the flat.
  ctx.strokeStyle = 'rgba(120, 96, 64, 0.5)';
  ctx.lineWidth = 1.5;
  let seed = 23;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 26; i++) {
    let x = 80 + rnd() * 720, y = 90 + rnd() * 520;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let j = 0; j < 4; j++) {
      x += (rnd() - 0.5) * 70; y += (rnd() - 0.5) * 50;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Salt crystals: small white glints off the trail.
  ctx.fillStyle = 'rgba(255, 252, 240, 0.85)';
  for (let i = 0; i < 110; i++) {
    const x = rnd() * MAP_W, y = 70 + rnd() * (MAP_H - 80);
    ctx.beginPath(); ctx.arc(x, y, 1.5 + rnd() * 2, 0, Math.PI * 2); ctx.fill();
  }
  // THE WHITEOUT: a white storm wall eating in from the top-right.
  const wall = ctx.createRadialGradient(880, 64, 20, 880, 64, 430);
  wall.addColorStop(0, 'rgba(248, 246, 240, 0.85)');
  wall.addColorStop(0.6, 'rgba(248, 246, 240, 0.35)');
  wall.addColorStop(1, 'rgba(248, 246, 240, 0)');
  ctx.fillStyle = wall;
  ctx.fillRect(480, 64, 400, 320);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(880, 64, 300, 0.6, 1.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(880, 64, 220, 0.7, 1.8); ctx.stroke();
}

// ---- the dust trail ----

function drawTrail(ctx, t) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // The chosen road: a dashed trail the convoy drives, not a channel.
  ctx.strokeStyle = '#a68a5e';
  ctx.lineWidth = 5;
  ctx.setLineDash([16, 12]);
  for (const pts of [TRAIL_STEM, TRAIL_NORTH, TRAIL_SOUTH]) {
    smoothPath(ctx, pts);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // Wheel ruts inside the trail.
  ctx.strokeStyle = 'rgba(90, 70, 44, 0.45)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 18]);
  ctx.lineDashOffset = -t * 0.02;
  for (const pts of [TRAIL_STEM, TRAIL_NORTH, TRAIL_SOUTH]) {
    smoothPath(ctx, pts);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

// ---- places on the flat ----

function drawPlaces(ctx, st) {
  // BURIED: the waystation the Whiteout already swallowed — dashed
  // outline, no buildings left.
  ctx.save();
  ctx.strokeStyle = '#8a7a5c';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 7]);
  ctx.beginPath(); ctx.ellipse(205, 445, 58, 24, -0.35, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(138, 122, 92, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(170, 438); ctx.lineTo(195, 452); ctx.lineTo(220, 440); ctx.moveTo(230, 455); ctx.lineTo(250, 442); ctx.stroke();
  ctx.restore();
  outlined(ctx, 'BURIED', 205, 492, 14, '#6e5c40');
  text(ctx, 'THE WHITEOUT TOOK IT', 205, 510, 11, '#6e5c40', 'bold', 'center');

  // CRACKPAN: a wide cracked pan across the trail.
  ctx.strokeStyle = 'rgba(90, 70, 44, 0.7)';
  ctx.lineWidth = 2;
  for (const [x, y] of [[275, 190], [295, 215], [315, 195]]) {
    ctx.beginPath(); ctx.moveTo(x - 12, y); ctx.lineTo(x + 12, y + 5); ctx.stroke();
  }

  // RIDGE: a dune crest the trail climbs.
  ctx.fillStyle = '#c2a878';
  ctx.beginPath(); ctx.ellipse(405, 138, 46, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8c096';
  ctx.beginPath(); ctx.ellipse(405, 134, 40, 8, 0, 0, Math.PI * 2); ctx.fill();

  // WAYSTATION + SALT WORKS + SALT GARDENS: ruined huts, vats, mounds.
  // The huts sit beside the road, not under the convoy.
  drawHuts(ctx, 446, 208);
  drawVats(ctx, 565, 165);
  drawMounds(ctx, 625, 265);

  // MIRAGE: a real waterhole with two palms.
  ctx.fillStyle = '#3f7ec2';
  ctx.beginPath(); ctx.ellipse(525, 385, 30, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7fb2e0';
  ctx.beginPath(); ctx.ellipse(525, 387, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
  drawPalm(ctx, 495, 372);
  drawPalm(ctx, 555, 372);

  // DUSTFALL: a storm shelter — a low dome half-buried in drift.
  ctx.fillStyle = '#8a7a5c';
  ctx.beginPath(); ctx.arc(705, 395, 20, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#6e5c40';
  ctx.fillRect(693, 393, 24, 6);

  // WINDROW: long white windrows of salt.
  ctx.strokeStyle = '#f4eedd';
  ctx.lineWidth = 7;
  for (const dy of [-8, 0, 8]) {
    ctx.beginPath(); ctx.moveTo(610, 480 + dy); ctx.lineTo(670, 480 + dy); ctx.stroke();
  }

  // PALM GATE: two palms arching over the trail.
  drawPalm(ctx, 725, 478);
  drawPalm(ctx, 765, 478);

  // VERDANT: the last oasis — a pool ringed with palms.
  ctx.fillStyle = '#2c6ea8';
  ctx.beginPath(); ctx.ellipse(805, 570, 52, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a9ed0';
  ctx.beginPath(); ctx.ellipse(805, 572, 38, 18, 0, 0, Math.PI * 2); ctx.fill();
  drawPalm(ctx, 758, 552);
  drawPalm(ctx, 852, 552);
  drawPalm(ctx, 780, 596);
  drawPalm(ctx, 830, 596);

  // DUNESEA tents at the start — off the trail, left of the convoy,
  // so the convoy reads as three crawlers, not one brown blob.
  drawTents(ctx, 108, 152);

  // Labels, beside each place, clear of the trail.
  const labels = [
    ['DUNESEA', 150, 122, '#3a2c1c'], ['CRACKPAN', 295, 245, '#3a2c1c'],
    ['RIDGE', 405, 118, '#3a2c1c'], ['WAYSTATION', 480, 272, '#3a2c1c'],
    ['SALT WORKS', 565, 135, '#3a2c1c'], ['SALT GARDENS', 625, 302, '#3a2c1c'],
    ['MIRAGE', 525, 425, '#2c4a2c'], ['DUSTFALL', 705, 432, '#3a2c1c'],
    ['WINDROW', 640, 515, '#3a2c1c'], ['PALM GATE', 745, 522, '#2c4a2c'],
    ['VERDANT', 805, 620, '#2c4a2c'],
  ];
  for (const [name, x, y, color] of labels) outlined(ctx, name, x, y, 15, color);
  // Selected world gets a gold ring.
  const sel = worldById(st.selected);
  if (sel && sel.id !== 'buried') {
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(sel.x, sel.y, 26, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawHuts(ctx, x, y) {
  ctx.fillStyle = '#5a4632';
  for (const [dx, dy] of [[-16, 4], [2, 8], [16, 0]]) ctx.fillRect(x + dx - 7, y + dy - 9, 14, 11);
  ctx.fillStyle = '#8a6f4d';
  for (const [dx, dy] of [[-16, 4], [2, 8], [16, 0]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx - 9, y + dy - 9); ctx.lineTo(x + dx, y + dy - 18); ctx.lineTo(x + dx + 9, y + dy - 9);
    ctx.closePath(); ctx.fill();
  }
}

function drawVats(ctx, x, y) {
  ctx.strokeStyle = '#6e5c40';
  ctx.lineWidth = 3;
  for (const [dx, dy] of [[-16, 0], [0, 6], [16, 0]]) {
    ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 12, 7, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#f4eedd';
  for (const [dx, dy] of [[-16, 0], [0, 6], [16, 0]]) {
    ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawMounds(ctx, x, y) {
  ctx.fillStyle = '#f4eedd';
  for (const [dx, dy, r] of [[-14, 4, 12], [4, 8, 15], [18, 2, 10]]) {
    ctx.beginPath(); ctx.arc(x + dx, y + dy, r, Math.PI, 0); ctx.fill();
  }
  ctx.fillStyle = '#d8cdb2';
  for (const [dx, dy, r] of [[-14, 4, 12], [4, 8, 15], [18, 2, 10]]) {
    ctx.beginPath(); ctx.arc(x + dx, y + dy, r * 0.6, Math.PI, 0); ctx.fill();
  }
}

function drawPalm(ctx, x, y) {
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3, y - 14, x + 8, y - 22); ctx.stroke();
  ctx.strokeStyle = '#3d6b34';
  ctx.lineWidth = 2.5;
  for (const a of [-2.4, -1.7, -1.0, -0.3]) {
    ctx.beginPath(); ctx.moveTo(x + 8, y - 22);
    ctx.quadraticCurveTo(x + 8 + Math.cos(a) * 14, y - 22 + Math.sin(a) * 8, x + 8 + Math.cos(a) * 20, y - 22 + Math.sin(a) * 14);
    ctx.stroke();
  }
}

function drawTents(ctx, x, y) {
  ctx.fillStyle = '#a34d2d';
  for (const [dx, dy] of [[-18, 6], [0, 10], [18, 4]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx - 10, y + dy); ctx.lineTo(x + dx, y + dy - 14); ctx.lineTo(x + dx + 10, y + dy);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#e8d9b0';
  for (const [dx, dy] of [[-18, 6], [0, 10], [18, 4]]) ctx.fillRect(x + dx - 1, y + dy - 4, 2, 4);
}

// ---- the convoy, mid-crossing, with a dust trail ----

function drawConvoy(ctx, x, y, angle, t) {
  ctx.save();
  ctx.translate(x, y);
  // Dust: tan puffs trailing behind the convoy, plus chevrons.
  ctx.rotate(angle);
  ctx.scale(1.55, 1.55);
  ctx.fillStyle = 'rgba(190, 164, 120, 0.55)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(-30 - i * 13, (i % 2 ? 7 : -7), 4 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(150, 120, 80, 0.7)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 2; i++) {
    const d = -24 - i * 15;
    ctx.beginPath(); ctx.moveTo(d, -8); ctx.lineTo(d - 9, 0); ctx.lineTo(d, 8); ctx.stroke();
  }
  // Three crawlers in a line, bows pointing down the trail.
  for (const [dx, dy] of [[16, 0], [-4, -7], [-4, 7]]) {
    ctx.fillStyle = '#6b4a26';
    ctx.beginPath();
    ctx.moveTo(dx + 12, dy); ctx.lineTo(dx + 4, dy - 6); ctx.lineTo(dx - 10, dy - 6);
    ctx.lineTo(dx - 12, dy); ctx.lineTo(dx - 10, dy + 6); ctx.lineTo(dx + 4, dy + 6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d8c096';
    ctx.fillRect(dx - 8, dy - 4, 10, 8);
    ctx.fillStyle = '#2e2a26';
    ctx.fillRect(dx + 2, dy - 2, 4, 4);
  }
  // A small antenna with a blinking lamp on the lead crawler.
  ctx.strokeStyle = '#2e2a26';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(30, -8); ctx.stroke();
  ctx.fillStyle = t % 2 < 1 ? '#ffd97a' : '#ff9a7a';
  ctx.beginPath(); ctx.arc(30, -8, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Convoy heading: down the trail, per world.
const HEADINGS = {
  dunesea: 0.5, crackpan: 0.4, ridge: 0.5, waystation: 0.9, saltworks: 0.6,
  saltgardens: 1.1, mirage: 0.8, dustfall: 1.2, windrow: 0.2, palmgate: 0.6,
  verdant: 1.3,
};

// ---- right panel: route, dilemma, seals ----

function drawRightPanel(ctx, st, mode) {
  ctx.fillStyle = '#101a30';
  ctx.fillRect(PANEL_X, 0, PANEL_W, MAP_H);
  ctx.strokeStyle = '#2a3a5c';
  ctx.strokeRect(PANEL_X + 0.5, 0.5, PANEL_W - 1, MAP_H - 1);

  text(ctx, 'ROUTE — TEN PRICED LEGS', PANEL_X + 14, 30, 16, '#ffd97a');
  let y = 58;
  for (const leg of LEGS) {
    const w = worldById(leg.to);
    const cost = Math.max(1, leg.cost - (st.surveyed ? 2 : 0));
    const here = st.at === leg.to;
    text(ctx, w.name, PANEL_X + 14, y, 15, here ? '#8fd6a0' : '#dbe7ff');
    const shown = `${leg.cost}−2=${cost}`;
    text(ctx, st.surveyed ? shown : String(leg.cost), PANEL_X + PANEL_W - 16, y, 15, '#dbe7ff', 'bold', 'right');
    y += 26;
  }
  text(ctx, `ROUTE TOTAL ${LEG_TOTAL} FUEL vs TANK ${TANK}`, PANEL_X + 14, y + 6, 14, '#ffb08a');
  y += 44;

  if (mode === 'arrival') {
    // THE LAST OASIS — WHOLE: the three seals, where each opened.
    ctx.strokeStyle = '#8fd6a0';
    ctx.lineWidth = 2;
    ctx.strokeRect(PANEL_X + 12, y, PANEL_W - 24, 132);
    text(ctx, 'THE LAST OASIS — WHOLE', PANEL_X + 26, y + 26, 16, '#8fd6a0');
    text(ctx, 'SEAL 1 — WAYSTATION, salvage crew, SOL 17', PANEL_X + 26, y + 52, 14, '#dbe7ff', 'normal');
    text(ctx, 'SEAL 2 — SALT GARDENS, salt trade, SOL 18', PANEL_X + 26, y + 76, 14, '#dbe7ff', 'normal');
    text(ctx, 'SEAL 3 — PALM GATE, the last green, SOL 19', PANEL_X + 26, y + 100, 14, '#dbe7ff', 'normal');
    text(ctx, 'SEALS 3/3 → CONTRACTS 5 → 6 · CASKS 9/10', PANEL_X + 26, y + 124, 13, '#8fd6a0', 'normal');
  } else {
    // ONE FLAT, ONE CHOICE — the dilemma, and the fork.
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 2;
    ctx.strokeRect(PANEL_X + 12, y, PANEL_W - 24, 150);
    text(ctx, 'ONE FLAT, ONE CHOICE', PANEL_X + 26, y + 26, 16, '#ffd97a');
    text(ctx, `FUEL ${st.fuel} — the flat asks ${LEG_TOTAL};`, PANEL_X + 26, y + 52, 14, '#ffe9b8', 'normal');
    text(ctx, 'the old road (−2/leg) and one', PANEL_X + 26, y + 74, 14, '#ffe9b8', 'normal');
    text(ctx, 'salt trade must pay the 33 the tank', PANEL_X + 26, y + 96, 14, '#ffe9b8', 'normal');
    text(ctx, 'cannot hold.', PANEL_X + 26, y + 118, 14, '#ffe9b8', 'normal');
    text(ctx, 'MIRAGE 10 calm +2 CASKS · DUSTFALL 12 fast HULL −6', PANEL_X + 26, y + 142, 12, '#dbe7ff', 'normal');
    y += 168;
    // SEALS panel.
    ctx.strokeStyle = '#2a3a5c';
    ctx.strokeRect(PANEL_X + 12, y, PANEL_W - 24, 110);
    text(ctx, 'THE LAST OASIS — THREE SEALS', PANEL_X + 26, y + 26, 15, '#cfe6ff');
    text(ctx, `SEALS WOUND ${st.seals}/3 — [E] works the next`, PANEL_X + 26, y + 52, 14, '#dbe7ff', 'normal');
    text(ctx, 'ALL 3 OPEN PAYS A CONTRACT', PANEL_X + 26, y + 76, 14, '#dbe7ff', 'normal');
    text(ctx, `THE WHITEOUT CLOSES IN ${DEADLINE_SOL - st.sol} SOLS`, PANEL_X + 26, y + 100, 13, '#ff9a7a', 'bold');
  }
}

// ---- bottom bar: resources + log ----

function drawBottomBar(ctx, st) {
  ctx.fillStyle = '#0b1226';
  ctx.fillRect(0, MAP_H, 1280, 80);
  ctx.strokeStyle = '#2a3a5c';
  ctx.beginPath(); ctx.moveTo(0, MAP_H + 0.5); ctx.lineTo(1280, MAP_H + 0.5); ctx.stroke();
  const items = [
    `FUEL ${st.fuel}/${st.tank}`, `HULL ${st.hull}%`, `CREW ${st.crew}`,
    `WATER ${st.water}%`, `SEALS ${st.seals}/3`, `SITES ${st.sites}/${st.sitesMax}`,
    `CONTRACTS ${st.contracts}/${st.contractsMax}`, `CASKS ${st.casks}/${st.casksMax}`,
  ];
  let x = 16;
  for (const item of items) {
    const bold = item.startsWith('SEALS') || item.startsWith('FUEL');
    text(ctx, item, x, MAP_H + 26, 16, '#e8eefc', bold ? 'bold' : 'normal');
    x += ctx.measureText(item).width + 26;
  }
  text(ctx, 'DISCOVERY LOG', 16, MAP_H + 50, 12, '#ffd97a');
  text(ctx, st.log[0] ?? '', 16, MAP_H + 68, 13, '#c8d4ee', 'normal');
}

// ---- banners ----

function banner(ctx, title, sub, y = 66) {
  const w = 620, x = (MAP_W - w) / 2;
  ctx.fillStyle = 'rgba(11, 18, 38, 0.92)';
  ctx.fillRect(x, y, w, 74);
  ctx.strokeStyle = '#8fd6a0';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, 74);
  text(ctx, title, x + w / 2, y + 32, 22, '#e8f5e9', 'bold', 'center');
  text(ctx, sub, x + w / 2, y + 58, 15, '#8fd6a0', 'normal', 'center');
}

// ---- the well (shot 3): the deep well, big numbers ----

function drawWell(ctx, st) {
  ctx.fillStyle = '#0a1a30';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  // The shaft: a deep column of water, light falling from the surface.
  const g = ctx.createLinearGradient(0, 0, 0, MAP_H);
  g.addColorStop(0, '#2e6ea8');
  g.addColorStop(0.5, '#173d66');
  g.addColorStop(1, '#081826');
  ctx.fillStyle = g;
  ctx.fillRect(150, 0, 580, MAP_H);
  ctx.fillStyle = 'rgba(220, 235, 255, 0.12)';
  for (const [x, w] of [[260, 40], [420, 26], [560, 52]]) {
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w + 60, MAP_H); ctx.lineTo(x + 60, MAP_H);
    ctx.closePath(); ctx.fill();
  }
  // Bubbles rising.
  ctx.fillStyle = 'rgba(220, 235, 255, 0.5)';
  for (const [x, y, r] of [[300, 200, 4], [340, 320, 3], [480, 150, 5], [520, 380, 3], [620, 260, 4], [380, 480, 3]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // The rope, from the surface down to the casks.
  ctx.strokeStyle = '#ffd97a';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.moveTo(440, 60); ctx.lineTo(440, 540); ctx.stroke();
  ctx.setLineDash([]);
  // Two drowned casks, glowing at 36 fathoms.
  for (const [x, y] of [[410, 540], [480, 556]]) {
    ctx.fillStyle = '#8a5a28';
    ctx.fillRect(x - 22, y - 16, 44, 32);
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 22, y - 16, 44, 32);
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.stroke();
  }
  text(ctx, '36 FATHOMS — THE DROWNED CASKS', 440, 610, 15, '#ffd97a', 'bold', 'center');
  // DEPTH panel on the left.
  ctx.fillStyle = '#101a30';
  ctx.fillRect(0, 0, 150, MAP_H);
  text(ctx, 'DEPTH', 18, 100, 16, '#ffd97a');
  for (const [d, y] of [[0, 140], [12, 280], [24, 410], [36, 540]]) {
    ctx.strokeStyle = '#2a3a5c';
    ctx.beginPath(); ctx.moveTo(18, y); ctx.lineTo(132, y); ctx.stroke();
    text(ctx, `${d} FATHOMS`, 18, y - 8, 13, '#dbe7ff');
  }
  text(ctx, '36 FATHOMS', 18, 580, 14, '#8fd6a0');
  // The dive's big numbers, as a banner over the well.
  banner(ctx, 'DEEP-WELL DIVE — 2 CASKS RECOVERED', 'CASKS 7 → 9 · HULL 84 → 78 · CREW 12 → 14');
}

// ---- main entry ----

export function render(ctx, st, view, t = 0, convoyPos = null) {
  ctx.clearRect(0, 0, 1280, 720);
  if (view === 'well') {
    drawWell(ctx, st);
    drawRightPanel(ctx, st, 'map');
    drawBottomBar(ctx, st);
    drawTop(ctx, st);
    return;
  }
  drawFlat(ctx);
  drawSky(ctx);
  drawTrail(ctx, t);
  drawPlaces(ctx, st);
  const here = worldById(st.at);
  if (convoyPos) drawConvoy(ctx, convoyPos.x, convoyPos.y, convoyPos.angle ?? 0.4, t);
  else if (here) drawConvoy(ctx, here.x, here.y, HEADINGS[here.id] ?? 0, t);
  drawRightPanel(ctx, st, view === 'arrival' ? 'arrival' : 'map');
  if (view === 'survey') banner(ctx, 'SURVEY 100% — OLD ROAD FOUND', 'LEGS −2 FUEL FROM HERE · SITES 18 → 19', 556);
  if (view === 'arrival' || st.won) banner(ctx, 'THE LAST WATER REACHES VERDANT', 'SEALS 3/3 — THE FLAT LIVES · CONTRACTS 5 → 6', 556);
  drawBottomBar(ctx, st);
  drawTop(ctx, st);
}

function drawTop(ctx, st) {
  text(ctx, 'THE LAST CARAVAN', 16, 34, 26, '#f2ead8');
  text(ctx, 'Captain Sefira Kade · rover-convoy HALCYON · planet ALKALI — two moons, one last road', 16, 56, 14, '#e8dcc8', 'normal');
  text(ctx, 'THE WHITEOUT BURIES THE ROAD', MAP_W - 16, 30, 15, '#e8a56b', 'bold', 'right');
  text(ctx, `SOL ${st.sol} · DRY BY SOL ${DEADLINE_SOL}`, MAP_W - 16, 50, 13, '#d8b48c', 'normal', 'right');
}
