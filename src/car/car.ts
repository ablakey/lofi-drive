import * as THREE from "three";
import { LANE_W } from "../constants";
import { flat } from "../materials";
import { scene } from "../scene";
import { buildCockpit } from "./cockpit";

function buildCar(body: THREE.Material) {
  const car = new THREE.Group();
  const dark = flat(2302255);
  const glass = flat(2832999);
  // body runs x -2.6..2.2; extra length is all trunk
  const bodyGeo = new THREE.BoxGeometry(4.8, 0.8, 2);
  const bp = bodyGeo.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const x = bp.getX(i);
    const y = bp.getY(i);
    if (y > 0) bp.setY(i, x > 0 ? y - 0.28 : y - 0.08);
  }
  bodyGeo.computeVertexNormals();
  const lower = new THREE.Mesh(bodyGeo, body);
  lower.position.set(-0.2, 0.75, 0);
  car.add(lower);
  const cabGeo = new THREE.BoxGeometry(2.2, 0.7, 1.8);
  const cp = cabGeo.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    if (cp.getY(i) > 0) {
      cp.setX(i, cp.getX(i) * 0.62);
      cp.setZ(i, cp.getZ(i) * 0.86);
    }
  }
  cabGeo.computeVertexNormals();
  const cabin = new THREE.Mesh(cabGeo, glass);
  cabin.position.set(-0.25, 1.4, 0);
  car.add(cabin);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 1.6), body);
  roof.position.set(-0.25, 1.77, 0);
  car.add(roof);
  const front = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 1.9), dark);
  front.position.set(2.2, 0.54, 0);
  const rear = front.clone();
  rear.position.x = -2.6;
  car.add(front, rear);
  const headMat = flat(16773800);
  const tailMat = flat(16726862);
  for (const z of [-0.7, 0.7]) {
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.42), headMat);
    head.position.set(2.2, 0.72, z);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.46), tailMat);
    tail.position.set(-2.6, 0.82, z * 0.95);
    car.add(head, tail);
  }
  const tyreGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.38, 8).rotateX(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.42, 6).rotateX(Math.PI / 2);
  const tyreMat = flat(1841959);
  const hubMat = flat(15328754);
  const spinners: THREE.Group[] = [];
  const steerers: THREE.Group[] = [];
  for (const wx of [1.4, -1.4]) {
    for (const wz of [-0.95, 0.95]) {
      const pivot = new THREE.Group();
      pivot.position.set(wx, 0.42, wz);
      const spin = new THREE.Group();
      spin.add(new THREE.Mesh(tyreGeo, tyreMat), new THREE.Mesh(hubGeo, hubMat));
      pivot.add(spin);
      car.add(pivot);
      spinners.push(spin);
      if (wx > 0) steerers.push(pivot);
    }
  }
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 2.4).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: 0,
      transparent: true,
      opacity: 0.28,
    }),
  );
  shadow.position.set(-0.2, 0.04, 0);
  car.add(shadow);
  return { car, spinners, steerers, lower };
}

const bodyMat = flat("#34507a");
export const { car, spinners, steerers, lower } = buildCar(bodyMat);
car.position.set(0, 0.06, LANE_W / 2);
scene.add(car);

export const HEAD_INTENSITY = 2.6;
export const headlights: THREE.SpotLight[] = [];
for (const z of [-0.7, 0.7]) {
  const beam = new THREE.SpotLight(16773320, HEAD_INTENSITY, 46, 0.62, 0.55, 1.1);
  beam.position.set(2.1, 0.85, z);
  beam.target.position.set(14, 0, z * 0.6);
  car.add(beam, beam.target);
  headlights.push(beam);
}

export const cockpit = buildCockpit(bodyMat);
car.add(cockpit.group);
