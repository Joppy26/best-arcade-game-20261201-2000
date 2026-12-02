// Score, combo and lives for EMBERFALL.
// The risk-reward heart of the game lives here: every hit feeds the
// combo, every bullet that flies off the top of the screen breaks it,
// and ember orbs pay out at the live multiplier — so catching them
// means flying into the line of fire.

import {
  COMBO_PER_MULTIPLIER,
  EMBER_POINTS,
  MAX_MULTIPLIER,
  START_LIVES,
  WAVE_CLEAR_BONUS,
} from './config.js';

export class ScoreKeeper {
  constructor() {
    this.score = 0;
    this.combo = 0;
    this.lives = START_LIVES;
    this.bestCombo = 0;
  }

  multiplier() {
    return Math.min(MAX_MULTIPLIER, 1 + Math.floor(this.combo / COMBO_PER_MULTIPLIER));
  }

  // A bolt found its mark: combo grows, points pay at the multiplier.
  registerHit(basePoints) {
    this.combo += 1;
    if (this.combo > this.bestCombo) this.bestCombo = this.combo;
    this.score += basePoints * this.multiplier();
  }

  // A bolt left the sky without hitting anything: the combo dies.
  registerMiss() {
    this.combo = 0;
  }

  // An ember orb caught on the cannon: worth more the hotter the combo.
  registerEmberCatch() {
    this.score += EMBER_POINTS * this.multiplier();
  }

  waveClearBonus(wave) {
    this.score += WAVE_CLEAR_BONUS * wave;
  }

  loseLife() {
    this.lives -= 1;
    this.combo = 0;
    return this.lives;
  }

  isOutOfLives() {
    return this.lives <= 0;
  }
}
