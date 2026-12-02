// The moving things in EMBERFALL: cinder enemies, cannon bolts,
// falling ember orbs and the sparks they burst into.
// Each factory builds a plain object; each updater moves one a step.

import {
  ARENA_HEIGHT,
  ARENA_WIDTH,
  BULLET_RADIUS,
  BULLET_SPEED,
  EMBER_FALL_SPEED,
  EMBER_LIFETIME_MS,
  EMBER_RADIUS,
  ENEMY_FALL,
  ENEMY_POINTS,
} from './config.js';
import { randomInRange } from './random.js';

const ENEMY_RADIUS = {
  mote: 16,
  weaver: 17,
  diver: 15,
  splitter: 19,
  mite: 9,
};

export function makeEnemy(kind, x, y, wave, random) {
  const speedBoost = 1 + (wave - 1) * 0.07;
  return {
    kind,
    x,
    y,
    baseX: x,
    age: 0,
    hoverTime: kind === 'diver' ? randomInRange(random, 0.5, 1.1) : 0,
    diving: false,
    vy: ENEMY_FALL[kind] * speedBoost,
    radius: ENEMY_RADIUS[kind],
    points: ENEMY_POINTS[kind],
    sway: randomInRange(random, 24, 64),
    swaySpeed: randomInRange(random, 1.6, 3.2),
    phase: random() * Math.PI * 2,
  };
}

export function updateEnemy(enemy, dt) {
  enemy.age += dt;
  if (enemy.kind === 'weaver') {
    enemy.y += enemy.vy * dt;
    enemy.x = enemy.baseX + Math.sin(enemy.age * enemy.swaySpeed + enemy.phase) * enemy.sway;
  } else if (enemy.kind === 'diver') {
    if (enemy.age < enemy.hoverTime) {
      enemy.y += enemy.vy * 0.25 * dt;
      enemy.x = enemy.baseX + Math.sin(enemy.age * 4 + enemy.phase) * 10;
    } else {
      if (!enemy.diving) enemy.diving = true;
      enemy.y += enemy.vy * 3.4 * dt;
    }
  } else if (enemy.kind === 'mite') {
    enemy.y += enemy.vy * dt;
    enemy.x += Math.sin(enemy.age * 6 + enemy.phase) * 46 * dt;
  } else {
    enemy.y += enemy.vy * dt;
    enemy.x = enemy.baseX + Math.sin(enemy.age * 1.1 + enemy.phase) * 12;
  }
  enemy.x = Math.max(enemy.radius, Math.min(ARENA_WIDTH - enemy.radius, enemy.x));
}

// A splitter pops into two mites where it died.
export function splitEnemy(enemy, wave, random) {
  return [
    makeEnemy('mite', enemy.x - 22, enemy.y, wave, random),
    makeEnemy('mite', enemy.x + 22, enemy.y, wave, random),
  ];
}

export function makeBullet(x, y) {
  return { x, y, vy: -BULLET_SPEED, radius: BULLET_RADIUS, dead: false };
}

export function updateBullet(bullet, dt) {
  bullet.y += bullet.vy * dt;
  if (bullet.y < -12) bullet.dead = true;
}

export function makeEmber(x, y, random) {
  return {
    x,
    y,
    vx: randomInRange(random, -26, 26),
    vy: EMBER_FALL_SPEED,
    radius: EMBER_RADIUS,
    age: 0,
    life: EMBER_LIFETIME_MS / 1000,
    dead: false,
  };
}

export function updateEmber(ember, dt) {
  ember.age += dt;
  ember.y += ember.vy * dt;
  ember.x += ember.vx * dt + Math.sin(ember.age * 3) * 14 * dt;
  ember.x = Math.max(ember.radius, Math.min(ARENA_WIDTH - ember.radius, ember.x));
  if (ember.age >= ember.life || ember.y > ARENA_HEIGHT + 12) ember.dead = true;
}

export function makeSparkBurst(x, y, color, count, random) {
  const sparks = [];
  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2;
    const speed = randomInRange(random, 40, 220);
    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      age: 0,
      life: randomInRange(random, 0.3, 0.7),
      color,
      size: randomInRange(random, 2, 4.5),
    });
  }
  return sparks;
}

export function updateSpark(spark, dt) {
  spark.age += dt;
  spark.x += spark.vx * dt;
  spark.y += spark.vy * dt;
  spark.vy += 160 * dt;
}
