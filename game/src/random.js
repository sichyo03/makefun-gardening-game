// Sunpetal Garden — seeded pseudo-random numbers.
// One job: deterministic randomness, so ?shot= scenes and weather repeat exactly.

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    // mulberry32
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

export function chance(rng, p) {
  return rng() < p;
}
