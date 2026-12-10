import * as THREE from "three";
import { CHUNK, CHUNK_RANGE, FENCE_Z, FOREST_Z, LAMP_EVERY, LAMP_HEAD_Z, LAMP_Z, LANE_W, SHOULDER } from "../constants";
import { flat } from "../materials";
import { scene } from "../scene";
import { clamp, hash, mod } from "../util";
import { bakeGroup } from "./bake";
import { FARM_WINDOWS, buildBroadleaf, buildFarm, buildPine } from "./props";
import { followSky } from "./sky";

export type Obstacle = {
  cx: number;
  cz: number;
  hx: number;
  hz: number;
  kind: number;
};

export const obstacles: Obstacle[] = [];
const polePos: { x: number; z: number }[] = [];

const LAMP_FULL = 24;
const LAMP_OFF = 50;
const poleLights = [0, 1, 2, 3, 4, 5].map(() => {
  const l = new THREE.PointLight(16762992, 0, 30, 1.5);
  scene.add(l);
  return l;
});

const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), flat(0x1f261d));
scene.add(ground);

function instanced(geo: THREE.BufferGeometry, mat: THREE.Material, cap: number) {
  const im = new THREE.InstancedMesh(geo, mat, cap);
  im.frustumCulled = false;
  im.count = 0;
  scene.add(im);
  return im;
}

const bakedMat = new THREE.MeshPhongMaterial({
  vertexColors: true,
  flatShading: true,
  shininess: 0,
  specular: 0,
});

// Strips that only vary across z follow the car along x. Heights are a few cm apart to avoid z-fighting.
const ROAD_LEN = CHUNK * (CHUNK_RANGE + 1) * 2;
const road = new THREE.Group();
const strip = (width: number, zc: number, y: number, color: number) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_LEN, width).rotateX(-Math.PI / 2), flat(color));
  m.position.set(0, y, zc);
  road.add(m);
};
strip(300, FENCE_Z + 150, 0.02, 0x2a251d);
strip(300, FOREST_Z + 1 - 150, 0.02, 0x161c17);
strip((LANE_W + SHOULDER) * 2, 0, 0.04, 0x3a3735);
strip(LANE_W * 2, 0, 0.06, 0x2a2a33);
for (const s of [-1, 1]) strip(0.14, s * (LANE_W - 0.2), 0.08, 0xd8d8d0);
scene.add(road);

const dashes = instanced(new THREE.BoxGeometry(3, 0.02, 0.13), flat(0xd9b84a), 200);
const posts = instanced(new THREE.BoxGeometry(0.12, 1.1, 0.12).translate(0, 0.55, 0), flat(0x4a3f33), 200);
const rails = instanced(new THREE.BoxGeometry(CHUNK, 0.08, 0.05), flat(0x4a3f33), 40);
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
const TREES = [buildPine, buildBroadleaf].map((b) => instanced(bakeGroup(b()), bakedMat, 1800));
// rows run away from the road, 34 m deep; each 4-chunk parcel gets one crop
const CROPS = [
  { color: 0x2f4a26, h: 1.1, gap: 1.2 },
  { color: 0x4f4a2c, h: 0.45, gap: 0.9 },
  { color: 0x352a20, h: 0.18, gap: 0.8 },
].map((c) => ({
  ...c,
  mesh: instanced(
    new THREE.BoxGeometry(0.35, 1, 34).translate(0, 0.5, 17),
    flat(c.color),
    Math.ceil(CHUNK / 0.8) * (CHUNK_RANGE * 2 + 1),
  ),
}));
const farms = instanced(bakeGroup(buildFarm()), bakedMat, 8);
const farmWindows = instanced(
  new THREE.BoxGeometry(1, 0.9, 0.06),
  new THREE.MeshBasicMaterial({ color: 0xffc86b }),
  8 * FARM_WINDOWS.length,
);

