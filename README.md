# Lofi Drive

A low-poly car driving through an endless night-time parking lot, with a lofi soundtrack that reacts to how you drive. It's a TypeScript + [three.js](https://threejs.org) (r128) project built with [Vite](https://vite.dev); the source is in [src/](src/).

## Running

```sh
npm install
npm run dev       # dev server with hot reload
npm run build     # typecheck and build to dist/
npm run preview   # serve the built dist/
```

Google Fonts load from a CDN, so the page needs a network connection. Audio starts after the first click or tap.

## Layout

- `src/main.ts`: frame loop
- `src/scene.ts`: renderer, camera, global lights
- `src/vehicle.ts`: driving physics and collisions
- `src/view.ts`: first-person/chase camera, FOV, drag-to-look
- `src/controls.ts`, `src/toggles.ts`: keyboard/touch input, lights and static buttons
- `src/debugView.ts`: music timeline overlay
- `src/car/`: car body and cockpit models
- `src/world/`: road, fields, forest, farms, sky, chunked world streaming
- `src/audio/`: Web Audio synths, chords, beat scheduler, crash sounds

## Controls

| Action        | Keyboard           | Touch       |
| ------------- | ------------------ | ----------- |
| Accelerate    | W / Up             | GAS         |
| Brake/reverse | S / Down           | BRAKE       |
| Steer         | A, D / Left, Right | LEFT, RIGHT |
| Horn          | Space              | HORN        |
| Lights        | L                  | LIGHTS      |
| Look around   | Drag               | Drag        |

## Music

Everything is synthesized live with the Web Audio API.

- **Lights pad**: While the headlights are on, a detuned sawtooth pad plays a looping 10-chord progression (6 seconds per chord). The LIGHTS button shows the current chord name.
- **Beat**: Driving forward plays a kick and a bass pulse on the chord's root note. The tempo goes from 58 to 92 BPM as you speed up. Reversing switches to a hi-hat pattern.
- **Horn**: A trumpet-like synth that plays the next note of an up-and-down arpeggio over the current chord.

The progression is the `CHORDS` array in [src/audio/chords.ts](src/audio/chords.ts). Each entry is a chord name plus five MIDI notes, lowest first:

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

The pad plays all five notes, the bass plays the first (lowest) note, and the horn arpeggiates the upper four notes one octave higher.
