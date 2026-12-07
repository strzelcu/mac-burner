import { burgerInReach, FLAME_REACH, LEVELS } from './runner.js';

const HEIGHT = 480;
const GROUND = 410;
const INK = '#2b192a';
const CREAM = '#fff1cb';
const FIRE = ['#ff5a37', '#ff8845', '#ffc367', '#fff2ac'];

const POSES = [
  [[15, 33, 7, 35], [29, 33, 33, 40], [16, 23, 12, 19], [27, 24, 35, 18]],
  [[16, 33, 11, 38], [28, 33, 27, 40], [16, 24, 14, 23], [25, 24, 33, 21]],
  [[21, 33, 24, 40], [24, 32, 18, 38], [18, 23, 24, 19], [19, 24, 24, 25]],
  [[28, 33, 33, 40], [15, 33, 7, 35], [24, 23, 33, 19], [16, 24, 12, 19]],
  [[27, 33, 26, 40], [16, 33, 11, 38], [25, 23, 32, 22], [15, 24, 16, 22]],
  [[24, 32, 18, 38], [21, 33, 24, 40], [19, 23, 24, 23], [23, 24, 31, 19]],
  [[15, 29, 11, 35], [32, 30, 29, 37], [15, 20, 10, 17], [28, 22, 36, 16]],
];

const BURGER_PIXELS = [
  '.......ooooooo.......',
  '....oooyyyyyyyooo....',
  '...oyyyyhyyyhybbbo...',
  '..oyhyyyyyyyyyhybbo..',
  '.oyyyyyhyhyyyyyyybo.',
  '.oyyhybyyyyyhybybbo.',
  'oyyyyyyyyyyyybbybbbo',
  'obbbbbbbbbbbbbbbbbo',
  'ogllglglgllglgllglo',
  'oolloolooloolloollo',
  'opprppccppprppccppo',
  'oppppppcpppppppcppo',
  '.obbbbbbbbbbbbbbbo.',
  '.oyyyyyyyyyybbbbo.',
  '..oobbbbbbbbbbboo..',
  '....ooooooooooo....',
];

const BURGER_PALETTE = {
  o: '#3a2027', y: '#ffb55f', h: '#ffedb4', b: '#e17d3d',
  g: '#98bf52', l: '#5d8f41', p: '#774032', r: '#ae4a37', c: '#ffcf58',
};

function box(ctx, color, x, y, width, height) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

function polygon(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

function sprite(width, height, paint) {
  const image = document.createElement('canvas');
  image.width = width;
  image.height = height;
  paint(image.getContext('2d'));
  return image;
}

function pixelLine(ctx, color, width, points) {
  for (let index = 1; index < points.length; index += 1) {
    const [x0, y0] = points[index - 1];
    const [x1, y1] = points[index];
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let step = 0; step <= steps; step += 1) {
      const x = Math.round(x0 + (x1 - x0) * step / steps);
      const y = Math.round(y0 + (y1 - y0) * step / steps);
      box(ctx, color, x - Math.floor(width / 2), y - Math.floor(width / 2), width, width);
    }
  }
}

