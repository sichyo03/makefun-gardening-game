// Sunpetal Garden — the calendar: days, seasons, and what happens overnight.
// One job: advance time. Growth, moisture, pests, weather and the season festival.

import { COLS, DAYS_PER_SEASON, SEASONS, SEASON_FESTIVAL_BONUS } from './config.js';
import { CROP_BY_ID, isRipe } from './crops.js';
import { energyPerDay } from './state.js';
import { rollWeather, rollPests } from './weather.js';

export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

export function dateLabel(state) {
  return `${seasonOf(state).name} · Day ${state.day} · Year ${state.year}`;
}

// Sleep: crops grow if watered, soil dries by weather, pests nibble, a new day dawns.
export function advanceDay(state) {
  const season = seasonOf(state);
  const notes = [];
  let grew = 0;
  let withered = 0;

  for (const plot of state.plots) {
    if (!plot.cropId || plot.withered) continue;
    const crop = CROP_BY_ID[plot.cropId];
    if (plot.moisture > 0) {
      let gain = 1;
      if (crop.season === season.id) gain += 1; // loved crops race ahead in their season
      // Fertilizer buys one extra growth step, then it is spent: pay again
      // tomorrow if the season window is worth racing.
      if (plot.fertilized) { gain += 1; plot.fertilized = false; }
      if (plot.pests) gain = Math.max(0, gain - 1); // aphids eat the day's growth
      if (gain > 0 && !isRipe(crop, plot.growth)) {
        plot.growth += gain;
        grew++;
      }
    }
    // Soil dries: drought and sun drink deep, cloud is gentle, rain refills.
    if (state.weather === 'rain') plot.moisture = 2;
    else if (state.weather === 'drought') plot.moisture = 0;
    else if (state.weather === 'sunny') plot.moisture = Math.max(0, plot.moisture - 1);
    // A ripe crop left unpicked for a whole extra day in the dry withers.
    if (isRipe(crop, plot.growth) && plot.moisture === 0 && state.weather !== 'rain') {
      plot.withered = true;
      withered++;
    }
  }

  const pestVictim = rollPests(state);
  if (pestVictim) notes.push('Aphids moved in overnight — spray them before they eat the growth!');

  state.day += 1;
  state.energy = energyPerDay(state);

  let festival = 0;
  if (state.day > DAYS_PER_SEASON) {
    // Season turns: festival pays for every distinct crop harvested this season.
    const distinct = Object.keys(state.harvestedThisSeason).length;
    festival = distinct * SEASON_FESTIVAL_BONUS;
    state.coins += festival;
    state.totalEarned += festival;
    notes.push(`${season.name} Festival! ${distinct} kinds of crop harvested — +${festival} coins.`);
    // Unripe crops that hate the new season wither where they stand: plant with the calendar.
    const next = SEASONS[(state.seasonIndex + 1) % SEASONS.length];
    for (const plot of state.plots) {
      if (!plot.cropId || plot.withered) continue;
      const crop = CROP_BY_ID[plot.cropId];
      if (!isRipe(crop, plot.growth) && crop.season !== next.id && next.id === 'winter') {
        plot.withered = true;
        withered++;
      }
    }
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
    if (state.seasonIndex === 0) state.year += 1;
    state.day = 1;
    state.harvestedThisSeason = {};
  }

  state.weather = rollWeather(state);
  if (state.weather === 'rain') {
    for (const plot of state.plots) if (plot.tilled) plot.moisture = 2;
  }
  // The Sprinkler upgrade waters the top row at dawn, rain or shine: plant
  // the thirstiest crops up there and the can is free for the other rows.
  if (state.upgrades.sprinkler) {
    for (let i = 0; i < COLS; i++) if (state.plots[i].tilled) state.plots[i].moisture = 2;
    notes.push('Sprinkler watered the top row at dawn.');
  }

  state.daySummary = {
    title: dateLabel(state),
    lines: [
      grew > 0 ? `${grew} crop${grew === 1 ? '' : 's'} grew overnight.` : 'Nothing grew — beds need water.',
      withered > 0 ? `${withered} crop${withered === 1 ? '' : 's'} withered.` : 'No crop withered.',
      ...notes,
    ],
  };
  state.message = `${dateLabel(state)} — ${state.weather === 'rain' ? 'rain watered every bed!' : 'a fresh day in the garden.'}`;
  return state.daySummary;
}
