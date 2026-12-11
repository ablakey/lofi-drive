import { noiseHit, tone, voiceOut } from "./context";

export function subKick(c: AudioContext, t: number, v: number) {
  const out = voiceOut(c, "kick");
  tone(c, t, "sine", 100, 36, 0.34, 0.85 * v, out);
  noiseHit(c, t, 0.02, "lowpass", 700, 0.7, 0.12 * v, out);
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
  f.connect(g).connect(voiceOut(c, "bass"));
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
