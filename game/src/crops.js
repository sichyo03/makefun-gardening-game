// Sunpetal Garden — the six crops: what they cost, how fast they grow, what they pay.
// One job: crop data + the growth-stage maths every other module shares.

// growthDays: watered days from seed to ripe. Stages: 0 seed, 1 sprout, 2 young, 3 mature, 4 ripe.
// season: the season that loves this crop (pays +50% and grows a day faster there).
// regrow: after harvest the plant drops back to stage 3 and fruits again.
export const CROPS = [
  { id: 'radish', name: 'Radish', seedCost: 4, sellPrice: 9, growthDays: 2, season: 'spring', regrow: false, leaf: '#4fae4a', fruit: '#e23b4e', fruitDark: '#b81f33' },
  { id: 'lettuce', name: 'Lettuce', seedCost: 5, sellPrice: 12, growthDays: 3, season: 'spring', regrow: false, leaf: '#79c94f', fruit: '#b5e48c', fruitDark: '#8fce62' },
  { id: 'carrot', name: 'Carrot', seedCost: 6, sellPrice: 16, growthDays: 4, season: 'summer', regrow: false, leaf: '#3f9e46', fruit: '#f07f2e', fruitDark: '#cf5f16' },
  { id: 'tomato', name: 'Tomato', seedCost: 10, sellPrice: 22, growthDays: 6, season: 'summer', regrow: true, leaf: '#357a3d', fruit: '#e8321e', fruitDark: '#b81f0e' },
  { id: 'pumpkin', name: 'Pumpkin', seedCost: 14, sellPrice: 38, growthDays: 8, season: 'autumn', regrow: false, leaf: '#4c8a3f', fruit: '#f59a23', fruitDark: '#d97b0e' },
  { id: 'moonberry', name: 'Moonberry', seedCost: 18, sellPrice: 52, growthDays: 10, season: 'winter', regrow: true, leaf: '#5b7fa6', fruit: '#8b5cf6', fruitDark: '#6d28d9' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

export const STAGE_NAMES = ['Seed', 'Sprout', 'Young', 'Mature', 'Ripe'];

// Stage 0..4 from accumulated growth points (1 point per watered day, +1 bonus in its season).
export function stageOf(crop, growth) {
  if (growth >= crop.growthDays) return 4;
  const frac = growth / crop.growthDays;
  if (frac >= 0.66) return 3;
  if (frac >= 0.33) return 2;
  if (growth >= 1) return 1;
  return 0;
}

export function isRipe(crop, growth) {
  return growth >= crop.growthDays;
}

// What one harvested unit sells for today: season-loved crops pay half again.
export function priceToday(crop, seasonId) {
  return crop.season === seasonId ? Math.round(crop.sellPrice * 1.5) : crop.sellPrice;
}
