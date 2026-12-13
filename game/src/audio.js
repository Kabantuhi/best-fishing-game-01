// Synthesised WebAudio sound: cast whoosh, bobber plip, bite alarm,
// reel clicks, splash, catch chime, market coins. No audio assets.

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ac() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, slideTo = null, delay = 0) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, vol = 0.1, delay = 0, lowpass = 1200) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + delay;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const filter = a.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = a.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(a.destination);
  src.start(t);
}

export const sfx = {
  cast() { noise(0.35, 0.06, 0, 2400); },
  plip() { tone(520, 0.14, 'sine', 0.1, 180); noise(0.12, 0.05, 0, 900); },
  bite() { tone(880, 0.12, 'square', 0.07); tone(880, 0.12, 'square', 0.07, null, 0.16); },
  hook() { tone(300, 0.2, 'triangle', 0.14, 620); noise(0.25, 0.09, 0, 800); },
  splash() { noise(0.4, 0.12, 0, 700); },
  snap() { tone(1400, 0.08, 'square', 0.1, 300); noise(0.2, 0.08, 0.02, 3000); },
  reelTick() { tone(1600, 0.03, 'square', 0.025); },
  catchJingle(rarity = 0) {
    const base = 523 + rarity * 60;
    [0, 4, 7, 12].forEach((semi, i) =>
      tone(base * Math.pow(2, semi / 12), 0.22, 'triangle', 0.12, null, i * 0.09));
    noise(0.5, 0.07, 0, 600);
  },
  coins() {
    [1318, 1568, 2093].forEach((f, i) => tone(f, 0.12, 'square', 0.05, null, i * 0.06));
  },
  click() { tone(700, 0.05, 'triangle', 0.06); },
  deny() { tone(200, 0.16, 'sawtooth', 0.06, 140); },
  dayEnd() { [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, null, i * 0.18)); },
};
