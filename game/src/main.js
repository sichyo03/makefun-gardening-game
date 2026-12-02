// Sunpetal Garden — boot and main loop.
// One job: size the canvas, pick the starting state (a ?shot= scene or a
// fresh Spring Day 1), wire input, and redraw every frame.

import { VIEW_W, VIEW_H } from './config.js';
import { newGame } from './state.js';
import { draw } from './render.js';
import { handleClick, handleKey } from './input.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const state = (shot && shotState(shot)) || newGame(Number(params.get('seed')) || 7);

// In a shot scene the world holds still (time only drives sway and sparkle).
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  // Prune spent effects so the arrays stay small.
  state.particles = state.particles.filter((p) => state.time - p.born < p.life);
  state.floaters = state.floaters.filter((f) => state.time - f.born < 1.4);
  draw(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toGameCoords(event);
  handleClick(state, x, y);
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  handleKey(state, event.key);
});

// Keep the screen-reader status line in step with the message bar.
const status = document.getElementById('status');
setInterval(() => {
  if (status && status.textContent !== state.message) status.textContent = state.message;
}, 400);
