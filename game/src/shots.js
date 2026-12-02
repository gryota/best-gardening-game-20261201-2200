// Sunnypatch Garden — the screenshot scenes behind ?shot=cover|plant|
// harvest|season. Each one plays the real rules forward from a fresh garden
// for a fixed number of days (plant, water, harvest, buy, sell, end the day),
// so every frame is what a real game looks like and the same seed always
// gives the same frame. The cover shows the whole game at once: beds at
// several growth stages, Mira with her watering can, the seed and harvest
// inventory and the season calendar.
import {
  createGarden, plantPlot, waterPlot, harvestPlot, buySeed, sellHarvest,
  endDay, plotAt, isReady, harvestValue,
} from './state.js';
import { CROP_ORDER } from './config.js';

function plantAt(garden, row, col, cropId) {
  garden.selectedSeed = cropId;
  garden.tool = 'seed';
  plantPlot(garden, plotAt(garden, row, col));
}

function waterAt(garden, row, col) {
  waterPlot(garden, plotAt(garden, row, col));
}

function waterAllPlanted(garden) {
  for (const plot of garden.plots) {
    if (plot.crop) waterPlot(garden, plot);
  }
}

function sunnyEndDay(garden) {
  garden.weather = 'sunny';
  endDay(garden);
  garden.weather = 'sunny';
}

function harvestReadyIntoBasket(garden) {
  for (const plot of garden.plots) {
    if (isReady(plot)) harvestPlot(garden, plot);
  }
}

function emptyPlots(garden) {
  return garden.plots.filter((plot) => !plot.crop);
}

// Plant into every empty bed, cycling the four crops while seeds last.
function replantEmpties(garden) {
  let cropIndex = 0;
  for (const plot of emptyPlots(garden)) {
    for (let tries = 0; tries < CROP_ORDER.length; tries += 1) {
      const cropId = CROP_ORDER[(cropIndex + tries) % CROP_ORDER.length];
      if (garden.seeds[cropId] > 0) {
        garden.selectedSeed = cropId;
        garden.tool = 'seed';
        plantPlot(garden, plot);
        cropIndex += 1;
        break;
      }
    }
  }
}

// The cover: Spring Day 9. Ripe radish, lettuce and tomato beside a growing
// pumpkin, a mid-stage tomato, young sprouts, two empty beds, a basket with
// a harvest in it and the watering can in Mira's hand.
export function stageCover(garden) {
  plantAt(garden, 1, 2, 'tomato');
  plantAt(garden, 2, 0, 'pumpkin');
  waterAllPlanted(garden);
  sunnyEndDay(garden); // Day 2
  plantAt(garden, 0, 2, 'tomato');
  waterAllPlanted(garden);
  sunnyEndDay(garden); // Day 3
  plantAt(garden, 0, 3, 'pumpkin');
  waterAllPlanted(garden);
  sunnyEndDay(garden); // Day 4
  plantAt(garden, 2, 2, 'lettuce');
  waterAllPlanted(garden);
  sunnyEndDay(garden); // Day 5
  waterAllPlanted(garden);
  sunnyEndDay(garden); // Day 6
  harvestPlot(garden, plotAt(garden, 2, 2));
  plantAt(garden, 0, 0, 'radish');
  waterAllPlanted(garden);
  sunnyEndDay(garden); // Day 7
  plantAt(garden, 0, 1, 'lettuce');
  plantAt(garden, 2, 1, 'tomato');
  waterAllPlanted(garden);
  sunnyEndDay(garden); // Day 8
  buySeed(garden, 'radish');
  plantAt(garden, 1, 0, 'radish');
  waterAt(garden, 0, 0);
  waterAt(garden, 0, 1);
  waterAt(garden, 0, 3);
  waterAt(garden, 2, 1);
  sunnyEndDay(garden); // Day 9
  plantAt(garden, 1, 1, 'lettuce');
  plantAt(garden, 2, 2, 'radish');
  garden.tool = 'water';
  garden.message = 'Day 9 of Spring: 6 beds are ripe — harvest them with tool [6]!';
  return garden;
}

