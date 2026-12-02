// Sunnypatch Garden — bootstrap: a fresh garden (or a staged screenshot
// scene from ?shot=), a canvas sized to the game, mouse + keyboard input,
// and a render loop that draws the garden every frame.
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { createGarden } from './state.js';
import { drawGame } from './render.js';
import { handleClick, handleKey } from './input.js';
import { freshGardenForShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const garden = shot ? freshGardenForShot(shot) : createGarden();

function resizeCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS_WIDTH, window.innerHeight / CANVAS_HEIGHT);
  canvas.style.width = `${Math.floor(CANVAS_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_HEIGHT * scale)}px`;
}

function announceStatus() {
  status.textContent = `Sunnypatch Garden, day ${garden.day}. ${garden.message}`;
}

function frame(time) {
  drawGame(ctx, garden, time);
  requestAnimationFrame(frame);
}

canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
  const y = ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
  handleClick(garden, x, y);
  announceStatus();
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  handleKey(garden, event.key);
  announceStatus();
});

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
announceStatus();
requestAnimationFrame(frame);
