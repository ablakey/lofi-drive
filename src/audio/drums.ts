import { noiseHit, tone } from "./context";

const METAL = [263, 400, 421, 474, 587, 845];

function metal(ctx: AudioContext, t: number, dur: number, peak: number, hp: number, pitch = 1) {
  const f = ctx.createBiquadFilter();
  f.type = "highpass";
  f.frequency.value = hp;
  const g = ctx.createGain();
  g.gain.setValueAtTime(peak, t);
  g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
  f.connect(g).connect(ctx.destination);
  for (const hz of METAL) {
    const o = ctx.createOscillator();
    o.type = "square";
    o.frequency.value = hz * pitch;
    o.connect(f);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
}

export const hatClosed = (c: AudioContext, t: number, v: number) => metal(c, t, 0.05, 0.1 * v, 7500);

export const hatOpen = (c: AudioContext, t: number, v: number) => metal(c, t, 0.38, 0.1 * v, 7e3);

export function cymbal(c: AudioContext, t: number, v: number) {
  metal(c, t, 1.1, 0.12 * v, 5e3, 1.15);
  noiseHit(c, t, 1, "highpass", 5500, 0.6, 0.22 * v);
}

export function kick(c: AudioContext, t: number, v: number) {
  tone(c, t, "sine", 130, 38, 0.26, 0.9 * v);
  noiseHit(c, t, 0.02, "lowpass", 1500, 0.7, 0.3 * v);
}

export function snare(c: AudioContext, t: number, v: number) {
  tone(c, t, "triangle", 230, 120, 0.12, 0.4 * v);
  noiseHit(c, t, 0.2, "bandpass", 1900, 0.9, 0.5 * v);
  noiseHit(c, t, 0.1, "highpass", 4e3, 0.7, 0.2 * v);
}

export function tom(c: AudioContext, t: number, hz: number, v: number) {
  tone(c, t, "sine", hz * 1.5, hz * 0.6, 0.3, 0.65 * v);
  noiseHit(c, t, 0.02, "bandpass", 1200, 1, 0.15 * v);
}

export function rim(c: AudioContext, t: number, v: number) {
  tone(c, t, "square", 1750, 1500, 0.04, 0.12 * v);
  noiseHit(c, t, 0.05, "bandpass", 2600, 2, 0.3 * v);
}

export function cowbell(c: AudioContext, t: number, v: number) {
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = 1500;
  f.Q.value = 0.8;
  const g = c.createGain();
  g.gain.setValueAtTime(0.18 * v, t);
  g.gain.exponentialRampToValueAtTime(1e-4, t + 0.35);
  f.connect(g).connect(c.destination);
  for (const hz of [560, 845]) {
    const o = c.createOscillator();
    o.type = "square";
    o.frequency.value = hz;
    o.connect(f);
    o.start(t);
    o.stop(t + 0.37);
  }
}

export function ride(c: AudioContext, t: number, v: number) {
  metal(c, t, 0.9, 0.06 * v, 6e3, 0.8);
  tone(c, t, "triangle", 2400, 2380, 0.6, 0.06 * v);
}

export function subKick(c: AudioContext, t: number, v: number) {
  tone(c, t, "sine", 100, 36, 0.34, 0.85 * v);
  noiseHit(c, t, 0.02, "lowpass", 700, 0.7, 0.12 * v);
}

export function bassPulse(c: AudioContext, t: number, hz: number, dur: number, v: number) {
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.Q.value = 5;
  f.frequency.setValueAtTime(900, t);
  f.frequency.exponentialRampToValueAtTime(220, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(1e-4, t);
  g.gain.linearRampToValueAtTime(0.36 * v, t + 0.01);
  g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
  f.connect(g).connect(c.destination);
  for (const [type, level] of [
    ["sawtooth", 0.6],
    ["sine", 0.8],
  ] as const) {
    const o = c.createOscillator();
    o.type = type;
    o.frequency.value = hz;
    const lv = c.createGain();
    lv.gain.value = level;
    o.connect(lv).connect(f);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
}
