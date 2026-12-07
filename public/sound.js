const effectsUrl = new URL('./assets/arcade-sounds.mp3', import.meta.url);
const musicUrl = (file) => new URL(`./assets/${file}`, import.meta.url);

// The sprite has a silent first second for HTML audio startup, then one slot per cue.
const cueOffsets = { on: 1, start: 2, jump: 3, flame: 4, burn: 5, hit: 6, clear: 7, finish: 8 };
const cueDuration = .72;

function waitForPlayback(started, milliseconds) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Audio did not start')), milliseconds);
  });
  return Promise.race([started, timeout]).finally(() => clearTimeout(timer));
}

async function fetchAudio(url) {
  try {
    const response = await fetch(url, { priority: 'low' });
    return response.ok ? await response.arrayBuffer() : null;
  } catch {
    return null;
  }
}

function decodeAudio(context, bytes) {
  return new Promise((resolve, reject) => {
    if (!bytes) {
      reject(new Error('Audio could not be loaded'));
      return;
    }
    context.decodeAudioData(bytes.slice(0), resolve, reject)?.then(resolve, reject);
  });
}

function prepareAudio(url, OfflineContext) {
  const download = fetchAudio(url);
  // Prepare the buffer while the title or intermission is visible, without opening device audio.
  const prepared = OfflineContext
    ? download.then((bytes) => decodeAudio(new OfflineContext(1, 1, 32000), bytes)).catch(() => null)
    : Promise.resolve(null);
  let loading;
  return (context) => {
    loading ??= prepared.then((buffer) => buffer ?? download.then((bytes) => decodeAudio(context, bytes)));
    return loading;
  };
}

function createWebSounds(firstMusic) {
  const AudioContext = window.AudioContext ?? window.webkitAudioContext;
  const OfflineContext = window.OfflineAudioContext ?? window.webkitOfflineAudioContext;
  const loadEffects = AudioContext && prepareAudio(effectsUrl, OfflineContext);
  const musicTrack = (file) => ({ file, load: AudioContext && prepareAudio(musicUrl(file), OfflineContext) });

  let context;
  let output;
  let effectsReady;
  let effects;
  let selected = musicTrack(firstMusic);
  let upcoming;
  let muted = false;
  let musicRequested = false;
  let loop;
  let loopOffset = 0;
  let loopStarted = 0;

  function beginLoop() {
    if (!musicRequested || muted || loop || !selected.buffer || context?.state !== 'running') return;
    const source = context.createBufferSource();
    source.buffer = selected.buffer;
    source.loop = true;
    source.connect(output);
    loopStarted = context.currentTime;
    source.start(0, loopOffset);
    loop = source;
  }

  function stopLoop() {
    if (!loop) return;
    loopOffset = (loopOffset + context.currentTime - loopStarted) % loop.buffer.duration;
    loop.stop();
    loop.disconnect();
    loop = undefined;
  }

  function loadMusic() {
    const track = selected;
    return track.load(context).then((buffer) => {
      track.buffer = buffer;
      beginLoop();
    });
  }

  function prepareMusic(file) {
    if (file !== selected.file && file !== upcoming?.file) upcoming = musicTrack(file);
  }

  function selectMusic(file) {
    stopLoop();
    loopOffset = 0;
    if (file === selected.file) return;
    selected = upcoming?.file === file ? upcoming : musicTrack(file);
    upcoming = undefined;
  }

  function resume() {
    if (!context) {
      context = new AudioContext();
      output = context.createGain();
      output.gain.value = muted ? 0 : 1;
      output.connect(context.destination);
    }

    let unlocked = Promise.resolve();
    if (context.state !== 'running') {
      // Start the silent buffer during the tap that grants playback on WebKit.
      const silent = context.createBufferSource();
      silent.buffer = context.createBuffer(1, 1, context.sampleRate);
      silent.connect(output);
      silent.addEventListener('ended', () => silent.disconnect(), { once: true });
      silent.start(0);
      unlocked = waitForPlayback(context.resume(), 1200).then(() => {
        if (context.state !== 'running') throw new Error('Audio is suspended');
      });
    }

    effectsReady ??= loadEffects(context).then((buffer) => { effects = buffer; });
    return Promise.all([unlocked, effectsReady, loadMusic()]).then(beginLoop);
  }

  function setMuted(value) {
    muted = value;
    if (output) output.gain.setTargetAtTime(muted ? 0 : 1, context.currentTime, .012);
    if (muted) stopLoop();
  }

  function play(name) {
    if (!effects || muted || context.state !== 'running') return;
    const source = context.createBufferSource();
    source.buffer = effects;
    source.connect(output);
    source.addEventListener('ended', () => source.disconnect(), { once: true });
    source.start(0, cueOffsets[name], cueDuration);
  }

  function playMusic() {
    musicRequested = true;
    if (context && !selected.buffer) loadMusic().catch(() => {});
    else beginLoop();
  }

  function pauseMusic() {
    musicRequested = false;
    stopLoop();
  }

  return { resume, setMuted, play, prepareMusic, selectMusic, playMusic, pauseMusic };
}

