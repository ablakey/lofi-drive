import { VOICE_VOLUME, type Voice } from "../config";

export let actx: AudioContext | null = null;
let noiseBuf: AudioBuffer | null = null;
const voiceBuses = new Map<Voice, GainNode>();

// Every voice plays through its own gain, set from VOICE_VOLUME.
export function voiceOut(ctx: AudioContext, voice: Voice) {
  let bus = voiceBuses.get(voice);
  if (!bus) {
    bus = ctx.createGain();
    bus.gain.value = VOICE_VOLUME[voice];
    bus.connect(ctx.destination);
    voiceBuses.set(voice, bus);
  }
  return bus;
}

// Browsers only allow audio after a user gesture, so this is called from the start button.
export function audio() {
  try {
    if (!actx) {
      const AC =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      actx = new AC();
      noiseBuf = actx.createBuffer(1, actx.sampleRate, actx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (actx.state === "suspended") void actx.resume();
  } catch {
    return null;
  }
  return actx;
}

export function noiseHit(
  ctx: AudioContext,
  t: number,
  dur: number,
  type: BiquadFilterType,
  freq: number,
  q: number,
  peak: number,
  out: AudioNode,
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(1e-4, t);
  g.gain.linearRampToValueAtTime(peak, t + 4e-3);
  g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.02);
}

export function tone(
  ctx: AudioContext,
  t: number,
  type: OscillatorType,
  f0: number,
  f1: number,
  dur: number,
  peak: number,
  out: AudioNode,
) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(peak, t);
  g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}
