// All sound is synthesised with WebAudio: no audio files, no network.
// A small helper builds short blips; each effect composes a few of them.
let ctx = null;
let muted = false;

function audio() {
  if (ctx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, seconds, type, volume, when = 0, slideTo = null) {
  const ac = audio();
  if (ac === null || muted) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + seconds);
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.02);
}

function noise(seconds, volume, when = 0, lowpass = 1200) {
  const ac = audio();
  if (ac === null || muted) return;
  const t0 = ac.currentTime + when;
  const length = Math.max(1, Math.floor(ac.sampleRate * seconds));
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  jump() { tone(320, 0.16, 'sine', 0.16, 0, 620); },
  land() { noise(0.07, 0.08, 0, 500); },
  corn() { tone(880, 0.09, 'triangle', 0.14); tone(1318, 0.12, 'triangle', 0.12, 0.07); },
  golden() { tone(659, 0.1, 'triangle', 0.15); tone(988, 0.1, 'triangle', 0.15, 0.08); tone(1318, 0.16, 'triangle', 0.15, 0.16); },
  pie() { tone(523, 0.12, 'sine', 0.14); tone(784, 0.18, 'sine', 0.12, 0.1); },
  whoosh() { noise(0.22, 0.14, 0, 2600); },
  hit() { tone(180, 0.25, 'sawtooth', 0.18, 0, 70); noise(0.18, 0.16, 0, 900); },
  gobble() { tone(240, 0.07, 'square', 0.09); tone(200, 0.07, 'square', 0.09, 0.08); tone(260, 0.1, 'square', 0.09, 0.16); },
  farmerGrumble() { tone(110, 0.3, 'sawtooth', 0.1, 0, 80); },
  caught() { tone(392, 0.22, 'sawtooth', 0.16); tone(311, 0.22, 'sawtooth', 0.16, 0.2); tone(233, 0.5, 'sawtooth', 0.16, 0.4); },
  escape() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.16, i * 0.13));
    tone(1318, 0.5, 'triangle', 0.14, 0.55);
  },
  click() { tone(660, 0.05, 'sine', 0.1); },
  stage() { tone(440, 0.1, 'triangle', 0.12); tone(587, 0.16, 'triangle', 0.12, 0.09); },
};

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }
/** Unlock audio on the first user gesture. */
export function unlockAudio() { audio(); }
