import { advance, createRun, fireFlame, FOOD_TYPES, LEVELS, queueJump } from './runner.js?v=16';
import { createOutsideBonus } from './outside.js';
import { createScene } from './scene.js?v=16';
import { createSounds } from './sound.js?v=11';

const byId = (id) => document.getElementById(id);
const stage = byId('stage');
const brand = byId('brand');
const homeHref = brand.getAttribute('href');
const homeLabel = brand.getAttribute('aria-label');
const hud = byId('hud');
const controls = byId('controls');
const endingHeadings = {
  surprise: byId('surprise-heading'),
  finished: byId('finished-heading'),
  outside: byId('outside-heading'),
};
const panels = ['title', 'paused', 'next', 'crashed', ...Object.keys(endingHeadings)]
  .map((name) => byId(`${name}-panel`));
const primary = {
  title: byId('start'),
  paused: byId('resume'),
  next: byId('next'),
  crashed: byId('retry'),
  finished: byId('restart'),
};
const keepPlaying = byId('keep-playing');
const moves = {
  jump: { button: byId('jump'), jumps: true },
  burn: { button: byId('burn'), burns: true },
};
const moveKeys = { Space: moves.jump, ArrowUp: moves.jump, KeyX: moves.burn };
const playControls = Object.values(moves);
const pause = byId('pause');
const pauseControl = byId('pause-control');
const pauseLabel = byId('pause-control-label');
const sound = byId('sound');
const soundLabel = byId('sound-label');
const levelNumber = byId('level-number');
const courseName = byId('course-name');
const burnedItems = byId('burned-items');
const score = byId('score');
const progress = byId('progress');
const lives = byId('lives');
const hearts = [...lives.querySelectorAll('.heart')];
const announcement = byId('announcement');

let screen = 'title';
let checkpoint = { points: 0, burned: 0 };
let run = createRun();
let frame = null;
let lastFrame = null;
let soundEnabled = true;
let soundAttempt = 0;

const outside = createOutsideBonus(byId('outside-panel'), returnFromOutside);
if (outside.savedRun) {
  const saved = outside.savedRun;
  run = createRun(saved.screen === 'surprise' ? 1 : LEVELS.length - 1, saved);
  run.distance = run.level.length;
}
const scene = createScene(byId('scene'), draw);
const sounds = createSounds(run.level.music, requestSoundTap);
byId('level-total').textContent = LEVELS.length;
byId('food-values').textContent = Object.values(FOOD_TYPES)
  .map(({ label, points }) => `${label} +${points}`)
  .join(' · ');

function draw() {
  scene.draw(run, screen);
}

function playCue(name) {
  if (soundEnabled) sounds.play(name);
}

function requestSoundTap() {
  if (!soundEnabled) return;
  soundEnabled = false;
  sounds.setMuted(true);
  sound.setAttribute('aria-pressed', 'false');
  soundLabel.textContent = 'Tap for sound';
}

async function activateSound(cue) {
  if (!soundEnabled) return;
  const attempt = ++soundAttempt;
  const cueScreen = screen;
  try {
    const ready = sounds.resume();
    if (screen === 'running') sounds.playMusic();
    await ready;
    if (attempt === soundAttempt && cue && cueScreen === screen) playCue(cue);
  } catch {
    if (attempt === soundAttempt) requestSoundTap();
  }
}

function setText(element, value) {
  if (element.textContent !== value) element.textContent = value;
}

function syncHud() {
  setText(levelNumber, String(run.levelIndex + 1).padStart(2, '0'));
  setText(courseName, run.level.name);
  setText(burnedItems, String(run.burned).padStart(2, '0'));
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
  const ending = Boolean(endingHeadings[screen]);
  document.body.classList.toggle('is-playing', running);
  if (running) window.getSelection()?.removeAllRanges();
  if (!running) sounds.pauseMusic();
  for (const { button } of playControls) button.disabled = !running;
  pause.disabled = pauseControl.disabled = !running && !paused;
  pause.setAttribute('aria-label', paused ? 'Resume run' : 'Pause run');
  pause.title = paused ? 'Resume (Esc)' : 'Pause (Esc)';
  pause.firstElementChild.className = `icon ${paused ? 'icon-play' : 'icon-pause'}`;
  setText(pauseLabel, paused ? 'Resume' : 'Pause');
  hud.hidden = controls.hidden = sound.hidden = ending;
  if (ending) {
    brand.removeAttribute('href');
    brand.removeAttribute('aria-label');
  } else {
    brand.setAttribute('href', homeHref);
    brand.setAttribute('aria-label', homeLabel);
  }
  syncHud();
  draw();

  if (focus) {
    const target = endingHeadings[screen] ?? primary[screen] ?? stage;
    target.focus({ preventScroll: !ending });
  }
  if (running) frame = requestAnimationFrame(tick);
}

