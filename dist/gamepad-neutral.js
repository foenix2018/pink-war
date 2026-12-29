// Desktop controller lifecycle uses the same radial neutral zone as the
// analog movement adapter. Never rearm a held stick, trigger or button.
export const PAD_NEUTRAL_DEADZONE=.20;
export function isDesktopPadNeutral(pad){
 if(!pad)return true;
 const a=pad.axes||[];
 if(a.length<4||!Array.from(a).slice(0,4).every(Number.isFinite))return false;
 if(Math.hypot(a[0],a[1])>PAD_NEUTRAL_DEADZONE||Math.hypot(a[2],a[3])>PAD_NEUTRAL_DEADZONE)return false;
 return !Array.from(pad.buttons||[]).slice(0,18).some(b=>!!b?.pressed||(Number.isFinite(b?.value)&&b.value>.15));
}
// A menu may close while a gameplay button or a stick is still held.
// Keep reading its own navigation edges; only gate the gameplay output.
export function createPadReleaseGate(){
 let waiting=false;
 return {
  requireRelease(){waiting=true;},
  blocks(pad){if(waiting&&isDesktopPadNeutral(pad))waiting=false;return waiting;},
  reset(){waiting=false;},
  get waiting(){return waiting;}
 };
}
