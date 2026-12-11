# Lofi Drive

A low-poly car driving through an endless night-time parking lot, with a lofi soundtrack that reacts to how you drive. It's a TypeScript + [three.js](https://threejs.org) (r128) project built with [Vite](https://vite.dev); the source is in [src/](src/).

## Running

```sh
npm install
npm run dev       # dev server with hot reload
npm run build     # typecheck and build to dist/
npm run preview   # serve the built dist/
```

Google Fonts load from a CDN, so the page needs a network connection. Press START DRIVE to begin; the car and music start together.

## Layout

- `src/main.ts`: frame loop, start screen, car motion
- `src/scene.ts`: renderer, camera, global lights
- `src/view.ts`: first-person/chase camera, drag-to-look
- `src/toggles.ts`: debug mode and the pad, static, bass, melody and twinkle buttons
- `src/car/`: car body and cockpit models
- `src/world/`: road, fields, forest, farms, sky, chunked world streaming
- `src/config.ts`: the song: tempo, chords, melody and the arrangement timeline
- `src/audio/`: Web Audio synths, chord clock, beat scheduler

## Controls

| Action      | Keyboard | Touch   |
| ----------- | -------- | ------- |
| Bass beats  | B        | BASS    |
| Melody      | M        | MELODY  |
| Twinkle     | T        | TWINKLE |
| Static      | R        | STATIC  |
| Debug mode  | D        |         |
| Pad         | P        | PAD     |
| View        | V        |         |
| Look around | Drag     | Drag    |

## Music

Everything is synthesized live with the Web Audio API. [src/config.ts](src/config.ts) defines the tempo, chords, melody and the `ARRANGEMENT` timeline, a looping list of sections that each hold a list of chords (one per chord change) and say which voices play during them.

- **Pad**: The song is 2 chords of radio static, then 10 chords of pad alone (one pass through the progression), then 10 chords of pad plus melody, then 10 chords of pad, melody and twinkle (a high bell arpeggio, 16 notes per chord), and it repeats. Each pad chord has a street lamp standing just past where it begins, so lamps appear ahead of the sound. Debug mode ignores this timeline; the PAD button toggles the pad and shows the current chord name.
- **Beat**: A kick and a bass pulse on the chord's root note (BASS toggles it) and a lead melody (MELODY toggles it) are available in debug mode only for now. The car drives at a fixed speed, one chord per lamp spacing.

The progression is the `CHORDS` array in [src/config.ts](src/config.ts). Each entry is a chord name plus five MIDI notes, lowest first:

| Chord | Notes           |
| ----- | --------------- |
| G     | G2 G3 D4 G4 B4  |
| Gmaj7 | G2 G3 D4 F#4 B4 |
| G7    | G2 G3 D4 F4 B4  |
| C     | C3 G3 C4 E4 C5  |
| Cm    | C3 G3 C4 Eb4 C5 |
| G     | G2 G3 B3 D4 D5  |
| Em7   | E2 G3 B3 E4 D5  |
| A7    | A2 A3 E4 G4 C#5 |
| Am7   | A2 A3 E4 G4 C5  |
| D7    | D3 A3 D4 F#4 C5 |

The pad plays all five notes and the bass plays the first (lowest) note.