function runnerSprite([farLeg, nearLeg, farArm, nearArm]) {
  return sprite(44, 44, (ctx) => {
    const leg = ([kneeX, kneeY, footX, footY], near) => {
      const hip = [near ? 23 : 21, 27];
      const knee = [kneeX, kneeY];
      const foot = [footX, footY];
      pixelLine(ctx, INK, 7, [hip, knee, foot]);
      pixelLine(ctx, near ? '#e0955c' : '#9b514b', 5, [hip, knee, foot]);
      pixelLine(ctx, near ? '#45334b' : '#332639', 6, [hip, knee]);
      box(ctx, INK, footX - 3, footY - 2, 10, 5);
      box(ctx, near ? CREAM : '#d5a99a', footX - 2, footY - 2, 8, 3);
      box(ctx, near ? '#f46b48' : '#985052', footX - 2, footY - 1, 3, 2);
    };
    const arm = ([elbowX, elbowY, handX, handY], near) => {
      const points = [[near ? 24 : 21, 17], [elbowX, elbowY], [handX, handY]];
      pixelLine(ctx, INK, 6, points);
      pixelLine(ctx, near ? '#e8a16b' : '#a35950', 4, points);
      box(ctx, near ? CREAM : '#c67c67', handX - 2, handY, 3, 2);
    };

    leg(farLeg, false);
    arm(farArm, false);
    leg(nearLeg, true);

    // Singlet, shorts, and two-pixel jersey stripe.
    box(ctx, INK, 17, 15, 13, 9);
    box(ctx, INK, 15, 22, 12, 7);
    box(ctx, '#ce3b36', 18, 16, 11, 8);
    box(ctx, '#f76442', 18, 17, 6, 8);
    box(ctx, '#f98b58', 17, 21, 5, 4);
    box(ctx, '#ffdc9e', 20, 17, 2, 6);
    box(ctx, '#5e3a56', 16, 25, 11, 4);
    box(ctx, '#885267', 17, 25, 8, 1);
    arm(nearArm, true);

    // Hair, headband, and profile.
    box(ctx, INK, 21, 3, 13, 11);
    box(ctx, INK, 24, 1, 9, 3);
    box(ctx, INK, 30, 7, 6, 7);
    box(ctx, INK, 24, 12, 10, 4);
    box(ctx, '#6d403c', 24, 2, 7, 2);
    box(ctx, '#d98252', 24, 7, 10, 7);
    box(ctx, '#edaa6c', 27, 8, 7, 4);
    box(ctx, '#f4b075', 33, 10, 2, 2);
    box(ctx, '#743737', 30, 13, 4, 1);
    box(ctx, INK, 31, 8, 2, 2);
    box(ctx, '#e34b3c', 20, 5, 15, 2);
    box(ctx, '#ffa676', 23, 5, 11, 1);
    box(ctx, '#ed6340', 15, 7, 9, 2);
    box(ctx, '#ac3736', 13, 9, 6, 2);
  });
}

function drawBackdrop(ctx, image, width, distance, night, still) {
  if (!image.complete || image.naturalWidth === 0) {
    const dusk = ctx.createLinearGradient(0, 0, width, HEIGHT);
    dusk.addColorStop(0, night ? '#211535' : '#6e303e');
    dusk.addColorStop(1, night ? '#39235a' : '#e97753');
    box(ctx, dusk, 0, 0, width, GROUND);
    return;
  }

  const sourceHeight = Math.round(image.naturalHeight * (night ? 0.929 : 0.938));
  const tileWidth = Math.max(width, GROUND * image.naturalWidth / sourceHeight);
  ctx.imageSmoothingEnabled = true;
  if (still) {
    ctx.drawImage(image, 0, 0, image.naturalWidth, sourceHeight, width - tileWidth, 0, tileWidth, GROUND);
  } else {
    const traveled = distance * 0.26;
    const firstTile = Math.floor(traveled / tileWidth);
    for (let tile = firstTile; tile <= firstTile + 1; tile += 1) {
      const left = tile * tileWidth - traveled;
      ctx.save();
      ctx.translate(left + (tile % 2 ? tileWidth : 0), 0);
      if (tile % 2) ctx.scale(-1, 1);
      ctx.drawImage(image, 0, 0, image.naturalWidth, sourceHeight, 0, 0, tileWidth, GROUND);
      ctx.restore();
    }
  }
  ctx.imageSmoothingEnabled = false;
}

