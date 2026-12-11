import "./style.css";
import { debugOn, sinceKick, updateBeat } from "./audio/beat";
import { chordAt, currentChordCount, voicesAt } from "./audio/chords";
import { actx, audio } from "./audio/context";
import { staticHeard, updateVoices } from "./audio/voices";
import { car, cockpit, spinners } from "./car/car";
import { CHORDS } from "./config";
import { TOP_SPEED } from "./constants";
import { camera, renderer, scene } from "./scene";
import "./toggles";
import { updateCamera } from "./view";
import { followWorld, updateChunks } from "./world/world";

const chordEl = document.getElementById("chord")!;
const splash = document.getElementById("splash")!;
document.getElementById("btn-start")!.addEventListener("click", () => {
  audio();
  splash.hidden = true;
});
let shownLabel = "";

cockpit.speedo.rotation.z = 2.36 - 0.75 * 4.71;

// Tach rests at 30% and jumps to 40% on each kick.
const TACH_REST = 0.3;
const TACH_KICK = 0.1;
const TACH_DECAY = 0.12;

function drive(dt: number) {
  car.position.x += TOP_SPEED * dt;
  const spin = (TOP_SPEED / 0.42) * dt;
  spinners.forEach((s) => (s.rotation.z -= spin));
}

// Stay hidden until styles, fonts and the first frame are ready.
const fontsReady = Promise.race([
  Promise.all([
    document.fonts.load('700 22px "Pixelify Sans"'),
    document.fonts.load('500 14px "DM Mono"'),
    document.fonts.load('400 14px "DM Mono"'),
  ]),
  new Promise((resolve) => setTimeout(resolve, 3000)),
]).catch(() => {});
let firstFrame = true;

let last = performance.now();
function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1e3);
  last = now;
  // Hold the car until audio runs so the first chord starts beside the first lamp.
  if (actx?.state === "running") drive(dt);
  updateChunks(car.position.x);
  updateBeat();
  const count = currentChordCount();
  updateVoices();
  cockpit.tach.rotation.z = 2.36 - 4.71 * (TACH_REST + TACH_KICK * Math.exp(-sinceKick() / TACH_DECAY));
  const name = debugOn || voicesAt(count).includes("pad") ? CHORDS[chordAt(count)].name : "";
  if (name !== shownLabel) {
    shownLabel = name;
    chordEl.textContent = name;
  }
  cockpit.setRadio(staticHeard, dt);
  updateCamera(dt);
  followWorld(car.position, camera.position, dt);
  renderer.render(scene, camera);
  if (firstFrame) {
    firstFrame = false;
    void fontsReady.then(() => document.body.classList.add("ready"));
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