function createMediaSounds(firstMusic, onBlocked) {
  let clip;
  let music;
  let selected = firstMusic;
  let musicFile;
  let unlocked = false;
  let muted = false;
  let stopTime = 0;
  let stopTimer;
  let pendingCue;
  let cueTimer;
  let playback = 0;

  function stopClip() {
    clearTimeout(stopTimer);
    stopTime = 0;
    clip?.pause();
  }

  async function resume() {
    if (unlocked) return;
    if (!clip) {
      clip = new Audio(effectsUrl);
      clip.preload = 'auto';
      clip.addEventListener('timeupdate', () => {
        if (stopTime && !clip.seeking && clip.currentTime >= stopTime) stopClip();
      });
    }

    try {
      clip.currentTime = 0;
      await waitForPlayback(clip.play(), 5000);
      unlocked = true;
    } finally {
      stopClip();
    }
  }

  function prepareMusic(file) {
    if (musicFile === file) return;
    if (!music) {
      music = new Audio(musicUrl(file));
      music.loop = true;
      music.preload = 'auto';
    } else {
      music.src = musicUrl(file);
    }
    musicFile = file;
  }

  function selectMusic(file) {
    pauseMusic();
    selected = file;
    if (musicFile === file && music.currentTime > 0) music.currentTime = 0;
    else if (!muted) prepareMusic(file);
  }

  function playMusic() {
    if (muted) return;
    try {
      prepareMusic(selected);
      music.play()?.catch(() => {});
    } catch {
      // The next Start or Resume press can retry the music.
    }
  }

  function pauseMusic() {
    music?.pause();
  }

  function setMuted(value) {
    muted = value;
    if (!muted) return;
    playback += 1;
    clearTimeout(cueTimer);
    cueTimer = undefined;
    stopClip();
    pauseMusic();
  }

  async function playClip(name) {
    const currentPlayback = ++playback;
    clearTimeout(stopTimer);
    try {
      const position = cueOffsets[name];
      clip.currentTime = position;
      stopTime = position + cueDuration;
      if (clip.paused) await clip.play();
      if (currentPlayback === playback) {
        stopTimer = setTimeout(() => {
          if (!clip.seeking) stopClip();
        }, cueDuration * 1000);
      }
    } catch (error) {
      if (currentPlayback === playback && error.name !== 'AbortError') {
        unlocked = false;
        onBlocked();
      }
    }
  }

  function play(name) {
    if (!unlocked || muted) return;
    pendingCue = name;
    if (cueTimer !== undefined) return;
    // Keep HTML media seeks out of input and animation callbacks.
    cueTimer = setTimeout(() => {
      cueTimer = undefined;
      playClip(pendingCue);
    }, 0);
  }

  return { resume, setMuted, play, prepareMusic, selectMusic, playMusic, pauseMusic };
}

export function createSounds(firstMusic, onBlocked) {
  const web = createWebSounds(firstMusic);
  let player = web;
  let selected = firstMusic;
  let starting;
  let muted = false;
  let musicRequested = false;

  function useMedia() {
    web.setMuted(true);
    web.pauseMusic();
    player = createMediaSounds(selected, onBlocked);
    player.setMuted(muted);
  }

  async function start() {
    try {
      await player.resume();
    } catch (error) {
      if (player !== web || muted) throw error;
      useMedia();
      const ready = player.resume();
      if (musicRequested) player.playMusic();
      await ready;
    }
  }

  function resume() {
    starting ??= start().finally(() => { starting = undefined; });
    return starting;
  }

  function setMuted(value) {
    muted = value;
    player.setMuted(muted);
  }

  function prepareMusic(file) {
    if (!muted) player.prepareMusic(file);
  }

  function selectMusic(file) {
    selected = file;
    player.selectMusic(file);
  }

  function playMusic() {
    musicRequested = true;
    player.playMusic();
  }

  function pauseMusic() {
    musicRequested = false;
    player.pauseMusic();
  }

  function play(name) {
    if (muted) return;
    try {
      player.play(name);
    } catch {
      if (player === web) useMedia();
      onBlocked();
    }
  }

  return { resume, setMuted, play, prepareMusic, selectMusic, playMusic, pauseMusic };
}
