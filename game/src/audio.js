// audio.js — every sound in the game is synthesized with WebAudio: no audio
// files, no network, nothing to download. The storm is looped filtered
// noise; the rest are short blips and chimes. Audio starts only after the
// first user gesture, as browsers require.

let ctx = null;
let stormNodes = null;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function blip(freq, dur, type, gain, when = 0) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** Start the storm bed: low filtered noise, swelled slowly. Call once. */
export function startStorm() {
  const ac = ensure();
  if (!ac || stormNodes) return;
  const len = ac.sampleRate * 2;
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const g = ac.createGain();
  g.gain.value = 0.0;
  g.gain.linearRampToValueAtTime(0.045, ac.currentTime + 4);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start();
  stormNodes = { src, g };
  // A slow swell, like wind gusts: the gain breathes on a timer the caller owns.
  setInterval(() => {
    if (!stormNodes) return;
    const target = 0.03 + Math.random() * 0.035;
    stormNodes.g.gain.linearRampToValueAtTime(target, ac.currentTime + 2.5);
  }, 3000);
}

export function playSound(name) {
  const ac = ensure();
  if (!ac) return;
  if (ac.state === 'suspended') void ac.resume();
  switch (name) {
    case 'click': blip(660, 0.07, 'triangle', 0.12); break;
    case 'talk': blip(520, 0.09, 'sine', 0.1); blip(780, 0.09, 'sine', 0.08, 0.09); break;
    case 'open': blip(180, 0.16, 'square', 0.06); blip(320, 0.2, 'triangle', 0.1, 0.1); break;
    case 'locked': blip(140, 0.12, 'square', 0.08); blip(110, 0.14, 'square', 0.08, 0.12); break;
    case 'fit': blip(440, 0.1, 'triangle', 0.1); blip(587, 0.12, 'triangle', 0.1, 0.1); break;
    case 'light':
      blip(523, 0.12, 'triangle', 0.12);
      blip(659, 0.12, 'triangle', 0.12, 0.11);
      blip(784, 0.3, 'triangle', 0.14, 0.22);
      blip(1047, 0.4, 'sine', 0.1, 0.33);
      break;
    case 'step': blip(220 + Math.random() * 40, 0.05, 'sine', 0.04); break;
    default: break;
  }
}
