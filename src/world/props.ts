import * as THREE from "three";
import { flat } from "../materials";

function slab(w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

export function buildPine() {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.6, 5), flat(0x3a2c22));
  trunk.position.y = 0.8;
  g.add(trunk);
  for (const [r, h, y, c] of [
    [1.7, 2.6, 2.2, 0x183224],
    [1.3, 2.2, 3.7, 0x1d3a2b],
    [0.85, 1.9, 5, 0x1d3a2b],
  ]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), flat(c));
    cone.position.y = y;
    g.add(cone);
  }
  return g;
}

export function buildBroadleaf() {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 2.4, 5), flat(0x3a2c22));
  trunk.position.y = 1.2;
  g.add(trunk);
  for (const [r, x, y, z] of [
    [1.8, 0, 3.6, 0],
    [1.2, 0.9, 3, 0.5],
    [1.1, -0.7, 4.4, -0.4],
  ]) {
    const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), flat(0x22402a));
    blob.position.set(x, y, z);
    g.add(blob);
  }
  return g;
}

// Farmstead faces the road (-z): house, red barn, silo.
export function buildFarm() {
  const g = new THREE.Group();
  const roofMat = flat(0x3a3440);
  g.add(slab(8, 4, 6, 0, 2, 0, flat(0x8d8577)));
  const houseRoof = new THREE.Mesh(new THREE.ConeGeometry(5.4, 2.4, 4).rotateY(Math.PI / 4), roofMat);
  houseRoof.scale.set(1.05, 1, 0.8);
  houseRoof.position.y = 5.2;
  g.add(houseRoof);
  g.add(slab(10, 6, 8, 15, 3, 2, flat(0x6e2a26)));
  const barnRoof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 3, 4).rotateY(Math.PI / 4), roofMat);
  barnRoof.scale.set(1, 1, 0.8);
  barnRoof.position.set(15, 7.5, 2);
  g.add(barnRoof);
  const silo = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 11, 8), flat(0x9a9aa2));
  silo.position.set(23, 5.5, 4);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.6, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2), flat(0x9a9aa2));
  dome.position.set(23, 11, 4);
  g.add(silo, dome);
  return g;
}

// lit windows on the road-facing walls, in farm-local coords
export const FARM_WINDOWS = [
  [-2, 2.3, -3.04],
  [2, 2.3, -3.04],
  [15, 1.6, -2.04],
];