function drawRoad(ctx, width, distance, night) {
  box(ctx, night ? '#251b37' : '#341d2b', 0, GROUND, width, HEIGHT - GROUND);
  box(ctx, night ? '#534064' : '#976551', 0, GROUND, width, 3);
  box(ctx, night ? '#352743' : '#583340', 0, GROUND + 3, width, 10);
  box(ctx, night ? '#171323' : '#2a1625', 0, GROUND + 14, width, 3);
  box(ctx, night ? '#281941' : '#412332', 0, GROUND + 65, width, 5);

  for (let x = -(distance % 84); x < width; x += 84) {
    box(ctx, night ? '#685372' : '#ad765e', x, GROUND + 4, 28, 2);
    box(ctx, night ? '#3d3150' : '#613b44', x + 24, GROUND + 9, 36, 2);
    box(ctx, night ? '#352744' : '#4a2d37', x + 2, GROUND + 31, 12, 2);
    box(ctx, night ? '#42304d' : '#553741', x + 52, GROUND + 59, 9, 2);
  }
  for (let x = -(distance % 156); x < width; x += 156) {
    box(ctx, night ? '#66547f' : '#ae7d61', x, GROUND + 47, 68, 3);
    box(ctx, night ? '#342743' : '#523541', x, GROUND + 50, 68, 2);
  }
}

function drawObstacle(ctx, x, { kind, width, height }) {
  const left = Math.round(x - width / 2);
  const feet = GROUND + 1;
  if (kind === 'cone') {
    const top = feet - height;
    box(ctx, INK, left - 3, feet - 5, width + 6, 6);
    box(ctx, '#f38651', left, feet - 4, width, 3);
    polygon(ctx, INK, [[x - 5, top - 2], [x + 5, top - 2], [x + 14, feet - 5], [x - 14, feet - 5]]);
    polygon(ctx, '#e9623c', [[x - 3, top], [x + 3, top], [x + 11, feet - 5], [x - 11, feet - 5]]);
    polygon(ctx, CREAM, [[x - 6, top + 12], [x + 6, top + 12], [x + 8, top + 19], [x - 8, top + 19]]);
    box(ctx, '#f99b65', x - 3, top + 1, 4, 10);
    return;
  }

  box(ctx, INK, left + 6, feet - height, 9, height);
  box(ctx, INK, left + width - 15, feet - height, 9, height);
  box(ctx, '#e4a178', left + 9, feet - height + 3, 3, height - 4);
  box(ctx, '#e4a178', left + width - 12, feet - height + 3, 3, height - 4);
  box(ctx, INK, left + 1, feet - 5, 19, 6);
  box(ctx, INK, left + width - 20, feet - 5, 19, 6);
  box(ctx, INK, left - 2, feet - height + 5, width + 4, 23);
  box(ctx, CREAM, left, feet - height + 7, width, 19);
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, feet - height + 7, width, 19);
  ctx.clip();
  for (let stripe = -13; stripe < width; stripe += 20) {
    const start = left + stripe;
    const top = feet - height + 7;
    polygon(ctx, '#d65a3e', [[start, top], [start + 10, top], [start + 25, top + 19], [start + 15, top + 19]]);
  }
  ctx.restore();
}

