import "./style.css";
import { updateBeat } from "./audio/beat";
import { currentChord } from "./audio/chords";
import { actx, audio } from "./audio/context";
import { updateVoices } from "./audio/voices";
import { car, cockpit, spinners } from "./car/car";
import { CHORDS } from "./config";
import { TOP_SPEED } from "./constants";
import { camera, renderer, scene } from "./scene";
import { lightsOn } from "./toggles";
import { updateCamera } from "./view";
import { followWorld, updateChunks } from "./world/world";

const chordEl = document.getElementById("chord")!;
const splash = document.getElementById("splash")!;
document.getElementById("btn-start")!.addEventListener("click", () => {
  audio();
  splash.hidden = true;
});
let shownChord = -1;

cockpit.speedo.rotation.z = 2.36 - 4.71;
cockpit.tach.rotation.z = 2.36 - 0.5 * 4.71;

function drive(dt: number) {
  car.position.x += TOP_SPEED * dt;
  const spin = (TOP_SPEED / 0.42) * dt;
  spinners.forEach((s) => (s.rotation.z -= spin));
}

let last = performance.now();
function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1e3);
  last = now;
  // Hold the car until audio runs so the first chord starts beside the first lamp.
  if (actx?.state === "running") drive(dt);
  updateChunks(car.position.x);
  updateBeat();
  const chord = currentChord();
  updateVoices(lightsOn);
  if (chord !== shownChord) {
    shownChord = chord;
    chordEl.textContent = CHORDS[chord].name;
    cockpit.setRadio(`88.1 ${CHORDS[chord].name}`);
  }
  updateCamera(dt);
  followWorld(car.position, camera.position);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
