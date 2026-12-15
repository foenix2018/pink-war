// Explicit nocturnal values, applied at the surface rather than to global exposure or fog.
export const VESPER_NIGHT=Object.freeze({
 depot:0x39464d, office:0x424e53, base:0x263139, edging:0x46525a,
 roof:0x35424b, shutter:0x29343b,
 charcoal:0x5c6366, zinc:0x49545a, deep:0x293239,
 tower:0x323d49, towerConcrete:0x46515b, towerMetal:0x424e59, towerBase:0x28313a,
 darkPane:0x24353b, petrolPane:0x33515a, amberPane:0x503c25,
 farDark:0x273440, farPetrol:0x344c55, farAmber:0x665038,
 yard:0x2b3136, road:0x20262b, walk:0x333d44, paint:0x52534e,
});
export const VESPER_PBR=Object.freeze({
 charcoal:{roughness:.86,metalness:.06}, zinc:{roughness:.52,metalness:.61},
 glass:{roughness:.27,metalness:.36,reflection:.32}, road:{roughness:.83,metalness:.02}
});
export function officePane(column,floor,section){
 // A closed blind or unlit office is the default. Interior light is sparse and warm.
 if((column*7+floor*3+section*2)%17===6)return 'eastGlassWarm';
 return (column+floor+section)%4===0?'eastGlassBlue':'eastGlassDark';
}

export const VESPER_NIGHT_DISTRICT=Object.freeze({mist:0x303743,horizon:0x343b47,facades:Object.freeze([0x51606d,0x47545d,0x505562]),roofs:Object.freeze([0x43505c,0x3c4651,0x4a4b55])});
