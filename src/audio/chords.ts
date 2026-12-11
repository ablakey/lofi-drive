import { ARRANGEMENT, BEATS_PER_CHORD, CHORDS, type Voice } from "../config";
import { actx } from "./context";

export const midiHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

const SEQUENCE = ARRANGEMENT.flatMap((s) => s.chords.map((chord) => ({ chord, voices: s.voices })));

// count is the number of chord changes since the start.
export const voicesAt = (count: number): readonly Voice[] => SEQUENCE[count % SEQUENCE.length].voices;

// A rest falls back to the first chord so debug mode still has notes to play.
export function chordAt(count: number) {
  const { chord } = SEQUENCE[count % SEQUENCE.length];
  return chord.notes.length ? chord : CHORDS[0];
}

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
