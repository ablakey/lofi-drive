import * as THREE from "three";
import { flat } from "../materials";

// Car-local: +x forward, +y up, +z right. Left-hand drive.
export const EYE = new THREE.Vector3(-0.24, 1.3, -0.42);

export function buildCockpit(bodyMat: THREE.Material) {
  const g = new THREE.Group();
  const trim = flat(0x2b2a35);
  const dashMat = flat(0x35333f);
  const fabric = flat(0x4a4658);
  const seatMat = flat(0x3f3b4d);
  const carpet = flat(0x23222b);
  const liner = flat(0x5d5a6b);
  const chrome = flat(0x9a98a8);
  const stalkTip = flat(0x55535f);
  const wheelMat = flat(0x46435a);
  const glowFace = new THREE.MeshBasicMaterial({ color: 0x0e1216 });
  const gaugeFace = new THREE.MeshBasicMaterial({ color: 0x1c2029 });
  const glowRing = new THREE.MeshBasicMaterial({ color: 0xff9e40 });
  const needleMat = new THREE.MeshBasicMaterial({ color: 0xff4d2e });
  const mirrorMat = new THREE.MeshBasicMaterial({ color: 0x2a2938 });
  const box = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = g,
  ) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const strut = (a: THREE.Vector3, b: THREE.Vector3, t: number, mat: THREE.Material) => {
    const dir = new THREE.Vector3().subVectors(b, a);
    const m = new THREE.Mesh(new THREE.BoxGeometry(t, dir.length(), t), mat);
    m.position.addVectors(a, b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(v(0, 1, 0), dir.normalize());
    g.add(m);
  };
  const facingDriver = <T extends THREE.Object3D>(
    mesh: T,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = g,
  ) => {
    mesh.position.set(x, y, z);
    mesh.rotation.y = -Math.PI / 2;
    parent.add(mesh);
    return mesh;
  };

  // hood + trunk deck stand in for the exterior lower body, which is hidden in first person
  box(1.38, 0.04, 2, bodyMat, 1.51, 0.879, 0).rotation.z = -0.0417;
  box(1.25, 0.04, 2, bodyMat, -1.975, 1.024, 0).rotation.z = -0.0417;
  box(0.12, 0.16, 1.8, trim, 0.84, 1.0, 0);
  for (const z of [-0.36, 0.26]) box(0.02, 0.012, 0.5, trim, 0.86, 1.1, z);
  const shield = new THREE.Mesh(
    new THREE.PlaneGeometry(1.66, 0.82).rotateY(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: 0x9fb4ff,
      transparent: true,
      opacity: 0.06,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  shield.position.set(0.64, 1.4, 0);
  shield.rotation.z = 0.54;
  g.add(shield);

  // tub: floor, firewall, doors, pillars, headliner
  box(2.2, 0.05, 1.8, carpet, -0.25, 0.445, 0);
  box(0.06, 0.6, 1.8, carpet, 0.83, 0.75, 0);
  box(1.36, 0.015, 1.54, liner, -0.25, 1.72, 0);
  box(0.08, 0.04, 1.6, trim, 0.43, 1.7, 0);
  for (const s of [-1, 1]) {
    box(2.2, 0.62, 0.06, fabric, -0.25, 0.76, s * 0.87);
    box(2.2, 0.03, 0.1, trim, -0.25, 1.075, s * 0.85);
    box(0.5, 0.05, 0.1, trim, -0.3, 0.92, s * 0.8);
    box(0.08, 0.03, 0.03, chrome, 0.25, 0.97, s * 0.83);
    box(0.09, 0.012, 0.012, chrome, -0.12, 0.86, s * 0.83);
    box(0.02, 0.02, 0.04, trim, -0.16, 0.86, s * 0.81);
    strut(v(0.85, 1.07, s * 0.88), v(0.43, 1.73, s * 0.76), 0.07, trim);
    strut(v(-0.75, 1.07, s * 0.88), v(-0.75, 1.73, s * 0.76), 0.08, trim);
    strut(v(-1.35, 1.07, s * 0.88), v(-0.93, 1.73, s * 0.76), 0.1, trim);
    box(0.25, 0.015, 0.36, liner, 0.28, 1.7, s * 0.42);
    // door mirror
    box(0.06, 0.03, 0.1, trim, 0.72, 1.1, s * 0.94);
    box(0.12, 0.09, 0.16, bodyMat, 0.72, 1.13, s * 1.04);
    facingDriver(new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.07), mirrorMat), 0.655, 1.13, s * 1.04);
  }

  // dashboard, gauge cluster, vents, glovebox
  box(0.36, 0.25, 1.76, dashMat, 0.6, 0.975, 0);
  // rounded brow over gauges recessed into the dash face, seen through the top of the wheel
  const brow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 0.5, 6, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2),
    dashMat,
  );
  brow.position.set(0.47, 1.1, -0.42);
  g.add(brow);
  box(0.006, 0.15, 0.44, glowFace, 0.417, 1.02, -0.42);
  const gauge = (z: number) => {
    const gg = facingDriver(new THREE.Group(), 0.41, 1.02, z);
    gg.add(new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), gaugeFace));
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.051, 0.058, 14), glowRing);
    ring.position.z = 0.001;
    gg.add(ring);
    for (let i = 0; i <= 8; i++) {
      const a = 2.36 - (i / 8) * 4.71;
      const tick = box(0.004, 0.012, 0.001, glowRing, -Math.sin(a) * 0.042, Math.cos(a) * 0.042, 0.001, gg);
      tick.rotation.z = a;
    }
    const needle = new THREE.Group();
    needle.position.z = 0.003;
    box(0.006, 0.044, 0.002, needleMat, 0, 0.019, 0, needle);
    gg.add(needle);
    return needle;
  };
  const tach = gauge(-0.52);
  const speedo = gauge(-0.32);
  for (const z of [-0.07, 0.07, -0.78, 0.78]) {
    box(0.02, 0.045, 0.11, glowFace, 0.412, 1.065, z);
    for (const dy of [-0.01, 0.01]) box(0.022, 0.004, 0.1, trim, 0.41, 1.065 + dy, z);
  }
  box(0.01, 0.11, 0.32, trim, 0.415, 0.95, 0.45);
  box(0.012, 0.015, 0.05, chrome, 0.409, 0.985, 0.45);

  // radio: chassis, LCD, knobs, presets, cassette slot
  box(0.03, 0.1, 0.3, trim, 0.41, 0.99, 0);
  const rc = document.createElement("canvas");
  rc.width = 72;
  rc.height = 18;
  const rx = rc.getContext("2d")!;
  const radioTex = new THREE.CanvasTexture(rc);
  radioTex.magFilter = radioTex.minFilter = THREE.NearestFilter;
  radioTex.generateMipmaps = false;
  facingDriver(
    new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.04), new THREE.MeshBasicMaterial({ map: radioTex })),
    0.394,
    1.0,
    -0.01,
  );
  for (const z of [-0.125, 0.105]) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 8).rotateZ(Math.PI / 2), chrome);
    knob.position.set(0.39, 0.99, z);
    g.add(knob);
  }
  for (let i = 0; i < 5; i++) box(0.008, 0.012, 0.022, dashMat, 0.393, 0.956, -0.07 + i * 0.03);
  box(0.004, 0.006, 0.1, glowFace, 0.394, 1.031, -0.01);
  // climate knobs
  box(0.02, 0.07, 0.27, trim, 0.415, 0.9, 0);
  for (const z of [-0.08, 0, 0.08]) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 8).rotateZ(Math.PI / 2), dashMat);
    knob.position.set(0.4, 0.9, z);
    g.add(knob);
  }

  // steering column, wiper/blinker stalks, wheel
  const column = new THREE.Group();
  // placed so the gauges sit between the hub and the top of the rim from EYE
  column.position.set(0.12, 1.03, -0.42);
  column.rotation.z = -0.55;
  g.add(column);
  box(0.32, 0.07, 0.08, trim, 0.19, 0, 0, column);
  for (const s of [-1, 1]) {
    box(0.02, 0.018, 0.16, wheelMat, 0.07, -0.01, s * 0.11, column);
    box(0.025, 0.024, 0.04, stalkTip, 0.07, -0.01, s * 0.19, column);
  }
  const face = new THREE.Group();
  face.rotation.y = -Math.PI / 2;
  column.add(face);
  const wheel = new THREE.Group();
  face.add(wheel);
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 4, 14), wheelMat));
  box(0.11, 0.085, 0.045, dashMat, 0, 0, 0.01, wheel);
  box(0.02, 0.02, 0.002, chrome, 0, 0, 0.034, wheel);
  box(0.15, 0.035, 0.02, wheelMat, -0.12, -0.01, 0, wheel);
  box(0.15, 0.035, 0.02, wheelMat, 0.12, -0.01, 0, wheel);
  box(0.035, 0.15, 0.02, wheelMat, 0, -0.12, 0, wheel);

  // rear-view mirror (blank for now) + air freshener
  box(0.02, 0.04, 0.02, trim, 0.4, 1.7, -0.16);
  const rvm = new THREE.Group();
  rvm.position.set(0.39, 1.635, -0.16);
  rvm.rotation.y = -0.22;
  g.add(rvm);
  box(0.03, 0.085, 0.32, trim, 0, 0, 0, rvm);
  facingDriver(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.07), mirrorMat), -0.016, 0, 0, rvm);
  const freshener = new THREE.Group();
  freshener.position.set(0.38, 1.59, -0.09);
  g.add(freshener);
  box(0.003, 0.05, 0.003, chrome, 0, -0.025, 0, freshener);
  const tree = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.06, 3), flat(0x3fae5a));
  tree.position.y = -0.08;
  tree.scale.x = 0.2;
  freshener.add(tree);

  // center console, shifter, handbrake
  box(0.72, 0.27, 0.24, trim, 0.06, 0.585, 0);
  box(0.09, 0.03, 0.09, carpet, 0.18, 0.735, 0);
  box(0.02, 0.18, 0.02, chrome, 0.18, 0.81, 0);
  const shiftKnob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), dashMat);
  shiftKnob.position.set(0.18, 0.92, 0);
  g.add(shiftKnob);
  box(0.2, 0.03, 0.04, trim, -0.12, 0.76, 0).rotation.z = 0.25;

  // front buckets, pulled forward under the driver
  for (const s of [-1, 1]) {
    const z = s * 0.42;
    box(0.46, 0.3, 0.48, seatMat, -0.23, 0.62, z);
    box(0.14, 0.5, 0.48, seatMat, -0.53, 1.0, z).rotation.z = 0.12;
    box(0.1, 0.13, 0.24, seatMat, -0.56, 1.335, z);
  }

  // rear bench, early-90s sedan style: three places, contoured outboard seats, fold-up armrest
  const benchSeam = flat(0x34313f);
  box(0.44, 0.2, 1.56, seatMat, -1.0, 0.56, 0);
  box(0.14, 0.5, 1.56, seatMat, -1.21, 0.92, 0).rotation.z = 0.15;
  for (const s of [-1, 1]) {
    box(0.4, 0.04, 0.5, seatMat, -0.99, 0.68, s * 0.5);
    box(0.05, 0.42, 0.5, seatMat, -1.13, 0.93, s * 0.5).rotation.z = 0.15;
    box(0.02, 0.03, 0.04, chrome, -1.12, 0.68, s * 0.2);
    // parcel-shelf speakers
    const spk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 8), glowFace);
    spk.position.set(-1.3, 1.095, s * 0.5);
    g.add(spk);
  }
  box(0.06, 0.36, 0.26, benchSeam, -1.14, 0.9, 0).rotation.z = 0.15;
  box(0.16, 0.03, 1.6, trim, -1.3, 1.075, 0);

  function setRadio(text: string) {
    rx.fillStyle = "#0b1a12";
    rx.fillRect(0, 0, rc.width, rc.height);
    rx.fillStyle = "#7dffb0";
    rx.font = "bold 11px monospace";
    rx.textBaseline = "middle";
    rx.fillText(text, 3, rc.height / 2 + 1);
    radioTex.needsUpdate = true;
  }
  return { group: g, wheel, tach, speedo, freshener, setRadio };
}
