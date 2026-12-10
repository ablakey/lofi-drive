import { midiHz } from "./chords";

// [eighth within chord (0-15), index into chord notes, length in eighths]; placeholder melody
export const LEAD_PHRASE: [number, number, number][] = [
  [0, 4, 2],
  [2, 3, 1],
  [3, 2, 1],
  [4, 3, 2],
  [6, 4, 2],
  [8, 3, 1],
  [9, 2, 1],
  [10, 1, 2],
  [12, 2, 2],
  [14, 3, 2],
];

export type LeadVoice = ReturnType<typeof leadStart>;

// Warm, simple lead: square + triangle at one pitch, soft lowpass, a little room and echo.
export function leadStart(ctx: AudioContext) {
  const bus = ctx.createGain();
  bus.gain.value = 0.22;
  bus.connect(ctx.destination);
  const echo = ctx.createDelay(1);
  echo.delayTime.value = 0.45;
  const fb = ctx.createGain();
  fb.gain.value = 0.2;
  const echoTone = ctx.createBiquadFilter();
  echoTone.type = "lowpass";
  echoTone.frequency.value = 1200;
  const echoSend = ctx.createGain();
  echoSend.gain.value = 0.15;
  bus.connect(echoSend).connect(echo).connect(echoTone);
  echoTone.connect(fb).connect(echo);
  echoTone.connect(ctx.destination);
  const rl = ctx.sampleRate * 1.4;
  const ir = ctx.createBuffer(2, rl, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < rl; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / rl, 4);
  }
  const verb = ctx.createConvolver();
  verb.buffer = ir;
  const verbSend = ctx.createGain();
  verbSend.gain.value = 0.15;
  bus.connect(verbSend).connect(verb).connect(ctx.destination);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 900;
  lp.Q.value = 0.5;
  const amp = ctx.createGain();
  amp.gain.value = 0;
  lp.connect(amp).connect(bus);
  const vib = ctx.createOscillator();
  vib.frequency.value = 4.5;
  const vibAmt = ctx.createGain();
  vibAmt.gain.value = 0;
  vib.connect(vibAmt);
  const voices = (
    [
      ["square", 0.3],
      ["triangle", 0.7],
    ] as const
  ).map(([type, level]) => {
    const o = ctx.createOscillator();
    o.type = type;
    vibAmt.connect(o.detune);
    const g = ctx.createGain();
    g.gain.value = level;
    o.connect(g).connect(lp);
    return o;
  });
  for (const o of [vib, ...voices]) o.start();
  return {
    note(t: number, midi: number, dur: number, beat: number) {
      // dotted-eighth echo locked to the current tempo
      echo.delayTime.setTargetAtTime(beat * 0.75, t, 0.3);
      const hz = midiHz(midi);
      const end = t + dur;
      voices.forEach((o) => o.frequency.setTargetAtTime(hz, t, 0.01));
      amp.gain.setTargetAtTime(0.7, t, 0.03);
      amp.gain.setTargetAtTime(0, end, 0.1);
      lp.frequency.setTargetAtTime(1200, t, 0.03);
      lp.frequency.setTargetAtTime(900, t + 0.1, 0.3);
      vibAmt.gain.setTargetAtTime(0, t, 0.02);
      vibAmt.gain.setTargetAtTime(4, t + 0.35, 0.3);
    },
  };
}
