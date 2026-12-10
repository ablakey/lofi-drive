import { currentChord, currentChordCount, voicesAt } from "./chords";
import { actx } from "./context";
import { padStart, type PadVoice } from "./pad";
import { staticStart, type StaticVoice } from "./static";

let padVoice: PadVoice | null = null;
let staticVoice: StaticVoice | null = null;
let staticHeard = false;
export let staticOn = false;

export function setStaticOn(on: boolean) {
  staticOn = on;
}

// Starts/stops the continuous voices to match the arrangement, the headlights and the static button.
export function updateVoices(lightsOn: boolean) {
  const voices = voicesAt(currentChordCount());
  const padWanted = lightsOn && voices.includes("pad");
  if (padWanted && !padVoice) padVoice = padStart();
  else if (!padWanted && padVoice) {
    padVoice.stop();
    padVoice = null;
  }
  if (padVoice) padVoice.retune(currentChord());
  if (!staticVoice && actx && actx.state === "running") staticVoice = staticStart(actx);
  const staticWanted = staticOn && voices.includes("static");
  if (staticVoice && staticWanted !== staticHeard) {
    staticHeard = staticWanted;
    staticVoice.setOn(staticWanted);
  }
}
