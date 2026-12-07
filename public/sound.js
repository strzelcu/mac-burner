const MASTER_VOLUME = .52;

function waitForPlayback(started, milliseconds) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Audio did not start')), milliseconds);
  });
  return Promise.race([started, timeout]).finally(() => clearTimeout(timer));
}

const cues = {
  on: {
    tones: [{ pitch: 620, endPitch: 880, duration: .08, volume: .14 }],
  },
  start: {
    tones: [
      { pitch: 330, endPitch: 392, duration: .10, volume: .18 },
      { pitch: 494, delay: .07, duration: .09, volume: .16 },
      { pitch: 659, delay: .14, duration: .15, volume: .18 },
    ],
  },
  jump: {
    tones: [
      { pitch: 185, endPitch: 620, duration: .15, volume: .23 },
      { wave: 'square', pitch: 370, endPitch: 820, duration: .09, volume: .06 },
    ],
  },
  flame: {
    tones: [{ pitch: 142, endPitch: 55, duration: .20, volume: .21 }],
    noise: [{ filter: 'lowpass', cutoff: 2100, endCutoff: 250, duration: .25, volume: .52 }],
  },
  burn: {
    tones: [
      { pitch: 587, delay: .02, duration: .10, volume: .19 },
      { pitch: 784, delay: .09, duration: .12, volume: .20 },
      { pitch: 1175, delay: .16, duration: .14, volume: .12 },
    ],
    noise: [{ filter: 'bandpass', cutoff: 4400, endCutoff: 1800, duration: .26, volume: .40 }],
  },
  hit: {
    tones: [
      { pitch: 165, endPitch: 46, duration: .24, volume: .25 },
      { wave: 'square', pitch: 190, endPitch: 72, duration: .11, volume: .07 },
    ],
    noise: [{ filter: 'lowpass', cutoff: 1200, endCutoff: 260, duration: .13, volume: .38 }],
  },
  clear: {
    tones: [
      { pitch: 523, duration: .13, volume: .17 },
      { pitch: 659, delay: .09, duration: .13, volume: .17 },
      { pitch: 784, delay: .18, duration: .13, volume: .17 },
      { pitch: 1047, delay: .27, duration: .21, volume: .21 },
    ],
  },
  finish: {
    tones: [
      { pitch: 147, endPitch: 46, duration: .31, volume: .27 },
      { pitch: 392, delay: .09, duration: .16, volume: .17 },
      { pitch: 587, delay: .20, duration: .16, volume: .18 },
      { pitch: 784, delay: .31, duration: .31, volume: .22 },
      { wave: 'square', pitch: 587, delay: .31, duration: .28, volume: .08 },
    ],
    noise: [{ filter: 'lowpass', cutoff: 1250, endCutoff: 170, duration: .23, volume: .42 }],
  },
};

function createWebSounds() {
  let context;
  let output;
  let noiseBuffer;

  function resume() {
    if (!context) {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      context = new AudioContext();
      output = context.createGain();
      output.gain.value = MASTER_VOLUME;
      output.connect(context.destination);
    }
    if (context.state === 'running') return Promise.resolve();

    // Start the silent buffer during the tap that grants playback on WebKit.
    const silent = context.createBufferSource();
    silent.buffer = context.createBuffer(1, 1, context.sampleRate);
    silent.connect(output);
    silent.start(0);
    return waitForPlayback(context.resume(), 1200).then(() => {
      if (context.state !== 'running') throw new Error('Audio is suspended');
    });
  }

  function setMuted(muted) {
    if (!output) return;
    output.gain.setTargetAtTime(muted ? 0 : MASTER_VOLUME, context.currentTime, .012);
  }

  function playThroughEnvelope(source, signal, time, duration, volume) {
    const envelope = context.createGain();
    const attack = Math.min(.01, duration / 4);
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(volume, time + attack);
    envelope.gain.exponentialRampToValueAtTime(volume * .32, time + duration * .55);
    envelope.gain.exponentialRampToValueAtTime(.0001, time + duration);
    signal.connect(envelope);
    envelope.connect(output);
    source.addEventListener('ended', () => envelope.disconnect(), { once: true });
    source.start(time);
    source.stop(time + duration);
  }

  function playTone({ wave = 'triangle', pitch, endPitch = pitch, delay = 0, duration, volume }, now) {
    const time = now + delay;
    const tone = context.createOscillator();
    tone.type = wave;
    tone.frequency.setValueAtTime(pitch, time);
    tone.frequency.exponentialRampToValueAtTime(endPitch, time + duration);
    playThroughEnvelope(tone, tone, time, duration, volume);
  }

  function playNoise({ filter, cutoff, endCutoff, duration, volume }, now) {
    if (!noiseBuffer) {
      noiseBuffer = context.createBuffer(1, Math.ceil(context.sampleRate * .3), context.sampleRate);
      const samples = noiseBuffer.getChannelData(0);
      for (let index = 0; index < samples.length; index += 1) {
        samples[index] = Math.random() * 2 - 1;
      }
    }
    const source = context.createBufferSource();
    source.buffer = noiseBuffer;
    const toneFilter = context.createBiquadFilter();
    toneFilter.type = filter;
    toneFilter.frequency.setValueAtTime(cutoff, now);
    toneFilter.frequency.exponentialRampToValueAtTime(endCutoff, now + duration);
    source.connect(toneFilter);
    playThroughEnvelope(source, toneFilter, now, duration, volume);
  }

  function play(name) {
    if (context?.state !== 'running') return;
    const { tones, noise = [] } = cues[name];
    const now = context.currentTime;
    for (const tone of tones) playTone(tone, now);
    for (const texture of noise) playNoise(texture, now);
  }

  return { resume, setMuted, play };
}

