export const FLAME_REACH = 144;
export const MAX_LIVES = 3;

export const FOOD_TYPES = {
  fries: { label: 'Fries', points: 50 },
  burger: { label: 'Burger', points: 100 },
  cola: { label: 'Cola', points: 150 },
};

const course = (details, targets, obstacles) => ({
  ...details,
  targets: targets.map(([distance, height, kind = 'burger']) => ({ distance, height, kind })),
  obstacles: obstacles.map(([distance, kind]) => ({
    distance,
    kind,
    width: kind === 'cone' ? 30 : 52,
    height: kind === 'cone' ? 32 : 46,
  })),
});

export const LEVELS = [
  course({
    name: 'Sunset Strip', look: { image: 'sunset-strip.webp', night: false }, speed: 254, length: 5740,
    music: 'macburner-theme.mp3',
  }, [
    [365, 42, 'fries'], [625, 42], [785, 108, 'cola'], [930, 42], [1375, 118],
    [1505, 42, 'fries'], [1680, 42], [2090, 122, 'cola'], [2210, 42], [2420, 122], [2805, 42],
    [2945, 42, 'fries'], [3130, 42], [3490, 115], [3730, 132, 'cola'], [3810, 42], [4280, 42],
    [4460, 42, 'fries'], [4670, 120], [5170, 42], [5320, 123, 'cola'], [5480, 42],
  ], [
    [1100, 'cone'], [1930, 'barrier'], [2660, 'cone'],
    [3325, 'barrier'], [4070, 'cone'], [4900, 'barrier'],
  ]),
  course({
    name: 'Midnight Mile', look: { image: 'midnight-mile.webp', night: true }, speed: 322, length: 7010,
    music: 'midnight-mile.mp3',
    intro: 'The lights are on and the pace is picking up.',
  }, [
    [285, 42, 'fries'], [520, 42], [690, 112, 'cola'], [850, 124], [1160, 42],
    [1310, 42, 'fries'], [1450, 42], [1830, 135], [2210, 42], [2295, 128, 'cola'], [2480, 118],
    [2770, 42], [3160, 126], [3350, 42, 'fries'], [3530, 42], [3880, 124], [4240, 42], [4500, 42],
    [4610, 130, 'cola'], [4940, 129], [5330, 42], [5690, 123], [5810, 42, 'fries'], [6110, 42],
    [6450, 42], [6610, 133, 'cola'], [6750, 42],
  ], [
    [1000, 'barrier'], [1580, 'cone'], [2090, 'barrier'], [2680, 'cone'],
    [3020, 'barrier'], [3690, 'cone'], [4130, 'barrier'], [4780, 'barrier'],
    [5480, 'cone'], [5980, 'barrier'], [6270, 'cone'],
  ]),
  course({
    name: 'Dawn Detour', look: { image: 'dawn-detour.webp', night: false }, speed: 332, length: 7880,
    music: 'dawn-detour.mp3',
    intro: 'One clean jump can clear a pair of cones.',
  }, [
    [290, 42, 'fries'], [520, 42], [720, 122, 'cola'], [895, 42], [1170, 122], [1530, 132],
    [1750, 42, 'fries'], [1910, 42], [2180, 42], [2650, 42], [2960, 128], [3120, 137, 'cola'],
    [3270, 42], [3540, 135], [3880, 42], [3990, 42, 'fries'], [4250, 126], [4590, 42], [4720, 42],
    [5060, 42], [5210, 132, 'cola'], [5480, 130], [5750, 42], [6100, 137], [6240, 42, 'fries'],
    [6410, 42], [6580, 129], [6970, 42], [7180, 129, 'cola'], [7410, 115], [7660, 42],
  ], [
    [1040, 'cone'], [1650, 'barrier'], [2270, 'cone'], [2830, 'cone'], [2932, 'cone'],
    [3600, 'barrier'], [4190, 'cone'], [4780, 'barrier'], [5370, 'cone'], [5970, 'cone'],
    [6080, 'cone'], [6660, 'barrier'], [7250, 'cone'],
  ]),
  course({
    name: 'Market Dash', look: { image: 'market-dash.webp', night: false }, speed: 344, length: 8540,
    music: 'market-dash.mp3',
    intro: 'Burger pairs line the stalls. Time your flame to catch both.',
  }, [
    [240, 42, 'fries'], [490, 42], [600, 42], [755, 115, 'cola'], [950, 114], [1120, 42, 'fries'],
    [1260, 42], [1380, 42], [1690, 42], [2030, 133], [2280, 130, 'cola'], [2380, 42], [2510, 42],
    [2810, 126], [3210, 42], [3350, 42, 'fries'], [3490, 138], [3890, 42], [4020, 42],
    [4240, 134, 'cola'], [4400, 129], [4790, 42], [4930, 42], [5250, 122], [5450, 42, 'fries'],
    [5680, 42], [5800, 42], [6210, 135], [6460, 135, 'cola'], [6530, 42], [6660, 42], [7020, 126],
    [7460, 42], [7600, 42], [7730, 42, 'fries'], [7970, 141], [8160, 136, 'cola'], [8310, 42],
  ], [
    [865, 'barrier'], [1470, 'cone'], [1940, 'cone'], [2054, 'cone'], [2700, 'barrier'],
    [3410, 'barrier'], [3970, 'cone'], [4300, 'barrier'], [5060, 'cone'], [5590, 'barrier'],
    [6120, 'cone'], [6234, 'cone'], [6910, 'barrier'], [7520, 'cone'], [7890, 'barrier'],
  ]),
  course({
    name: 'Overpass', look: { image: 'overpass.webp', night: false }, speed: 355, length: 9230,
    music: 'overpass.mp3',
    intro: 'Up on the overpass, the best burgers are in the air.',
  }, [
    [288, 42, 'fries'], [525, 42], [694, 122, 'cola'], [895, 133], [1230, 42], [1540, 127],
    [1740, 42, 'fries'], [1870, 42], [2210, 143], [2560, 42], [2890, 129], [3100, 138, 'cola'],
    [3290, 42], [3580, 145], [3940, 42], [4250, 138], [4480, 42, 'fries'], [4630, 42],
    [4950, 132], [5300, 42], [5660, 146], [5790, 137, 'cola'], [5960, 42], [6280, 136],
    [6630, 42], [6980, 141], [7130, 42, 'fries'], [7320, 42], [7700, 145], [8060, 42],
    [8430, 131], [8600, 143, 'cola'], [8820, 42], [9035, 42],
  ], [
    [820, 'barrier'], [1460, 'barrier'], [2160, 'cone'], [2780, 'barrier'], [3480, 'barrier'],
    [4160, 'barrier'], [4890, 'cone'], [5000, 'barrier'], [5560, 'barrier'], [6180, 'barrier'],
    [6890, 'cone'], [7002, 'cone'], [7610, 'barrier'], [8320, 'barrier'], [8850, 'cone'],
  ]),
  course({
    name: 'Harbor Run', look: { image: 'harbor-run.webp', night: true }, speed: 368, length: 9870,
    music: 'harbor-run.mp3',
    intro: 'A clear stretch by the water ends in a quick run of barriers.',
  }, [
    [305, 42, 'fries'], [535, 42], [730, 123, 'cola'], [945, 42], [1310, 118], [1680, 42],
    [1870, 42, 'fries'], [2080, 42], [2390, 131], [2770, 42], [2950, 138, 'cola'], [3130, 42],
    [3510, 122], [3770, 42], [4010, 42], [4350, 132], [4550, 42, 'fries'], [4690, 42], [5120, 42],
    [5450, 138], [5630, 141, 'cola'], [5780, 42], [6180, 42], [6500, 140], [6890, 42],
    [7010, 42, 'fries'], [7230, 130], [7500, 42], [7830, 138], [8140, 42], [8450, 127],
    [8780, 42], [8850, 138, 'cola'], [9150, 143], [9470, 42], [9680, 42],
  ], [
    [1050, 'cone'], [1540, 'barrier'], [2290, 'cone'], [3060, 'barrier'], [3620, 'cone'],
    [4290, 'cone'], [4414, 'cone'], [5440, 'barrier'], [6150, 'cone'], [6570, 'barrier'],
    [7090, 'cone'], [7212, 'barrier'], [7680, 'barrier'], [8240, 'cone'], [8600, 'barrier'],
    [9040, 'barrier'], [9380, 'cone'],
  ]),
  course({
    name: 'Tunnel Rush', look: { image: 'tunnel-rush.webp', night: true }, speed: 380, length: 10510,
    music: 'tunnel-rush.mp3',
    intro: 'Stay low for the first burgers. Save your jumps for the paired barriers.',
  }, [
    [316, 42, 'fries'], [540, 42], [685, 42], [845, 118, 'cola'], [1050, 42], [1220, 42],
    [1600, 129], [1770, 42, 'fries'], [1940, 42], [2300, 144], [2470, 142, 'cola'], [2620, 42],
    [3030, 128], [3240, 42, 'fries'], [3400, 42], [3730, 145], [4050, 42], [4390, 42],
    [4740, 129], [4900, 137, 'cola'], [5100, 42], [5530, 139], [5720, 42, 'fries'], [5880, 42],
    [6240, 42], [6510, 148], [6930, 42], [7270, 130], [7500, 143, 'cola'], [7630, 42],
    [8050, 141], [8380, 42], [8730, 42], [8910, 42, 'fries'], [9110, 146], [9470, 42],
    [9635, 139, 'cola'], [9790, 128], [10160, 42], [10300, 42],
  ], [
    [925, 'cone'], [1510, 'barrier'], [2140, 'barrier'], [2234, 'barrier'], [2890, 'cone'],
    [3610, 'barrier'], [4230, 'cone'], [4354, 'cone'], [4640, 'barrier'], [5390, 'barrier'],
    [6000, 'cone'], [6420, 'barrier'], [7170, 'barrier'], [7590, 'cone'], [7930, 'barrier'],
    [8620, 'cone'], [9000, 'barrier'], [9094, 'barrier'], [9720, 'cone'], [10090, 'barrier'],
  ]),
  course({
    name: 'Neon Circuit', look: { image: 'neon-circuit.webp', night: true }, speed: 392, length: 11240,
    music: 'neon-circuit.mp3',
    intro: 'Airborne burgers follow the barriers. Jump and burn together.',
  }, [
    [290, 42, 'fries'], [520, 42], [715, 122, 'cola'], [970, 130], [1360, 42], [1680, 142],
    [1850, 42, 'fries'], [2010, 42], [2370, 137], [2590, 136, 'cola'], [2740, 42], [3080, 146],
    [3500, 42], [3820, 134], [4050, 42, 'fries'], [4180, 42], [4540, 142], [4900, 42],
    [5230, 139], [5440, 141, 'cola'], [5670, 42], [5990, 148], [6190, 42, 'fries'], [6370, 42],
    [6720, 136], [7140, 42], [7490, 143], [7690, 142, 'cola'], [7820, 42], [8190, 150],
    [8570, 42], [8940, 145], [9120, 42, 'fries'], [9290, 42], [9630, 138], [9970, 42],
    [10350, 149], [10560, 148, 'cola'], [10710, 42], [11030, 42],
  ], [
    [860, 'cone'], [1560, 'barrier'], [2200, 'cone'], [2328, 'barrier'], [2930, 'barrier'],
    [3690, 'barrier'], [4400, 'cone'], [4526, 'cone'], [5070, 'barrier'], [5840, 'barrier'],
    [6500, 'cone'], [6650, 'cone'], [7300, 'barrier'], [8060, 'barrier'], [8170, 'barrier'],
    [8820, 'cone'], [9480, 'barrier'], [10180, 'cone'], [10312, 'barrier'], [10910, 'cone'],
  ]),
  course({
    name: 'Ember Avenue', look: { image: 'ember-avenue.webp', night: false }, speed: 405, length: 11970,
    music: 'ember-avenue.mp3',
    intro: 'Quick pairs and short gaps. Watch the road beyond the next burger.',
  }, [
    [328, 42, 'fries'], [580, 42], [725, 42], [860, 126, 'cola'], [1090, 134], [1430, 42],
    [1830, 127], [2060, 42, 'fries'], [2240, 42], [2530, 147], [2700, 145, 'cola'], [2920, 42],
    [3050, 42], [3380, 135], [3540, 42, 'fries'], [3710, 42], [4040, 143], [4270, 145, 'cola'],
    [4440, 42], [4780, 129], [5060, 42, 'fries'], [5210, 42], [5530, 148], [5740, 144, 'cola'],
    [5910, 42], [6250, 140], [6650, 42], [6980, 131], [7150, 42, 'fries'], [7380, 42], [7520, 42],
    [7860, 148], [8040, 146, 'cola'], [8220, 42], [8570, 133], [8930, 42], [9260, 146],
    [9450, 42, 'fries'], [9640, 42], [9980, 142], [10360, 42], [10750, 148], [10970, 147, 'cola'],
    [11160, 42], [11510, 138], [11790, 42],
  ], [
    [950, 'barrier'], [1660, 'cone'], [1788, 'cone'], [2380, 'barrier'], [3210, 'barrier'],
    [3830, 'cone'], [3958, 'barrier'], [4620, 'cone'], [5340, 'barrier'], [5452, 'barrier'],
    [6070, 'cone'], [6760, 'barrier'], [6890, 'cone'], [7420, 'cone'], [7750, 'barrier'],
    [8330, 'cone'], [9040, 'barrier'], [9152, 'barrier'], [9780, 'barrier'], [10560, 'cone'],
    [10692, 'barrier'], [11350, 'barrier'], [11760, 'cone'],
  ]),
  course({
    name: 'Last Call', look: { image: 'last-call.webp', night: true }, speed: 418, length: 12850,
    music: 'last-call.mp3',
    intro: 'One last run. Keep your rhythm through the final stretch.',
  }, [
    [290, 42, 'fries'], [560, 42], [748, 131, 'cola'], [975, 131], [1330, 42], [1690, 146],
    [1860, 42, 'fries'], [2070, 42], [2270, 144, 'cola'], [2420, 139], [2820, 42], [3140, 148],
    [3340, 42, 'fries'], [3520, 42], [3900, 142], [4085, 146, 'cola'], [4270, 42], [4620, 147],
    [4800, 42, 'fries'], [5010, 42], [5370, 151], [5540, 148, 'cola'], [5790, 42], [6140, 134],
    [6320, 42, 'fries'], [6500, 42], [6860, 147], [7055, 149, 'cola'], [7240, 42], [7570, 143],
    [7950, 42], [8300, 150], [8450, 42, 'fries'], [8770, 42], [9110, 145], [9300, 146, 'cola'],
    [9510, 42], [9880, 149], [10250, 42], [10620, 139], [10790, 42, 'fries'], [11030, 42],
    [11350, 147], [11580, 150, 'cola'], [11790, 42], [12130, 151], [12530, 42], [12670, 42],
  ], [
    [825, 'barrier'], [1420, 'cone'], [1556, 'barrier'], [2230, 'barrier'], [2940, 'barrier'],
    [3060, 'barrier'], [3680, 'cone'], [4380, 'barrier'], [4510, 'cone'], [5140, 'barrier'],
    [5260, 'barrier'], [5960, 'cone'], [6640, 'barrier'], [6760, 'barrier'], [7420, 'barrier'],
    [8100, 'cone'], [8234, 'barrier'], [8930, 'barrier'], [9620, 'barrier'], [9740, 'barrier'],
    [10410, 'cone'], [11080, 'barrier'], [11200, 'barrier'], [11890, 'cone'],
    [12020, 'barrier'], [12530, 'barrier'],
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
    targets: level.targets.map((target) => ({ ...target, burned: false })),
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

export function targetInReach(run, target) {
  const ahead = target.distance - run.distance;
  const aim = run.lift + 42;
  return ahead >= -18 && ahead <= FLAME_REACH && Math.abs(aim - target.height) <= 35;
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
    for (const target of run.targets) {
      if (target.burned || !targetInReach(run, target)) continue;
      const { points } = FOOD_TYPES[target.kind];
      target.burned = true;
      run.burned += 1;
      run.points += points;
      run.sparks.push({ distance: target.distance, height: target.height, points, age: 0 });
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
