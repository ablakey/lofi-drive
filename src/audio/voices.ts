import { voiceWanted } from "./beat";
import { currentChord } from "./chords";
import { actx } from "./context";
import { padStart, type PadVoice } from "./pad";
import { staticStart, type StaticVoice } from "./static";

let padVoice: PadVoice | null = null;
let staticVoice: StaticVoice | null = null;
export let staticHeard = false;
export let staticOn = false;
export let padOn = true;

export function setStaticOn(on: boolean) {
  staticOn = on;
}

export function setPadOn(on: boolean) {
  padOn = on;
}

// Starts/stops the continuous voices: the arrangement decides, or the buttons in debug mode.
export function updateVoices() {
  const padWanted = voiceWanted("pad", padOn);
  if (padWanted && !padVoice) padVoice = padStart();
  else if (!padWanted && padVoice) {
    padVoice.stop();
    padVoice = null;
  }
  if (padVoice) padVoice.retune(currentChord());
  if (!staticVoice && actx && actx.state === "running") staticVoice = staticStart(actx);
  const staticWanted = voiceWanted("static", staticOn);
  if (staticVoice && staticWanted !== staticHeard) {
    staticHeard = staticWanted;
    staticVoice.setOn(staticWanted);
  }
}
