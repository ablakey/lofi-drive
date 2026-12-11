import { ARRANGEMENT, BEATS_PER_CHORD, CHORDS, INTRO_CHORDS, type Voice } from "../config";
import { mod } from "../util";
import { actx } from "./context";

export const midiHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

const ARRANGEMENT_CHORDS = ARRANGEMENT.reduce((n, s) => n + s.chords, 0);

// count is the number of chord changes since the start.
export function voicesAt(count: number): readonly Voice[] {
  let pos = count % ARRANGEMENT_CHORDS;
  for (const s of ARRANGEMENT) {
    if (pos < s.chords) return s.voices;
    pos -= s.chords;
  }
  return [];
}

// The progression restarts on its first chord each time the pad comes in.
export const chordAt = (count: number) => mod((count % ARRANGEMENT_CHORDS) - INTRO_CHORDS, CHORDS.length);

// chordCount/chordBeat track the scheduler (ahead of real time); nowCount is what's audible.
export let chordCount = 0;
export let chordBeat = 0;
let nowCount = 0;
const chordChanges: { t: number; count: number }[] = [];

export function chordOnBeat(t: number) {
  if (chordBeat === BEATS_PER_CHORD) {
    chordBeat = 0;
    chordCount++;
    chordChanges.push({ t, count: chordCount });
  }
  chordBeat++;
}

export function currentChordCount() {
  if (!actx) return 0;
  while (chordChanges.length && chordChanges[0].t <= actx.currentTime) nowCount = chordChanges.shift()!.count;
  return nowCount;
}

export const currentChord = () => chordAt(currentChordCount());
