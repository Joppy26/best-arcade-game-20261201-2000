// Fixed screenshot poses for EMBERFALL.
// ?shot=start | play | end (with &seed=N) builds one frozen, readable
// scene from the game's own state — the same code the player plays,
// posed so a screenshot shows the game at its best. Nothing here is
// a picture: every pixel comes from renderGame drawing live objects.

import { CANNON_Y } from './config.js';
import { makeBullet, makeEmber, makeEnemy, makeSparkBurst } from './entities.js';
import { createSeededRandom } from './random.js';

function poseActionScene(game, seed) {
  const random = createSeededRandom(seed);
  game.startGame(seed);
  game.wave = 3;
  game.keeper.score = 1250;
  game.keeper.combo = 17;
  game.keeper.lives = 2;
  game.keeper.bestCombo = 17;
  game.cannonX = 470;
  game.enemies = [
    makeEnemy('mote', 180, 150, 3, random),
    makeEnemy('weaver', 330, 110, 3, random),
    makeEnemy('diver', 520, 190, 3, random),
    makeEnemy('splitter', 700, 130, 3, random),
    makeEnemy('mote', 820, 230, 3, random),
    makeEnemy('weaver', 120, 300, 3, random),
    makeEnemy('mite', 640, 300, 3, random),
    makeEnemy('mote', 420, 260, 3, random),
  ];
  game.bullets = [
    makeBullet(470, CANNON_Y - 90),
    makeBullet(470, CANNON_Y - 210),
    makeBullet(430, CANNON_Y - 150),
  ];
  game.embers = [
    makeEmber(330, 420, random),
    makeEmber(700, 470, random),
    makeEmber(520, 380, random),
  ];
  game.sparks = makeSparkBurst(330, 200, '#2ec4b6', 10, random);
  game.director = null;
  game.bannerText = '';
  game.bannerTimer = 0;
}

function poseGameOverScene(game, seed) {
  const random = createSeededRandom(seed);
  game.startGame(seed);
  game.wave = 5;
  game.keeper.score = 2840;
  game.keeper.combo = 0;
  game.keeper.bestCombo = 23;
  game.keeper.lives = 0;
  game.enemies = [
    makeEnemy('diver', 240, 120, 5, random),
    makeEnemy('weaver', 620, 90, 5, random),
  ];
  game.bullets = [];
  game.embers = [];
  game.sparks = makeSparkBurst(480, 520, '#ff5964', 16, random);
  game.director = null;
  game.bannerText = '';
  game.bannerTimer = 0;
  game.state = 'gameover';
}

export function applyShotPose(game, name, seed) {
  if (name === 'play') poseActionScene(game, seed);
  else if (name === 'end') poseGameOverScene(game, seed);
  // 'start' needs no pose: a fresh game already shows the title screen.
  game.time = 4.2;
  return name === 'play' || name === 'end' || name === 'start';
}

export function shotSeedFromUrl(url) {
  const seed = Number(url.searchParams.get('seed'));
  return Number.isInteger(seed) && seed > 0 ? seed : 1;
}

export function shotNameFromUrl(url) {
  const name = url.searchParams.get('shot');
  return name === 'play' || name === 'end' || name === 'start' ? name : null;
}
