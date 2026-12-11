import * as THREE from "three";
import { debugOn } from "../audio/beat";
import { voicesAt } from "../audio/chords";
import { BEATS_PER_CHORD, BPM } from "../config";
import { CHUNK, CHUNK_RANGE, LAMP_HEAD_Z, LAMP_Z, LANE_W, SHOULDER, TOP_SPEED } from "../constants";
import { flat } from "../materials";
import { scene } from "../scene";
import { clamp } from "../util";
import { followSky } from "./sky";

const polePos: { x: number; z: number }[] = [];

const LAMP_FULL = 24;
const LAMP_OFF = 50;
// Distance covered in one chord at full speed, so a lamp passes on every chord change.
const LAMP_SPACING = (TOP_SPEED * BEATS_PER_CHORD * 60) / BPM;
// Each lamp stands this far past its chord change, so the car passes it slightly after the chord starts.
const LAMP_LEAD = 8;
const poleLights = [0, 1, 2, 3, 4, 5].map(() => {
  const l = new THREE.PointLight(16762992, 0, 30, 1.5);
  scene.add(l);
  return l;
});

const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), flat(0x000000));
scene.add(ground);

function instanced(geo: THREE.BufferGeometry, mat: THREE.Material, cap: number) {
  const im = new THREE.InstancedMesh(geo, mat, cap);
  im.frustumCulled = false;
  im.count = 0;
  scene.add(im);
  return im;
}

// Strips that only vary across z follow the car along x. Heights are a few cm apart to avoid z-fighting.
const ROAD_LEN = CHUNK * (CHUNK_RANGE + 1) * 2;
const road = new THREE.Group();
const strip = (width: number, zc: number, y: number, color: number) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_LEN, width).rotateX(-Math.PI / 2), flat(color));
  m.position.set(0, y, zc);
  road.add(m);
};
strip((LANE_W + SHOULDER) * 2, 0, 0.04, 0x3a3735);
strip(LANE_W * 2, 0, 0.06, 0x2a2a33);
for (const s of [-1, 1]) strip(0.14, s * (LANE_W - 0.2), 0.08, 0xd8d8d0);
scene.add(road);

const dashes = instanced(new THREE.BoxGeometry(3, 0.02, 0.13), flat(0xd9b84a), 200);
const poles = instanced(new THREE.CylinderGeometry(0.12, 0.16, 7, 5).translate(0, 3.5, 0), flat(2762808), 20);
const arms = instanced(
  new THREE.BoxGeometry(0.12, 0.12, LAMP_Z - LAMP_HEAD_Z).translate(0, 6.95, -(LAMP_Z - LAMP_HEAD_Z) / 2),
  flat(2762808),
  20,
);
const lamps = instanced(
  new THREE.BoxGeometry(0.5, 0.16, 0.9).translate(0, 6.85, -(LAMP_Z - LAMP_HEAD_Z)),
  new THREE.MeshBasicMaterial({ color: 16769690 }),
  20,
);
const pools = [
  [8, 0.12],
  [5.4, 0.12],
  [3, 0.15],
].map(([r, a]) =>
  instanced(
    new THREE.CircleGeometry(r, 18).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: 16755018,
      transparent: true,
      opacity: a,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
    120,
  ),
);

const WORLD_MESHES = [dashes, poles, arms, lamps, ...pools];

const dummy = new THREE.Object3D();
const counts = new Map<THREE.InstancedMesh, number>();
function put(im: THREE.InstancedMesh, x: number, y: number, z: number, ry = 0, s = 1, sy = s) {
  const n = counts.get(im) || 0;
  if (n >= im.instanceMatrix.count) return;
  dummy.position.set(x, y, z);
  dummy.rotation.set(0, ry, 0);
  dummy.scale.set(s, sy, s);
  dummy.updateMatrix();
  im.setMatrixAt(n, dummy.matrix);
  counts.set(im, n + 1);
}

function rebuildWorld(ci: number) {
  counts.clear();
  polePos.length = 0;
  for (let c = ci - CHUNK_RANGE; c <= ci + CHUNK_RANGE; c++) {
    const x0 = c * CHUNK;
    for (let d = 0; d < CHUNK; d += 12) put(dashes, x0 + d + 1.5, 0.08, 0);

    // Lamp k stands just past where chord k begins; only chords the pad plays get one.
    for (
      let k = Math.max(0, Math.ceil((x0 - LAMP_LEAD) / LAMP_SPACING));
      k * LAMP_SPACING + LAMP_LEAD < x0 + CHUNK;
      k++
    ) {
      if (!debugOn && !voicesAt(k).includes("pad")) continue;
      const lx = k * LAMP_SPACING + LAMP_LEAD;
      put(poles, lx, 0, LAMP_Z);
      put(arms, lx, 0, LAMP_Z);
      put(lamps, lx, 0, LAMP_Z);
      pools.forEach((pm) => put(pm, lx, 0.1, LAMP_HEAD_Z));
      polePos.push({ x: lx, z: LAMP_HEAD_Z });
    }
  }
  for (const im of WORLD_MESHES) {
    im.count = counts.get(im) || 0;
    im.instanceMatrix.needsUpdate = true;
  }
}

let lastCi = 1e9;
let lastDebug = false;
export function updateChunks(x: number) {
  const ci = Math.floor(x / CHUNK);
  if (ci === lastCi && debugOn === lastDebug) return;
  lastCi = ci;
  lastDebug = debugOn;
  rebuildWorld(ci);
}

export function followWorld(carPos: THREE.Vector3, camPos: THREE.Vector3, dt: number) {
  ground.position.set(carPos.x, 0, carPos.z);
  road.position.x = carPos.x;
  followSky(camPos, dt);
  const cx = carPos.x;
  const cz = carPos.z;
  const near = polePos
    .map((q) => ({
      q,
      d: (q.x - cx) * (q.x - cx) + (q.z - cz) * (q.z - cz),
    }))
    .sort((a, b) => a.d - b.d);
  poleLights.forEach((l, i) => {
    const n = near[i];
    if (n) {
      const f = clamp((LAMP_OFF - Math.sqrt(n.d)) / (LAMP_OFF - LAMP_FULL), 0, 1);
      l.position.set(n.q.x, 6.6, n.q.z);
      l.intensity = 3.2 * f * f * (3 - 2 * f);
    } else {
      l.intensity = 0;
    }
  });
}
