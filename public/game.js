import { advance, createRun, fireFlame, LEVELS, queueJump } from './runner.js';
import { createScene } from './scene.js';

const byId = (id) => document.getElementById(id);
const stage = byId('stage');
const brand = byId('brand');
const controls = byId('controls');
const finishHeading = byId('finished-heading');
const panels = ['title', 'paused', 'next', 'crashed', 'finished'].map((name) => byId(`${name}-panel`));
const primary = {
  title: byId('start'),
  paused: byId('resume'),
  next: byId('next'),
  crashed: byId('retry'),
};
const moves = {
  jump: { button: byId('jump'), jumps: true },
  burn: { button: byId('burn'), burns: true },
  jumpBurn: { button: byId('jump-burn'), jumps: true, burns: true },
};
const moveKeys = { Space: moves.jump, ArrowUp: moves.jump, KeyX: moves.burn, KeyZ: moves.jumpBurn };
const playControls = Object.values(moves);
const pause = byId('pause');
const pauseControl = byId('pause-control');
const pauseLabel = byId('pause-control-label');
const sound = byId('sound');
const soundLabel = byId('sound-label');
const levelNumber = byId('level-number');
const courseName = byId('course-name');
const burgerCount = byId('burgers');
const score = byId('score');
const progress = byId('progress');
const lives = byId('lives');
const hearts = [...lives.querySelectorAll('.heart')];
const announcement = byId('announcement');

const cues = {
  jump: [[270, 550, .12, 0]],
  flame: [[136, 55, .19, 0]],
  burn: [[490, 780, .11, 0], [760, 1170, .13, .065]],
  hit: [[186, 57, .25, 0]],
  clear: [[392, 392, .15, 0], [523, 523, .15, .12], [659, 659, .29, .24]],
};

let screen = 'title';
let checkpoint = { points: 0, burned: 0 };
let run = createRun();
let frame = null;
let lastFrame = null;
let soundEnabled = false;
let audio;

const scene = createScene(byId('scene'), draw);

function draw() {
  scene.draw(run, screen);
}

