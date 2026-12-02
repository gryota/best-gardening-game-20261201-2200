// Sunnypatch Garden — mouse and keyboard: click a bed to use the current
// tool, click the seed rows to buy or select, click SELL ALL, and the keys
// 1-6, Space, B, S, M and R. Hit-testing mirrors the layout in render.js.
import { CROP_ORDER, GRID_COLS, GRID_ROWS } from './config.js';
import { plotAt, plantPlot, waterPlot, harvestPlot, buySeed, sellHarvest, endDay, createGarden } from './state.js';
import { plotRect } from './render.js';
import { playSound } from './audio.js';

const PANEL_X = 792;
const PANEL_W = 452;

function pointIn(x, y, rx, ry, rw, rh) {
  return x >= rx && x <= rx + rw && y >= ry && y <= ry + rh;
}

export function handleClick(garden, x, y) {
  if (garden.over) return;
  // Beds first: the hero of the game.
  for (let row = 0; row < GRID_ROWS; row += 1) {
    for (let col = 0; col < GRID_COLS; col += 1) {
      const rect = plotRect(row, col);
      if (!pointIn(x, y, rect.x, rect.y, rect.w, rect.h)) continue;
      const plot = plotAt(garden, row, col);
      if (garden.tool === 'seed') {
        if (plantPlot(garden, plot)) playSound(garden, 'plant');
      } else if (garden.tool === 'water') {
        waterPlot(garden, plot);
        playSound(garden, 'water');
      } else if (garden.tool === 'harvest') {
        if (harvestPlot(garden, plot)) playSound(garden, 'harvest');
      }
      return;
    }
  }
  // Seed inventory rows: click selects the seed; a second click on the same
  // row buys one more seed of it.
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const rowY = 306 + 34 + i * 28;
    if (!pointIn(x, y, PANEL_X + 8, rowY - 16, PANEL_W - 16, 26)) continue;
    const id = CROP_ORDER[i];
    if (garden.tool === 'seed' && garden.selectedSeed === id) {
      if (buySeed(garden, id)) playSound(garden, 'coin');
    } else {
      garden.selectedSeed = id;
      garden.tool = 'seed';
      garden.message = `Selected ${id} seeds — click an empty bed to plant.`;
    }
    return;
  }
  // Sell-all button in the harvest basket.
  if (pointIn(x, y, PANEL_X + 14, 468 + 98, 150, 30)) {
    if (sellHarvest(garden)) playSound(garden, 'coin');
    return;
  }
  // Toolbar: watering can, harvest basket, end day.
  if (pointIn(x, y, 26 + 190, 632, 176, 34)) {
    garden.tool = 'water';
    garden.message = 'Watering can in hand — click a bed to water it.';
    return;
  }
  if (pointIn(x, y, 26 + 380, 632, 176, 34)) {
    garden.tool = 'harvest';
    garden.message = 'Harvest basket ready — click a ripe bed to harvest it.';
    return;
  }
  if (pointIn(x, y, 606, 632, 170, 34)) {
    endDay(garden);
    playSound(garden, 'day');
  }
}

export function handleKey(garden, key) {
  if (key === 'r' || key === 'R') {
    const fresh = createGarden();
    Object.assign(garden, fresh);
    garden.message = 'A new season begins — plant your first seeds!';
    return;
  }
  if (garden.over) return;
  if (key >= '1' && key <= '4') {
    garden.selectedSeed = CROP_ORDER[Number(key) - 1];
    garden.tool = 'seed';
    garden.message = `Selected ${garden.selectedSeed} seeds — click an empty bed to plant.`;
  } else if (key === '5') {
    garden.tool = 'water';
    garden.message = 'Watering can in hand — click a bed to water it.';
  } else if (key === '6') {
    garden.tool = 'harvest';
    garden.message = 'Harvest basket ready — click a ripe bed to harvest it.';
  } else if (key === ' ') {
    endDay(garden);
    playSound(garden, 'day');
  } else if (key === 'b' || key === 'B') {
    if (buySeed(garden, garden.selectedSeed)) playSound(garden, 'coin');
  } else if (key === 's' || key === 'S') {
    if (sellHarvest(garden)) playSound(garden, 'coin');
  } else if (key === 'm' || key === 'M') {
    garden.muted = !garden.muted;
    garden.message = garden.muted ? 'Sound off.' : 'Sound on.';
  }
}
