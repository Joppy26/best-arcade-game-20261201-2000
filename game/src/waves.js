// Wave direction for EMBERFALL.
// A wave is a queue of spawn events dealt in formations — a row, a V,
// an arc, a column stream — so each wave reads as a pattern the player
// can learn, and later waves deal more of them, faster, with new kinds.

import { ARENA_WIDTH } from './config.js';
import { makeEnemy } from './entities.js';
import { randomChance, randomInRange, randomInteger, randomPick } from './random.js';

const FORMATIONS = ['row', 'vee', 'arc', 'stream'];

function kindsForWave(wave) {
  const kinds = ['mote'];
  if (wave >= 2) kinds.push('weaver');
  if (wave >= 3) kinds.push('diver');
  if (wave >= 4) kinds.push('splitter');
  return kinds;
}

function pickKind(wave, random) {
  const kinds = kindsForWave(wave);
  if (wave >= 5 && randomChance(random, 0.25)) return 'splitter';
  if (wave >= 3 && randomChance(random, 0.22)) return 'diver';
  if (wave >= 2 && randomChance(random, 0.3)) return 'weaver';
  return randomPick(random, kinds);
}

function formationSpawns(formation, kind, count, wave, random) {
  const spawns = [];
  const gap = 64;
  if (formation === 'row') {
    const startX = randomInRange(random, 90, ARENA_WIDTH - 90 - gap * (count - 1));
    for (let i = 0; i < count; i++) {
      spawns.push({ kind, x: startX + i * gap, y: -30, delay: i * 0.12 });
    }
  } else if (formation === 'vee') {
    const centreX = randomInRange(random, 220, ARENA_WIDTH - 220);
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const step = Math.ceil(i / 2);
      spawns.push({ kind, x: centreX + side * step * gap, y: -30 - step * 42, delay: i * 0.14 });
    }
  } else if (formation === 'arc') {
    const centreX = randomInRange(random, 260, ARENA_WIDTH - 260);
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
      spawns.push({ kind, x: centreX + t * 240, y: -30 - (1 - t * t) * 70, delay: i * 0.12 });
    }
  } else {
    const x = randomInRange(random, 70, ARENA_WIDTH - 70);
    for (let i = 0; i < count; i++) {
      spawns.push({ kind, x, y: -30 - i * 56, delay: i * 0.22 });
    }
  }
  return spawns;
}

export class WaveDirector {
  constructor(wave, random) {
    this.wave = wave;
    this.random = random;
    this.queue = [];
    this.spawnTimer = 0;
    this.formationTimer = 0.6;
    this.totalToSpawn = 6 + wave * 3;
    this.spawned = 0;
    this.done = false;
  }

  // Deals the next formation into the queue when the sky is quiet.
  dealFormation() {
    const remaining = this.totalToSpawn - this.spawned;
    if (remaining <= 0) return;
    const formation = randomPick(this.random, FORMATIONS);
    const count = Math.min(remaining, randomInteger(this.random, 3, 5));
    const kind = pickKind(this.wave, this.random);
    const spawns = formationSpawns(formation, kind, count, this.wave, this.random);
    for (const spawn of spawns) this.queue.push(spawn);
    this.spawned += count;
  }

  update(dt, spawnEnemy) {
    if (this.done) return;
    this.formationTimer -= dt;
    if (this.formationTimer <= 0 && this.queue.length === 0) {
      this.dealFormation();
      this.formationTimer = randomInRange(this.random, 0.9, 1.6);
    }
    this.spawnTimer -= dt;
    while (this.queue.length > 0 && this.queue[0].delay <= 0) {
      const spawn = this.queue.shift();
      spawnEnemy(makeEnemy(spawn.kind, spawn.x, spawn.y, this.wave, this.random));
    }
    for (const spawn of this.queue) spawn.delay -= dt;
    if (this.spawned >= this.totalToSpawn && this.queue.length === 0) this.done = true;
  }
}
