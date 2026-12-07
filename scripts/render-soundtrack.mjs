import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Each phrase has eight notes. "-" is a rest, and "~" holds the previous note.
const scores = [
  {
    name: 'Midnight Mile', file: 'midnight-mile.mp3', bpm: 156, groove: 'drive', duty: .25,
    chords: 'Em C G D Em C Am B',
    phrases: [
      'E5 B5 - G5 E5 F#5 G5 ~', 'G5 C6 B5 G5 E5 - D5 E5',
      'D5 G5 B5 ~ A5 G5 D5 -', 'F#5 A5 D6 C6 A5 - F#5 A5',
      'E5 G5 B5 E6 D6 B5 G5 -', 'C6 G5 E5 G5 C6 ~ B5 G5',
      'A5 C6 E6 C6 A5 G5 E5 -', 'F#5 B5 D#6 B5 F#5 D#5 B4 -',
    ],
  },
  {
    name: 'Dawn Detour', file: 'dawn-detour.mp3', bpm: 138, groove: 'bounce', duty: .38,
    chords: 'D G Bm A D Em G A',
    phrases: [
      'F#5 ~ A5 B5 A5 F#5 E5 -', 'G5 B5 D6 ~ B5 A5 G5 -',
      'F#5 A5 B5 D6 F#6 D6 B5 -', 'E5 ~ A5 C#6 B5 A5 E5 -',
      'A5 D6 F#6 E6 D6 A5 F#5 ~', 'G5 E5 B5 ~ G5 F#5 E5 -',
      'G5 A5 B5 D6 B5 G5 D5 -', 'A5 C#6 E6 D6 B5 A5 C#5 -',
    ],
  },
  {
    name: 'Market Dash', file: 'market-dash.mp3', bpm: 151, groove: 'offbeat', duty: .125,
    chords: 'G F C G Em F C D',
    phrases: [
      '- D5 G5 A5 - B5 D6 B5', '- C5 F5 A5 G5 - F5 C5',
      'E5 G5 - C6 A5 G5 E5 ~', 'D5 - G5 B5 A5 - G5 D5',
      '- B4 E5 G5 B5 E6 D6 B5', 'A5 F5 - C6 A5 ~ G5 F5',
      'E5 G5 C6 E6 D6 C6 G5 -', '- A5 F#5 D5 A5 C6 A5 -',
    ],
  },
  {
    name: 'Overpass', file: 'overpass.mp3', bpm: 148, groove: 'half', duty: .25,
    chords: 'Bm G D A Bm Em G F#',
    phrases: [
      'F#5 ~ ~ D5 E5 F#5 - A5', 'B5 A5 G5 ~ D5 G5 - E5',
      'F#5 A5 D6 ~ C#6 A5 F#5 -', 'E5 C#5 E5 A5 ~ G5 E5 -',
      'B5 ~ D6 B5 A5 F#5 D5 ~', 'E5 G5 B5 E6 D6 B5 G5 -',
      'D6 B5 G5 ~ E5 G5 B5 -', 'A#5 F#5 C#5 F#5 A#5 ~ C#6 -',
    ],
  },
  {
    name: 'Harbor Run', file: 'harbor-run.mp3', bpm: 132, groove: 'shuffle', duty: .5,
    chords: 'Am D Am G F Em D Am',
    phrases: [
      'A4 C5 E5 ~ G5 E5 C5 -', 'A4 D5 F#5 A5 E5 ~ D5 -',
      'C5 E5 A5 C6 B5 A5 E5 -', 'B4 D5 G5 ~ A5 G5 D5 -',
      'C5 F5 A5 C6 A5 G5 F5 -', 'B4 E5 G5 B5 ~ A5 G5 -',
      'F#5 A5 D6 A5 F#5 E5 D5 ~', 'E5 C5 A4 ~ B4 C5 E5 -',
    ],
  },
  {
    name: 'Tunnel Rush', file: 'tunnel-rush.mp3', bpm: 162, groove: 'drive', duty: .125,
    chords: 'Fm Gb Db C Fm Eb Gb C',
    phrases: [
      'F5 - F5 Gb5 C6 - Ab5 F5', 'Gb5 Bb5 Db6 Bb5 Gb5 - F5 Gb5',
      'Ab5 - Db6 F6 Eb6 Db6 Ab5 -', 'G5 C6 E6 C6 G5 E5 C5 -',
      'F5 Ab5 C6 F6 - C6 Ab5 Gb5', 'Eb5 Gb5 G5 Bb5 G5 - Eb5 Bb4',
      'Gb5 ~ Bb5 Db6 Gb6 F6 Db6 Bb5', 'E5 G5 C6 E6 C6 Bb5 G5 -',
    ],
  },
  {
    name: 'Neon Circuit', file: 'neon-circuit.mp3', bpm: 168, groove: 'sprint', duty: .21,
    chords: 'C#m A E B C#m F#m A G#',
    phrases: [
      'C#5 G#5 B5 E6 D#6 B5 G#5 -', 'A5 E6 F#6 E6 C#6 B5 A5 -',
      'G#5 B5 E6 G#6 F#6 E6 B5 ~', 'F#5 B5 D#6 F#6 D#6 C#6 B5 -',
      'E5 G#5 C#6 E6 G#6 E6 C#6 G#5', 'A5 C#6 F#6 E6 C#6 A5 F#5 -',
      'E6 C#6 A5 E5 A5 C#6 E6 ~', 'D#6 B#5 G#5 D#5 G#5 B#5 D#6 -',
    ],
  },
  {
    name: 'Ember Avenue', file: 'ember-avenue.mp3', bpm: 172, groove: 'offbeat', duty: .32,
    chords: 'Dm Bb Gm A Dm F Bb A',
    phrases: [
      'D5 - A5 C6 D6 - C6 A5', 'F5 Bb5 D6 F6 - D6 C6 Bb5',
      'G5 - Bb5 D6 G6 D6 Bb5 G5', 'E5 A5 C#6 E6 C#6 A5 E5 -',
      'A5 D6 F6 E6 D6 - A5 F5', 'A5 C6 F6 A6 G6 F6 C6 -',
      '- D6 Bb5 F5 Bb5 ~ C6 D6', 'C#6 E6 G6 E6 C#6 B5 A5 -',
    ],
  },
  {
    name: 'Last Call', file: 'last-call.mp3', bpm: 178, groove: 'sprint', duty: .34,
    chords: 'Cm Ab Eb Bb Fm Ab Cm G',
    phrases: [
      'G5 C6 G6 ~ Eb6 D6 C6 G5', 'Ab5 C6 Eb6 Ab6 G6 Eb6 C6 -',
      'Bb5 Eb6 G6 Bb6 G6 Eb6 Bb5 ~', 'F5 Bb5 D6 F6 Eb6 D6 Bb5 -',
      'Ab5 F6 C6 Ab5 F5 Ab5 C6 ~', 'C6 Eb6 Ab6 C7 Ab6 G6 Eb6 -',
      'G6 Eb6 C6 G5 C6 Eb6 G6 ~', 'D6 B5 G5 D5 B4 D5 G5 B5',
    ],
  },
];