// Early game: Spring Day 2, first seeds just planted and watered.
export function stagePlant(garden) {
  plantAt(garden, 0, 0, 'radish');
  plantAt(garden, 0, 1, 'radish');
  waterAllPlanted(garden);
  sunnyEndDay(garden); // Day 2
  plantAt(garden, 0, 2, 'lettuce');
  plantAt(garden, 1, 0, 'tomato');
  waterAt(garden, 0, 2);
  garden.selectedSeed = 'lettuce';
  garden.tool = 'seed';
  garden.message = 'Day 2: seeds are sprouting! Keep them watered every day.';
  return garden;
}

// Mid game: Spring Day 14. The cover's ripe beds are sold, the coins buy a
// fresh round of seeds, and by Day 14 the basket is full again with ripe
// tomatoes on the beds and pumpkins still growing.
export function stageHarvest(garden) {
  stageCover(garden);
  harvestReadyIntoBasket(garden);
  sellHarvest(garden);
  buySeed(garden, 'radish');
  buySeed(garden, 'radish');
  buySeed(garden, 'lettuce');
  buySeed(garden, 'lettuce');
  buySeed(garden, 'tomato');
  buySeed(garden, 'tomato');
  buySeed(garden, 'pumpkin');
  plantAt(garden, 0, 0, 'radish');
  plantAt(garden, 0, 1, 'radish');
  plantAt(garden, 1, 2, 'lettuce');
  plantAt(garden, 0, 2, 'tomato');
  plantAt(garden, 2, 3, 'tomato');
  plantAt(garden, 2, 0, 'pumpkin');
  waterAllPlanted(garden);
  sunnyEndDay(garden); // Day 10
  waterAllPlanted(garden);
  sunnyEndDay(garden); // Day 11
  harvestReadyIntoBasket(garden);
  plantAt(garden, 0, 0, 'radish');
  plantAt(garden, 1, 2, 'lettuce');
  plantAt(garden, 1, 0, 'pumpkin');
  waterAllPlanted(garden);
  sunnyEndDay(garden); // Day 12
  waterAllPlanted(garden);
  sunnyEndDay(garden); // Day 13
  harvestReadyIntoBasket(garden);
  buySeed(garden, 'radish');
  buySeed(garden, 'radish');
  buySeed(garden, 'lettuce');
  buySeed(garden, 'tomato');
  plantAt(garden, 0, 0, 'radish');
  plantAt(garden, 0, 1, 'radish');
  plantAt(garden, 1, 2, 'lettuce');
  plantAt(garden, 1, 3, 'tomato');
  waterAllPlanted(garden);
  sunnyEndDay(garden); // Day 14
  garden.tool = 'harvest';
  garden.message = 'Day 14: the basket is full — press S to sell the harvest!';
  return garden;
}

// Late Spring: Day 27. The harvest keeps selling, the coins keep buying
// seeds, and the calendar is nearly full with the 300-coin goal in sight.
export function stageSeason(garden) {
  stageHarvest(garden);
  sellHarvest(garden);
  buySeed(garden, 'radish');
  buySeed(garden, 'radish');
  buySeed(garden, 'lettuce');
  buySeed(garden, 'tomato');
  buySeed(garden, 'pumpkin');
  replantEmpties(garden);
  waterAllPlanted(garden);
  while (garden.day < 27) {
    sunnyEndDay(garden);
    harvestReadyIntoBasket(garden);
    if (garden.day < 27 && harvestValue(garden) >= 100) sellHarvest(garden);
    for (const cropId of CROP_ORDER) {
      if (garden.seeds[cropId] === 0 && garden.coins >= 20) buySeed(garden, cropId);
    }
    replantEmpties(garden);
    waterAllPlanted(garden);
  }
  // Top the seed rows back up so the Day 27 inventory reads full.
  buySeed(garden, 'radish');
  buySeed(garden, 'radish');
  buySeed(garden, 'lettuce');
  buySeed(garden, 'tomato');
  garden.tool = 'water';
  garden.message = `Day 27 of Spring — goal smashed: ${garden.earned} coins earned, one day left!`;
  return garden;
}

export function stageShot(name, garden) {
  if (name === 'plant') return stagePlant(garden);
  if (name === 'harvest') return stageHarvest(garden);
  if (name === 'season') return stageSeason(garden);
  return stageCover(garden);
}

export function freshGardenForShot(name) {
  return stageShot(name, createGarden(20261201));
}
