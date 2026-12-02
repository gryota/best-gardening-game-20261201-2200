// Sunnypatch Garden — the garden itself: plots, planting, watering,
// harvest, the shop, the season calendar and the day cycle. No drawing here,
// only rules, so the same state can be staged for screenshots and played live.
import {
  CROPS, CROP_ORDER, GRID_COLS, GRID_ROWS, SEASONS, SEASON_LENGTH,
  START_COINS, START_SEEDS, GOAL_COINS, GOAL_DAY, WATER_DAYS,
} from './config.js';
import { mulberry32, pickRandom } from './random.js';

export function seasonOf(day) {
  const index = Math.floor((day - 1) / SEASON_LENGTH) % SEASONS.length;
  return { ...SEASONS[index], index, dayInSeason: ((day - 1) % SEASON_LENGTH) + 1 };
}

export function isBonusCrop(cropId, season) {
  return season.bonus.includes(cropId);
}

export function createGarden(seed = 20261201) {
  const plots = [];
  for (let row = 0; row < GRID_ROWS; row += 1) {
    for (let col = 0; col < GRID_COLS; col += 1) {
      plots.push({ row, col, crop: null, growth: 0, moisture: 0, sparkle: 0 });
    }
  }
  const seeds = {};
  const harvest = {};
  for (const id of CROP_ORDER) {
    seeds[id] = START_SEEDS;
    harvest[id] = 0;
  }
  return {
    day: 1,
    coins: START_COINS,
    earned: 0,
    seeds,
    harvest,
    plots,
    tool: 'water',
    selectedSeed: 'radish',
    weather: 'sunny',
    message: 'Welcome to Sunnypatch! Plant a seed, water it, harvest it, sell it.',
    over: false,
    won: false,
    muted: false,
    rng: mulberry32(seed),
    rainTomorrow: false,
  };
}

export function plotAt(garden, row, col) {
  return garden.plots[row * GRID_COLS + col];
}

export function cropProgress(plot) {
  if (!plot.crop) return 0;
  return Math.min(1, plot.growth / CROPS[plot.crop].days);
}

// Five visible stages: 0 bare soil, 1 seed dots, 2 sprout, 3 growing, 4 ripe.
export function growthStage(plot) {
  if (!plot.crop) return 0;
  const progress = cropProgress(plot);
  if (progress >= 1) return 4;
  if (progress >= 0.66) return 3;
  if (progress >= 0.33) return 2;
  return 1;
}

export function isReady(plot) {
  return plot.crop !== null && plot.growth >= CROPS[plot.crop].days;
}

export function plantPlot(garden, plot) {
  const cropId = garden.selectedSeed;
  if (plot.crop) {
    garden.message = 'That bed is already planted — water it or wait for harvest.';
    return false;
  }
  if (garden.seeds[cropId] <= 0) {
    garden.message = `No ${CROPS[cropId].name} seeds left — buy more from the seed shop.`;
    return false;
  }
  garden.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.moisture = 1;
  garden.message = `Planted ${CROPS[cropId].name}. ${CROPS[cropId].blurb}`;
  return true;
}

export function waterPlot(garden, plot) {
  plot.moisture = WATER_DAYS;
  if (plot.crop && !isReady(plot)) {
    garden.message = `Watered the ${CROPS[plot.crop].name} — it will grow overnight.`;
  } else if (plot.crop) {
    garden.message = `The ${CROPS[plot.crop].name} is ripe — harvest it!`;
  } else {
    garden.message = 'Watered bare soil. Plant a seed here first.';
  }
  return true;
}

export function harvestPlot(garden, plot) {
  if (!plot.crop) {
    garden.message = 'Nothing to harvest in this bed yet.';
    return false;
  }
  if (!isReady(plot)) {
    const left = CROPS[plot.crop].days - plot.growth;
    garden.message = `${CROPS[plot.crop].name} needs ${left} more watered day${left === 1 ? '' : 's'}.`;
    return false;
  }
  garden.harvest[plot.crop] += 1;
  garden.message = `Harvested a ${CROPS[plot.crop].name}! Sell it from the harvest basket.`;
  plot.crop = null;
  plot.growth = 0;
  plot.moisture = 0;
  return true;
}

export function buySeed(garden, cropId) {
  const crop = CROPS[cropId];
  if (garden.coins < crop.seedPrice) {
    garden.message = `Not enough coins for ${crop.name} seeds (${crop.seedPrice}c). Sell a harvest!`;
    return false;
  }
  garden.coins -= crop.seedPrice;
  garden.seeds[cropId] += 1;
  garden.message = `Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`;
  return true;
}

export function harvestCount(garden) {
  return CROP_ORDER.reduce((sum, id) => sum + garden.harvest[id], 0);
}

export function harvestValue(garden) {
  return CROP_ORDER.reduce((sum, id) => sum + garden.harvest[id] * CROPS[id].sellPrice, 0);
}

export function sellHarvest(garden) {
  const value = harvestValue(garden);
  if (value <= 0) {
    garden.message = 'The harvest basket is empty — grow something first!';
    return false;
  }
  garden.coins += value;
  garden.earned += value;
  for (const id of CROP_ORDER) garden.harvest[id] = 0;
  garden.message = `Sold the harvest for ${value} coins! Total earned: ${garden.earned}c.`;
  return true;
}

function rollWeather(garden) {
  const roll = garden.rng();
  if (garden.rainTomorrow || roll < 0.22) {
    garden.weather = 'rainy';
    garden.rainTomorrow = false;
    return;
  }
  garden.weather = roll < 0.4 ? 'cloudy' : 'sunny';
}

export function endDay(garden) {
  if (garden.over) return;
  const season = seasonOf(garden.day);
  for (const plot of garden.plots) {
    if (!plot.crop) {
      plot.moisture = Math.max(0, plot.moisture - 1);
      continue;
    }
    const watered = plot.moisture > 0 || garden.weather === 'rainy';
    if (watered) {
      plot.growth += isBonusCrop(plot.crop, season) ? 2 : 1;
      plot.growth = Math.min(plot.growth, CROPS[plot.crop].days);
    }
    plot.moisture = Math.max(0, plot.moisture - 1);
    plot.sparkle = isReady(plot) ? 1 : 0;
  }
  garden.day += 1;
  rollWeather(garden);
  if (garden.weather === 'rainy') {
    for (const plot of garden.plots) plot.moisture = WATER_DAYS;
    garden.message = `Day ${garden.day}: rain showers watered every bed for free!`;
  } else {
    garden.message = `Day ${garden.day} of ${seasonOf(garden.day).name} — water the beds that look dry.`;
  }
  if (garden.day > GOAL_DAY && garden.earned + garden.coins - START_COINS < GOAL_COINS) {
    garden.over = true;
    garden.won = garden.earned >= GOAL_COINS;
    garden.message = garden.won
      ? `Spring complete — you earned ${garden.earned} coins. Sunnypatch thrives!`
      : `Spring is over — you earned ${garden.earned} of ${GOAL_COINS} coins. Try again!`;
  }
}

export function plantedCount(garden) {
  return garden.plots.filter((plot) => plot.crop !== null).length;
}

export function readyCount(garden) {
  return garden.plots.filter((plot) => isReady(plot)).length;
}

export function nextRainHint(garden) {
  return pickRandom(garden.rng, ['sunny', 'sunny', 'cloudy']);
}
