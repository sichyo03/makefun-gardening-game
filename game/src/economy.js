// Sunpetal Garden — money: buying seeds, selling the harvest, the market board.
// One job: coins in, coins out. Prices come from crops.js (season-loved pays +50%).

import { CROP_BY_ID, priceToday } from './crops.js';
import { seasonOf } from './calendar.js';

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (state.coins < crop.seedCost) {
    state.message = `Not enough coins for ${crop.name} seeds (${crop.seedCost}c).`;
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  state.message = `Bought a ${crop.name} seed for ${crop.seedCost} coins.`;
  return true;
}

// Sell everything in the basket at today's prices. Returns coins earned.
export function sellHarvest(state) {
  const season = seasonOf(state).id;
  let earned = 0;
  let units = 0;
  for (const [cropId, count] of Object.entries(state.harvest)) {
    if (!count) continue;
    earned += priceToday(CROP_BY_ID[cropId], season) * count;
    units += count;
    state.harvest[cropId] = 0;
  }
  if (units === 0) {
    state.message = 'The harvest basket is empty — pick ripe crops first.';
    return 0;
  }
  state.coins += earned;
  state.totalEarned += earned;
  state.message = `Sold ${units} produce for ${earned} coins!`;
  return earned;
}

export function basketCount(state) {
  return Object.values(state.harvest).reduce((a, b) => a + b, 0);
}

export function basketValue(state) {
  const season = seasonOf(state).id;
  return Object.entries(state.harvest).reduce(
    (sum, [cropId, count]) => sum + priceToday(CROP_BY_ID[cropId], season) * (count || 0),
    0,
  );
}