// The MP3 starts with one second of silence, then the cues above in one-second slots.
const spriteOffsets = Object.fromEntries(Object.keys(cues).map((name, index) => [name, index + 1]));

function createMediaSounds(onBlocked) {
  let clip;
  let unlocked = false;
  let muted = false;
  let stopTime = 0;
  let stopTimer;
  let playback = 0;

  function stop() {
    clearTimeout(stopTimer);
    stopTime = 0;
    clip?.pause();
  }

  async function resume() {
    if (unlocked) return;
    if (!clip) {
      clip = new Audio(new URL('./assets/arcade-sounds.mp3', import.meta.url));
      clip.preload = 'auto';
      clip.addEventListener('timeupdate', () => {
        if (stopTime && !clip.seeking && clip.currentTime >= stopTime) stop();
      });
    }

    // Reuse the element granted playback by the tap for later game events.
    try {
      clip.currentTime = 0;
      await waitForPlayback(clip.play(), 5000);
      unlocked = true;
    } finally {
      stop();
    }
  }

  function setMuted(value) {
    muted = value;
    if (muted) {
      playback += 1;
      stop();
    }
  }

  async function play(name) {
    if (!unlocked || muted) return;
    const currentPlayback = ++playback;
    try {
      stop();
      const position = spriteOffsets[name];
      clip.currentTime = position;
      stopTime = position + .72;
      await clip.play();
      if (currentPlayback === playback) {
        stopTimer = setTimeout(stop, Math.max(0, stopTime - clip.currentTime) * 1000);
      }
    } catch (error) {
      if (currentPlayback === playback && error.name !== 'AbortError') {
        unlocked = false;
        onBlocked();
      }
    }
  }

  return { resume, setMuted, play };
}

export function createSounds(onBlocked) {
  const web = createWebSounds();
  let player = web;
  let music;
  let starting;
  let muted = false;

  function useMedia() {
    web.setMuted(true);
    player = createMediaSounds(onBlocked);
    player.setMuted(muted);
  }

  async function start() {
    try {
      await player.resume();
    } catch (error) {
      if (player !== web || muted) throw error;
      useMedia();
      await player.resume();
    }
  }

  function resume() {
    starting ??= start().finally(() => { starting = undefined; });
    return starting;
  }

  function setMuted(value) {
    muted = value;
    player.setMuted(muted);
    if (muted) pauseMusic();
  }

  function playMusic() {
    if (muted) return;
    try {
      if (!music) {
        music = new Audio(new URL('./assets/macburner-theme.mp3', import.meta.url));
        music.loop = true;
      }
      music.play()?.catch(() => {});
    } catch {
      // The next Start or Resume press can retry the music.
    }
  }

  function pauseMusic() {
    music?.pause();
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

  return { resume, setMuted, play, playMusic, pauseMusic };
}
