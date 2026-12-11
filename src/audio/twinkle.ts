import { tone, voiceOut } from "./context";

const PAN_WIDTH = 0.35;

// A small bell: a pure tone plus a short inharmonic partial. spread is -1 (lowest note) to 1 (highest), mapped left to right.
export function twinkleNote(ctx: AudioContext, t: number, hz: number, v: number, spread: number) {
  const pan = ctx.createStereoPanner();
  pan.pan.value = PAN_WIDTH * spread;
  pan.connect(voiceOut(ctx, "twinkle"));
  tone(ctx, t, "sine", hz, hz, 1.2, 0.07 * v, pan);
  tone(ctx, t, "sine", hz * 2.76, hz * 2.76, 0.3, 0.02 * v, pan);
}
