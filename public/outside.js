const sessionKey = 'macburner-outside-bonus';

function readSession() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(sessionKey)) ?? {};
    const attempt = saved.attempt;
    const validAttempt = attempt && ['surprise', 'finished'].includes(attempt.screen) &&
      Number.isFinite(attempt.endsAt) && attempt.endsAt > 0 &&
      Number.isSafeInteger(attempt.points) && attempt.points >= 0 &&
      Number.isSafeInteger(attempt.burned) && attempt.burned >= 0;
    return { attempt: validAttempt ? attempt : null, goldenLaces: saved.goldenLaces === true };
  } catch {
    return { attempt: null, goldenLaces: false };
  }
}

export function createOutsideBonus(panel, onReturn) {
  const heading = panel.querySelector('#outside-heading');
  const copy = panel.querySelector('#outside-copy');
  const clock = panel.querySelector('#outside-time');
  const progress = panel.querySelector('#outside-progress');
  const start = panel.querySelector('#outside-start');
  const done = panel.querySelector('#outside-done');
  const back = panel.querySelector('#outside-back');
  const steps = [...panel.querySelectorAll('[data-seconds]')].map((element) => ({
    element,
    seconds: Number(element.dataset.seconds),
  }));
  const total = steps.reduce((seconds, step) => seconds + step.seconds, 0);
  const readyCopy = copy.textContent;
  progress.max = total;

  let { attempt, goldenLaces } = readSession();
  const savedRun = attempt;
  let timer;

  function persist() {
    try {
      if (attempt || goldenLaces) sessionStorage.setItem(sessionKey, JSON.stringify({ attempt, goldenLaces }));
      else sessionStorage.removeItem(sessionKey);
    } catch {
      // The loop can still run when session storage is unavailable.
    }
  }

  function timeRemaining() {
    if (!attempt.endsAt) return total;
    return Math.max(0, Math.min(total, Math.ceil((attempt.endsAt - Date.now()) / 1000)));
  }

  function refresh() {
    clearTimeout(timer);
    if (!attempt) return;
    const remaining = timeRemaining();
    const started = Boolean(attempt.endsAt);
    const active = started && remaining > 0;
    const completed = started && remaining === 0;
    const minutes = String(Math.floor(remaining / 60)).padStart(2, '0');
    const seconds = String(remaining % 60).padStart(2, '0');
    clock.textContent = `${minutes}:${seconds}`;
    clock.dateTime = `PT${remaining}S`;
    progress.value = total - remaining;
    start.hidden = started;
    done.hidden = !completed;
    back.textContent = active ? 'End this loop' : 'Back to arcade';

    let message = readyCopy;
    if (active) message = 'Pocket your phone and take the loop at an easy pace.';
    if (completed) message = 'Back from your loop? Golden laces are ready for your arcade runner.';
    if (copy.textContent !== message) copy.textContent = message;

    let elapsed = total - remaining;
    for (const { element, seconds: duration } of steps) {
      if (active && elapsed >= 0 && elapsed < duration) element.setAttribute('aria-current', 'step');
      else element.removeAttribute('aria-current');
      elapsed -= duration;
    }
    if (active && !document.hidden) timer = setTimeout(refresh, 1000);
  }

  function open(ending) {
    attempt = { ...ending, endsAt: 0 };
    refresh();
  }

  function leave(claim) {
    if (!attempt || (claim && (!attempt.endsAt || timeRemaining() > 0))) return;
    const { screen } = attempt;
    const unlocked = claim && !goldenLaces;
    goldenLaces ||= claim;
    attempt = null;
    clearTimeout(timer);
    persist();
    onReturn(screen, unlocked);
  }

  start.addEventListener('click', () => {
    if (!attempt || attempt.endsAt) return;
    attempt.endsAt = Date.now() + total * 1000;
    persist();
    refresh();
    heading.focus({ preventScroll: true });
  });
  done.addEventListener('click', () => leave(true));
  back.addEventListener('click', () => leave(false));
  document.addEventListener('visibilitychange', refresh);
  refresh();

  return { open, savedRun, goldenLaces };
}