const grooves = {
  drive: {
    kick: [0, 7, 8, 14], snare: [4, 12], hat: [2, 6, 10, 14],
    bass: [[0, 0, 3], [4, 7, 2], [6, 12, 1], [8, 0, 3], [12, 7, 2], [14, 12, 2]],
  },
  bounce: {
    kick: [0, 8, 11], snare: [4, 12], hat: [2, 6, 10, 13, 15],
    bass: [[0, 0, 3], [3, 12, 2], [6, 7, 2], [8, 0, 4], [13, 7, 2]],
  },
  offbeat: {
    kick: [0, 3, 8, 10], snare: [4, 12, 15], hat: [2, 5, 6, 9, 13, 14],
    bass: [[0, 0, 2], [3, 7, 2], [6, 0, 2], [9, 12, 2], [12, 7, 2], [15, 0, 1]],
  },
  half: {
    kick: [0, 6, 11], snare: [8], hat: [2, 6, 10, 14, 15],
    bass: [[0, 0, 5], [6, 7, 2], [8, 0, 5], [14, 12, 2]],
  },
  shuffle: {
    kick: [0, 8], snare: [4, 12], hat: [2, 6, 10, 14], swing: .4,
    bass: [[0, 0, 3], [4, 7, 3], [8, 12, 3], [12, 7, 3]],
  },
  sprint: {
    kick: [0, 6, 8, 11, 14], snare: [4, 12], hat: [2, 5, 6, 9, 10, 13, 14, 15],
    bass: [[0, 0, 2], [2, 12, 2], [4, 7, 1], [6, 0, 2], [8, 0, 2], [10, 12, 2], [12, 7, 2], [14, 12, 2]],
  },
};

