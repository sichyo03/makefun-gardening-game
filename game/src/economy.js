// Sunpetal Garden — money: buying seeds and upgrades, selling the harvest.
// One job: coins in, coins out. Prices come from crops.js (season-loved pays +50%).

import { ENERGY_PER_DAY, GOLD_HOE_ENERGY, UPGRADES } from './config.js';
import { CROP_BY_ID, priceToday } from './crops.js';
import { seasonOf } from './calendar.js';
import { canCapacity } from './state.js';

// Buy a one-time upgrade. The new can arrives full; the hoe's extra energy
// is usable today, so the purchase pays off the moment it is made.
export function buyUpgrade(state, upgradeId) {
  const upgrade = UPGRADES.find((u) => u.id === upgradeId);
  if (!upgrade) return false;
  if (state.upgrades[upgradeId]) {
    state.message = `${upgrade.name} is already yours.`;
    return false;
  }
  if (state.coins < upgrade.cost) {
    state.message = `${upgrade.name} costs ${upgrade.cost} coins — sell some produce first.`;
    return false;
  }
  state.coins -= upgrade.cost;
  state.upgrades[upgradeId] = true;
  if (upgradeId === 'bigCan') state.canWater = canCapacity(state);
  if (upgradeId === 'goldHoe') state.energy += GOLD_HOE_ENERGY - ENERGY_PER_DAY;
  state.message = `${upgrade.name} bought for ${upgrade.cost} coins — ${upgrade.blurb.toLowerCase()}!`;
  return true;
}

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
