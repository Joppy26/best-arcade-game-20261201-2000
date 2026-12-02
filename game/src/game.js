// The game itself: EMBERFALL's state machine, update loop and collisions.
// Title -> playing -> game over, with waves dealt by the WaveDirector,
// points kept by the ScoreKeeper, and every death given a clear reason.

import {
  ARENA_HEIGHT,
  ARENA_WIDTH,
  CANNON_RADIUS,
  CANNON_SPEED,
  CANNON_Y,
  DAMAGE_FLASH_MS,
  FIRE_INTERVAL_MS,
  PALETTE,
  WAVE_BANNER_MS,
} from './config.js';
import { SoundBank } from './audio.js';
import {
  makeBullet,
  makeEmber,
  makeSparkBurst,
  splitEnemy,
  updateBullet,
  updateEmber,
  updateEnemy,
  updateSpark,
} from './entities.js';
import { createSeededRandom, randomInRange } from './random.js';
import { ScoreKeeper } from './scoring.js';
import { WaveDirector } from './waves.js';

export class EmberfallGame {
  constructor() {
    this.state = 'title';
    this.paused = false;
    this.time = 0;
    this.cannonX = ARENA_WIDTH / 2;
    this.bullets = [];
    this.enemies = [];
    this.embers = [];
    this.sparks = [];
    this.keeper = new ScoreKeeper();
    this.wave = 1;
    this.director = null;
    this.fireTimer = 0;
    this.invulnerableTimer = 0;
    this.flashTimer = 0;
    this.bannerText = '';
    this.bannerTimer = 0;
    this.bannerDuration = WAVE_BANNER_MS / 1000;
    this.deathReason = '';
    this.deathReasonTimer = 0;
    this.sounds = new SoundBank();
    this.random = createSeededRandom((Math.random() * 0xffffffff) >>> 0);
    this.stars = this.buildStarfield(createSeededRandom(20261201));
  }

  buildStarfield(random) {
    const stars = [];
    for (let i = 0; i < 110; i++) {
      stars.push({
        x: random() * ARENA_WIDTH,
        y: random() * (ARENA_HEIGHT - 60),
        size: random() < 0.8 ? 1 : 2,
        brightness: randomInRange(random, 0.4, 1),
        twinkle: randomInRange(random, 0.5, 2.2),
        phase: random() * Math.PI * 2,
      });
    }
    return stars;
  }

  startGame(seed) {
    this.random = createSeededRandom(seed ?? (Math.random() * 0xffffffff) >>> 0);
    this.state = 'playing';
    this.paused = false;
    this.cannonX = ARENA_WIDTH / 2;
    this.bullets = [];
    this.enemies = [];
    this.embers = [];
    this.sparks = [];
    this.keeper = new ScoreKeeper();
    this.wave = 1;
    this.fireTimer = 0;
    this.invulnerableTimer = 0;
    this.flashTimer = 0;
    this.deathReason = '';
    this.beginWave(1);
  }

  beginWave(wave) {
    this.wave = wave;
    this.director = new WaveDirector(wave, this.random);
    this.showBanner('WAVE ' + wave);
    this.sounds.waveClear();
  }

  showBanner(text) {
    this.bannerText = text;
    this.bannerTimer = this.bannerDuration;
  }

  fireBullet() {
    this.bullets.push(makeBullet(this.cannonX, CANNON_Y - 24));
    this.sounds.shoot();
  }

  moveCannon(input, dt) {
    if (input.moveLeft()) this.cannonX -= CANNON_SPEED * dt;
    if (input.moveRight()) this.cannonX += CANNON_SPEED * dt;
    const mouseX = input.mouseSteerX();
    if (mouseX !== null && !input.moveLeft() && !input.moveRight()) {
      const target = Math.max(CANNON_RADIUS, Math.min(ARENA_WIDTH - CANNON_RADIUS, mouseX));
      const diff = target - this.cannonX;
      this.cannonX += Math.max(-CANNON_SPEED * dt, Math.min(CANNON_SPEED * dt, diff));
    }
    this.cannonX = Math.max(CANNON_RADIUS, Math.min(ARENA_WIDTH - CANNON_RADIUS, this.cannonX));
  }

