import { voiceOut } from "./context";

export type StaticVoice = ReturnType<typeof staticStart>;

// Looped muffled snow with baked-in sparse clicks; the voice is just its texture.
export function staticStart(ctx: AudioContext) {
  const len = ctx.sampleRate * 7;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let lp = 0;
  let click = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    lp += (w - lp) * 0.35;
    if (Math.random() < 1.2e-4) click = (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.6);
    d[i] = lp * 0.9 + click;
    click *= 0.8;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 180;
  const muffle = ctx.createBiquadFilter();
  muffle.type = "lowpass";
  muffle.frequency.value = 2200;
  muffle.Q.value = 0.5;
  const snow = ctx.createGain();
  snow.gain.value = 0.8;
  const out = ctx.createGain();
  out.gain.value = 0;
  src.connect(hp).connect(muffle).connect(snow).connect(out).connect(voiceOut(ctx, "static"));
  // slow shimmer so the snow breathes
  for (const [hz, depth] of [
    [0.13, 0.15],
    [0.7, 0.08],
  ]) {
    const lfo = ctx.createOscillator();
    lfo.frequency.value = hz;
    const amt = ctx.createGain();
    amt.gain.value = depth;
    lfo.connect(amt).connect(snow.gain);
    lfo.start();
  }
  src.start();
  return {
    setOn(on: boolean) {
      out.gain.setTargetAtTime(on ? 0.09 : 0, ctx.currentTime, 0.3);
    },
  };
}
