export const FLAME_REACH = 144;
export const MAX_LIVES = 3;

const course = (name, image, speed, length, burgers, obstacles) => ({
  name,
  image,
  speed,
  length,
  burgers,
  obstacles: obstacles.map(([distance, kind]) => ({
    distance,
    kind,
    width: kind === 'cone' ? 30 : 52,
    height: kind === 'cone' ? 32 : 46,
  })),
});

export const LEVELS = [
  course('Sunset Strip', 'sunset-strip.webp', 254, 5740, [
    [625, 42], [930, 42], [1375, 118], [1680, 42], [2210, 42],
    [2420, 122], [2805, 42], [3130, 42], [3490, 115], [3810, 42],
    [4280, 42], [4670, 120], [5170, 42], [5480, 42],
  ], [
    [1100, 'cone'], [1930, 'barrier'], [2660, 'cone'],
    [3325, 'barrier'], [4070, 'cone'], [4900, 'barrier'],
  ]),
  course('Midnight Mile', 'midnight-mile.webp', 322, 7010, [
    [520, 42], [850, 124], [1160, 42], [1450, 42], [1830, 135],
    [2210, 42], [2480, 118], [2770, 42], [3160, 126], [3530, 42],
    [3880, 124], [4240, 42], [4500, 42], [4940, 129], [5330, 42],
    [5690, 123], [6110, 42], [6450, 42], [6750, 42],
  ], [
    [1000, 'barrier'], [1580, 'cone'], [2090, 'barrier'], [2680, 'cone'],
    [3020, 'barrier'], [3690, 'cone'], [4130, 'barrier'], [4780, 'barrier'],
    [5480, 'cone'], [5980, 'barrier'], [6270, 'cone'],
  ]),
];

export function createRun(levelIndex = 0, checkpoint = { points: 0, burned: 0 }) {
  const level = LEVELS[levelIndex];
  return {
    level,
    levelIndex,
    distance: 0,
    time: 0,
    lives: MAX_LIVES,
    lift: 0,
    verticalSpeed: 0,
    jumpBuffer: 0,
    flame: 0,
    cooldown: 0,
    recovery: 0,
    points: checkpoint.points,
    burned: checkpoint.burned,
    burgers: level.burgers.map(([distance, height]) => ({ distance, height, burned: false })),
    sparks: [],
  };
}

export function queueJump(run) {
  run.jumpBuffer = 0.12;
}

export function fireFlame(run) {
  if (run.cooldown > 0) return false;
  run.flame = 0.24;
  run.cooldown = 0.43;
  return true;
}

export function burgerInReach(run, burger) {
  const ahead = burger.distance - run.distance;
  const aim = run.lift + 42;
  return ahead >= -18 && ahead <= FLAME_REACH && Math.abs(aim - burger.height) <= 35;
}

export function advance(run, delta) {
  const { level } = run;
  const events = { jump: false, hit: false, burn: false };
  run.time += delta;
  run.distance = Math.min(level.length, run.distance + level.speed * delta);
  run.recovery = Math.max(0, run.recovery - delta);
  run.cooldown = Math.max(0, run.cooldown - delta);

  if (run.jumpBuffer > 0 && run.lift === 0) {
    run.verticalSpeed = 560;
    run.jumpBuffer = 0;
    events.jump = true;
  }
  run.jumpBuffer = Math.max(0, run.jumpBuffer - delta);

  if (run.lift > 0 || run.verticalSpeed > 0) {
    run.lift = Math.max(0, run.lift + run.verticalSpeed * delta - 800 * delta * delta);
    run.verticalSpeed = run.lift > 0 ? run.verticalSpeed - 1600 * delta : 0;
  }

  for (const spark of run.sparks) spark.age += delta;
  run.sparks = run.sparks.filter((spark) => spark.age < 0.48);
  if (run.flame > 0) {
    for (const burger of run.burgers) {
      if (burger.burned || !burgerInReach(run, burger)) continue;
      burger.burned = true;
      run.burned += 1;
      run.points += 100;
      run.sparks.push({ distance: burger.distance, height: burger.height, age: 0 });
      events.burn = true;
    }
    run.flame = Math.max(0, run.flame - delta);
  }

  if (run.recovery === 0 && level.obstacles.some(({ distance, width, height }) =>
    Math.abs(distance - run.distance) < width / 2 + 13 && run.lift < height - 5
  )) {
    run.lives -= 1;
    run.recovery = 1.05;
    events.hit = true;
  }

  return events;
}
