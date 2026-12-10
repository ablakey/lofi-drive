import { TOP_SPEED } from "../constants";
import { clamp } from "../util";
import { CHORDS, chordBeat, chordIdx, chordOnBeat, midiHz, noteName } from "./chords";
import { actx } from "./context";
import { dbg } from "./debugLog";
import { bassPulse, hatClosed, subKick } from "./drums";
import { LEAD_PHRASE, leadStart, type LeadVoice } from "./lead";

export const BEAT_MIN_BPM = 58;
export const BEAT_MAX_BPM = 92;
const REVERSE_TOP = 7;

let beatStep = 0;
let beatTime = 0;
export let beatDir = 0;
let lead: LeadVoice | null = null;

// Schedules beats a little ahead of the audio clock; forward plays kick/bass/lead, reverse plays hats.
export function updateBeat(speed: number) {
  const ctx = actx;
  if (!ctx || ctx.state !== "running") return;
  if (!lead) lead = leadStart(ctx);
  let dir = beatDir;
  if (speed > (beatDir === 1 ? 1 : 1.5)) dir = 1;
  else if (speed < (beatDir === -1 ? -0.5 : -0.8)) dir = -1;
  else dir = 0;
  if (dir !== beatDir) {
    beatDir = dir;
    beatStep = 0;
    beatTime = ctx.currentTime + 0.05;
  }
  if (beatDir === 0) return;
  if (beatTime < ctx.currentTime - 0.2) beatTime = ctx.currentTime + 0.02;
  while (beatTime < ctx.currentTime + 0.25) {
    if (beatDir === 1) {
      const frac = clamp(speed / TOP_SPEED, 0, 1);
      const vel = 0.55 + 0.25 * frac;
      const eighth = 60 / (BEAT_MIN_BPM + frac * (BEAT_MAX_BPM - BEAT_MIN_BPM)) / 2;
      if (beatStep % 2 === 0) {
        chordOnBeat(beatTime);
        subKick(ctx, beatTime, vel);
        dbg("kick", beatTime, 0.12);
      } else {
        bassPulse(ctx, beatTime, midiHz(CHORDS[chordIdx].notes[0]), eighth * 0.85, vel);
        dbg("bass", beatTime, eighth * 0.85);
      }
      const pos = (chordBeat - 1) * 2 + (beatStep % 2);
      const ph = LEAD_PHRASE.find((p) => p[0] === pos);
      if (ph) {
        const m = CHORDS[chordIdx].notes[ph[1]];
        lead.note(beatTime, m, ph[2] * eighth * 0.95, eighth * 2);
        dbg("lead", beatTime, ph[2] * eighth * 0.95, noteName(m));
      }
      beatStep = (beatStep + 1) % 8;
      beatTime += eighth;
    } else {
      const frac = clamp(-speed / REVERSE_TOP, 0, 1);
      if (beatStep % 2 === 0) chordOnBeat(beatTime);
      hatClosed(ctx, beatTime, beatStep % 2 === 0 ? 1.1 : 0.7);
      dbg("hat", beatTime, 0.06);
      beatStep++;
      beatTime += 60 / (58 + frac * 34) / 2;
    }
  }
}
