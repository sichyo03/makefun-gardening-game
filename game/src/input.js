// Sunpetal Garden — input: mouse clicks and keys, routed to the garden rules.
// One job: turn player gestures into actions. What actions DO lives in garden.js.

import { TOOLS } from './config.js';
import { workPlot, refillCan } from './garden.js';
import { buySeed, buyUpgrade, sellHarvest } from './economy.js';
import { advanceDay } from './calendar.js';
import { UI, plotCenter } from './render.js';

function hit(rect, x, y) {
  return rect && x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function handleClick(state, x, y) {
  // A day summary waits for any click.
  if (state.daySummary) {
    state.daySummary = null;
    return;
  }
  if (hit(UI.well, x, y)) {
    state.gardener.x = UI.well.x - 30;
    state.gardener.y = UI.well.y + 60;
    refillCan(state);
    return;
  }
  if (hit(UI.sell, x, y)) {
    sellHarvest(state);
    return;
  }
  if (hit(UI.sleep, x, y)) {
    advanceDay(state);
    return;
  }
  for (const t of UI.tools) {
    if (hit(t, x, y)) {
      state.tool = t.id;
      state.message = `${TOOLS.find((k) => k.id === t.id).hint} — click a bed.`;
      return;
    }
  }
  for (const u of UI.upgrades) {
    if (hit(u, x, y)) {
      buyUpgrade(state, u.id);
      return;
    }
  }
  for (const s of UI.seeds) {
    if (hit(s, x, y)) {
      state.pickedSeed = s.id;
      state.tool = 'seed';
      state.message = `Picked ${s.id} seeds. Click a tilled bed to plant.`;
      return;
    }
  }
  for (const p of UI.plots) {
    if (hit(p, x, y)) {
      const c = plotCenter(p.index);
      if (state.tool !== 'can') {
        state.gardener.x = c.x - 40;
        state.gardener.y = c.y + 4;
        state.gardener.watering = false;
      }
      workPlot(state, state.plots[p.index], c.x, c.y);
      return;
    }
  }
}

export function handleKey(state, key) {
  const k = key.toLowerCase();
  if (state.daySummary) {
    state.daySummary = null;
    return;
  }
  const tool = TOOLS.find((t) => t.key === k);
  if (tool) {
    state.tool = tool.id;
    state.message = `${tool.hint} — click a bed.`;
    return;
  }
  if (k === 'n' || k === ' ') {
    advanceDay(state);
    return;
  }
  if (k === 's') {
    sellHarvest(state);
    return;
  }
  if (k === 'b') {
    buySeed(state, state.pickedSeed);
    return;
  }
  // Arrow keys walk the gardener around the beds.
  const step = 26;
  if (k === 'arrowleft') state.gardener.x = Math.max(30, state.gardener.x - step);
  if (k === 'arrowright') state.gardener.x = Math.min(830, state.gardener.x + step);
  if (k === 'arrowup') state.gardener.y = Math.max(170, state.gardener.y - step);
  if (k === 'arrowdown') state.gardener.y = Math.min(640, state.gardener.y + step);
}
