import * as THREE from "three";
import { melodyOn, voiceWanted } from "../audio/beat";
import { scene } from "../scene";
import { hash } from "../util";

const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthTest: false,
  depthWrite: false,
  uniforms: { uLevel: { value: 0 } },
  vertexShader: `
      varying float vH;
      void main() {
        vH = normalize(position).y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
  fragmentShader: `
      varying float vH;
      uniform float uLevel;
      void main() {
        float h = clamp(vH, 0.0, 1.0);
        vec3 c0 = vec3(0.082, 0.071, 0.165); // horizon, same as the fog
        vec3 c1 = vec3(0.30, 0.15, 0.25);    // last faint warm glow
        vec3 c2 = vec3(0.09, 0.08, 0.22);
        vec3 c3 = vec3(0.03, 0.035, 0.12);
        vec3 c4 = vec3(0.012, 0.015, 0.06);
        vec3 c = mix(c0, c1, smoothstep(0.0, 0.06, h));
        c = mix(c, c2, smoothstep(0.06, 0.24, h));
        c = mix(c, c3, smoothstep(0.24, 0.55, h));
        c = mix(c, c4, smoothstep(0.55, 1.0, h));
        gl_FragColor = vec4(c * uLevel, 1.0);
      }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 12), skyMat);
sky.renderOrder = -10;
sky.frustumCulled = false;
scene.add(sky);

const starPos: number[] = [];
const starCol: number[] = [];
for (let i = 0; i < 220; i++) {
  const y = 0.18 + hash(i, 11, 5) * 0.82;
  const a = hash(i, 12, 5) * Math.PI * 2;
  const r = Math.sqrt(1 - y * y);
  starPos.push(Math.cos(a) * r * 580, y * 580, Math.sin(a) * r * 580);
  const b = 0.45 + hash(i, 13, 5) * 0.55;
  starCol.push(b, b, b * 0.95 + 0.05);
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
starGeo.setAttribute("color", new THREE.Float32BufferAttribute(starCol, 3));
const stars = new THREE.Points(
  starGeo,
  new THREE.PointsMaterial({
    size: 2,
    sizeAttenuation: false,
    vertexColors: true,
    fog: false,
    depthTest: false,
    depthWrite: false,
  }),
);
stars.renderOrder = -9;
stars.frustumCulled = false;
scene.add(stars);

const sun = new THREE.Mesh(
  new THREE.IcosahedronGeometry(20, 1),
  new THREE.MeshBasicMaterial({ color: 13161205, fog: false }),
);
scene.add(sun);

// The sky, stars, moon and fog fade in together while the melody plays.
const SKY_FADE = 8;
const HORIZON_COLOR = (scene.background as THREE.Color).clone();
const MOON_COLOR = (sun.material as THREE.MeshBasicMaterial).color.clone();
let skyLevel = 0;

export function followSky(cp: THREE.Vector3, dt: number) {
  const target = voiceWanted("lead", melodyOn) ? 1 : 0;
  skyLevel += (target - skyLevel) * Math.min(1, SKY_FADE * dt);
  if (Math.abs(target - skyLevel) < 0.01) skyLevel = target;
  skyMat.uniforms.uLevel.value = skyLevel;
  (stars.material as THREE.PointsMaterial).color.setScalar(skyLevel);
  (sun.material as THREE.MeshBasicMaterial).color.copy(MOON_COLOR).multiplyScalar(skyLevel);
  (scene.fog as THREE.Fog).color.copy(HORIZON_COLOR).multiplyScalar(skyLevel);
  (scene.background as THREE.Color).copy(HORIZON_COLOR).multiplyScalar(skyLevel);
  sky.position.copy(cp);
  stars.position.copy(cp);
  // Ahead (+x) and to the right (+z), about 18° right of centre and 10° up.
  sun.position.set(cp.x + 403, 75, cp.z + 131);
}
