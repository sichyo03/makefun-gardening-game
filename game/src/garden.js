// Sunpetal Garden — working the beds: till, plant, water, harvest, spray, fertilize.
// One job: what a click on a plot does, with instant particles and floating text.

import { FERT_COST } from './config.js';
import { CROP_BY_ID, isRipe, stageOf } from './crops.js';
import { canCapacity, emptyPlot } from './state.js';

function burst(state, x, y, color, n = 10, speed = 60) {
  for (let i = 0; i < n; i++) {
    const a = state.rng() * Math.PI * 2;
    const v = speed * (0.4 + state.rng() * 0.8);
    state.particles.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 40,
      life: 0.7,
      born: state.time,
      color,
      size: 2 + state.rng() * 3,
    });
  }
}

function floatText(state, x, y, text, color) {
  state.floaters.push({ x, y, text, color, born: state.time });
}

function spendEnergy(state) {
  if (state.energy <= 0) {
    state.message = 'Out of energy — press N (or the Sleep button) to end the day.';
    return false;
  }
  state.energy -= 1;
  return true;
}

// Apply the current tool to a plot. cx, cy = plot centre in canvas pixels (for effects).
export function workPlot(state, plot, cx, cy) {
  const tool = state.tool;

  if (plot.withered) {
    if (!spendEnergy(state)) return;
    Object.assign(plot, emptyPlot());
    plot.tilled = true;
    burst(state, cx, cy, '#9a7b4f', 8);
    floatText(state, cx, cy - 20, 'Cleared', '#c9a86a');
    state.message = 'Withered crop cleared. The bed is ready again.';
    return;
  }

  if (tool === 'hoe') {
    if (plot.tilled) { state.message = 'That bed is already tilled.'; return; }
    if (!spendEnergy(state)) return;
    plot.tilled = true;
    burst(state, cx, cy, '#8a6b42', 12);
    floatText(state, cx, cy - 20, 'Tilled!', '#e8d5ae');
    state.message = 'Bed tilled. Pick a seed and plant it.';
    return;
  }

  if (tool === 'seed') {
    if (!plot.tilled) { state.message = 'Till the bed with the hoe first.'; return; }
    if (plot.cropId) { state.message = 'Something already grows here.'; return; }
    const crop = CROP_BY_ID[state.pickedSeed];
    if ((state.seeds[crop.id] || 0) <= 0) {
      state.message = `No ${crop.name} seeds left — buy more in the market panel.`;
      return;
    }
    if (!spendEnergy(state)) return;
    state.seeds[crop.id] -= 1;
    plot.cropId = crop.id;
    plot.growth = 0;
    burst(state, cx, cy, crop.leaf, 8, 40);
    floatText(state, cx, cy - 20, `${crop.name} planted`, '#b5e48c');
    state.message = `${crop.name} planted. Water it so it grows tonight.`;
    return;
  }

  if (tool === 'can') {
    if (!plot.tilled) { state.message = 'Till the bed first — water needs soil.'; return; }
    if (state.canWater <= 0) { state.message = 'The can is empty — click the well to refill.'; return; }
    if (plot.moisture >= 2) { state.message = 'This bed is already soaked.'; return; }
    if (!spendEnergy(state)) return;
    state.canWater -= 1;
    plot.moisture = 2;
    state.gardener.watering = true;
    state.gardener.x = cx - 34;
    state.gardener.y = cy + 6;
    burst(state, cx, cy - 6, '#6db7f2', 14, 45);
    floatText(state, cx, cy - 24, 'Watered', '#9fd4ff');
    state.message = 'Watered. It will grow tonight.';
    return;
  }

  if (tool === 'hand') {
    if (!plot.cropId) { state.message = 'Nothing to pick here.'; return; }
    const crop = CROP_BY_ID[plot.cropId];
    if (!isRipe(crop, plot.growth)) {
      state.message = `${crop.name} is at stage ${stageOf(crop, plot.growth)} of 4 — not ripe yet.`;
      return;
    }
    if (!spendEnergy(state)) return;
    state.harvest[crop.id] = (state.harvest[crop.id] || 0) + 1;
    state.harvestedThisSeason[crop.id] = true;
    state.totalHarvested += 1;
    burst(state, cx, cy - 8, crop.fruit, 12, 55);
    floatText(state, cx, cy - 26, `+1 ${crop.name}`, '#ffe08a');
    if (crop.regrow) {
      plot.growth = crop.growthDays - 2; // back to mature, fruits again soon
      state.message = `${crop.name} picked — the plant will fruit again.`;
    } else {
      plot.cropId = null;
      plot.growth = 0;
      plot.pests = false;
      state.message = `${crop.name} picked! Sell the basket in the market panel.`;
    }
    return;
  }

  if (tool === 'spray') {
    if (!plot.pests) { state.message = 'No aphids on this bed.'; return; }
    if (!spendEnergy(state)) return;
    plot.pests = false;
    burst(state, cx, cy - 6, '#c9f27f', 10, 40);
    floatText(state, cx, cy - 22, 'Aphids gone!', '#c9f27f');
    state.message = 'Aphids cleared. The crop can grow again.';
    return;
  }

  if (tool === 'fert') {
    if (!plot.tilled) { state.message = 'Till the bed first — fertilizer needs soil.'; return; }
    if (plot.fertilized) { state.message = 'This bed is already fertilized for tonight.'; return; }
    if (plot.cropId && isRipe(CROP_BY_ID[plot.cropId], plot.growth)) {
      state.message = 'Already ripe — fertilizer would be wasted. Pick it instead.';
      return;
    }
    if (state.coins < FERT_COST) {
      state.message = `Fertilizer costs ${FERT_COST} coins — sell some produce first.`;
      return;
    }
    if (!spendEnergy(state)) return;
    state.coins -= FERT_COST;
    plot.fertilized = true;
    burst(state, cx, cy - 6, '#e8d44d', 12, 45);
    floatText(state, cx, cy - 24, 'Fertilized +1', '#ffe97a');
    state.message = `Fertilized for ${FERT_COST} coins — this bed grows an extra step tonight.`;
    return;
  }
}

export function refillCan(state) {
  state.canWater = canCapacity(state);
  state.message = 'Watering can refilled at the well.';
  burst(state, state.gardener.x + 20, state.gardener.y - 10, '#6db7f2', 10, 40);
}
