import { BPM, CHORDS, LEAD_PHRASE } from "../config";
import { chordAt, chordBeat, chordCount, chordOnBeat, midiHz, voicesAt } from "./chords";
import { actx } from "./context";
import { bassPulse, subKick } from "./drums";
import { leadStart, type LeadVoice } from "./lead";

const EIGHTH = 30 / BPM;
const VEL = 0.8;

let beatStep = 0;
let beatTime = 0;
let lead: LeadVoice | null = null;
export let bassOn = true;
export let melodyOn = true;

export function setBassOn(on: boolean) {
  bassOn = on;
}

export function setMelodyOn(on: boolean) {
  melodyOn = on;
}

// Schedules kick/bass/lead eighths a little ahead of the audio clock.
export function updateBeat() {
  const ctx = actx;
  if (!ctx || ctx.state !== "running") return;
  if (!lead) {
    lead = leadStart(ctx);
    beatTime = ctx.currentTime + 0.05;
  }
  if (beatTime < ctx.currentTime - 0.2) beatTime = ctx.currentTime + 0.02;
  while (beatTime < ctx.currentTime + 0.25) {
    const onBeat = beatStep % 2 === 0;
    if (onBeat) chordOnBeat(beatTime);
    const chord = CHORDS[chordAt(chordCount)];
    const voices = voicesAt(chordCount);
    if (bassOn && onBeat && voices.includes("kick")) subKick(ctx, beatTime, VEL);
    if (bassOn && !onBeat && voices.includes("bass")) {
      bassPulse(ctx, beatTime, midiHz(chord.notes[0]), EIGHTH * 0.85, VEL);
    }
    const pos = (chordBeat - 1) * 2 + (beatStep % 2);
    const ph = LEAD_PHRASE.find((p) => p[0] === pos);
    if (ph && melodyOn && voices.includes("lead")) {
      lead.note(beatTime, chord.notes[ph[1]], ph[2] * EIGHTH * 0.95, EIGHTH * 2);
    }
    beatStep = (beatStep + 1) % 8;
    beatTime += EIGHTH;
  }
}