function playCue(name) {
  if (!soundEnabled || audio?.state !== 'running') return;
  for (const [from, to, duration, offset] of cues[name]) {
    const time = audio.currentTime + offset;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = name === 'flame' || name === 'hit' ? 'triangle' : 'square';
    oscillator.frequency.setValueAtTime(from, time);
    oscillator.frequency.exponentialRampToValueAtTime(to, time + duration);
    gain.gain.setValueAtTime(0.026, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(time);
    oscillator.stop(time + duration);
  }
}

function setText(element, value) {
  if (element.textContent !== value) element.textContent = value;
}

function syncHud() {
  setText(levelNumber, String(run.levelIndex + 1).padStart(2, '0'));
  setText(courseName, run.level.name);
  setText(burgerCount, String(run.burned).padStart(2, '0'));
  setText(score, String(run.points).padStart(4, '0'));
  const percent = Math.floor(run.distance / run.level.length * 100);
  if (progress.value !== percent) progress.value = percent;
  const lifeLabel = `${run.lives} ${run.lives === 1 ? 'life' : 'lives'} left`;
  if (lives.getAttribute('aria-label') !== lifeLabel) {
    lives.setAttribute('aria-label', lifeLabel);
    hearts.forEach((heart, index) => heart.classList.toggle('empty', index >= run.lives));
  }
}

function show(nextScreen, focus = true) {
  if (frame !== null) cancelAnimationFrame(frame);
  frame = null;
  lastFrame = null;
  screen = nextScreen;
  stage.dataset.screen = screen;
  panels.forEach((panel) => { panel.hidden = panel.id !== `${screen}-panel`; });
  const running = screen === 'running';
  const paused = screen === 'paused';
  const finished = screen === 'finished';
  for (const { button } of playControls) button.disabled = !running;
  pause.disabled = pauseControl.disabled = !running && !paused;
  pause.setAttribute('aria-label', paused ? 'Resume run' : 'Pause run');
  pause.title = paused ? 'Resume (Esc)' : 'Pause (Esc)';
  pause.firstElementChild.className = `icon ${paused ? 'icon-play' : 'icon-pause'}`;
  setText(pauseLabel, paused ? 'Resume' : 'Pause');
  if (finished) {
    controls.hidden = true;
    sound.hidden = true;
    brand.removeAttribute('href');
    brand.removeAttribute('aria-label');
  }
  syncHud();
  draw();

  if (focus) (primary[screen] ?? (finished ? finishHeading : stage)).focus({ preventScroll: true });
  if (running) frame = requestAnimationFrame(tick);
}

function startLevel(index) {
  run = createRun(index, checkpoint);
  announcement.textContent = `Level ${index + 1}. ${run.level.name}.`;
  show('running');
}

function tick(now) {
  frame = null;
  const delta = lastFrame === null ? 0 : Math.min((now - lastFrame) / 1000, .045);
  lastFrame = now;
  if (delta > 0) {
    const events = advance(run, delta);
    if (events.jump) playCue('jump');
    if (events.burn) playCue('burn');
    if (events.hit) {
      playCue('hit');
      announcement.textContent = `Obstacle hit. ${run.lives} ${run.lives === 1 ? 'life' : 'lives'} left.`;
    }

    if (run.lives === 0) {
      byId('retry-copy').textContent = `Three hits. Take another run at ${run.level.name}.`;
      show('crashed');
      return;
    }
    if (run.distance >= run.level.length) {
      playCue('clear');
      if (run.levelIndex + 1 === LEVELS.length) {
        const burgers = `${run.burned} ${run.burned === 1 ? 'burger' : 'burgers'} burned`;
        byId('finish-score').textContent = `${burgers} · ${run.points.toLocaleString('en-US')} points`;
        show('finished');
      } else {
        show('next');
      }
      return;
    }
  }
  syncHud();
  draw();
  frame = requestAnimationFrame(tick);
}

function togglePause() {
  if (screen === 'running') show('paused');
  else if (screen === 'paused') show('running');
}

function tap(button) {
  button.classList.add('is-pressed');
  setTimeout(() => button.classList.remove('is-pressed'), 120);
}

function playMove({ button, jumps, burns }) {
  if (screen !== 'running') return;
  if (jumps) queueJump(run);
  const fired = burns && fireFlame(run);
  if (fired) playCue('flame');
  if (jumps || fired) tap(button);
}

primary.title.addEventListener('click', () => startLevel(0));
primary.paused.addEventListener('click', togglePause);
primary.next.addEventListener('click', () => {
  checkpoint = { points: run.points, burned: run.burned };
  startLevel(run.levelIndex + 1);
});
primary.crashed.addEventListener('click', () => startLevel(run.levelIndex));
for (const move of playControls) {
  move.button.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    playMove(move);
  });
  move.button.addEventListener('click', (event) => {
    // Pointer input was handled on press. Keyboard and assistive clicks have no click count.
    if (event.detail === 0) playMove(move);
  });
}
pause.addEventListener('click', togglePause);
pauseControl.addEventListener('click', togglePause);

sound.addEventListener('click', async () => {
  soundEnabled = !soundEnabled;
  sound.setAttribute('aria-pressed', String(soundEnabled));
  soundLabel.textContent = soundEnabled ? 'Sound on' : 'Sound off';
  if (!soundEnabled) return;
  try {
    audio ??= new AudioContext();
    await audio.resume();
  } catch {
    soundEnabled = false;
    sound.setAttribute('aria-pressed', 'false');
    soundLabel.textContent = 'Sound unavailable';
    sound.disabled = true;
  }
});

document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const { code, target } = event;
  if (code === 'Escape' && (screen === 'running' || screen === 'paused')) {
    event.preventDefault();
    if (!event.repeat) togglePause();
    return;
  }
  if (code === 'Enter' && primary[screen] && !(target instanceof HTMLButtonElement)) {
    event.preventDefault();
    if (!event.repeat) primary[screen].click();
    return;
  }
  if (screen !== 'running') return;
  const move = moveKeys[code];
  if (!move) return;
  if (code === 'Space' && target instanceof HTMLButtonElement &&
      !playControls.some(({ button }) => button === target)) return;
  event.preventDefault();
  if (!event.repeat) playMove(move);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && screen === 'running') show('paused', false);
});

new ResizeObserver(() => {
  scene.resize();
  draw();
}).observe(stage);
scene.resize();
show('title', false);
