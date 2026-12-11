import * as THREE from "three";
import { clamp } from "./util";

const HORIZON = 0x05060e;

export const canvas = document.getElementById("scene") as HTMLCanvasElement;
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
export const scene = new THREE.Scene();
scene.background = new THREE.Color(HORIZON);
scene.fog = new THREE.Fog(HORIZON, 35, 118);
export const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 800);

scene.add(new THREE.HemisphereLight(5924024, 1315370, 0.2));
const moonLight = new THREE.DirectionalLight(10135807, 0.1);
moonLight.position.set(-30, 45, -20);
scene.add(moonLight);

function resize() {
  const h = clamp(Math.round(window.innerHeight / 1.6), 360, 640);
  const w = Math.round((window.innerWidth * h) / window.innerHeight);
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
resize();
