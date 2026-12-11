import type { Chord } from "../config";
import { currentChord, midiHz } from "./chords";
import { actx, voiceOut } from "./context";

export type PadVoice = NonNullable<ReturnType<typeof padStart>>;

export function padStart() {
  const ctx = actx;
  if (!ctx || ctx.state !== "running") return null;
  const t = ctx.currentTime;
  const out = ctx.createGain();
  out.gain.setValueAtTime(1e-4, t);
  out.gain.linearRampToValueAtTime(0.5, t + 2);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 950;
  lp.Q.value = 0.4;
  lp.connect(out).connect(voiceOut(ctx, "pad"));
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.17;
  const sweep = ctx.createGain();
  sweep.gain.value = 260;
  lfo.connect(sweep).connect(lp.frequency);
  lfo.start(t);
  let current = currentChord();
  const oscs: OscillatorNode[] = [];
  current.notes.forEach((m, i) => {
    for (const cents of [-7, 7]) {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = midiHz(m);
      o.detune.value = cents + (Math.random() - 0.5) * 4;
      const g = ctx.createGain();
      g.gain.value = i === 0 ? 0.05 : 0.032;
      o.connect(g).connect(lp);
      o.start(t);
      oscs.push(o);
    }
  });
  return {
    retune(chord: Chord) {
      if (chord === current) return;
      current = chord;
      const now = ctx.currentTime;
      oscs.forEach((o, n) => o.frequency.setTargetAtTime(midiHz(chord.notes[n >> 1]), now, 0.05));
    },
    stop() {
      const end = ctx.currentTime;
      out.gain.cancelScheduledValues(end);
      out.gain.setValueAtTime(out.gain.value, end);
      out.gain.linearRampToValueAtTime(1e-4, end + 1.2);
      oscs.forEach((o) => o.stop(end + 1.3));
      lfo.stop(end + 1.3);
    },
  };
}
