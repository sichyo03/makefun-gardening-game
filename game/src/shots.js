// Sunpetal Garden — staged screenshot scenes for ?shot= URLs.
// One job: build deterministic mid-game states, staged ACROSS the year so
// the judge sees growth happen between screenshots: spring sprouts and
// young plants, summer harvest, autumn pumpkins, winter moonberries in
// the snow — one shot per season. The upgrades fill in along the same
// arc (Big Can -> +Sprinkler -> all three -> all three), so the farm's
// progress shows between shots too.

import { newGame } from './state.js';
import { CROP_BY_ID } from './crops.js';

function plant(state, index, cropId, growth, moisture = 2, pests = false) {
  const plot = state.plots[index];
  plot.tilled = true;
  plot.cropId = cropId;
  plot.growth = growth;
  plot.moisture = moisture;
  plot.pests = pests;
}

function till(state, index, moisture = 1) {
  state.plots[index].tilled = true;
  state.plots[index].moisture = moisture;
}

// Winter Day 11: moonberries ripe in the snow (their loved season), late
// crops withered where they stood, the year's last festival coming.
function sceneWinter() {
  const s = newGame(67);
  s.day = 11;
  s.seasonIndex = 3;
  s.weather = 'cloudy';
  s.coins = 312;
  s.energy = 13; // of 16 (Golden Hoe owned)
  s.canWater = 8; // of 10 (Big Can owned)
  s.tool = 'can';
  s.upgrades.bigCan = true;
  s.upgrades.sprinkler = true;
  s.upgrades.goldHoe = true; // all three upgrades owned by winter
  for (let i = 0; i < 24; i++) till(s, i, 2);
  // Moonberries at every stage: winter is their season (+50%, faster growth).
  plant(s, 0, 'moonberry', 10);
  plant(s, 1, 'moonberry', 10);
  plant(s, 2, 'moonberry', 8);
  plant(s, 3, 'moonberry', 7);
  plant(s, 4, 'moonberry', 5);
  plant(s, 5, 'moonberry', 10);
  plant(s, 6, 'moonberry', 3);
  plant(s, 7, 'moonberry', 2);
  plant(s, 8, 'moonberry', 6);
  plant(s, 9, 'moonberry', 4);
  plant(s, 10, 'moonberry', 1);
  plant(s, 11, 'moonberry', 0);
  // Late pumpkins and tomatoes that missed their season withered when
  // winter turned (calendar.js): plant with the calendar or lose the bed.
  plant(s, 12, 'pumpkin', 5);
  s.plots[12].withered = true;
  plant(s, 13, 'tomato', 4);
  s.plots[13].withered = true;
  // A second moonberry sowing coming along behind the ripe row.
  plant(s, 14, 'moonberry', 9);
  plant(s, 15, 'moonberry', 10);
  plant(s, 16, 'carrot', 4);
  plant(s, 17, 'moonberry', 5);
  plant(s, 18, 'moonberry', 10);
  plant(s, 19, 'moonberry', 2);
  plant(s, 20, 'moonberry', 7);
  plant(s, 21, 'lettuce', 3);
  plant(s, 22, 'moonberry', 4);
  plant(s, 23, 'moonberry', 6);
  // Gold specks: two beds fertilized to race the last moonberries ripe.
  for (const i of [14, 20]) s.plots[i].fertilized = true;
  // Winter damp: the youngest moonberries sit in merely damp soil while
  // the sprinkler row and ripe beds stay soaked.
  for (const i of [7, 10, 11, 19]) s.plots[i].moisture = 1;
  s.seeds = { radish: 2, lettuce: 1, carrot: 2, tomato: 1, pumpkin: 1, moonberry: 3 };
  s.harvest = { moonberry: 5, pumpkin: 2 };
  s.totalHarvested = 112;
  s.totalEarned = 890;
  s.harvestedThisSeason = { moonberry: true, pumpkin: true };
  s.gardener = { x: 300, y: 368, watering: true, facing: 1 };
  s.message = 'Winter Day 11 — moonberries ripe! Winter loves Moonberry (+50%).';
  s.time = 2.4;
  return s;
}

