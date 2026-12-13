// Author reference: eclairs_multicolores_webgpu(1).html.
// Stable meanings, not a random colour per trigger. Individual effects retain
// their own silhouettes, scale and timings.
export const ELECTRIC_SWATCH=Object.freeze({
 violet:0x963bff,blue:0x267dff,cyan:0x18e6ff,green:0x36ff64,
 yellow:0xffdf31,orange:0xff831e,red:0xff243f,pink:0xff42c8,white:0xf0f5ff,
});
const S=ELECTRIC_SWATCH;
export const ELECTRIC_ROLE=Object.freeze({
 storm:S.violet,ghju:S.pink,lylu:S.blue,portalCold:S.cyan,portalHot:S.pink,
 exposedCable:S.yellow,robotFailure:S.orange,core:S.white,
});
export const heroDischargeTint=id=>id==='lylu'?ELECTRIC_ROLE.lylu:ELECTRIC_ROLE.ghju;
export const electricCss=hex=>'#'+hex.toString(16).padStart(6,'0');
