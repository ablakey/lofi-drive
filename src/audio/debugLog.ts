export type DebugLane = "chord" | "lead" | "bass" | "kick" | "hat" | "pad" | "static";

export type DebugEvent = {
  lane: DebugLane;
  t: number;
  dur: number;
  label: string;
};

export let debugOn = false;
export const debugEvents: DebugEvent[] = [];

export function setDebugLogging(on: boolean) {
  debugOn = on;
  debugEvents.length = 0;
}

export function dbg(lane: DebugLane, t: number, dur: number, label = "") {
  if (debugOn) debugEvents.push({ lane, t, dur, label });
}