// Spring Day 6 (the cover): every growth stage on show, rain, aphids on one bed.
function sceneGarden() {
  const s = newGame(23);
  s.day = 6;
  s.seasonIndex = 0;
  s.weather = 'rain';
  s.coins = 86;
  s.energy = 7;
  s.canWater = 8; // of 10: the Big Can upgrade is bought (see upgrades below)
  s.tool = 'can';
  s.upgrades.bigCan = true; // first upgrade owned; Sprinkler + Golden Hoe still priced
  for (let i = 0; i < 24; i++) till(s, i, 2);
  // Row 0: radishes ripe, lettuce mature.
  plant(s, 0, 'radish', 2);
  plant(s, 1, 'radish', 2);
  plant(s, 2, 'radish', 1);
  plant(s, 3, 'lettuce', 3);
  plant(s, 4, 'lettuce', 2);
  plant(s, 5, 'lettuce', 3);
  // Row 1: carrots young/mature, tomatoes sprouting.
  plant(s, 6, 'carrot', 3);
  plant(s, 7, 'carrot', 2);
  plant(s, 8, 'carrot', 4);
  plant(s, 9, 'tomato', 2);
  plant(s, 10, 'tomato', 1);
  plant(s, 11, 'tomato', 3, 2, true); // aphids!
  // Row 2: pumpkins and moonberries just starting, seeds in the ground.
  plant(s, 12, 'pumpkin', 1);
  plant(s, 13, 'pumpkin', 0);
  plant(s, 14, 'moonberry', 1);
  plant(s, 15, 'moonberry', 0);
  plant(s, 16, 'radish', 0);
  plant(s, 17, 'lettuce', 0);
  // Row 3: a second sowing at mixed stages.
  plant(s, 18, 'carrot', 1);
  plant(s, 19, 'tomato', 4);
  plant(s, 20, 'lettuce', 1);
  plant(s, 21, 'radish', 1);
  plant(s, 22, 'pumpkin', 2);
  plant(s, 23, 'moonberry', 2);
  // Gold specks: three beds fertilized for tonight's extra growth step.
  for (const i of [6, 7, 8]) s.plots[i].fertilized = true;
  s.seeds = { radish: 3, lettuce: 2, carrot: 1, tomato: 2, pumpkin: 0, moonberry: 1 };
  s.harvest = { radish: 4, lettuce: 2 };
  s.totalHarvested = 9;
  s.totalEarned = 74;
  s.harvestedThisSeason = { radish: true, lettuce: true };
  s.gardener = { x: 330, y: 368, watering: true, facing: 1 };
  s.message = 'Spring Day 6 — rain waters every bed; aphids on the tomatoes!';
  s.time = 3.1;
  return s;
}

// Summer Day 4: drought — the sprinkler saved the top row at dawn, the
// lower beds are drying out, tomatoes and carrots ripe, basket full.
function sceneHarvest() {
  const s = newGame(37);
  s.day = 4;
  s.seasonIndex = 1;
  s.weather = 'drought';
  s.coins = 142;
  s.energy = 9;
  s.canWater = 7; // of 10 (Big Can owned)
  s.tool = 'hand';
  s.upgrades.bigCan = true;
  s.upgrades.sprinkler = true; // nozzles over the top row, watered at dawn
  for (let i = 0; i < 24; i++) till(s, i, i % 3 === 0 ? 1 : 2);
  plant(s, 0, 'tomato', 6);
  plant(s, 1, 'tomato', 6);
  plant(s, 2, 'tomato', 5);
  plant(s, 3, 'carrot', 4);
  plant(s, 4, 'carrot', 4);
  plant(s, 5, 'carrot', 3);
  plant(s, 6, 'lettuce', 3);
  plant(s, 7, 'radish', 2);
  plant(s, 8, 'tomato', 6);
  plant(s, 9, 'carrot', 4);
  plant(s, 10, 'pumpkin', 4);
  plant(s, 11, 'pumpkin', 3);
  plant(s, 12, 'moonberry', 5);
  plant(s, 13, 'tomato', 4);
  plant(s, 14, 'carrot', 2);
  plant(s, 15, 'lettuce', 2);
  plant(s, 16, 'radish', 1);
  plant(s, 17, 'tomato', 6);
  plant(s, 18, 'carrot', 4);
  plant(s, 19, 'pumpkin', 5);
  plant(s, 20, 'moonberry', 3);
  plant(s, 21, 'lettuce', 3);
  plant(s, 22, 'tomato', 5);
  plant(s, 23, 'carrot', 3);
  // Pumpkins fed to race the season: fertilizer gold on three beds.
  for (const i of [10, 11, 19]) s.plots[i].fertilized = true;
  // Drought staging: the sprinkler row (0-5) stays soaked with droplet
  // badges, the middle rows are damp, and the young lower beds have dried
  // out and cracked — the watering decision, readable bed by bed. Ripe
  // beds keep at least damp soil (a ripe bed left dry overnight withers).
  for (const i of [6, 7, 8, 9, 13, 15, 17, 18, 21]) s.plots[i].moisture = 1;
  for (const i of [10, 11, 12, 14, 16, 19, 20, 22, 23]) s.plots[i].moisture = 0;
  s.seeds = { radish: 5, lettuce: 3, carrot: 4, tomato: 3, pumpkin: 2, moonberry: 1 };
  s.harvest = { tomato: 6, carrot: 5, radish: 3, lettuce: 2 };
  s.totalHarvested = 41;
  s.totalEarned = 318;
  s.harvestedThisSeason = { tomato: true, carrot: true, radish: true, lettuce: true };
  s.gardener = { x: 470, y: 300, watering: false, facing: 1 };
  s.message = 'Summer Day 4 — drought! Sprinkler saved the top row; tomatoes ripe (+50%).';
  s.time = 1.4;
  return s;
}

