// The song: tempo, harmony, melody and which voices play when.

export const BPM = 100;
// One "beat" is a quarter note; 8 beats is two bars of 4/4.
export const BEATS_PER_CHORD = 8;

// MIDI notes, bass first. The progression loops.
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

// pad: chord bed (PAD button). kick/bass: on/off-beat low end (BASS button). lead: melody (MELODY button).
// static: radio noise (STATIC button). Voices follow the sections that list them; in debug mode the buttons decide instead.
export type Voice = "pad" | "kick" | "bass" | "lead" | "static";

// Each section lasts `chords` chord changes. The whole arrangement loops, independent of the progression's length.
// A streetlight stands at every chord change where the pad plays, so lamps appear ahead of the sound.
export const INTRO_CHORDS = 2;
export const ARRANGEMENT: { chords: number; voices: Voice[] }[] = [
  // radio static before the pad
  { chords: INTRO_CHORDS, voices: ["static"] },
  // pad alone, one pass through the progression
  { chords: CHORDS.length, voices: ["pad"] },
  // pad plus melody, a second pass through the progression
  { chords: CHORDS.length, voices: ["pad", "lead"] },
];
