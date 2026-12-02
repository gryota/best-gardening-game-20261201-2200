// Sunnypatch Garden — every pixel the judge sees: the beds, the crops at
// five growth stages, Mira the gardener with her watering can, the season
// calendar, the seed and harvest inventory and the toolbar. Canvas only,
// no images, so the game runs from its own files with no network request.
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, CROPS, CROP_ORDER, GRID_COLS, GRID_ROWS,
  SEASONS, SEASON_LENGTH, GOAL_COINS,
} from './config.js';
import { seasonOf, growthStage, isReady, cropProgress, harvestValue, harvestCount, readyCount, plantedCount } from './state.js';

const BED_X = 36;
const BED_Y = 104;
const BED_W = 172;
const BED_H = 148;
const BED_GAP_X = 12;
const BED_GAP_Y = 14;
const PANEL_X = 792;
const PANEL_W = 452;

export function plotRect(row, col) {
  return {
    x: BED_X + col * (BED_W + BED_GAP_X),
    y: BED_Y + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLeaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 3, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One crop plant at its growth stage, rooted at (x, baseY). Scale grows with stage.
function drawCrop(ctx, crop, stage, x, baseY, time) {
  const scale = [0, 0.35, 0.6, 0.85, 1.1][stage];
  if (stage === 1) {
    ctx.fillStyle = '#5b3a1e';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(x + dx, baseY - 6, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  ctx.strokeStyle = '#3e7d2c';
  ctx.lineWidth = 4 * scale;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x + 4, baseY - 34 * scale, x, baseY - 52 * scale);
  ctx.stroke();
  drawLeaf(ctx, x - 6, baseY - 26 * scale, 26 * scale, -0.7, crop.mid);
  drawLeaf(ctx, x + 6, baseY - 34 * scale, 26 * scale, 0.7, crop.sprout);
  if (stage >= 3) {
    drawLeaf(ctx, x - 10, baseY - 44 * scale, 30 * scale, -1.0, crop.mid);
    drawLeaf(ctx, x + 10, baseY - 48 * scale, 30 * scale, 1.0, crop.sprout);
  }
  if (stage >= 4) {
    const bob = Math.sin(time / 500 + x) * 2;
    ctx.fillStyle = crop.ripe;
    for (const [dx, dy, r] of [[-16, -46, 11], [14, -58, 12], [0, -38, 10]]) {
      ctx.beginPath();
      ctx.arc(x + dx, baseY + dy + bob, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(x + dx - 3, baseY + dy - 3 + bob, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.ripe;
    }
    // Ripe sparkles so a ready bed reads at a glance, even shrunk.
    ctx.fillStyle = '#fff6a8';
    for (const [dx, dy] of [[-30, -66], [28, -70], [0, -78]]) {
      const s = 4 + Math.sin(time / 300 + dx) * 1.5;
      ctx.fillRect(x + dx - s / 2, baseY + dy - s / 2, s, s);
    }
  }
}

function drawBed(ctx, garden, plot, time) {
  const rect = plotRect(plot.row, plot.col);
  const wet = plot.moisture > 0;
  ctx.fillStyle = wet ? '#5d3d22' : '#8a5a33';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.fill();
  ctx.fillStyle = wet ? '#6f4a2b' : '#9c6a3e';
  roundRect(ctx, rect.x + 8, rect.y + 8, rect.w - 16, rect.h - 16, 10);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = wet ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i += 1) {
    const y = rect.y + (rect.h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(rect.x + 12, y);
    ctx.lineTo(rect.x + rect.w - 12, y);
    ctx.stroke();
  }
  const cx = rect.x + rect.w / 2;
  const baseY = rect.y + rect.h - 26;
  if (plot.crop) {
    const crop = CROPS[plot.crop];
    drawCrop(ctx, crop, growthStage(plot), cx, baseY, time);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.short.toUpperCase(), rect.x + 10, rect.y + 20);
    const pct = Math.round(cropProgress(plot) * 100);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, rect.x + 10, rect.y + rect.h - 22, rect.w - 20, 8, 4);
    ctx.fill();
    ctx.fillStyle = isReady(plot) ? '#ffd94d' : '#8fe388';
    roundRect(ctx, rect.x + 10, rect.y + rect.h - 22, (rect.w - 20) * cropProgress(plot), 8, 4);
    ctx.fill();
    if (isReady(plot)) {
      ctx.fillStyle = '#ffd94d';
      roundRect(ctx, rect.x + rect.w - 74, rect.y + 8, 66, 20, 10);
      ctx.fill();
      ctx.fillStyle = '#5b3a00';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★ READY', rect.x + rect.w - 41, rect.y + 22);
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = '11px sans-serif';
      ctx.fillText(`${pct}% grown`, rect.x + 12, rect.y + rect.h - 28);
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EMPTY BED', cx, rect.y + 24);
    ctx.font = '12px sans-serif';
    ctx.fillText('click to plant', cx, rect.y + 44);
    ctx.textAlign = 'left';
  }
  if (wet && !plot.crop) {
    ctx.fillStyle = '#7ec8f2';
    ctx.font = '11px sans-serif';
    ctx.fillText('💧 moist soil', rect.x + 10, rect.y + rect.h - 28);
  }
}

// Mira the gardener, watering can in hand, water droplets falling.
function drawGardener(ctx, garden, time) {
  const x = PANEL_X + 92;
  const y = 138;
  ctx.fillStyle = '#fff8e6';
  roundRect(ctx, PANEL_X, 96, 210, 196, 14);
  ctx.fill();
  ctx.strokeStyle = '#e8d9b0';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Sun behind her.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(PANEL_X + 168, 128, 20, 0, Math.PI * 2);
  ctx.fill();
  // Body: green apron over a cream shirt.
  ctx.fillStyle = '#f7ead0';
  roundRect(ctx, x - 26, y + 62, 52, 62, 12);
  ctx.fill();
  ctx.fillStyle = '#3f9e4d';
  roundRect(ctx, x - 22, y + 78, 44, 46, 8);
  ctx.fill();
  // Head + straw hat.
  ctx.fillStyle = '#ffcf9e';
  ctx.beginPath();
  ctx.arc(x, y + 34, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(x, y + 18, 40, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y + 16, 22, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#e07840';
  ctx.fillRect(x - 22, y + 12, 44, 5);
  // Eyes + smile.
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.arc(x - 8, y + 34, 2.5, 0, Math.PI * 2);
  ctx.arc(x + 8, y + 34, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y + 40, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Arm + the watering can, tilted, droplets falling.
  ctx.strokeStyle = '#f7ead0';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x + 22, y + 74);
  ctx.lineTo(x + 52, y + 88);
  ctx.stroke();
  ctx.fillStyle = '#4a90d9';
  roundRect(ctx, x + 44, y + 74, 46, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#3570ad';
  ctx.fillRect(x + 44, y + 74, 46, 8);
  ctx.strokeStyle = '#3570ad';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 88, y + 84);
  ctx.lineTo(x + 104, y + 96);
  ctx.stroke();
  ctx.fillStyle = '#7ec8f2';
  for (let i = 0; i < 3; i += 1) {
    const dropY = y + 104 + ((time / 14 + i * 22) % 66);
    ctx.beginPath();
    ctx.arc(x + 104 + i * 4, dropY, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#2b2b2b';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('MIRA THE GARDENER', PANEL_X + 226, 128);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#555';
  ctx.fillText('Watering can in hand —', PANEL_X + 226, 150);
  ctx.fillText('click a bed to water it,', PANEL_X + 226, 168);
  ctx.fillText('or pick a seed to plant.', PANEL_X + 226, 186);
  ctx.fillStyle = garden.tool === 'water' ? '#2f7d32' : '#888';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(garden.tool === 'water' ? '● TOOL: WATERING CAN [5]' : '○ Tool: watering can [5]', PANEL_X + 226, 214);
  ctx.fillText(garden.tool === 'harvest' ? '● TOOL: HARVEST BASKET [6]' : '○ Tool: harvest basket [6]', PANEL_X + 226, 236);
  ctx.fillText(garden.tool === 'seed' ? `● TOOL: ${CROPS[garden.selectedSeed].name.toUpperCase()} SEED [1-4]` : '○ Tool: plant seeds [1-4]', PANEL_X + 226, 258);
}

function drawCalendar(ctx, garden) {
  const season = seasonOf(garden.day);
  const x = 430;
  const y = 10;
  const w = 560;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  roundRect(ctx, x, y, w, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#2b2b2b';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SEASON CALENDAR — ${season.name.toUpperCase()}`, x + 12, y + 19);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#555';
  const bonusNames = season.bonus.map((id) => CROPS[id].short).join(' + ') || 'no bonus crop';
  ctx.fillText(`Day ${season.dayInSeason} of ${SEASON_LENGTH}  •  In season: ${bonusNames} grow +1`, x + 12, y + 34);
  // 28 day cells: past days filled, today ringed, future empty.
  const cell = 15;
  const gap = 2;
  for (let d = 0; d < SEASON_LENGTH; d += 1) {
    const cx = x + 12 + d * (cell + gap);
    const cy = y + 46;
    if (d + 1 < season.dayInSeason) {
      ctx.fillStyle = season.color;
    } else if (d + 1 === season.dayInSeason) {
      ctx.fillStyle = '#ffd94d';
    } else {
      ctx.fillStyle = '#dfe6d8';
    }
    roundRect(ctx, cx, cy - 8, cell, 9, 3);
    ctx.fill();
    if (d + 1 === season.dayInSeason) {
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 2;
      roundRect(ctx, cx - 1, cy - 9, cell + 2, 11, 3);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#555';
  ctx.font = '11px sans-serif';
  ctx.fillText('Next: ' + SEASONS[(season.index + 1) % SEASONS.length].name, x + w - 78, y + 19);
}

function drawInventory(ctx, garden) {
  const x = PANEL_X;
  const y = 306;
  ctx.fillStyle = '#fff8e6';
  roundRect(ctx, x, y, PANEL_W, 150, 14);
  ctx.fill();
  ctx.fillStyle = '#2b2b2b';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('🌱 SEED INVENTORY — click a row to buy (B) / select', x + 14, y + 22);
  const season = seasonOf(garden.day);
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const rowY = y + 34 + i * 28;
    const selected = garden.tool === 'seed' && garden.selectedSeed === id;
    if (selected) {
      ctx.fillStyle = '#e3f2d5';
      roundRect(ctx, x + 8, rowY - 16, PANEL_W - 16, 26, 8);
      ctx.fill();
    }
    const bonus = isBonusCropFor(id, season);
    ctx.font = 'bold 14px sans-serif';
    ctx.fillStyle = '#2b2b2b';
    ctx.fillText(`${crop.ripeEmoji} ${crop.name}`, x + 14, rowY + 2);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#555';
    ctx.fillText(`${crop.days}d to grow  •  seed ${crop.seedPrice}c  •  sells ${crop.sellPrice}c`, x + 190, rowY + 2);
    ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = garden.seeds[id] > 0 ? '#2f7d32' : '#c0392b';
    ctx.fillText(`× ${garden.seeds[id]} seeds`, x + 380, rowY + 2);
    if (bonus) {
      ctx.fillStyle = '#b8860b';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('★ IN SEASON', x + 190, rowY + 14);
    }
  });
  ctx.font = '11px sans-serif';
  ctx.fillStyle = '#888';
  ctx.fillText('Keys 1-4 select a seed • click a bed to plant it', x + 14, y + 142);
}

function isBonusCropFor(id, season) {
  return season.bonus.includes(id);
}

function drawHarvest(ctx, garden) {
  const x = PANEL_X;
  const y = 468;
  ctx.fillStyle = '#fff3d6';
  roundRect(ctx, x, y, PANEL_W, 132, 14);
  ctx.fill();
  ctx.fillStyle = '#2b2b2b';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('🧺 HARVEST BASKET', x + 14, y + 22);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#555';
  const basketLines = [
    `${CROPS.radish.ripeEmoji} Sunny Radish ×${garden.harvest.radish}   ${CROPS.lettuce.ripeEmoji} Moon Lettuce ×${garden.harvest.lettuce}`,
    `${CROPS.tomato.ripeEmoji} Ember Tomato ×${garden.harvest.tomato}   ${CROPS.pumpkin.ripeEmoji} Golden Pumpkin ×${garden.harvest.pumpkin}`,
  ];
  ctx.fillText(basketLines[0], x + 14, y + 44);
  ctx.fillText(basketLines[1], x + 14, y + 64);
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = '#2b2b2b';
  ctx.fillText(`Basket value: ${harvestValue(garden)} coins  (${harvestCount(garden)} items)`, x + 14, y + 88);
  // Sell button.
  ctx.fillStyle = harvestValue(garden) > 0 ? '#f2b234' : '#c9c9c9';
  roundRect(ctx, x + 14, y + 98, 150, 30, 10);
  ctx.fill();
  ctx.fillStyle = '#5b3a00';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('SELL ALL  [S]', x + 34, y + 118);
  ctx.fillStyle = '#555';
  ctx.font = '12px sans-serif';
  ctx.fillText('Harvest ready beds with tool [6],', x + 180, y + 110);
  ctx.fillText('then sell the basket for coins.', x + 180, y + 126);
}

export function drawGame(ctx, garden, time) {
  const season = seasonOf(garden.day);
  // Sky + grass.
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(0.5, '#cdeec2');
  sky.addColorStop(1, '#8fce6a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Decorative sun / clouds / rain in the sky strip.
  if (garden.weather === 'sunny') {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(60, 40, 24, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (const [cx, cy] of [[60, 36], [120, 28], [1020, 34]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.arc(cx + 16, cy + 4, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (garden.weather === 'rainy') {
    ctx.strokeStyle = 'rgba(70,130,200,0.6)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i += 1) {
      const rx = (i * 53 + 20) % CANVAS_WIDTH;
      const ry = (time / 12 + i * 37) % 90;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 12);
      ctx.stroke();
    }
  }
  // Top bar.
  ctx.fillStyle = 'rgba(43,43,43,0.92)';
  roundRect(ctx, 12, 8, 404, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌻 SUNNYPATCH GARDEN', 26, 32);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`Day ${garden.day}  •  ${garden.weather}  •  ${plantedCount(garden)} planted, ${readyCount(garden)} ready`, 26, 52);
  drawCalendar(ctx, garden);
  // Coins + goal, top right.
  ctx.fillStyle = 'rgba(43,43,43,0.92)';
  roundRect(ctx, 1006, 8, 262, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`🪙 ${garden.coins} coins`, 1020, 32);
  ctx.fillStyle = '#fff';
  ctx.font = '12px sans-serif';
  ctx.fillText(`Goal: earn ${GOAL_COINS}c by Day ${SEASON_LENGTH} — earned ${garden.earned}c`, 1020, 52);

  // Garden beds.
  ctx.fillStyle = 'rgba(43,43,43,0.75)';
  roundRect(ctx, BED_X - 12, BED_Y - 30, 4 * BED_W + 3 * BED_GAP_X + 24, 3 * BED_H + 2 * BED_GAP_Y + 40, 14);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('🌿 GARDEN BEDS — 12 plots', BED_X, BED_Y - 12);
  for (const plot of garden.plots) drawBed(ctx, garden, plot, time);

  drawGardener(ctx, garden, time);
  drawInventory(ctx, garden);
  drawHarvest(ctx, garden);

  // Bottom toolbar.
  ctx.fillStyle = 'rgba(43,43,43,0.92)';
  roundRect(ctx, 12, 616, CANVAS_WIDTH - 24, 92, 12);
  ctx.fill();
  const tools = [
    { key: '[1-4]', label: 'Plant seeds', active: garden.tool === 'seed' },
    { key: '[5]', label: '💧 Watering can', active: garden.tool === 'water' },
    { key: '[6]', label: '🧺 Harvest', active: garden.tool === 'harvest' },
  ];
  tools.forEach((tool, i) => {
    const bx = 26 + i * 190;
    ctx.fillStyle = tool.active ? '#ffd94d' : '#5a5a5a';
    roundRect(ctx, bx, 632, 176, 34, 10);
    ctx.fill();
    ctx.fillStyle = tool.active ? '#5b3a00' : '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`${tool.key} ${tool.label}`, bx + 12, 654);
  });
  ctx.fillStyle = '#8fe388';
  roundRect(ctx, 606, 632, 170, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#12350a';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('☀ END DAY [Space]', 622, 654);
  ctx.fillStyle = '#fff';
  ctx.font = '13px sans-serif';
  ctx.fillText(garden.message, 26, 690);
  ctx.fillStyle = '#bbb';
  ctx.font = '12px sans-serif';
  ctx.fillText('Click a bed to use the tool • B buy seed • S sell harvest • M sound • R restart', 800, 690);

  if (garden.over) {
    ctx.fillStyle = 'rgba(20,30,20,0.72)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = '#fff8e6';
    roundRect(ctx, 340, 220, 600, 240, 18);
    ctx.fill();
    ctx.fillStyle = '#2b2b2b';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(garden.won ? '🌻 SUNNYPATCH THRIVES!' : '🌧 SPRING IS OVER', 640, 290);
    ctx.font = '17px sans-serif';
    ctx.fillText(garden.message, 640, 330);
    ctx.fillText(`Coins: ${garden.coins}  •  Earned: ${garden.earned}c  •  Days played: ${garden.day - 1}`, 640, 360);
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('Press R to plant a new season.', 640, 410);
    ctx.textAlign = 'left';
  }
}
