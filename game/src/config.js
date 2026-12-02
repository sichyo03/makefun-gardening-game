// Sunpetal Garden — shared constants: canvas, garden grid, seasons, tools.
// One job: numbers every other module reads, so balance lives in one place.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// The garden: 6 columns x 4 rows of soil beds.
export const COLS = 6;
export const ROWS = 4;
export const PLOT_W = 118;
export const PLOT_H = 92;
export const GARDEN_X = 56;
export const GARDEN_Y = 218;

// A season lasts 14 days; four seasons make a year.
export const DAYS_PER_SEASON = 14;
export const SEASONS = [
  { id: 'spring', name: 'Spring', sky: '#a8dcf0', skyLow: '#e6f6df', grass: '#7cc46a', grassDark: '#63a854', tree: '#5da34c', accent: '#ff9ecb' },
  { id: 'summer', name: 'Summer', sky: '#7ec8f7', skyLow: '#fdf3c9', grass: '#8fce62', grassDark: '#71b34e', tree: '#4f9e42', accent: '#ffd94d' },
  { id: 'autumn', name: 'Autumn', sky: '#f4c48a', skyLow: '#fdeeda', grass: '#c9a65a', grassDark: '#b08d45', tree: '#d97b36', accent: '#e85d2a' },
  { id: 'winter', name: 'Winter', sky: '#c3d9ee', skyLow: '#eef6fd', grass: '#dfe9e4', grassDark: '#c3d4cc', tree: '#8aa8a0', accent: '#7fb3e0' },
];

// Tools the gardener can hold. Keys 1..6 also select them.
export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1', hint: 'Till a bed' },
  { id: 'seed', name: 'Seeds', key: '2', hint: 'Plant the picked seed' },
  { id: 'can', name: 'Watering Can', key: '3', hint: 'Water a bed' },
  { id: 'hand', name: 'Harvest Hand', key: '4', hint: 'Pick ripe crops' },
  { id: 'spray', name: 'Pest Spray', key: '5', hint: 'Clear aphids' },
  { id: 'fert', name: 'Fertilize', key: '6', hint: 'Fertilize a bed (+1 growth tonight, 4 coins)' },
];

export const START_COINS = 40;
export const ENERGY_PER_DAY = 12;
export const CAN_CAPACITY = 6;
export const FERT_COST = 4; // coins per fertilized bed; buys one extra growth step tonight
export const SEASON_FESTIVAL_BONUS = 15; // coins per distinct crop harvested in a season

// One-time upgrades: coins buy permanent help, so selling produce always has
// a next goal beyond seeds. Each is visible in the panel and in the garden.
export const BIG_CAN_CAPACITY = 10; // Big Can: 6 -> 10 waterings per fill
export const GOLD_HOE_ENERGY = 16; // Golden Hoe: 12 -> 16 energy a day
export const UPGRADES = [
  { id: 'bigCan', name: 'Big Can', cost: 60, blurb: 'Can holds 10' },
  { id: 'sprinkler', name: 'Sprinkler', cost: 120, blurb: 'Waters top row daily' },
  { id: 'goldHoe', name: 'Golden Hoe', cost: 90, blurb: '+4 energy a day' },
];