const rate = 32000;
const tau = 2 * Math.PI;
const pitch = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function midi(note) {
  const [, letter, accidental, octave] = /^([A-G])([#b]?)(\d)$/.exec(note);
  return (Number(octave) + 1) * 12 + pitch[letter] + (accidental === '#' ? 1 : accidental === 'b' ? -1 : 0);
}

function pulse(frequency, duty) {
  const partials = [];
  for (let harmonic = 1; harmonic <= 6 && harmonic * frequency < 9000; harmonic++) {
    partials.push([tau * frequency * harmonic, Math.sin(Math.PI * duty * harmonic) / harmonic]);
  }
  return (time) => {
    let value = 0;
    for (const [phase, weight] of partials) value += weight * Math.sin(phase * time);
    return value;
  };
}

function mix(samples, start, duration, volume, waveform, release = .024) {
  const offset = Math.round(start * rate);
  const frames = Math.min(samples.length - offset, Math.round(duration * rate));
  for (let frame = 0; frame < frames; frame++) {
    const time = frame / rate;
    const envelope = Math.min(1, time / .005, (frames - frame) / (rate * release));
    samples[offset + frame] += volume * envelope * waveform(time);
  }
}

function tone(samples, start, duration, note, volume, duty) {
  const frequency = 440 * 2 ** ((note - 69) / 12);
  const wave = duty
    ? pulse(frequency, duty)
    : (time) => 1 - 4 * Math.abs((frequency * time + .25) % 1 - .5);
  mix(samples, start, duration, volume, wave);
}

function render(score) {
  const rhythm = grooves[score.groove];
  const chords = score.chords.split(' ');
  const step = 60 / score.bpm / 4;
  const bars = chords.length * 2;
  const samples = new Float32Array(Math.round(bars * 16 * step * rate));
  let noise = 30203 + score.bpm;

  function percussion(time, snare, volume) {
    let previous = 0;
    mix(samples, time, snare ? .13 : .055, volume, (elapsed) => {
      noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0;
      const current = noise / 0x80000000 - 1;
      const high = (current - previous) * .55;
      previous = current;
      const body = snare ? .22 * Math.sin(tau * 190 * elapsed) : 0;
      return (high + body) * Math.exp(-elapsed * (snare ? 19 : 53));
    }, .014);
  }

  for (let bar = 0; bar < bars; bar++) {
    const phrase = bar % chords.length;
    const variation = bar >= chords.length;
    const [chord, root, minor] = /^([A-G][#b]?)(m?)$/.exec(chords[phrase]);
    const bass = midi(root + '2');
    const notes = score.phrases[phrase].split(' ');
    const triad = [24, minor ? 27 : 28, 31];
    if (notes.length !== 8) throw new Error(`Invalid phrase in ${score.name}: ${chord}`);
    const at = (beat) => (bar * 16 + beat + (beat % 4 >= 2 ? rhythm.swing ?? 0 : 0)) * step;

    for (let index = 0; index < notes.length; index++) {
      if (notes[index] === '-' || notes[index] === '~') continue;
      let held = 1;
      while (notes[index + held] === '~') held++;
      const duration = (held * 2 - .18) * step;
      tone(samples, at(index * 2), duration, midi(notes[index]), .21, score.duty);
      if (variation && index % 4 === 0) {
        tone(samples, at(index * 2), duration, midi(notes[index]) - 12, .042, .38);
      }
    }

    for (const [beat, interval, length] of rhythm.bass) {
      tone(samples, at(beat), (length - .12) * step, bass + interval, .105, 0);
    }
    const arp = variation ? [1, 3, 5, 7, 9, 11, 13, 15] : [1, 5, 9, 13];
    for (const [index, beat] of arp.entries()) {
      const note = bass + triad[(index + phrase) % triad.length];
      tone(samples, at(beat), .8 * step, note, .062, .125);
    }
    for (const beat of rhythm.kick) {
      mix(samples, at(beat), .14, beat === 0 ? .25 : .17, (time) => {
        const phase = 48 * time + 72 * (1 - Math.exp(-38 * time)) / 38;
        return Math.sin(tau * phase) * Math.exp(-21 * time);
      });
    }
    for (const beat of rhythm.snare) percussion(at(beat), true, .14);
    for (const beat of rhythm.hat) percussion(at(beat), false, .045);
    if (variation && phrase % 4 === 3) percussion(at(14), true, .09);
  }

  // Fade a few milliseconds at the seam and leave headroom for the in-game cues.
  const fade = Math.round(.01 * rate);
  for (let frame = 0; frame < fade; frame++) {
    samples[frame] *= frame / fade;
    samples[samples.length - frame - 1] *= frame / fade;
  }
  let peak = 0;
  for (const value of samples) peak = Math.max(peak, Math.abs(value));
  const pcm = Buffer.alloc(samples.length * 2);
  for (let frame = 0; frame < samples.length; frame++) {
    pcm.writeInt16LE(Math.round(samples[frame] * .16 * 32767 / peak), frame * 2);
  }
  return pcm;
}

const scratch = mkdtempSync(join(tmpdir(), 'macburner-tracks-'));
try {
  const source = join(scratch, 'loop.pcm');
  for (const score of scores) {
    const pcm = render(score);
    writeFileSync(source, pcm);
    const destination = fileURLToPath(new URL(`../public/assets/${score.file}`, import.meta.url));
    const result = spawnSync('ffmpeg', [
      '-hide_banner', '-loglevel', 'error', '-nostdin', '-y', '-f', 's16le', '-ar', String(rate), '-ac', '1',
      '-i', source, '-c:a', 'libmp3lame', '-b:a', '56k', '-metadata', `title=${score.name}`,
      destination,
    ], { stdio: 'inherit' });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`Could not encode ${score.name}`);
    console.log(`${score.name} · ${score.bpm} BPM · ${(pcm.length / (2 * rate)).toFixed(1)} seconds`);
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
