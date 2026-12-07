// The Last Light of Marrow Bay — sound. Tiny WebAudio synth effects, no files:
// a click, a pickup blip, a success chime, a purr and a win arpeggio.

let context = null;

function audio() {
  if (!context) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

function tone(freq, start, duration, type = 'sine', volume = 0.12) {
  const ctx = audio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + duration);
}

/** Play one named effect. Safe to call before any user gesture: it no-ops. */
export function playSound(name) {
  switch (name) {
    case 'click':
      tone(520, 0, 0.07, 'triangle', 0.08);
      break;
    case 'pickup':
      tone(660, 0, 0.09, 'sine', 0.12);
      tone(880, 0.07, 0.12, 'sine', 0.12);
      break;
    case 'success':
      tone(523, 0, 0.12, 'sine', 0.12);
      tone(659, 0.1, 0.12, 'sine', 0.12);
      tone(784, 0.2, 0.22, 'sine', 0.14);
      break;
    case 'purr':
      tone(180, 0, 0.18, 'sawtooth', 0.03);
      tone(160, 0.16, 0.18, 'sawtooth', 0.03);
      tone(180, 0.32, 0.18, 'sawtooth', 0.03);
      break;
    case 'win':
      [523, 659, 784, 1047].forEach((freq, i) => tone(freq, i * 0.14, 0.3, 'sine', 0.13));
      break;
    default:
      break;
  }
}
