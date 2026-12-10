import { crash } from "./audio/crash";
import { car, spinners, steerers } from "./car/car";
import { TOP_SPEED, WHEELBASE } from "./constants";
import { controls } from "./controls";
import { angleDiff, clamp } from "./util";
import { obstacles, updateChunks } from "./world/world";

export const vehicle = { heading: 0, speed: 0, steer: 0 };

let hitImpact = 0;
let hitKind = 0;

// Turns the car to slide along the surface with normal (nx, nz) instead of stopping dead.
function glance(nx: number, nz: number, fn: number, dt: number) {
  const { speed, steer } = vehicle;
  const dir = speed >= 0 ? 1 : -1;
  const tx = -nz;
  const tz = nx;
  const aim = (sign2: number) => Math.atan2(-tz * sign2 * dir, tx * sign2 * dir);
  const mx = Math.cos(vehicle.heading) * dir;
  const mz = -Math.sin(vehicle.heading) * dir;
  const side = mx * tx + mz * tz;
  let sign = side >= 0 ? 1 : -1;
  if (Math.abs(side) < 0.25) {
    const want = steer * dir;
    const a = angleDiff(vehicle.heading, aim(1));
    const b = angleDiff(vehicle.heading, aim(-1));
    sign = (want >= 0 ? a >= b : a <= b) ? 1 : -1;
  }
  const turn = angleDiff(vehicle.heading, aim(sign));
  vehicle.heading += turn * Math.min(1, dt * (6 + 8 * Math.abs(fn)));
}

// Three circles along the car's length pushed out of axis-aligned obstacle boxes.
function collide(dt: number) {
  const R = 1;
  const fx = Math.cos(vehicle.heading);
  const fz = -Math.sin(vehicle.heading);
  for (const off of [-1.6, 0, 1.3]) {
    let px = car.position.x + fx * off;
    let pz = car.position.z + fz * off;
    for (const o of obstacles) {
      const dx = px - o.cx;
      const dz = pz - o.cz;
      if (Math.abs(dx) > o.hx + R || Math.abs(dz) > o.hz + R) continue;
      let ox = dx - clamp(dx, -o.hx, o.hx);
      let oz = dz - clamp(dz, -o.hz, o.hz);
      let d = Math.hypot(ox, oz);
      let push = R - d;
      if (d < 1e-4) {
        if (o.hx - Math.abs(dx) < o.hz - Math.abs(dz)) {
          ox = dx >= 0 ? 1 : -1;
          oz = 0;
          push = o.hx - Math.abs(dx) + R;
        } else {
          ox = 0;
          oz = dz >= 0 ? 1 : -1;
          push = o.hz - Math.abs(dz) + R;
        }
        d = 1;
      }
      if (push <= 0) continue;
      const nx = ox / d;
      const nz = oz / d;
      px += nx * push;
      pz += nz * push;
      car.position.x += nx * push;
      car.position.z += nz * push;
      const fn = fx * nx + fz * nz;
      if (-vehicle.speed * fn > hitImpact) {
        hitImpact = -vehicle.speed * fn;
        hitKind = o.kind;
      }
      if (vehicle.speed * fn < 0) {
        glance(nx, nz, fn, dt);
        vehicle.speed *= 1 - 0.75 * fn * fn;
      }
      vehicle.speed *= 0.99;
    }
  }
}

export function step(dt: number) {
  const v = vehicle;
  if (controls.gas) v.speed += 8 * dt;
  if (controls.brake) v.speed -= (v.speed > 0.5 ? 26 : 8) * dt;
  if (!controls.gas && !controls.brake) v.speed -= Math.sign(v.speed) * Math.min(Math.abs(v.speed), 4 * dt);
  v.speed -= v.speed * 0.12 * dt;
  v.speed = clamp(v.speed, -7, TOP_SPEED);
  const maxSteer = 0.6 / (1 + Math.abs(v.speed) * 0.07);
  const target = ((controls.left ? 1 : 0) - (controls.right ? 1 : 0)) * maxSteer;
  v.steer += (target - v.steer) * Math.min(1, dt * 9);
  v.heading += (v.speed / WHEELBASE) * Math.tan(v.steer) * dt;
  car.position.x += Math.cos(v.heading) * v.speed * dt;
  car.position.z -= Math.sin(v.heading) * v.speed * dt;
  updateChunks(car.position.x);
  hitImpact = 0;
  collide(dt);
  if (hitImpact > 1.2) crash(hitImpact, hitKind);
  car.rotation.y = v.heading;
  car.rotation.x = clamp(-v.steer * v.speed * 4e-3, -0.06, 0.06);
  const spin = (v.speed / 0.42) * dt;
  spinners.forEach((s) => (s.rotation.z -= spin));
  steerers.forEach((s) => (s.rotation.y = v.steer));
}