  updatePlaying(input, dt) {
    this.moveCannon(input, dt);
    this.fireTimer -= dt * 1000;
    if (input.firing() && this.fireTimer <= 0) {
      this.fireBullet();
      this.fireTimer = FIRE_INTERVAL_MS;
    }
    if (this.director) {
      this.director.update(dt, (enemy) => this.enemies.push(enemy));
    }
    for (const enemy of this.enemies) updateEnemy(enemy, dt);
    for (const bullet of this.bullets) updateBullet(bullet, dt);
    for (const ember of this.embers) updateEmber(ember, dt);
    for (const spark of this.sparks) updateSpark(spark, dt);
    this.sparks = this.sparks.filter((spark) => spark.age < spark.life);
    this.handleBulletHits();
    this.handleEmberCatches();
    this.handleBreaches();
    this.bullets = this.bullets.filter((bullet) => !bullet.dead);
    this.enemies = this.enemies.filter((enemy) => !enemy.dead);
    this.embers = this.embers.filter((ember) => !ember.dead);
    if (this.director && this.director.done && this.enemies.length === 0) {
      this.keeper.waveClearBonus(this.wave);
      this.beginWave(this.wave + 1);
    }
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= dt;
    if (this.flashTimer > 0) this.flashTimer -= dt;
    if (this.deathReasonTimer > 0) {
      this.deathReasonTimer -= dt;
      if (this.deathReasonTimer <= 0) this.deathReason = '';
    }
    if (this.bannerTimer > 0) this.bannerTimer -= dt;
  }

  handleBulletHits() {
    for (const bullet of this.bullets) {
      if (!bullet.dead) {
        for (const enemy of this.enemies) {
          if (enemy.dead) continue;
          const dx = bullet.x - enemy.x;
          const dy = bullet.y - enemy.y;
          const reach = bullet.radius + enemy.radius;
          if (dx * dx + dy * dy > reach * reach) continue;
          bullet.dead = true;
          bullet.hitTarget = true;
          enemy.dead = true;
          this.destroyEnemy(enemy);
          break;
        }
      }
      // A bolt that left the sky without hitting anything breaks the combo.
      if (bullet.dead && !bullet.hitTarget && bullet.y < -12 && !bullet.missCounted) {
        bullet.missCounted = true;
        this.keeper.registerMiss();
      }
    }
  }

  destroyEnemy(enemy) {
    this.keeper.registerHit(enemy.points);
    this.sounds.hitEnemy();
    this.sparks.push(...makeSparkBurst(enemy.x, enemy.y, this.enemyColor(enemy.kind), 14, this.random));
    if (enemy.kind === 'splitter') {
      for (const mite of splitEnemy(enemy, this.wave, this.random)) this.enemies.push(mite);
    } else {
      this.embers.push(makeEmber(enemy.x, enemy.y, this.random));
    }
  }

  enemyColor(kind) {
    return {
      mote: PALETTE.mote,
      weaver: PALETTE.weaver,
      diver: PALETTE.diver,
      splitter: PALETTE.splitter,
      mite: PALETTE.mite,
    }[kind];
  }

  handleEmberCatches() {
    for (const ember of this.embers) {
      if (ember.dead) continue;
      const dx = ember.x - this.cannonX;
      const dy = ember.y - CANNON_Y;
      const reach = ember.radius + CANNON_RADIUS;
      if (dx * dx + dy * dy <= reach * reach) {
        ember.dead = true;
        this.keeper.registerEmberCatch();
        this.sounds.catchEmber();
        this.sparks.push(...makeSparkBurst(ember.x, ember.y, PALETTE.ember, 8, this.random));
      }
    }
  }

  // A cinder that reaches the lantern rail burns a hull.
  handleBreaches() {
    for (const enemy of this.enemies) {
      if (enemy.dead || enemy.y < ARENA_HEIGHT - 46) continue;
      enemy.dead = true;
      this.sparks.push(...makeSparkBurst(enemy.x, ARENA_HEIGHT - 50, PALETTE.danger, 18, this.random));
      this.loseHull('a ' + enemy.kind + ' slipped past the rail!');
    }
  }

  loseHull(reason) {
    if (this.invulnerableTimer > 0) return;
    const livesLeft = this.keeper.loseLife();
    this.flashTimer = DAMAGE_FLASH_MS / 1000;
    this.invulnerableTimer = 1.2;
    this.deathReason = reason;
    this.deathReasonTimer = 2.2;
    this.sounds.loseLife();
    if (livesLeft <= 0) this.endGame();
  }

  endGame() {
    this.state = 'gameover';
    this.sounds.gameOver();
  }

  update(input, dt) {
    this.time += dt;
    if (this.state === 'title') {
      if (input.consumePressed('Enter') || input.consumePressed('Space') || input.mouseDown) {
        this.sounds.unlock();
        this.startGame();
      }
      return;
    }
    if (this.state === 'gameover') {
      if (input.consumePressed('KeyR') || input.consumePressed('Enter') || input.consumePressed('Space') || input.mouseDown) {
        this.startGame();
      }
      return;
    }
    if (input.consumePressed('KeyP')) this.paused = !this.paused;
    if (input.consumePressed('KeyM')) this.sounds.toggleMute();
    if (this.paused) return;
    if (input.consumePressed('KeyR')) {
      this.startGame();
      return;
    }
    this.updatePlaying(input, dt);
  }
}
