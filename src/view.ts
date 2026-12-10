import * as THREE from "three";
import { car, cockpit, lower } from "./car/car";
import { EYE } from "./car/cockpit";
import { camera, canvas } from "./scene";
import { angleDiff, clamp } from "./util";
import { vehicle } from "./vehicle";

const head = new THREE.Object3D();
head.position.copy(EYE);
car.add(head);
const dashLight = new THREE.PointLight(0xffb070, 0, 1.4, 2);
dashLight.position.set(0.2, 1.15, -0.25);
car.add(dashLight);

export let firstPerson = true;
const FP_VFOV = 85;
// with FP_VFOV, gives V85/H60 at 422x675 (the tuned reference size)
const FP_MIN_HFOV = 59;
// neither axis may exceed this, to avoid fisheye on very tall or very wide screens
const FP_MAX_FOV = 90;
// ultra-wide windows still need enough height to show the gauges
const FP_MIN_VFOV = 60;

const fovSlider = document.getElementById("fov") as HTMLInputElement;
const fovVal = document.getElementById("fov-val")!;
let fovOverride: number | null = null;
fovSlider.addEventListener("input", () => {
  fovOverride = Number(fovSlider.value);
  applyFov();
});

function applyFov() {
  const vForH = (h: number) => (2 * Math.atan(Math.tan((h * Math.PI) / 360) / camera.aspect) * 180) / Math.PI;
  const v =
    fovOverride ??
    Math.max(Math.min(Math.max(FP_VFOV, vForH(FP_MIN_HFOV)), FP_MAX_FOV, vForH(FP_MAX_FOV)), FP_MIN_VFOV);
  camera.fov = firstPerson ? v : 55;
  camera.updateProjectionMatrix();
  const hDeg = (2 * Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect) * 180) / Math.PI;
  fovSlider.value = String(Math.round(camera.fov));
  fovVal.textContent = `V ${Math.round(camera.fov)}\u00b0 H ${Math.round(hDeg)}\u00b0 @ ${innerWidth}x${innerHeight}`;
}
window.addEventListener("resize", applyFov);

function setView(fp: boolean) {
  firstPerson = fp;
  cockpit.group.visible = fp;
  lower.visible = !fp;
  dashLight.intensity = fp ? 0.8 : 0;
  camera.near = fp ? 0.05 : 0.1;
  applyFov();
}
setView(true);
window.addEventListener("keydown", (e) => {
  if (e.code === "KeyV" && !e.repeat) setView(!firstPerson);
});

let camYaw = Math.PI;
let camPitch = 0.28;
const camDist = 9.5;
const LOOK_PITCH = -0.03;
let lookYaw = 0;
let lookPitch = LOOK_PITCH;
let dragging = false;

canvas.addEventListener("pointerdown", (e) => {
  dragging = true;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  if (firstPerson) {
    lookYaw = clamp(lookYaw - e.movementX * 5e-3, -2.9, 2.9);
    lookPitch = clamp(lookPitch - e.movementY * 4e-3, -0.8, 0.6);
    return;
  }
  camYaw -= e.movementX * 8e-3;
  camPitch = clamp(camPitch + e.movementY * 6e-3, 0.05, 1.25);
});
const endDrag = () => {
  dragging = false;
};
canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);

export function updateCamera(dt: number) {
  if (firstPerson) {
    if (!dragging) {
      lookYaw -= lookYaw * Math.min(1, dt * 2);
      lookPitch += (LOOK_PITCH - lookPitch) * Math.min(1, dt * 2);
    }
    // turning past ~60deg leans the head toward the cabin centre to see around the seat
    const back = clamp((Math.abs(lookYaw) - 1.0) / 1.6, 0, 1);
    const lean = back * back * (3 - 2 * back);
    head.position.set(EYE.x + lean * 0.08, EYE.y + lean * 0.14, EYE.z + lean * 0.36);
    head.rotation.set(lookPitch, -Math.PI / 2 + lookYaw, 0, "YXZ");
    car.updateMatrixWorld();
    head.getWorldPosition(camera.position);
    head.getWorldQuaternion(camera.quaternion);
    return;
  }
  if (!dragging) {
    camYaw += angleDiff(camYaw, vehicle.heading + Math.PI) * Math.min(1, dt * 2.2);
    camPitch += (0.3 - camPitch) * Math.min(1, dt * 1.5);
  }
  const horiz = Math.cos(camPitch) * camDist;
  const px = car.position.x;
  const pz = car.position.z;
  camera.position.set(
    px + Math.cos(camYaw) * horiz,
    1 + Math.sin(camPitch) * camDist + 0.6,
    pz - Math.sin(camYaw) * horiz,
  );
  camera.lookAt(px, 1, pz);
}
