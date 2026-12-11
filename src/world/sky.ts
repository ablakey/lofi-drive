import * as THREE from "three";
import { sinceTwinkle, twinkleOn, voiceWanted } from "../audio/beat";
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
        vec3 c0 = vec3(0.020, 0.024, 0.055); // horizon, same as the fog
        vec3 c1 = vec3(0.026, 0.032, 0.072); // faint lift just above the horizon
        vec3 c2 = vec3(0.020, 0.026, 0.062);
        vec3 c3 = vec3(0.012, 0.016, 0.042);
        vec3 c4 = vec3(0.005, 0.007, 0.022);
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

// Left (-z) and right (+z) halves of the stars throb with the twinkle's lowest and highest notes.
const TWINKLE_DECAY = 0.25;
const STAR_SIZE = 2;
const halves = [0, 1].map(() => ({ pos: [] as number[], col: [] as number[] }));
for (let i = 0; i < 220; i++) {
  const y = 0.18 + hash(i, 11, 5) * 0.82;
  const a = hash(i, 12, 5) * Math.PI * 2;
  const r = Math.sqrt(1 - y * y);
  const z = Math.sin(a) * r * 580;
  const half = halves[z < 0 ? 0 : 1];
  half.pos.push(Math.cos(a) * r * 580, y * 580, z);
  const b = 0.45 + hash(i, 13, 5) * 0.55;
  half.col.push(b, b, b * 0.95 + 0.05);
}
const stars = halves.map(({ pos, col }) => {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const pts = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      size: STAR_SIZE,
      sizeAttenuation: false,
      vertexColors: true,
      fog: false,
      depthTest: false,
      depthWrite: false,
    }),
  );
  pts.renderOrder = -9;
  pts.frustumCulled = false;
  scene.add(pts);
  return pts;
});

const sun = new THREE.Mesh(
  new THREE.IcosahedronGeometry(20, 1),
  new THREE.MeshBasicMaterial({ color: 0xbdc0cc, fog: false }),
);
scene.add(sun);

// The sky, stars, moon and fog fade in together while the twinkle plays.
const SKY_FADE = 8;
const HORIZON_COLOR = (scene.background as THREE.Color).clone();
const MOON_COLOR = (sun.material as THREE.MeshBasicMaterial).color.clone();
let skyLevel = 0;

export function followSky(cp: THREE.Vector3, dt: number) {
  const target = voiceWanted("twinkle", twinkleOn) ? 1 : 0;
  skyLevel += (target - skyLevel) * Math.min(1, SKY_FADE * dt);
  if (Math.abs(target - skyLevel) < 0.01) skyLevel = target;
  skyMat.uniforms.uLevel.value = skyLevel;
  (sun.material as THREE.MeshBasicMaterial).color.copy(MOON_COLOR).multiplyScalar(skyLevel);
  (scene.fog as THREE.Fog).color.copy(HORIZON_COLOR).multiplyScalar(skyLevel);
  (scene.background as THREE.Color).copy(HORIZON_COLOR).multiplyScalar(skyLevel);
  sky.position.copy(cp);
  stars.forEach((s, side) => {
    const pulse = Math.exp(-sinceTwinkle(side) / TWINKLE_DECAY);
    const m = s.material as THREE.PointsMaterial;
    m.size = STAR_SIZE + pulse;
    m.color.setScalar(skyLevel * (0.65 + 0.35 * pulse));
    s.position.copy(cp);
  });
  // Ahead (+x) and to the right (+z), about 18° right of centre and 10° up.
  sun.position.set(cp.x + 403, 75, cp.z + 131);
}
