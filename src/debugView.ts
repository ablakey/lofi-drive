import { BEAT_MAX_BPM, BEAT_MIN_BPM, beatDir } from "./audio/beat";
import { BEATS_PER_CHORD, CHORDS, chordBeat, chordNow } from "./audio/chords";
import { actx } from "./audio/context";
import { type DebugLane, debugEvents, debugOn, setDebugLogging } from "./audio/debugLog";
import { padVoice, staticOn } from "./audio/voices";
import { TOP_SPEED } from "./constants";
import { clamp } from "./util";
import { vehicle } from "./vehicle";

const debugBtn = document.getElementById("btn-debug")!;
const debugCv = document.getElementById("debug") as HTMLCanvasElement;
const dctx = debugCv.getContext("2d")!;
const DBG_LANES: DebugLane[] = ["chord", "lead", "bass", "kick", "hat", "pad", "static"];
const DBG_COLOURS: Record<DebugLane, string> = {
  chord: "#ffe29a",
  lead: "#ff8fa3",
  bass: "#6c5ce7",
  kick: "#2ec4b6",
  hat: "#b9a9d6",
  pad: "#8ecae6",
  static: "#888",
};
const DBG_PAST = 6;
const DBG_FUTURE = 2;

function setDebug(on: boolean) {
  setDebugLogging(on);
  debugCv.hidden = !on;
  debugBtn.setAttribute("aria-pressed", String(on));
}
debugBtn.addEventListener("click", () => setDebug(!debugOn));
window.addEventListener("keydown", (e) => {
  if (e.code === "KeyT" && !e.repeat) setDebug(!debugOn);
});

// actx.currentTime advances in coarse steps; interpolate with the wall clock for smooth motion.
let clockCtx = 0;
let clockPerf = 0;
function debugNow(ctx: AudioContext) {
  const ts = ctx.getOutputTimestamp ? ctx.getOutputTimestamp() : null;
  if (ts && ts.performanceTime! > 0 && ts.contextTime! > 0)
    return ts.contextTime! + (performance.now() - ts.performanceTime!) / 1e3;
  if (ctx.currentTime !== clockCtx) {
    clockCtx = ctx.currentTime;
    clockPerf = performance.now();
  }
  return clockCtx + (performance.now() - clockPerf) / 1e3;
}

export function drawDebug() {
  const dpr = window.devicePixelRatio || 1;
  const w = debugCv.clientWidth;
  const h = debugCv.clientHeight;
  if (debugCv.width !== Math.round(w * dpr)) {
    debugCv.width = Math.round(w * dpr);
    debugCv.height = Math.round(h * dpr);
  }
  dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  dctx.clearRect(0, 0, w, h);
  dctx.font = "10px ui-monospace, Menlo, monospace";
  dctx.textBaseline = "middle";
  if (!actx) {
    dctx.fillStyle = "#f6ecff";
    dctx.fillText("click or press a key to start audio", 10, h / 2);
    return;
  }
  const now = debugNow(actx);
  const labelW = 44;
  const top = 22;
  const laneH = (h - top - 4) / DBG_LANES.length;
  const pxPerSec = (w - labelW - 6) / (DBG_PAST + DBG_FUTURE);
  const nowX = labelW + DBG_PAST * pxPerSec;
  const xOf = (t: number) => nowX + (t - now) * pxPerSec;
  while (debugEvents.length && debugEvents[0].t + debugEvents[0].dur < now - DBG_PAST) debugEvents.shift();
  dctx.fillStyle = "#f6ecff";
  const bpm =
    beatDir === 1
      ? Math.round(BEAT_MIN_BPM + clamp(vehicle.speed / TOP_SPEED, 0, 1) * (BEAT_MAX_BPM - BEAT_MIN_BPM))
      : 0;
  dctx.fillText(
    `${CHORDS[chordNow].name}  beat ${Math.max(chordBeat, 1)}/${BEATS_PER_CHORD}  ${bpm ? bpm + " bpm" : "idle"}`,
    10,
    10,
  );
  DBG_LANES.forEach((lane, i) => {
    const y = top + i * laneH;
    dctx.fillStyle = "rgba(246,236,255,0.06)";
    if (i % 2 === 0) dctx.fillRect(labelW, y, w - labelW, laneH);
    dctx.fillStyle = "#b9a9d6";
    dctx.fillText(lane, 6, y + laneH / 2);
  });
  const contOn = { pad: !!padVoice, static: staticOn };
  for (const lane of ["pad", "static"] as const) {
    if (!contOn[lane]) continue;
    const y = top + DBG_LANES.indexOf(lane) * laneH;
    dctx.fillStyle = DBG_COLOURS[lane];
    dctx.globalAlpha = 0.5;
    dctx.fillRect(labelW, y + 3, w - labelW, laneH - 6);
    dctx.globalAlpha = 1;
  }
  for (const ev of debugEvents) {
    const y = top + DBG_LANES.indexOf(ev.lane) * laneH;
    const x = xOf(ev.t);
    dctx.fillStyle = DBG_COLOURS[ev.lane];
    if (ev.lane === "chord") {
      dctx.fillRect(x, top, 1, h - top - 4);
      dctx.fillText(ev.label, x + 3, y + laneH / 2);
    } else {
      const bw = Math.max(2, ev.dur * pxPerSec);
      dctx.fillRect(x, y + 3, bw, laneH - 6);
      if (ev.label) {
        dctx.fillStyle = "#1b1830";
        dctx.fillText(ev.label, x + 3, y + laneH / 2);
      }
    }
  }
  dctx.fillStyle = "#fff";
  dctx.fillRect(nowX, top, 1, h - top - 4);
}