function startLevel(index) {
  const returning = screen === 'surprise' || screen === 'finished';
  run = createRun(index, checkpoint);
  sounds.selectMusic(run.level.music);
  announcement.textContent = `Level ${index + 1}. ${run.level.name}.`;
  show('running');
  if (returning) window.scrollTo(0, 0);
  activateSound('start');
}

function scoreSummary() {
  const items = `${run.burned} ${run.burned === 1 ? 'item' : 'items'} burned`;
  return `${items} · ${run.points.toLocaleString('en-US')} points`;
}

function showEnding(ending) {
  if (ending === 'surprise') {
    setText(byId('surprise-score'), scoreSummary());
  } else {
    setText(byId('finish-items'), run.burned.toLocaleString('en-US'));
    setText(byId('finish-score'), run.points.toLocaleString('en-US'));
  }
  show(ending);
}

function openOutsideBonus() {
  if (screen !== 'surprise' && screen !== 'finished') return;
  outside.open({ screen, points: run.points, burned: run.burned });
  show('outside');
}

function equipGoldenLaces() {
  scene.equipGoldenLaces();
  const actionLabel = 'Let’s check those golden laces in action';
  setText(keepPlaying.firstElementChild, actionLabel);
  setText(primary.finished.firstElementChild, actionLabel);
  for (const status of document.querySelectorAll('[data-golden-laces]')) status.hidden = false;
}

function returnFromOutside(ending, unlocked) {
  if (unlocked) {
    equipGoldenLaces();
    announcement.textContent = 'Golden laces equipped for your arcade runner.';
  }
  showEnding(ending);
}

function finishLevel() {
  const cleared = run.levelIndex + 1;
  const next = LEVELS[cleared];
  if (!next) {
    playCue('finish');
    showEnding('finished');
    return;
  }
  if (cleared === 2) {
    playCue('finish');
    showEnding('surprise');
  } else {
    playCue('clear');
    setText(byId('cleared-course'), `${run.level.name} cleared`);
    setText(byId('next-heading'), next.name);
    setText(byId('next-copy'), next.intro);
    setText(byId('next-label'), `Start level ${cleared + 1}`);
    show('next');
  }
  scene.prepare(next);
  sounds.prepareMusic(next.music);
  if (cleared + 1 === LEVELS.length) byId('victory-trophy').loading = 'eager';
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
      finishLevel();
      return;
    }
  }
  syncHud();
  draw();
  frame = requestAnimationFrame(tick);
}

function togglePause() {
  if (screen === 'running') show('paused');
  else if (screen === 'paused') {
    show('running');
    activateSound();
  }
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

function startNewRun() {
  checkpoint = { points: 0, burned: 0 };
  startLevel(0);
}

function startNextLevel() {
  if (screen !== 'next' && screen !== 'surprise') return;
  checkpoint = { points: run.points, burned: run.burned };
  startLevel(run.levelIndex + 1);
}

primary.title.addEventListener('click', startNewRun);
primary.paused.addEventListener('click', togglePause);
primary.next.addEventListener('click', startNextLevel);
keepPlaying.addEventListener('click', startNextLevel);
byId('surprise-outside').addEventListener('click', openOutsideBonus);
byId('victory-outside').addEventListener('click', openOutsideBonus);
primary.crashed.addEventListener('click', () => startLevel(run.levelIndex));
primary.finished.addEventListener('click', startNewRun);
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
controls.addEventListener('contextmenu', (event) => {
  if (screen === 'running') event.preventDefault();
});
document.addEventListener('selectstart', (event) => {
  if (screen === 'running') event.preventDefault();
});
pause.addEventListener('click', togglePause);
pauseControl.addEventListener('click', togglePause);

sound.addEventListener('click', (event) => {
  soundEnabled = !soundEnabled;
  sounds.setMuted(!soundEnabled);
  sound.setAttribute('aria-pressed', String(soundEnabled));
  soundLabel.textContent = soundEnabled ? 'Sound on' : 'Sound off';
  if (soundEnabled) activateSound('on');
  if (screen === 'running' && event.detail > 0) stage.focus({ preventScroll: true });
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
if (outside.goldenLaces) equipGoldenLaces();
show(outside.savedRun ? 'outside' : 'title', false);
