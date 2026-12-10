import { bassOn, melodyOn, setBassOn, setMelodyOn } from "./audio/beat";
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
  setLights(!lightsOn);
});
setLights(true);

const staticBtn = document.getElementById("btn-static")!;

function setStatic(on: boolean) {
  setStaticOn(on);
  staticBtn.setAttribute("aria-pressed", String(on));
}
staticBtn.addEventListener("click", () => setStatic(!staticOn));
window.addEventListener("keydown", (e) => {
  if (e.code !== "KeyR" || e.repeat) return;
  setStatic(!staticOn);
});

const bassBtn = document.getElementById("btn-bass")!;

function setBass(on: boolean) {
  setBassOn(on);
  bassBtn.setAttribute("aria-pressed", String(on));
}
bassBtn.addEventListener("click", () => setBass(!bassOn));
window.addEventListener("keydown", (e) => {
  if (e.code !== "KeyB" || e.repeat) return;
  setBass(!bassOn);
});

const melodyBtn = document.getElementById("btn-melody")!;

function setMelody(on: boolean) {
  setMelodyOn(on);
  melodyBtn.setAttribute("aria-pressed", String(on));
}
melodyBtn.addEventListener("click", () => setMelody(!melodyOn));
window.addEventListener("keydown", (e) => {
  if (e.code !== "KeyM" || e.repeat) return;
  setMelody(!melodyOn);
});
