import { actx } from "./context";
import { dbg } from "./debugLog";

// MIDI notes, bass first
export const CHORDS = [
  { name: "G", notes: [43, 55, 62, 67, 71] }, // G2 G3 D4 G4 B4
  { name: "Gmaj7", notes: [43, 55, 62, 66, 71] }, // G2 G3 D4 F#4 B4
  { name: "G7", notes: [43, 55, 62, 65, 71] }, // G2 G3 D4 F4 B4
  { name: "C", notes: [48, 55, 60, 64, 72] }, // C3 G3 C4 E4 C5
  { name: "Cm", notes: [48, 55, 60, 63, 72] }, // C3 G3 C4 Eb4 C5
  { name: "G", notes: [43, 55, 59, 62, 74] }, // G2 G3 B3 D4 D5
  { name: "Em7", notes: [40, 55, 59, 64, 74] }, // E2 G3 B3 E4 D5
  { name: "A7", notes: [45, 57, 64, 67, 73] }, // A2 A3 E4 G4 C#5
  { name: "Am7", notes: [45, 57, 64, 67, 72] }, // A2 A3 E4 G4 C5
  { name: "D7", notes: [50, 57, 62, 66, 72] }, // D3 A3 D4 F#4 C5
];
export const BEATS_PER_CHORD = 8;

export const midiHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

const NOTE_NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
export const noteName = (m: number) => NOTE_NAMES[m % 12] + (Math.floor(m / 12) - 1);

// chordIdx/chordBeat track the scheduler (ahead of real time); chordNow is what's audible.
export let chordIdx = 0;
export let chordBeat = 0;
export let chordNow = 0;
const chordChanges: { t: number; idx: number }[] = [];

export function chordOnBeat(t: number) {
  if (chordBeat === BEATS_PER_CHORD) {
    chordBeat = 0;
    chordIdx = (chordIdx + 1) % CHORDS.length;
    chordChanges.push({ t, idx: chordIdx });
    dbg("chord", t, 0, CHORDS[chordIdx].name);
  }
  chordBeat++;
}

export function currentChord() {
  if (!actx) return 0;
  while (chordChanges.length && chordChanges[0].t <= actx.currentTime) chordNow = chordChanges.shift()!.idx;
  return chordNow;
}
