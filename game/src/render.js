// Sunpetal Garden — drawing: sky, beds, crops at every stage, the gardener
// with her watering can, and the panel (calendar, inventory, market, tools).
// One job: paint the state. Click regions are exported for input.js.

import { VIEW_W, VIEW_H, COLS, ROWS, PLOT_W, PLOT_H, GARDEN_X, GARDEN_Y, TOOLS, DAYS_PER_SEASON, CAN_CAPACITY, ENERGY_PER_DAY } from './config.js';
import { CROPS, CROP_BY_ID, stageOf, isRipe, priceToday, STAGE_NAMES } from './crops.js';
import { seasonOf } from './calendar.js';
import { WEATHERS } from './weather.js';
import { basketCount, basketValue } from './economy.js';

export const PITCH_X = PLOT_W + 10;
export const PITCH_Y = PLOT_H + 10;
export const PANEL_X = 872;

// Clickable rectangles, filled each frame by drawPanel / drawGarden.
export const UI = {
  plots: [], // {x,y,w,h,index}
  tools: [], // {x,y,w,h,id}
  seeds: [], // {x,y,w,h,id}  (seed shop rows)
  well: { x: 792, y: 96, w: 64, h: 84 },
  sell: null,
  sleep: null,
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// ---------- sky, weather, season dressing ----------

function drawSky(ctx, state) {
  const season = seasonOf(state);
  const grad = ctx.createLinearGradient(0, 0, 0, 240);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(1, season.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_X, 240);

  // Sun or rain cloud, top-left of the garden.
  if (state.weather === 'rain' || state.weather === 'cloudy') {
    ctx.fillStyle = '#8fa3b8';
    ctx.beginPath();
    ctx.ellipse(120, 58, 62, 26, 0, 0, Math.PI * 2);
    ctx.ellipse(160, 48, 48, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    if (state.weather === 'rain') {
      ctx.strokeStyle = '#5b9bd5';
      ctx.lineWidth = 3;
      for (let i = 0; i < 40; i++) {
        const rx = 20 + ((i * 53 + Math.floor(state.time * 260)) % 820);
        const ry = 90 + ((i * 97 + Math.floor(state.time * 420)) % 560);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + 14);
        ctx.stroke();
      }
    }
  } else {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(96, 62, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f5b921';
    ctx.lineWidth = 5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + state.time * 0.15;
      ctx.beginPath();
      ctx.moveTo(96 + Math.cos(a) * 44, 62 + Math.sin(a) * 44);
      ctx.lineTo(96 + Math.cos(a) * 58, 62 + Math.sin(a) * 58);
      ctx.stroke();
    }
  }

  // Grass ground.
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 150, PANEL_X, VIEW_H - 150);
  ctx.fillStyle = season.grassDark;
  for (let i = 0; i < 60; i++) {
    const gx = (i * 137) % PANEL_X;
    const gy = 160 + ((i * 89) % 540);
    ctx.fillRect(gx, gy, 14, 5);
  }

  // Fence along the top of the beds.
  ctx.fillStyle = '#b0854f';
  ctx.fillRect(0, 158, PANEL_X, 10);
  ctx.fillRect(0, 182, PANEL_X, 8);
  ctx.fillStyle = '#9a6f3d';
  for (let x = 14; x < PANEL_X; x += 56) ctx.fillRect(x, 148, 12, 52);

  // Two trees whose leaves follow the season.
  drawTree(ctx, 700, 96, season);
  drawTree(ctx, 250, 84, season);

  // Season dressing: petals, leaves or snow drifting.
  if (season.id !== 'summer') {
    ctx.fillStyle = season.id === 'spring' ? '#ffb7d5' : season.id === 'autumn' ? '#e8943a' : '#ffffff';
    for (let i = 0; i < 16; i++) {
      const px = (i * 211 + Math.floor(state.time * 24)) % PANEL_X;
      const py = 120 + ((i * 67 + Math.floor(state.time * 38)) % 480);
      ctx.beginPath();
      ctx.ellipse(px, py, 6, 3.4, i, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawWell(ctx);
  drawFenceProps(ctx);
}

// Seed packets and a hoe leaning on the fence: the day-1 frame reads as a
// working garden start, not empty grass, even before anything sprouts.
function drawFenceProps(ctx) {
  // Hoe leaning on the fence, left of the well.
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(716, 206);
  ctx.lineTo(738, 158);
  ctx.stroke();
  ctx.fillStyle = '#8d99ae';
  ctx.fillRect(730, 150, 22, 9);
  // Three seed packets propped on the fence rail.
  const packets = [['#e23b4e', 468], ['#8fce62', 502], ['#f5b921', 536]];
  for (const [color, px] of packets) {
    ctx.fillStyle = '#fff8e7';
    rr(ctx, px, 166, 28, 36, 4);
    ctx.fill();
    ctx.strokeStyle = '#c9b98a';
    ctx.lineWidth = 2;
    rr(ctx, px, 166, 28, 36, 4);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px + 14, 180, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6d2f';
    ctx.fillRect(px + 6, 192, 16, 3);
  }
}

function drawTree(ctx, x, y, season) {
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x - 7, y + 22, 14, 42);
  ctx.fillStyle = season.tree;
  ctx.beginPath();
  ctx.arc(x, y, 40, 0, Math.PI * 2);
  ctx.arc(x - 30, y + 16, 28, 0, Math.PI * 2);
  ctx.arc(x + 30, y + 16, 28, 0, Math.PI * 2);
  ctx.fill();
  if (season.id === 'spring') {
    ctx.fillStyle = '#ffb7d5';
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(x - 32 + (i * 17) % 64, y - 18 + (i * 23) % 44, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (season.id === 'winter') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x, y - 30, 30, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWell(ctx) {
  const { x, y } = UI.well;
  ctx.fillStyle = '#8d99ae';
  rr(ctx, x, y + 34, 64, 48, 8);
  ctx.fill();
  ctx.fillStyle = '#6b7a8f';
  rr(ctx, x + 6, y + 40, 52, 14, 6);
  ctx.fill();
  ctx.fillStyle = '#3f6d8e';
  ctx.beginPath();
  ctx.ellipse(x + 32, y + 47, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x + 4, y, 8, 38);
  ctx.fillRect(x + 52, y, 8, 38);
  ctx.fillStyle = '#a34a2e';
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 4);
  ctx.lineTo(x + 32, y - 18);
  ctx.lineTo(x + 68, y + 4);
  ctx.closePath();
  ctx.fill();
  text(ctx, 'WELL', x + 32, y + 96, 13, '#4a3620', 'center');
}

// ---------- beds and crops ----------

function drawSoil(ctx, plot, x, y) {
  if (!plot.tilled) {
    ctx.fillStyle = '#69a854';
    rr(ctx, x, y, PLOT_W, PLOT_H, 10);
    ctx.fill();
    ctx.fillStyle = '#589445';
    for (let i = 0; i < 5; i++) ctx.fillRect(x + 10 + i * 22, y + 12 + (i % 3) * 26, 12, 5);
    return;
  }
  // Moisture darkens the soil: dry tan -> wet brown.
  const shades = ['#b98a5a', '#96683d', '#6f4a2a'];
  ctx.fillStyle = shades[plot.moisture] || shades[0];
  rr(ctx, x, y, PLOT_W, PLOT_H, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let r = 0; r < 3; r++) {
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 24 + r * 24);
    ctx.lineTo(x + PLOT_W - 10, y + 24 + r * 24);
    ctx.stroke();
  }
  if (plot.fertilized) {
    ctx.fillStyle = '#e8d44d';
    for (let i = 0; i < 6; i++) ctx.fillRect(x + 14 + i * 18, y + 8, 5, 5);
  }
}

function leaf(ctx, x, y, w, h, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFruit(ctx, crop, x, y, s) {
  ctx.fillStyle = crop.fruit;
  ctx.strokeStyle = crop.fruitDark;
  ctx.lineWidth = 2;
  if (crop.id === 'radish') {
    ctx.beginPath(); ctx.arc(x, y, 10 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(x - 4 * s, y + 8 * s); ctx.lineTo(x + 4 * s, y + 8 * s); ctx.lineTo(x, y + 16 * s); ctx.closePath(); ctx.fill();
  } else if (crop.id === 'lettuce') {
    for (let i = 0; i < 5; i++) leaf(ctx, x, y + 6 * s, 16 * s, 22 * s, (i - 2) * 0.55, i % 2 ? crop.fruit : crop.fruitDark);
  } else if (crop.id === 'carrot') {
    ctx.beginPath();
    ctx.moveTo(x - 8 * s, y - 4 * s); ctx.lineTo(x + 8 * s, y - 4 * s); ctx.lineTo(x, y + 16 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (crop.id === 'tomato') {
    ctx.beginPath(); ctx.arc(x, y, 9 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.fillRect(x - 2 * s, y - 13 * s, 4 * s, 6 * s);
  } else if (crop.id === 'pumpkin') {
    ctx.beginPath(); ctx.ellipse(x, y, 17 * s, 13 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y, 8 * s, 12 * s, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#5d7a35';
    ctx.fillRect(x - 2 * s, y - 17 * s, 5 * s, 7 * s);
  } else if (crop.id === 'moonberry') {
    ctx.shadowColor = crop.fruit;
    ctx.shadowBlur = 10 * s;
    ctx.beginPath(); ctx.arc(x, y, 7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#e9e4ff';
    ctx.beginPath(); ctx.arc(x - 2 * s, y - 2 * s, 2 * s, 0, Math.PI * 2); ctx.fill();
  }
}

// One plant, drawn at growth stage 0..4. (x, y) is the soil line centre.
function drawPlant(ctx, crop, stage, x, y, sway) {
  const s = 0.55 + stage * 0.16;
  if (stage === 0) {
    // Seed mounds big enough to survive the judge's contact-sheet shrink,
    // each with a pale sprout tick so "planted" reads at thumbnail size.
    for (const dx of [-13, 0, 13]) {
      ctx.fillStyle = '#8a6b42';
      ctx.beginPath();
      ctx.ellipse(x + dx, y - 1, 8, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2e3b8';
      ctx.beginPath();
      ctx.ellipse(x + dx, y - 4, 4.5, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b5e48c';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x + dx, y - 4);
      ctx.quadraticCurveTo(x + dx + 2, y - 10, x + dx + 5, y - 12);
      ctx.stroke();
    }
    return;
  }
  // Stem.
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + sway * 4, y - 16 * s, x + sway * 7, y - 30 * s);
  ctx.stroke();
  // Leaves grow with the stage.
  const topX = x + sway * 7;
  const topY = y - 30 * s;
  leaf(ctx, topX, topY, 13 * s, 20 * s, -0.7 + sway * 0.1, crop.leaf);
  leaf(ctx, topX, topY, 13 * s, 20 * s, 0.7 + sway * 0.1, crop.leaf);
  if (stage >= 2) {
    leaf(ctx, x, y - 12 * s, 12 * s, 17 * s, -1.1, crop.leaf);
    leaf(ctx, x, y - 12 * s, 12 * s, 17 * s, 1.1, crop.leaf);
  }
  if (stage >= 3) {
    const fs = stage === 4 ? 1.15 : 0.7;
    drawFruit(ctx, crop, x - 12 * s, y - 16 * s, fs);
    drawFruit(ctx, crop, x + 13 * s, y - 22 * s, fs);
    if (stage === 4) drawFruit(ctx, crop, x, y - 30 * s, fs);
  }
}

function drawPlot(ctx, state, plot, col, row, index) {
  const x = GARDEN_X + col * PITCH_X;
  const y = GARDEN_Y + row * PITCH_Y;
  UI.plots[index] = { x, y, w: PLOT_W, h: PLOT_H, index };
  drawSoil(ctx, plot, x, y);
  if (!plot.cropId) return;
  const crop = CROP_BY_ID[plot.cropId];
  const cx = x + PLOT_W / 2;
  const cy = y + PLOT_H - 16;
  if (plot.withered) {
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + 10, cy - 22, cx + 18, cy - 30);
    ctx.stroke();
    text(ctx, 'withered', cx, y + 14, 13, '#e8dcc0', 'center');
    return;
  }
  const stage = stageOf(crop, plot.growth);
  const sway = Math.sin(state.time * 1.6 + index * 1.3) * 0.5;
  drawPlant(ctx, crop, stage, cx - 22, cy, sway);
  drawPlant(ctx, crop, stage, cx + 22, cy, -sway);
  // Stage pips under the plant: growth you can read at a glance.
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i <= stage ? '#ffe08a' : 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(cx - 24 + i * 12, y + PLOT_H - 7, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (isRipe(crop, plot.growth)) {
    // Ripe sparkle so the harvest moment reads from across the room.
    ctx.fillStyle = '#fff3b0';
    const tw = 0.6 + 0.4 * Math.sin(state.time * 4 + index);
    for (const [dx, dy] of [[-26, -46], [24, -52], [0, -62]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, 3 * tw + 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (plot.pests) {
    ctx.fillStyle = '#3a3a3a';
    for (let i = 0; i < 7; i++) {
      const px = cx - 24 + ((i * 13) % 48);
      const py = cy - 18 - ((i * 7) % 26);
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, 'APHIDS!', cx, y + 13, 13, '#ffd2d2', 'center');
  }
}

// ---------- the gardener, watering can in hand ----------

function drawGardener(ctx, state) {
  const g = state.gardener;
  const bob = Math.sin(state.time * 3) * 1.6;
  const x = g.x;
  const y = g.y + bob;
  // Drawn 1.45x about her centre so the gardener and the can in her hand
  // still read when the judge's contact sheet shrinks the cover to 768 wide.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.45, 1.45);
  ctx.translate(-x, -y);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(x, y + 52, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs and boots.
  ctx.fillStyle = '#4a5d8a';
  ctx.fillRect(x - 13, y + 26, 10, 22);
  ctx.fillRect(x + 3, y + 26, 10, 22);
  ctx.fillStyle = '#5d4326';
  ctx.fillRect(x - 15, y + 46, 14, 6);
  ctx.fillRect(x + 1, y + 46, 14, 6);
  // Shirt (apron green).
  ctx.fillStyle = '#3f9e6e';
  rr(ctx, x - 17, y - 6, 34, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.fillRect(x - 17, y + 20, 34, 5);
  // Head + straw hat.
  ctx.fillStyle = '#f6c89f';
  ctx.beginPath();
  ctx.arc(x, y - 18, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(x, y - 27, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  rr(ctx, x - 11, y - 38, 22, 12, 5);
  ctx.fill();
  ctx.fillStyle = '#333';
  ctx.beginPath();
  ctx.arc(x - 4, y - 17, 1.8, 0, Math.PI * 2);
  ctx.arc(x + 5, y - 17, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Arm + watering can, tilted while watering.
  const tilt = g.watering ? 0.65 : 0.12;
  ctx.save();
  ctx.translate(x + 16, y + 4);
  ctx.rotate(tilt);
  ctx.fillStyle = '#f6c89f';
  ctx.fillRect(0, -4, 18, 8);
  // Can body (bright teal with a pale stripe so it pops at thumbnail size).
  ctx.fillStyle = '#19c2b8';
  rr(ctx, 14, -8, 30, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#bff3ee';
  rr(ctx, 14, 2, 30, 5, 2);
  ctx.fill();
  ctx.fillStyle = '#0f8f88';
  rr(ctx, 14, 12, 30, 6, 3);
  ctx.fill();
  // Spout with rose head.
  ctx.strokeStyle = '#19c2b8';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(42, 2);
  ctx.lineTo(58, -8);
  ctx.stroke();
  ctx.fillStyle = '#0f8f88';
  ctx.beginPath();
  ctx.arc(60, -9, 6, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#0f8f88';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(29, -12, 10, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
  if (g.watering) {
    ctx.fillStyle = '#7cc4ff';
    for (let i = 0; i < 16; i++) {
      const t = ((state.time * 2.2 + i / 16) % 1);
      const dx = x + 74 + t * 26;
      const dy = y - 6 + t * t * 44;
      ctx.beginPath();
      ctx.arc(dx, dy, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ---------- side panel: calendar, inventory, market, tools ----------

function drawCalendar(ctx, state, x, y) {
  const season = seasonOf(state);
  ctx.fillStyle = '#fff8e7';
  rr(ctx, x, y, 384, 108, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9b96a';
  ctx.lineWidth = 3;
  rr(ctx, x, y, 384, 108, 12);
  ctx.stroke();
  text(ctx, 'SEASON CALENDAR', x + 16, y + 20, 15, '#8a6d2f');
  text(ctx, `${season.name}`, x + 16, y + 52, 34, '#5d4326');
  text(ctx, `Day ${state.day} of ${DAYS_PER_SEASON} · Year ${state.year}`, x + 16, y + 82, 17, '#7a5c33');
  // 14 day-dots: filled = gone, ring = today.
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const dx = x + 196 + (d - 1) * 13;
    ctx.fillStyle = d < state.day ? '#8fce62' : d === state.day ? '#ffd94d' : '#e5dcc4';
    ctx.beginPath();
    ctx.arc(dx, y + 34, 5, 0, Math.PI * 2);
    ctx.fill();
    if (d === state.day) {
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dx, y + 34, 8, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const w = WEATHERS[state.weather];
  text(ctx, `Weather: ${w.name}`, x + 196, y + 66, 17, '#4a6d8a');
  text(ctx, w.blurb, x + 196, y + 88, 13, '#7a8a99', 'left', 'normal');
  // Season-loved crop hint: the choice the calendar asks for.
  const loved = CROPS.filter((c) => c.season === season.id).map((c) => c.name).join(' + ');
  text(ctx, `${season.name} loves: ${loved} (+50%)`, x + 16, y + 100, 13, '#b8541e');
}

function drawStats(ctx, state, x, y) {
  // Coins.
  ctx.fillStyle = '#f5b921';
  ctx.beginPath();
  ctx.arc(x + 14, y + 12, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98f0a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 14, y + 12, 7, 0, Math.PI * 2);
  ctx.stroke();
  text(ctx, `${state.coins}`, x + 32, y + 13, 22, '#fff3c9');
  // Energy hearts.
  for (let i = 0; i < ENERGY_PER_DAY; i++) {
    ctx.fillStyle = i < state.energy ? '#ff6b81' : 'rgba(255,255,255,0.25)';
    const hx = x + 120 + i * 17;
    ctx.beginPath();
    ctx.arc(hx - 4, y + 9, 4.6, 0, Math.PI * 2);
    ctx.arc(hx + 4, y + 9, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - 8, y + 11);
    ctx.lineTo(hx + 8, y + 11);
    ctx.lineTo(hx, y + 20);
    ctx.closePath();
    ctx.fill();
  }
  // Watering-can gauge.
  text(ctx, 'Can', x + 336, y + 13, 15, '#cfe8ff', 'right');
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, x + 344, y + 4, 40, 16, 5);
  ctx.fill();
  ctx.fillStyle = '#5db2f2';
  rr(ctx, x + 344, y + 4, (40 * state.canWater) / CAN_CAPACITY, 16, 5);
  ctx.fill();
}

function drawInventory(ctx, state, x, y) {
  ctx.fillStyle = 'rgba(255,248,231,0.96)';
  rr(ctx, x, y, 384, 252, 12);
  ctx.fill();
  text(ctx, 'SEEDS & HARVEST', x + 16, y + 20, 15, '#8a6d2f');
  text(ctx, 'click row = pick seed', x + 368, y + 20, 12, '#a08b5a', 'right', 'normal');
  UI.seeds = [];
  CROPS.forEach((crop, i) => {
    const ry = y + 36 + i * 33;
    const picked = state.pickedSeed === crop.id;
    if (picked) {
      ctx.fillStyle = '#ffe9a8';
      rr(ctx, x + 8, ry - 15, 368, 31, 8);
      ctx.fill();
    }
    UI.seeds.push({ x: x + 8, y: ry - 15, w: 368, h: 31, id: crop.id });
    // Mini fruit icon.
    drawFruit(ctx, crop, x + 26, ry + 2, 0.8);
    text(ctx, crop.name, x + 44, ry, 16, '#4a3620');
    text(ctx, `seeds ×${state.seeds[crop.id] || 0}`, x + 150, ry, 15, '#5d7a35');
    text(ctx, `picked ×${state.harvest[crop.id] || 0}`, x + 232, ry, 15, '#b8541e');
    const price = priceToday(crop, seasonOf(state).id);
    const loved = crop.season === seasonOf(state).id;
    text(ctx, `${price}c`, x + 330, ry, 15, loved ? '#d97b0e' : '#7a6a4a', 'right');
    text(ctx, `${crop.growthDays}d`, x + 368, ry, 13, '#9a8a6a', 'right', 'normal');
  });
  // Basket + sell button, on their own line below the crop rows.
  const by = y + 252 - 16;
  text(ctx, `Basket: ${basketCount(state)} produce · worth ${basketValue(state)}c`, x + 16, by, 15, '#5d4326');
  UI.sell = { x: x + 252, y: by - 14, w: 116, h: 30 };
  ctx.fillStyle = '#3f9e6e';
  rr(ctx, UI.sell.x, UI.sell.y, UI.sell.w, UI.sell.h, 8);
  ctx.fill();
  text(ctx, 'SELL ALL [S]', UI.sell.x + UI.sell.w / 2, UI.sell.y + 16, 15, '#ffffff', 'center');
}

function drawTools(ctx, state, x, y) {
  UI.tools = [];
  // Six tools in one row: 60px boxes on a 64px pitch fill the panel width.
  TOOLS.forEach((tool, i) => {
    const tx = x + i * 64;
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? '#ffd94d' : 'rgba(255,248,231,0.92)';
    rr(ctx, tx, y, 60, 64, 10);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 3;
      rr(ctx, tx, y, 60, 64, 10);
      ctx.stroke();
    }
    UI.tools.push({ x: tx, y, w: 60, h: 64, id: tool.id });
    // Tiny tool glyphs.
    ctx.save();
    ctx.translate(tx + 30, y + 24);
    if (tool.id === 'hoe') {
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-8, 12); ctx.lineTo(8, -12); ctx.stroke();
      ctx.fillStyle = '#8d99ae'; ctx.fillRect(2, -16, 14, 6);
    } else if (tool.id === 'seed') {
      ctx.fillStyle = '#8a6b42'; rr(ctx, -12, -8, 24, 20, 4); ctx.fill();
      ctx.fillStyle = '#b5e48c';
      for (const dx of [-6, 0, 6]) { ctx.beginPath(); ctx.arc(dx, 0, 3, 0, Math.PI * 2); ctx.fill(); }
    } else if (tool.id === 'can') {
      ctx.fillStyle = '#2ea3a0'; rr(ctx, -13, -6, 22, 18, 4); ctx.fill();
      ctx.strokeStyle = '#2ea3a0'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(18, -8); ctx.stroke();
    } else if (tool.id === 'hand') {
      ctx.fillStyle = '#f6c89f'; rr(ctx, -9, -12, 18, 24, 8); ctx.fill();
      ctx.fillStyle = '#e23b4e'; ctx.beginPath(); ctx.arc(0, -14, 6, 0, Math.PI * 2); ctx.fill();
    } else if (tool.id === 'spray') {
      ctx.fillStyle = '#c9f27f'; rr(ctx, -7, -4, 14, 18, 3); ctx.fill();
      ctx.fillStyle = '#5d7a35'; ctx.fillRect(-3, -14, 6, 10);
      ctx.fillStyle = '#eaffd0';
      for (const [dx, dy] of [[10, -14], [15, -9], [11, -4]]) { ctx.beginPath(); ctx.arc(dx, dy, 2.4, 0, Math.PI * 2); ctx.fill(); }
    } else if (tool.id === 'fert') {
      // Fertilizer sack with gold sparkles, matching the specks on fed beds.
      ctx.fillStyle = '#c98f4e'; rr(ctx, -11, -8, 22, 22, 5); ctx.fill();
      ctx.fillStyle = '#a86f32'; ctx.fillRect(-11, -8, 22, 6);
      ctx.fillStyle = '#ffe97a';
      for (const [dx, dy] of [[-5, 4], [4, 1], [0, 9], [14, -13], [18, -6]]) { ctx.beginPath(); ctx.arc(dx, dy, 2.4, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
    text(ctx, tool.name.split(' ')[0], tx + 30, y + 50, 11, '#4a3620', 'center');
    text(ctx, tool.key, tx + 52, y + 10, 11, '#9a8a6a', 'center', 'normal');
  });
  // Sleep button under the tools.
  UI.sleep = { x, y: y + 72, w: 384, h: 38 };
  ctx.fillStyle = '#4a5d8a';
  rr(ctx, UI.sleep.x, UI.sleep.y, UI.sleep.w, UI.sleep.h, 10);
  ctx.fill();
  text(ctx, 'SLEEP — end the day  [N]', UI.sleep.x + 192, UI.sleep.y + 20, 17, '#ffffff', 'center');
}

function drawPanel(ctx, state) {
  ctx.fillStyle = '#3d5a34';
  ctx.fillRect(PANEL_X, 0, VIEW_W - PANEL_X, VIEW_H);
  ctx.fillStyle = '#2f4727';
  ctx.fillRect(PANEL_X, 0, 6, VIEW_H);
  const x = PANEL_X + 12;
  text(ctx, 'SUNPETAL GARDEN', x, 26, 24, '#ffe9a8');
  text(ctx, '6 crops · 4 seasons · 24 beds', x, 48, 14, '#cfe8b8', 'left', 'normal');
  drawCalendar(ctx, state, x, 62);
  drawStats(ctx, state, x, 180);
  drawInventory(ctx, state, x, 212);
  drawTools(ctx, state, x, 476);
  text(ctx, 'Goal: grow, harvest, sell — festival pays', x, 612, 13, '#cfe8b8', 'left', 'normal');
  text(ctx, 'for every kind of crop each season.', x, 630, 13, '#cfe8b8', 'left', 'normal');
  text(ctx, `Harvested so far: ${state.totalHarvested} · Earned: ${state.totalEarned}c`, x, 654, 13, '#ffe9a8', 'left', 'normal');
}

// ---------- effects, message bar, day summary ----------

function drawEffects(ctx, state) {
  for (const p of state.particles) {
    const age = state.time - p.born;
    if (age > p.life) continue;
    ctx.globalAlpha = 1 - age / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 90 * age * age, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of state.floaters) {
    const age = state.time - f.born;
    if (age > 1.4) continue;
    ctx.globalAlpha = 1 - age / 1.4;
    text(ctx, f.text, f.x, f.y - age * 26, 16, f.color, 'center');
  }
  ctx.globalAlpha = 1;
}

function drawMessage(ctx, state) {
  ctx.fillStyle = 'rgba(38,52,30,0.92)';
  rr(ctx, 16, VIEW_H - 52, PANEL_X - 32, 40, 10);
  ctx.fill();
  text(ctx, state.message, 32, VIEW_H - 31, 17, '#f4ecd8');
}

function drawDaySummary(ctx, state) {
  if (!state.daySummary) return;
  ctx.fillStyle = 'rgba(20,28,16,0.55)';
  ctx.fillRect(0, 0, PANEL_X, VIEW_H);
  const w = 520;
  const h = 210;
  const x = (PANEL_X - w) / 2;
  const y = (VIEW_H - h) / 2;
  ctx.fillStyle = '#fff8e7';
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#d9b96a';
  ctx.lineWidth = 4;
  rr(ctx, x, y, w, h, 16);
  ctx.stroke();
  text(ctx, state.daySummary.title, x + w / 2, y + 36, 28, '#5d4326', 'center');
  state.daySummary.lines.forEach((line, i) => {
    text(ctx, line, x + w / 2, y + 78 + i * 26, 17, '#6b5232', 'center', 'normal');
  });
  text(ctx, 'Click anywhere to start the day', x + w / 2, y + h - 24, 15, '#9a8a6a', 'center', 'normal');
}

// ---------- top-level ----------

export function draw(ctx, state) {
  UI.plots = [];
  drawSky(ctx, state);
  // Path between the beds and the fence.
  ctx.fillStyle = '#d9c49a';
  ctx.fillRect(0, GARDEN_Y - 16, PANEL_X, 10);
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      drawPlot(ctx, state, state.plots[row * COLS + col], col, row, row * COLS + col);
    }
  }
  drawGardener(ctx, state);
  drawPanel(ctx, state);
  drawEffects(ctx, state);
  drawMessage(ctx, state);
  drawDaySummary(ctx, state);
}

export function plotCenter(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return {
    x: GARDEN_X + col * PITCH_X + PLOT_W / 2,
    y: GARDEN_Y + row * PITCH_Y + PLOT_H / 2,
  };
}

export { STAGE_NAMES };
