// Sunnypatch Garden — tiny synthesized sounds (WebAudio oscillators only,
// no audio files): a plip for planting, a shimmer for watering, a chime
// for harvest and a coin arpeggio for selling. M toggles sound.
let audioCtx = null;

function ensureCtx(garden) {
  if (garden.muted) return null;
  if (!audioCtx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(ctx, freq, start, duration, type = 'sine', gain = 0.08) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ctx.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + duration + 0.02);
}

export function playSound(garden, name) {
  const ctx = ensureCtx(garden);
  if (!ctx) return;
  if (name === 'plant') {
    tone(ctx, 330, 0, 0.12, 'triangle');
    tone(ctx, 495, 0.08, 0.12, 'triangle');
  } else if (name === 'water') {
    tone(ctx, 880, 0, 0.1, 'sine', 0.05);
    tone(ctx, 660, 0.07, 0.1, 'sine', 0.05);
    tone(ctx, 990, 0.14, 0.12, 'sine', 0.05);
  } else if (name === 'harvest') {
    tone(ctx, 523, 0, 0.12, 'triangle');
    tone(ctx, 659, 0.08, 0.12, 'triangle');
    tone(ctx, 784, 0.16, 0.18, 'triangle');
  } else if (name === 'coin') {
    tone(ctx, 988, 0, 0.1, 'square', 0.04);
    tone(ctx, 1319, 0.09, 0.16, 'square', 0.04);
  } else if (name === 'day') {
    tone(ctx, 392, 0, 0.14, 'sine', 0.06);
    tone(ctx, 523, 0.12, 0.2, 'sine', 0.06);
  }
}