function shadow(ctx, x, width) {
  ctx.fillStyle = '#1c10216e';
  ctx.beginPath();
  ctx.ellipse(x, GROUND + 7, width / 2, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawRunner(ctx, images, x, feet, scale, pose) {
  ctx.drawImage(images[pose], Math.round(x - 22 * scale), Math.round(feet - 42 * scale), 44 * scale, 44 * scale);
}

function drawBurger(ctx, image, x, y, size, glowing = false) {
  if (glowing) {
    const glow = ctx.createRadialGradient(x, y, 4, x, y, size * 15);
    glow.addColorStop(0, '#fff3a7ba');
    glow.addColorStop(0.6, '#ff9c4540');
    glow.addColorStop(1, '#ff9c4500');
    box(ctx, glow, x - size * 16, y - size * 16, size * 32, size * 32);
  }
  ctx.drawImage(image, Math.round(x - 10.5 * size), Math.round(y - 8 * size), 21 * size, 16 * size);
  if (glowing) drawGlint(ctx, x + size * 9, y - size * 8, Math.max(2, 2 * size), '#ffe7a2');
}

function drawGlint(ctx, x, y, size, color) {
  box(ctx, color, x - size, y, size * 3, size);
  box(ctx, color, x, y - size, size, size * 3);
}

function drawFire(ctx, x, y, reach, phase) {
  for (let layer = 0; layer < FIRE.length; layer += 1) {
    const length = reach * (1 - 0.18 * layer);
    const height = 17 - layer * 3;
    polygon(ctx, FIRE[layer], [
      [x, y - height / 3], [x + length * .31, y - height * .64],
      [x + length * .49, y - height], [x + length * .44, y - height * .32],
      [x + length * .83, y - height * .72], [x + length * .72, y - height * .2],
      [x + length, y - height * .35], [x + length * .82, y + height * .19],
      [x + length * .58, y + height * .49], [x + length * .71, y + height * .68],
      [x + length * .25, y + height * .42], [x, y + height / 3],
    ]);
  }
  for (let dot = 0; dot < 7; dot += 1) {
    const dx = (dot * 27 + phase * 460) % (reach + 20);
    const dy = Math.sin(dot * 2.4) * (15 + dx / 7);
    box(ctx, FIRE[dot % FIRE.length], x + dx, y + dy, 3 + dot % 3, 3);
  }
}

function drawBurst(ctx, x, y, age) {
  ctx.save();
  ctx.globalAlpha = Math.min(1, (0.48 - age) * 5);
  for (let bit = 0; bit < 12; bit += 1) {
    const angle = bit * 2.4;
    const radius = 4 + age * (85 + bit * 4);
    box(ctx, FIRE[bit % FIRE.length], x + Math.cos(angle) * radius,
      y + Math.sin(angle) * radius - age * 28, 3 + bit % 3, 3 + bit % 3);
  }
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = CREAM;
  ctx.fillText('+100', x, y - 25 - age * 32);
  ctx.restore();
}

function drawFinishLine(ctx, x) {
  const top = GROUND - 159;
  box(ctx, INK, x - 7, top, 14, 166);
  for (let row = 0; row < 20; row += 1) {
    box(ctx, row % 2 ? '#f1ded2' : '#6f4a70', x - 5, top + row * 8, 5, 8);
    box(ctx, row % 2 ? '#6f4a70' : '#f1ded2', x, top + row * 8, 5, 8);
  }
  box(ctx, INK, x - 41, top - 20, 82, 24);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('FINISH', x, top - 4);
}

function drawTitle(ctx, width, runner, burger) {
  const narrow = width < 610;
  const x = width * (narrow ? .61 : .67);
  const feet = GROUND - (narrow ? 9 : 22);
  const size = narrow ? 3.2 : 4.65;
  const target = Math.min(width - 30, x + size * 34);
  shadow(ctx, x, size * 24);
  for (let index = 0; index < 8; index += 1) {
    box(ctx, FIRE[index % 3], x - size * 11 - index * 12,
      GROUND - 16 - (index * 13) % 46, 9 - index / 2, 3 + index % 3);
  }
  drawFire(ctx, x + size * 10, feet - size * 22, Math.min(size * 28, width - x - 34), .06);
  drawRunner(ctx, runner, x, feet, size, 6);
  drawBurger(ctx, burger, target, feet - size * 22, narrow ? 1.65 : 2.25, true);
  if (!narrow) {
    drawBurger(ctx, burger, width * .92, GROUND - 29, 1.5);
    drawGlint(ctx, target + 29, feet - size * 22 + 15, 2, '#ffc978');
  }
}

function drawVictory(ctx, width, burger) {
  const narrow = width < 610;
  const x = width * .78;
  const size = narrow ? 3.3 : 6.9;
  const y = GROUND - (narrow ? 52 : 117);
  shadow(ctx, x, 22 * size);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(size, size);
  pixelLine(ctx, INK, 4, [[-5, 4], [-8, 12], [-13, 14]]);
  pixelLine(ctx, INK, 4, [[5, 4], [11, 10], [11, 16]]);
  pixelLine(ctx, '#e5a56a', 2, [[-5, 4], [-8, 12], [-13, 14]]);
  pixelLine(ctx, '#f5bc76', 2, [[5, 4], [11, 10], [11, 16]]);
  box(ctx, INK, -16, 13, 8, 4);
  box(ctx, '#f4d0be', -15, 13, 6, 3);
  box(ctx, INK, 9, 15, 9, 5);
  box(ctx, CREAM, 10, 15, 7, 4);
  box(ctx, '#ef7655', 10, 15, 2, 3);
  pixelLine(ctx, INK, 3, [[-8, -1], [-13, 0], [-16, -4]]);
  pixelLine(ctx, '#ee9a60', 1, [[-8, -1], [-13, 0], [-16, -4]]);
  pixelLine(ctx, INK, 3, [[8, -1], [12, 1], [16, -2]]);
  pixelLine(ctx, '#ffd488', 1, [[8, -1], [12, 1], [16, -2]]);
  drawBurger(ctx, burger, 0, 0, 1);
  box(ctx, CREAM, -5, -4, 3, 3);
  box(ctx, CREAM, 1, -4, 3, 3);
  box(ctx, INK, -3, -3, 1, 2);
  box(ctx, INK, 3, -3, 1, 2);
  box(ctx, INK, -2, 1, 4, 2);
  drawGlint(ctx, -15, -12, 1, '#ffc770');
  drawGlint(ctx, 14, -9, 1, '#f9aabb');
  ctx.restore();
}

export function createScene(canvas, onLoad) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const backgrounds = LEVELS.map(({ image }) => {
    const background = new Image();
    background.addEventListener('load', onLoad);
    background.src = new URL(`./assets/${image}`, import.meta.url);
    return background;
  });
  const runners = POSES.map(runnerSprite);
  const burger = sprite(21, 16, (spriteContext) => {
    BURGER_PIXELS.forEach((row, y) => {
      [...row].forEach((pixel, x) => {
        if (pixel !== '.') box(spriteContext, BURGER_PALETTE[pixel], x, y, 1, 1);
      });
    });
  });
  let width = 1100;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    const scale = canvas.height / HEIGHT;
    width = canvas.width / scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }

  function draw(run, screen) {
    const night = run.levelIndex === 1 || screen === 'next';
    const cover = ['title', 'next', 'finished'].includes(screen);
    drawBackdrop(ctx, backgrounds[Number(night)], width, run.distance, night, cover);
    drawRoad(ctx, width, cover ? 0 : run.distance, night);

    if (screen === 'title') {
      drawTitle(ctx, width, runners, burger);
      return;
    }
    if (screen === 'finished') {
      drawVictory(ctx, width, burger);
      return;
    }
    if (screen === 'next') return;

    const runnerX = Math.min(153, width * .17);
    const project = (distance) => runnerX + distance - run.distance;
    const finishX = project(run.level.length);
    if (finishX < width + 44) drawFinishLine(ctx, finishX);
    for (const obstacle of run.level.obstacles) {
      const x = project(obstacle.distance);
      if (x > -32 && x < width + 32) drawObstacle(ctx, x, obstacle);
    }
    for (const target of run.burgers) {
      const x = project(target.distance);
      if (target.burned || x < -29 || x > width + 29) continue;
      const bob = Math.sin(run.time * 6 + target.distance) * 3;
      drawBurger(ctx, burger, x, GROUND - target.height + bob, 1.8, burgerInReach(run, target));
    }
    for (const spark of run.sparks) drawBurst(ctx, project(spark.distance), GROUND - spark.height, spark.age);

    const feet = GROUND - run.lift;
    const pose = run.lift > 0 ? 6 : Math.floor(run.time * 15) % 6;
    shadow(ctx, runnerX, 40 - run.lift * .15);
    if (run.flame > 0) drawFire(ctx, runnerX + 16, feet - 42, FLAME_REACH - 15, run.flame);
    if (run.recovery === 0 || Math.floor(run.recovery * 14) % 2 === 0 || screen !== 'running') {
      drawRunner(ctx, runners, runnerX, feet, 1.74, pose);
    }
  }

  return { resize, draw };
}
