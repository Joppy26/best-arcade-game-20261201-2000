// All canvas drawing for EMBERFALL.
// One renderer, one job: turn the game state into a readable arcade
// screen — score across the top, lives in the top-left corner, the wave
// in the top-right, and the nearest threat in the brightest colour.

import { ARENA_HEIGHT, ARENA_WIDTH, CANNON_Y, PALETTE } from './config.js';

function drawStarfield(ctx, stars, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, ARENA_HEIGHT);
  gradient.addColorStop(0, PALETTE.skyTop);
  gradient.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
  for (const star of stars) {
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(time * star.twinkle + star.phase));
    ctx.globalAlpha = twinkle * star.brightness;
    ctx.fillStyle = PALETTE.star;
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;
  // The lantern rail the cannon rides on.
  ctx.fillStyle = PALETTE.rail;
  ctx.fillRect(0, CANNON_Y + 26, ARENA_WIDTH, 4);
  ctx.fillStyle = 'rgba(255, 209, 102, 0.25)';
  ctx.fillRect(0, CANNON_Y + 26, ARENA_WIDTH, 1);
}

function drawCannon(ctx, x, invulnerable, time) {
  const blink = invulnerable && Math.floor(time * 12) % 2 === 0;
  ctx.save();
  ctx.translate(x, CANNON_Y);
  if (blink) ctx.globalAlpha = 0.35;
  ctx.fillStyle = PALETTE.cannon;
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(16, 10);
  ctx.lineTo(8, 10);
  ctx.lineTo(8, 18);
  ctx.lineTo(-8, 18);
  ctx.lineTo(-8, 10);
  ctx.lineTo(-16, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cannonCore;
  ctx.beginPath();
  ctx.arc(0, -4, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.emberGlow;
  ctx.fillRect(-2, -26, 4, 6);
  ctx.restore();
}

function drawMote(ctx, enemy, time) {
  const pulse = 1 + 0.12 * Math.sin(time * 5 + enemy.phase);
  ctx.fillStyle = PALETTE.mote;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + enemy.phase;
    const r = i % 2 === 0 ? enemy.radius * pulse : enemy.radius * 0.55;
    const px = enemy.x + Math.cos(angle) * r;
    const py = enemy.y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a4d00';
  ctx.beginPath();
  ctx.arc(enemy.x, enemy.y, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawWeaver(ctx, enemy) {
  // A teal shard: a rotated diamond with a bright core, never a circle
  // with a wedge cut out of it.
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.rotate(enemy.phase + enemy.age * 0.6);
  ctx.fillStyle = PALETTE.weaver;
  ctx.beginPath();
  ctx.moveTo(0, -enemy.radius - 3);
  ctx.lineTo(enemy.radius * 0.75, 0);
  ctx.lineTo(0, enemy.radius + 3);
  ctx.lineTo(-enemy.radius * 0.75, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e6fffa';
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDiver(ctx, enemy) {
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  if (enemy.diving) ctx.rotate(Math.PI);
  ctx.fillStyle = PALETTE.diver;
  ctx.beginPath();
  ctx.moveTo(0, -enemy.radius - 4);
  ctx.lineTo(enemy.radius * 0.8, enemy.radius);
  ctx.lineTo(0, enemy.radius * 0.45);
  ctx.lineTo(-enemy.radius * 0.8, enemy.radius);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe5ec';
  ctx.beginPath();
  ctx.arc(0, -2, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSplitter(ctx, enemy, time) {
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.rotate(time * 0.8 + enemy.phase);
  ctx.fillStyle = PALETTE.splitter;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const px = Math.cos(angle) * enemy.radius;
    const py = Math.sin(angle) * enemy.radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f3e8ff';
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMite(ctx, enemy) {
  ctx.fillStyle = PALETTE.mite;
  ctx.beginPath();
  ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff0f7';
  ctx.beginPath();
  ctx.arc(enemy.x - 3, enemy.y - 3, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

export function drawEnemy(ctx, enemy, time) {
  if (enemy.kind === 'mote') drawMote(ctx, enemy, time);
  else if (enemy.kind === 'weaver') drawWeaver(ctx, enemy);
  else if (enemy.kind === 'diver') drawDiver(ctx, enemy);
  else if (enemy.kind === 'splitter') drawSplitter(ctx, enemy, time);
  else drawMite(ctx, enemy);
}

function drawBullets(ctx, bullets) {
  ctx.fillStyle = PALETTE.bullet;
  for (const bullet of bullets) {
    ctx.fillRect(bullet.x - 2, bullet.y - 10, 4, 16);
    ctx.fillStyle = 'rgba(255, 230, 109, 0.35)';
    ctx.fillRect(bullet.x - 1, bullet.y - 18, 2, 8);
    ctx.fillStyle = PALETTE.bullet;
  }
}

function drawEmbers(ctx, embers, time) {
  for (const ember of embers) {
    const fade = ember.age > ember.life - 1 ? (ember.life - ember.age) / 1 : 1;
    const pulse = 1 + 0.15 * Math.sin(time * 6 + ember.x);
    ctx.save();
    ctx.globalAlpha = Math.max(0.15, fade);
    ctx.fillStyle = PALETTE.emberGlow;
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.radius * 1.7 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ember;
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.radius * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff7e0';
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawSparks(ctx, sparks) {
  for (const spark of sparks) {
    ctx.globalAlpha = Math.max(0, 1 - spark.age / spark.life);
    ctx.fillStyle = spark.color;
    ctx.fillRect(spark.x - spark.size / 2, spark.y - spark.size / 2, spark.size, spark.size);
  }
  ctx.globalAlpha = 1;
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 10, size / 10);
  ctx.fillStyle = filled ? PALETTE.danger : 'rgba(255, 89, 100, 0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.bezierCurveTo(-7, -4, -3, -9, 0, -5);
  ctx.bezierCurveTo(3, -9, 7, -4, 0, 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHud(ctx, keeper, wave, time) {
  ctx.textBaseline = 'alphabetic';
  // Lives: hearts in the top-left corner.
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, 28 + i * 30, 30, 13, i < keeper.lives);
  }
  ctx.fillStyle = PALETTE.hudDim;
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('HULL', 20, 58);
  // Score: big, dead centre across the top.
  ctx.fillStyle = PALETTE.hud;
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(String(keeper.score).padStart(6, '0'), ARENA_WIDTH / 2, 42);
  ctx.fillStyle = PALETTE.hudDim;
  ctx.font = 'bold 13px monospace';
  ctx.fillText('SCORE', ARENA_WIDTH / 2, 60);
  // Wave: top-right corner.
  ctx.fillStyle = PALETTE.hud;
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('WAVE ' + wave, ARENA_WIDTH - 20, 40);
  // Combo: under the score, only while it is hot.
  if (keeper.combo >= 2) {
    const mult = keeper.multiplier();
    ctx.fillStyle = mult >= 3 ? PALETTE.ember : PALETTE.hudDim;
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('COMBO x' + mult + '  (' + keeper.combo + ')', ARENA_WIDTH / 2, 84);
  }
}

function drawCentredText(ctx, text, y, font, color) {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.fillText(text, ARENA_WIDTH / 2, y);
}

function drawTitleScreen(ctx, time) {
  ctx.fillStyle = 'rgba(11, 6, 32, 0.55)';
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
  drawCentredText(ctx, 'EMBERFALL', 190, 'bold 72px monospace', PALETTE.cannon);
  drawCentredText(ctx, 'guard the last ember of the sky', 232, '20px monospace', PALETTE.hudDim);
  drawCentredText(ctx, 'Cinder things are falling. Shoot them down.', 300, '18px monospace', PALETTE.hud);
  drawCentredText(ctx, 'Catch their embers for multiplied points —', 328, '18px monospace', PALETTE.hud);
  drawCentredText(ctx, 'but every bolt that misses breaks your combo.', 356, '18px monospace', PALETTE.hud);
  const blink = Math.floor(time * 1.6) % 2 === 0;
  if (blink) drawCentredText(ctx, 'PRESS ENTER OR CLICK TO PLAY', 440, 'bold 22px monospace', PALETTE.banner);
  drawCentredText(ctx, 'ARROWS / A D or MOUSE — move    SPACE or CLICK — fire', 500, '16px monospace', PALETTE.hudDim);
  drawCentredText(ctx, 'P — pause    M — mute    R — restart', 528, '16px monospace', PALETTE.hudDim);
  drawCentredText(ctx, 'Waves grow faster and stranger. Three hulls. No mercy.', 548, '15px monospace', PALETTE.hudDim);
}

function drawGameOverScreen(ctx, keeper, wave, time) {
  ctx.fillStyle = 'rgba(11, 6, 32, 0.72)';
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
  drawCentredText(ctx, 'GAME OVER', 200, 'bold 64px monospace', PALETTE.danger);
  drawCentredText(ctx, 'the ember has gone dark', 244, '20px monospace', PALETTE.hudDim);
  drawCentredText(ctx, 'FINAL SCORE', 320, 'bold 16px monospace', PALETTE.hudDim);
  drawCentredText(ctx, String(keeper.score).padStart(6, '0'), 372, 'bold 56px monospace', PALETTE.hud);
  drawCentredText(ctx, 'WAVE REACHED  ' + wave + '      BEST COMBO  ' + keeper.bestCombo, 420, '18px monospace', PALETTE.hud);
  const blink = Math.floor(time * 1.6) % 2 === 0;
  if (blink) drawCentredText(ctx, 'PRESS R OR CLICK TO PLAY AGAIN', 490, 'bold 22px monospace', PALETTE.banner);
}

function drawWaveBanner(ctx, text, progress) {
  ctx.save();
  ctx.globalAlpha = progress < 0.25 ? progress / 0.25 : progress > 0.75 ? (1 - progress) / 0.25 : 1;
  drawCentredText(ctx, text, 300, 'bold 44px monospace', PALETTE.banner);
  ctx.restore();
}

function drawPauseScreen(ctx) {
  ctx.fillStyle = 'rgba(11, 6, 32, 0.6)';
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
  drawCentredText(ctx, 'PAUSED', 300, 'bold 56px monospace', PALETTE.hud);
  drawCentredText(ctx, 'press P to keep guarding', 350, '18px monospace', PALETTE.hudDim);
}

export function renderGame(ctx, game, time) {
  drawStarfield(ctx, game.stars, time);
  drawEmbers(ctx, game.embers, time);
  for (const enemy of game.enemies) drawEnemy(ctx, enemy, time);
  drawBullets(ctx, game.bullets);
  drawSparks(ctx, game.sparks);
  drawCannon(ctx, game.cannonX, game.invulnerableTimer > 0, time);
  drawHud(ctx, game.keeper, game.wave, time);

  if (game.bannerText && game.bannerTimer > 0) {
    drawWaveBanner(ctx, game.bannerText, 1 - game.bannerTimer / game.bannerDuration);
  }
  if (game.deathReason) {
    ctx.fillStyle = PALETTE.danger;
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(game.deathReason, ARENA_WIDTH / 2, ARENA_HEIGHT - 24);
  }
  if (game.flashTimer > 0) {
    ctx.fillStyle = 'rgba(255, 89, 100,' + (0.28 * (game.flashTimer / 0.26)).toFixed(2) + ')';
    ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
  }
  if (game.state === 'title') drawTitleScreen(ctx, time);
  if (game.state === 'gameover') drawGameOverScreen(ctx, game.keeper, game.wave, time);
  if (game.paused) drawPauseScreen(ctx);
}