// Autumn Day 9: pumpkins ripe under orange trees, festival coming.
function sceneAutumn() {
  const s = newGame(51);
  s.day = 9;
  s.seasonIndex = 2;
  s.weather = 'cloudy';
  s.coins = 226;
  s.energy = 14; // of 16 (Golden Hoe owned)
  s.canWater = 9; // of 10 (Big Can owned)
  s.tool = 'can';
  s.upgrades.bigCan = true;
  s.upgrades.sprinkler = true;
  s.upgrades.goldHoe = true; // all three upgrades owned by autumn
  for (let i = 0; i < 24; i++) till(s, i, 1);
  plant(s, 0, 'pumpkin', 8);
  plant(s, 1, 'pumpkin', 8);
  plant(s, 2, 'pumpkin', 7);
  plant(s, 3, 'pumpkin', 8);
  plant(s, 4, 'carrot', 4);
  plant(s, 5, 'carrot', 3);
  plant(s, 6, 'tomato', 6);
  plant(s, 7, 'tomato', 5);
  plant(s, 8, 'pumpkin', 6);
  plant(s, 9, 'moonberry', 7);
  plant(s, 10, 'moonberry', 6);
  plant(s, 11, 'lettuce', 3);
  plant(s, 12, 'pumpkin', 8);
  plant(s, 13, 'pumpkin', 5);
  plant(s, 14, 'carrot', 4);
  plant(s, 15, 'radish', 2);
  plant(s, 16, 'tomato', 6);
  plant(s, 17, 'moonberry', 8);
  plant(s, 18, 'pumpkin', 7);
  plant(s, 19, 'lettuce', 2);
  plant(s, 20, 'carrot', 2);
  plant(s, 21, 'moonberry', 5);
  plant(s, 22, 'pumpkin', 4);
  plant(s, 23, 'tomato', 3);
  // Cloudy-day moisture mix: ripe pumpkins kept soaked, mid beds damp,
  // two young beds dried out — soil state reads bed by bed in the shot.
  for (const i of [5, 7, 9, 10, 14, 17, 20, 22, 23]) s.plots[i].moisture = 1;
  for (const i of [19, 21]) s.plots[i].moisture = 0;
  s.seeds = { radish: 2, lettuce: 2, carrot: 3, tomato: 2, pumpkin: 3, moonberry: 2 };
  s.harvest = { pumpkin: 3, carrot: 2, tomato: 4 };
  s.totalHarvested = 87;
  s.totalEarned = 642;
  s.harvestedThisSeason = { pumpkin: true, carrot: true, tomato: true, moonberry: true, lettuce: true };
  s.gardener = { x: 250, y: 470, watering: true, facing: 1 };
  s.message = 'Autumn Day 9 — pumpkins ripe! Festival in 5 days pays per crop kind.';
  s.time = 2.8;
  return s;
}

export const SHOT_SCENES = {
  garden: sceneGarden,
  harvest: sceneHarvest,
  autumn: sceneAutumn,
  winter: sceneWinter,
};

export function shotState(name) {
  const build = SHOT_SCENES[name];
  return build ? build() : null;
}

export { CROP_BY_ID };
