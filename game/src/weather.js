// Sunpetal Garden — weather and pests: the day's luck, rolled at dawn.
// One job: decide today's weather and whether aphids move in overnight.

import { chance } from './random.js';

export const WEATHERS = {
  sunny: { name: 'Sunny', icon: 'sun', blurb: 'Soil dries fast today.' },
  cloudy: { name: 'Cloudy', icon: 'cloud', blurb: 'Soil holds its water.' },
  rain: { name: 'Rain', icon: 'rain', blurb: 'Rain waters every bed!' },
  drought: { name: 'Drought', icon: 'drought', blurb: 'Parched! Water twice as often.' },
};

// Roll the new day's weather from the season: winter is wetter, summer drier.
export function rollWeather(state) {
  const season = ['spring', 'summer', 'autumn', 'winter'][state.seasonIndex];
  const r = state.rng();
  if (season === 'winter') return r < 0.45 ? 'rain' : r < 0.8 ? 'cloudy' : 'sunny';
  if (season === 'summer') return r < 0.15 ? 'rain' : r < 0.3 ? 'drought' : r < 0.55 ? 'cloudy' : 'sunny';
  return r < 0.3 ? 'rain' : r < 0.55 ? 'cloudy' : r < 0.65 ? 'drought' : 'sunny';
}

// Overnight, one growing crop may wake up with aphids (more likely when soaked).
export function rollPests(state) {
  const growing = state.plots.filter((p) => p.cropId && !p.pests && !p.withered);
  if (growing.length === 0) return null;
  if (!chance(state.rng, 0.35)) return null;
  const victim = growing[Math.floor(state.rng() * growing.length)];
  victim.pests = true;
  return victim;
}
