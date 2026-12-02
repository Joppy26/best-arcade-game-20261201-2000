// Seeded random numbers for EMBERFALL.
// A tiny mulberry32 generator: the same seed always deals the same sky,
// so screenshot poses and wave layouts are reproducible.

export function createSeededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomInRange(random, low, high) {
  return low + random() * (high - low);
}

export function randomInteger(random, low, high) {
  return Math.floor(randomInRange(random, low, high + 1));
}

export function randomPick(random, items) {
  return items[Math.floor(random() * items.length)];
}

export function randomChance(random, probability) {
  return random() < probability;
}
