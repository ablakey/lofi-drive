import { audio } from "./audio/context";
import { setStaticOn, staticOn } from "./audio/voices";
import { HEAD_INTENSITY, headlights } from "./car/car";

const lightsBtn = document.getElementById("btn-lights")!;
export let lightsOn = false;

function setLights(on: boolean) {
  lightsOn = on;
  headlights.forEach((l) => (l.intensity = on ? HEAD_INTENSITY : 0));
  lightsBtn.setAttribute("aria-pressed", String(on));
}
lightsBtn.addEventListener("click", () => setLights(!lightsOn));
window.addEventListener("keydown", (e) => {
  if (e.code !== "KeyL" || e.repeat) return;
  audio();
  setLights(!lightsOn);
});
setLights(false);

const staticBtn = document.getElementById("btn-static")!;

function setStatic(on: boolean) {
  setStaticOn(on);
  staticBtn.setAttribute("aria-pressed", String(on));
}
staticBtn.addEventListener("click", () => setStatic(!staticOn));
window.addEventListener("keydown", (e) => {
  if (e.code !== "KeyR" || e.repeat) return;
  audio();
  setStatic(!staticOn);
});
