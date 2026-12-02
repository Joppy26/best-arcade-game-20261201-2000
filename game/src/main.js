// Boot for EMBERFALL.
// Wires the canvas to the game, runs one fixed-step update per animation
// frame, and renders. With ?shot= in the URL the game is posed frozen
// for a screenshot instead of played.

import { ARENA_HEIGHT, ARENA_WIDTH } from './config.js';
import { EmberfallGame } from './game.js';
import { InputTracker } from './input.js';
import { renderGame } from './render.js';
import { applyShotPose, shotNameFromUrl, shotSeedFromUrl } from './shots.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
canvas.width = ARENA_WIDTH;
canvas.height = ARENA_HEIGHT;

const game = new EmberfallGame();
const input = new InputTracker(canvas);

const url = new URL(window.location.href);
const shotName = shotNameFromUrl(url);
let frozen = false;
if (shotName) {
  document.body.classList.add('shot');
  applyShotPose(game, shotName, shotSeedFromUrl(url));
  frozen = true;
}

let lastTime = performance.now();

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  if (!frozen) game.update(input, dt);
  renderGame(ctx, game, game.time);
  input.endFrame();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
