// The song: tempo, harmony, melody and which voices play when.

export const BPM = 100;
// One "beat" is a quarter note; 8 beats is two bars of 4/4.
export const BEATS_PER_CHORD = 8;

export type Chord = { name: string; notes: number[] };

// MIDI notes, bass first.
export const CHORDS: Chord[] = [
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

// [eighth within chord (0-15), index into chord notes]; played two octaves up.
// Up-and-down arpeggio over the chord's three upper notes, low-mid-high-mid four times, on every eighth.
// It ends on the mid note, so the next chord's low note follows by step.
export const TWINKLE_PHRASE: [number, number][] = [
  [0, 2],
  [1, 3],
  [2, 4],
  [3, 3],
  [4, 2],
  [5, 3],
  [6, 4],
  [7, 3],
  [8, 2],
  [9, 3],
  [10, 4],
  [11, 3],
  [12, 2],
  [13, 3],
  [14, 4],
  [15, 3],
];

// pad: chord bed (PAD button). kick/bass: on/off-beat low end (BASS button). lead: melody (MELODY button).
// twinkle: high bell arpeggio (TWINKLE button).
// static: radio noise (STATIC button). Voices follow the sections that list them; in debug mode the buttons decide instead.
export type Voice = "pad" | "kick" | "bass" | "lead" | "twinkle" | "static";

// Master volume per voice, as a multiplier on its built-in level.
export const VOICE_VOLUME: Record<Voice, number> = {
  pad: 1,
  kick: 1,
  bass: 1,
  lead: 1,
  twinkle: 1,
  static: 1,
};

// Each section is a list of chords, one per chord change, and the whole arrangement loops.
// A rest has no notes. A streetlight stands at every chord change where the pad plays, so lamps appear ahead of the sound.
const REST: Chord = { name: "", notes: [] };

export const ARRANGEMENT: { chords: Chord[]; voices: Voice[] }[] = [
  // radio static before the pad
  { chords: [REST, REST], voices: ["static"] },
  // pad alone for the first two chords of the progression
  { chords: CHORDS.slice(0, 2), voices: ["pad"] },
  // the other eight chords add the kick and bass
  { chords: CHORDS.slice(2), voices: ["pad", "kick", "bass"] },
  // pad plus melody, a second pass through the progression
  { chords: CHORDS, voices: ["pad", "lead", "kick", "bass"] },
  // pad, melody and twinkle
  { chords: CHORDS, voices: ["pad", "lead", "kick", "bass", "twinkle"] },
];