const WORLD_MESHES = [
  dashes,
  posts,
  rails,
  poles,
  arms,
  lamps,
  farms,
  farmWindows,
  ...pools,
  ...TREES,
  ...CROPS.map((c) => c.mesh),
];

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
  obstacles.length = 0;
  polePos.length = 0;
  for (let c = ci - CHUNK_RANGE; c <= ci + CHUNK_RANGE; c++) {
    const x0 = c * CHUNK;
    for (let d = 0; d < CHUNK; d += 12) put(dashes, x0 + d + 1.5, 0.08, 0);

    for (let p = 0; p < CHUNK; p += 3) put(posts, x0 + p, 0, FENCE_Z);
    put(rails, x0 + CHUNK / 2, 0.5, FENCE_Z);
    put(rails, x0 + CHUNK / 2, 0.9, FENCE_Z);
    obstacles.push({
      cx: x0 + CHUNK / 2,
      cz: FENCE_Z,
      hx: CHUNK / 2,
      hz: 0.1,
      kind: 2,
    });

    const parcel = Math.floor(c / 4);
    const crop = CROPS[Math.floor(hash(parcel, 3, 41) * CROPS.length)];
    // first chunk of each parcel leaves a bare farm track
    for (let r = mod(c, 4) === 0 ? 4 : 0.6; r < CHUNK; r += crop.gap)
      put(crop.mesh, x0 + r, 0.02, FENCE_Z + 2, 0, 1, crop.h);
    if (mod(c, 4) === 1 && hash(parcel, 5, 41) < 0.6) {
      const fx = x0 + hash(parcel, 6, 41) * 10;
      const fz = FENCE_Z + 44 + hash(parcel, 7, 41) * 30;
      const fr = (hash(parcel, 8, 41) - 0.5) * 0.3;
      const cr = Math.cos(fr);
      const sr = Math.sin(fr);
      put(farms, fx, 0, fz, fr);
      for (const [lx, ly, lz] of FARM_WINDOWS) put(farmWindows, fx + lx * cr + lz * sr, ly, fz - lx * sr + lz * cr, fr);
    }

    if (mod(c, LAMP_EVERY) === 0) {
      const lx = x0 + 4;
      put(poles, lx, 0, LAMP_Z);
      put(arms, lx, 0, LAMP_Z);
      put(lamps, lx, 0, LAMP_Z);
      pools.forEach((pm) => put(pm, lx, 0.1, LAMP_HEAD_Z));
      polePos.push({ x: lx, z: LAMP_HEAD_Z });
      obstacles.push({ cx: lx, cz: LAMP_Z, hx: 0.25, hz: 0.25, kind: 1 });
    }

    // forest: jittered grid with a ragged edge facing the road
    for (let i = 0; i < 8; i++) {
      const col = c * 8 + i;
      for (let j = 0; j < 14; j++) {
        const h = hash(col, j, 51);
        if (j === 0 && h < 0.45) continue;
        const tx = x0 + i * 3 + hash(col, j, 52) * 2.6;
        const tz = FOREST_Z - j * 3.4 - hash(col, j, 53) * 3;
        const s = 0.8 + hash(col, j, 54) * 0.7;
        put(TREES[h < 0.7 ? 0 : 1], tx, 0, tz, h * 6.28, s);
        if (j < 3)
          obstacles.push({
            cx: tx,
            cz: tz,
            hx: 0.35 * s,
            hz: 0.35 * s,
            kind: 1,
          });
      }
    }
  }
  for (const im of WORLD_MESHES) {
    im.count = counts.get(im) || 0;
    im.instanceMatrix.needsUpdate = true;
  }
}

let lastCi = 1e9;
export function updateChunks(x: number) {
  const ci = Math.floor(x / CHUNK);
  if (ci === lastCi) return;
  lastCi = ci;
  rebuildWorld(ci);
}

export function followWorld(carPos: THREE.Vector3, camPos: THREE.Vector3) {
  ground.position.set(carPos.x, 0, carPos.z);
  road.position.x = carPos.x;
  followSky(camPos);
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
