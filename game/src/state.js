// Sunpetal Garden — game state: what a fresh garden looks like on Spring Day 1.
// One job: build the state object; rules live in garden.js / calendar.js / economy.js.

import { COLS, ROWS, START_COINS, ENERGY_PER_DAY, CAN_CAPACITY, BIG_CAN_CAPACITY, GOLD_HOE_ENERGY } from './config.js';
import { makeRng } from './random.js';

// What the watering can holds today (the Big Can upgrade raises it).
export function canCapacity(state) {
  return state.upgrades.bigCan ? BIG_CAN_CAPACITY : CAN_CAPACITY;
}

// Actions the gardener gets each day (the Golden Hoe upgrade raises it).
export function energyPerDay(state) {
  return state.upgrades.goldHoe ? GOLD_HOE_ENERGY : ENERGY_PER_DAY;
}

export function emptyPlot() {
  return {
    tilled: false,
    cropId: null,
    growth: 0, // watered days accumulated
    moisture: 0, // 0 dry .. 2 soaked; carries between days
    fertilized: false,
    pests: false,
    withered: false,
  };
}

export function newGame(seed = 7) {
  return {
    rng: makeRng(seed),
    day: 1, // day within the season, 1..14
    seasonIndex: 0, // 0 spring
    year: 1,
    coins: START_COINS,
    energy: ENERGY_PER_DAY,
    canWater: CAN_CAPACITY,
    tool: 'can',
    pickedSeed: 'radish',
    seeds: { radish: 6, lettuce: 4, carrot: 3, tomato: 2, pumpkin: 1, moonberry: 1 },
    upgrades: { bigCan: false, sprinkler: false, goldHoe: false }, // bought once, help forever
    harvest: {}, // cropId -> count in the basket, unsold
    harvestedThisSeason: {}, // cropId -> true, for the festival bonus
    totalHarvested: 0,
    totalEarned: 0,
    plots: Array.from({ length: COLS * ROWS }, emptyPlot),
    weather: 'sunny',
    message: 'Spring Day 1 — till a bed, plant seeds, and keep them watered!',
    floaters: [], // {x, y, text, color, born}
    particles: [], // {x, y, vx, vy, life, color, size}
    gardener: { x: 430, y: 300, watering: false, facing: 1 },
    daySummary: null, // shown after sleeping until dismissed
    time: 0,
  };
}

export function plotIndex(col, row) {
  return row * COLS + col;
}
