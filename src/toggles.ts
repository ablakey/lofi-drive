import { bassOn, debugOn, melodyOn, setBassOn, setDebugOn, setMelodyOn, setTwinkleOn, twinkleOn } from "./audio/beat";
import { padOn, setPadOn, setStaticOn, staticOn } from "./audio/voices";

const pad = document.getElementById("pad")!;
window.addEventListener("keydown", (e) => {
  if (e.code !== "KeyD" || e.repeat) return;
  setDebugOn(!debugOn);
  pad.hidden = !debugOn;
});

const padBtn = document.getElementById("btn-pad")!;

function setPad(on: boolean) {
  setPadOn(on);
  padBtn.setAttribute("aria-pressed", String(on));
}
padBtn.addEventListener("click", () => setPad(!padOn));
window.addEventListener("keydown", (e) => {
  if (e.code !== "KeyP" || e.repeat || !debugOn) return;
  setPad(!padOn);
});

const staticBtn = document.getElementById("btn-static")!;

function setStatic(on: boolean) {
  setStaticOn(on);
  staticBtn.setAttribute("aria-pressed", String(on));
}
staticBtn.addEventListener("click", () => setStatic(!staticOn));
window.addEventListener("keydown", (e) => {
  if (e.code !== "KeyR" || e.repeat || !debugOn) return;
  setStatic(!staticOn);
});

const bassBtn = document.getElementById("btn-bass")!;

function setBass(on: boolean) {
  setBassOn(on);
  bassBtn.setAttribute("aria-pressed", String(on));
}
bassBtn.addEventListener("click", () => setBass(!bassOn));
window.addEventListener("keydown", (e) => {
  if (e.code !== "KeyB" || e.repeat || !debugOn) return;
  setBass(!bassOn);
});

const melodyBtn = document.getElementById("btn-melody")!;

function setMelody(on: boolean) {
  setMelodyOn(on);
  melodyBtn.setAttribute("aria-pressed", String(on));
}
melodyBtn.addEventListener("click", () => setMelody(!melodyOn));
window.addEventListener("keydown", (e) => {
  if (e.code !== "KeyM" || e.repeat || !debugOn) return;
  setMelody(!melodyOn);
});

const twinkleBtn = document.getElementById("btn-twinkle")!;

function setTwinkle(on: boolean) {
  setTwinkleOn(on);
  twinkleBtn.setAttribute("aria-pressed", String(on));
}
twinkleBtn.addEventListener("click", () => setTwinkle(!twinkleOn));
window.addEventListener("keydown", (e) => {
  if (e.code !== "KeyT" || e.repeat || !debugOn) return;
  setTwinkle(!twinkleOn);
});
