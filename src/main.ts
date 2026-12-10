import "./style.css";
import { updateBeat } from "./audio/beat";
import { CHORDS, currentChord } from "./audio/chords";
import { debugOn } from "./audio/debugLog";
import { updateVoices } from "./audio/voices";
import { car, cockpit } from "./car/car";
import { TOP_SPEED, WHEELBASE } from "./constants";
import { drawDebug } from "./debugView";
import { camera, renderer, scene } from "./scene";
import { lightsOn } from "./toggles";
import { clamp } from "./util";
import { step, vehicle } from "./vehicle";
import { firstPerson, updateCamera } from "./view";
import { followWorld } from "./world/world";

const chordEl = document.getElementById("chord")!;
let shownChord = -1;
let sway = 0;

function updateCockpit(dt: number) {
  const { speed, steer } = vehicle;
  const sp = clamp(Math.abs(speed) / TOP_SPEED, 0, 1);
  cockpit.wheel.rotation.z = steer * 4;
  cockpit.speedo.rotation.z = 2.36 - sp * 4.71;
  const rpm = Math.abs(speed) < 0.3 ? 0.12 : 0.2 + 0.6 * ((sp * 3.5) % 1);
  cockpit.tach.rotation.z += (2.36 - rpm * 4.71 - cockpit.tach.rotation.z) * Math.min(1, dt * 6);
  const lateral = (speed * speed * Math.tan(steer)) / WHEELBASE;
  sway += (clamp(lateral * 0.05, -0.6, 0.6) - sway) * Math.min(1, dt * 3);
  cockpit.freshener.rotation.x = -sway;
}

let last = performance.now();
function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1e3);
  last = now;
  step(dt);
  updateBeat(vehicle.speed);
  const chord = currentChord();
  updateVoices(lightsOn, chord);
  if (chord !== shownChord) {
    shownChord = chord;
    chordEl.textContent = CHORDS[chord].name;
    cockpit.setRadio(`88.1 ${CHORDS[chord].name}`);
  }
  if (firstPerson) updateCockpit(dt);
  if (debugOn) drawDebug();
  updateCamera(dt);
  followWorld(car.position, camera.position);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
