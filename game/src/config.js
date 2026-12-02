// Sunnypatch Garden — crop, season and economy tuning in one place.
// Four original crops pay off on different schedules, so the choice of what
// to plant now against what the season rewards is the game's central tension.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const SEASON_LENGTH = 28;
export const SEASONS = [
  { name: 'Spring', color: '#7ec850', leaf: '#5da83c', bonus: ['radish', 'lettuce'], sky: '#bfe8ff' },
  { name: 'Summer', color: '#f2b234', leaf: '#3f9e4d', bonus: ['tomato', 'pumpkin'], sky: '#ffe9a8' },
  { name: 'Autumn', color: '#e07840', leaf: '#c96a2e', bonus: ['lettuce', 'pumpkin'], sky: '#ffd9b0' },
  { name: 'Winter', color: '#7fb2d9', leaf: '#5b8fb5', bonus: [], sky: '#dfeefc' },
];

// days: growth points needed when watered daily (in-season crops earn a bonus point).
// A crop is ready when its growth reaches `days`; its look has 5 visible stages.
export const CROPS = {
  radish: {
    id: 'radish', name: 'Sunny Radish', short: 'Radish', emoji: '🌱', ripeEmoji: '🥕',
    days: 2, seedPrice: 5, sellPrice: 12,
    sprout: '#8fce5a', mid: '#4c9a2a', ripe: '#e8542f',
    blurb: 'Fastest crop — ready in 2 watered days.',
  },
  lettuce: {
    id: 'lettuce', name: 'Moon Lettuce', short: 'Lettuce', emoji: '🥬', ripeEmoji: '🥬',
    days: 3, seedPrice: 8, sellPrice: 20,
    sprout: '#a8e063', mid: '#57b25e', ripe: '#2f8f4e',
    blurb: 'Leafy and steady — ready in 3 watered days.',
  },
  tomato: {
    id: 'tomato', name: 'Ember Tomato', short: 'Tomato', emoji: '🍅', ripeEmoji: '🍅',
    days: 5, seedPrice: 12, sellPrice: 34,
    sprout: '#7cc24a', mid: '#3e8e41', ripe: '#e23b2e',
    blurb: 'Tall vines, big payoff — ready in 5 watered days.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Golden Pumpkin', short: 'Pumpkin', emoji: '🎃', ripeEmoji: '🎃',
    days: 7, seedPrice: 18, sellPrice: 58,
    sprout: '#8fce5a', mid: '#4c9a2a', ripe: '#f08c1a',
    blurb: 'Slow giant — ready in 7 watered days, worth the wait.',
  },
};
export const CROP_ORDER = ['radish', 'lettuce', 'tomato', 'pumpkin'];

export const GRID_COLS = 4;
export const GRID_ROWS = 3;
export const START_COINS = 40;
export const START_SEEDS = 3;
export const GOAL_COINS = 300;
export const GOAL_DAY = SEASON_LENGTH;
export const WATER_DAYS = 2;

export const TOOLS = {
  seed: 'seed',
  water: 'water',
  harvest: 'harvest',
};
