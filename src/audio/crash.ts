import { clamp } from "../util";
import { actx, noiseHit, tone } from "./context";
import { cowbell, cymbal, hatClosed, hatOpen, kick, ride, rim, snare, tom } from "./drums";

let lastCrash = 0;

// kind: 1 = pole/tree, 2 = fence, anything else = generic thump.
export function crash(impact: number, kind: number) {
  const now = performance.now();
  if (now - lastCrash < 140) return;
  const ctx = actx;
  if (!ctx || ctx.state !== "running") return;
  lastCrash = now;
  const v = clamp(impact / 12, 0.12, 1);
  const t = ctx.currentTime + 5e-3;
  const j = () => 0.85 + Math.random() * 0.3;
  const pick = Math.floor(Math.random() * 6);
  if (kind === 0) {
    if (pick === 0 || pick === 5) {
      tone(ctx, t, "sine", 150 * j(), 42, 0.22, 0.7 * v);
      noiseHit(ctx, t, 0.3, "bandpass", 700 * j(), 0.7, 0.55 * v);
      noiseHit(ctx, t, 0.12, "highpass", 3500, 0.7, 0.22 * v);
      for (let n = 1; n <= 3; n++) {
        noiseHit(ctx, t + n * 0.045 * j(), 0.07, "bandpass", 1800 + Math.random() * 2200, 2, 0.16 * v);
      }
      if (v > 0.5) tone(ctx, t + 0.02, "triangle", 420 * j(), 300, 0.25, 0.08 * v);
    } else if (pick === 1) {
      kick(ctx, t, v);
      cymbal(ctx, t, v);
    } else if (pick === 2) {
      snare(ctx, t, v);
      hatClosed(ctx, t, v);
    } else if (pick === 3) {
      [240, 190, 140].forEach((hz, n) => tom(ctx, t + n * 0.07, hz * j(), v));
      hatClosed(ctx, t, v);
    } else {
      kick(ctx, t, v);
      hatOpen(ctx, t, v);
    }
  } else if (kind === 1) {
    if (pick < 3) {
      tone(ctx, t, "sine", 110, 55, 0.2, 0.55 * v);
      noiseHit(ctx, t, 0.08, "highpass", 2500, 0.7, 0.25 * v);
      tone(ctx, t, "triangle", 330 * j(), 322, 0.9, 0.2 * v);
      tone(ctx, t, "triangle", 497 * j(), 490, 0.7, 0.12 * v);
    } else if (pick === 3) {
      cowbell(ctx, t, v);
    } else if (pick === 4) {
      ride(ctx, t, v);
      tom(ctx, t, 110, v * 0.8);
    } else {
      rim(ctx, t, v);
      cowbell(ctx, t + 0.09, v * 0.8);
    }
  } else {
    if (pick < 3) {
      tone(ctx, t, "sine", 120, 60, 0.12, 0.35 * v);
      for (let n = 0; n < 6; n++) {
        noiseHit(ctx, t + n * 0.04 * j(), 0.06, "bandpass", 1500 + Math.random() * 3e3, 3, 0.2 * v);
      }
      tone(ctx, t + 0.03, "square", 1200 * j(), 1100, 0.18, 0.05 * v);
    } else if (pick === 3) {
      for (let n = 0; n < 5; n++) hatClosed(ctx, t + n * 0.045 * j(), v * (n % 2 ? 0.6 : 1));
    } else if (pick === 4) {
      rim(ctx, t, v);
      snare(ctx, t + 0.08, v * 0.7);
    } else {
      hatOpen(ctx, t, v);
      rim(ctx, t + 0.1, v * 0.8);
    }
  }
}
