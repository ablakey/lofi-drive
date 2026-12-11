import { BPM, LEAD_PHRASE, TWINKLE_PHRASE, type Voice } from "../config";
import { chordAt, chordBeat, chordCount, chordOnBeat, currentChordCount, midiHz, voicesAt } from "./chords";
import { actx } from "./context";
import { bassPulse, subKick } from "./drums";
import { leadStart, type LeadVoice } from "./lead";
import { twinkleNote } from "./twinkle";

const EIGHTH = 30 / BPM;
const VEL = 0.8;

let beatStep = 0;
let beatTime = 0;
let lead: LeadVoice | null = null;
export let bassOn = true;
export let melodyOn = true;
export let twinkleOn = true;
export let debugOn = false;

export function setDebugOn(on: boolean) {
  debugOn = on;
}

// Debug mode ignores the arrangement; the buttons alone decide.
// The scheduler runs ahead of the audible chord, so it passes the chord it is scheduling.
export function voiceWanted(voice: Voice, buttonOn: boolean, count = currentChordCount()) {
  return debugOn ? buttonOn : voicesAt(count).includes(voice);
}

const kickTimes: number[] = [];
let lastKick = -Infinity;

// Seconds since the last audible kick.
export function sinceKick() {
  if (!actx) return Infinity;
  while (kickTimes.length && kickTimes[0] <= actx.currentTime) lastKick = kickTimes.shift()!;
  return actx.currentTime - lastKick;
}

const twinkleHits: { t: number; side: number }[] = [];
const lastTwinkle = [-Infinity, -Infinity];

// Seconds since the last audible twinkle note on a side: 0 is the lowest note, 1 the highest.
export function sinceTwinkle(side: number) {
  if (!actx) return Infinity;
  while (twinkleHits.length && twinkleHits[0].t <= actx.currentTime) {
    const h = twinkleHits.shift()!;
    lastTwinkle[h.side] = h.t;
  }
  return actx.currentTime - lastTwinkle[side];
}

export function setBassOn(on: boolean) {
  bassOn = on;
}

export function setMelodyOn(on: boolean) {
  melodyOn = on;
}

export function setTwinkleOn(on: boolean) {
  twinkleOn = on;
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
    const chord = chordAt(chordCount);
    if (voiceWanted("kick", bassOn, chordCount) && onBeat) {
      subKick(ctx, beatTime, VEL);
      kickTimes.push(beatTime);
    }
    if (voiceWanted("bass", bassOn, chordCount) && !onBeat) {
      bassPulse(ctx, beatTime, midiHz(chord.notes[0]), EIGHTH * 0.85, VEL);
    }
    const pos = (chordBeat - 1) * 2 + (beatStep % 2);
    const ph = LEAD_PHRASE.find((p) => p[0] === pos);
    if (ph && voiceWanted("lead", melodyOn, chordCount)) {
      lead.note(beatTime, chord.notes[ph[1]], ph[2] * EIGHTH * 0.95, EIGHTH * 2);
    }
    const tw = TWINKLE_PHRASE.find((p) => p[0] === pos);
    if (tw && voiceWanted("twinkle", twinkleOn, chordCount)) {
      twinkleNote(ctx, beatTime, midiHz(chord.notes[tw[1]] + 24), VEL, tw[1] - 3);
      if (tw[1] !== 3) twinkleHits.push({ t: beatTime, side: tw[1] === 2 ? 0 : 1 });
    }
    beatStep = (beatStep + 1) % 8;
    beatTime += EIGHTH;
  }
}
