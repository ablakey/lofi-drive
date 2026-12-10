import { audio } from "./audio/context";

export const controls = {
  left: false,
  right: false,
  gas: false,
  brake: false,
};
type Control = keyof typeof controls;

const keyMap: Record<string, Control> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "gas",
  KeyW: "gas",
  ArrowDown: "brake",
  KeyS: "brake",
};

window.addEventListener("keydown", (e) => {
  const k = keyMap[e.code];
  if (!k) return;
  e.preventDefault();
  controls[k] = true;
  audio();
});
window.addEventListener("keyup", (e) => {
  const k = keyMap[e.code];
  if (k) controls[k] = false;
});
window.addEventListener("blur", () => {
  controls.left = controls.right = controls.gas = controls.brake = false;
});

function hold(id: string, key: Control) {
  const el = document.getElementById(id)!;
  const on = (e: PointerEvent) => {
    e.preventDefault();
    controls[key] = true;
  };
  const off = () => {
    controls[key] = false;
  };
  el.addEventListener("pointerdown", on);
  el.addEventListener("pointerup", off);
  el.addEventListener("pointercancel", off);
  el.addEventListener("pointerleave", off);
}
hold("btn-left", "left");
hold("btn-right", "right");
hold("btn-gas", "gas");
hold("btn-brake", "brake");
