import { actx } from "./context";
import { padStart, type PadVoice } from "./pad";
import { staticStart, type StaticVoice } from "./static";

export let padVoice: PadVoice | null = null;
let staticVoice: StaticVoice | null = null;
export let staticOn = true;

export function setStaticOn(on: boolean) {
  staticOn = on;
  if (staticVoice) staticVoice.setOn(on);
}

// Starts/stops the continuous voices: pad follows the headlights, static starts once audio runs.
export function updateVoices(lightsOn: boolean, chord: number) {
  if (lightsOn && !padVoice) padVoice = padStart();
  else if (!lightsOn && padVoice) {
    padVoice.stop();
    padVoice = null;
  }
  if (padVoice) padVoice.retune(chord);
  if (!staticVoice && actx && actx.state === "running") {
    staticVoice = staticStart(actx);
    staticVoice.setOn(staticOn);
  }
}
