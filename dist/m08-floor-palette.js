// Neutral JANUS material albedo: illuminated by local practical whites, not sepia.
export const JANUS_FLOOR_PALETTE=Object.freeze({
 wet:[0x636a73,'bitume',.36,.16,4],
 courtAsphalt:[0x565d65,'bitume',.74,.01,8],
 quayConcrete:[0x858d95,'beton',.88,.01,8.7],
 walkConcrete:[0x7f8992,'beton',.86,.02,8.7],
 resin:[0x6f7a83,'beton',.76,.02,8.7],
 controlTile:[0x77828d,'beton',.81,.045,8.7],
 joinStone:[0x6d7781,'beton',.87,.025,8.7],
 roofMembrane:[0x494f58,'bitume',.88,0,2.6],
 archiveDeck:[0x7b868f,'acier',.71,.42,5.9],
 deckGrid:[0x78838d,'caillebotis',.57,.54,1.5],
 runwayPatch:[0x616a73,'bitume',.79,.018,8.5],
 entryConcrete:[0x7c868f,'beton',.87,.01,4.7],
 quayConcretePass:[0x8a949e,'beton',.88,.015,8.9],
 loadingConcrete:[0x65707a,'beton',.88,.02,6.6],
 shopConcrete:[0x7e8891,'beton',.78,.035,5.9],
 machineBed:[0x586673,'beton',.85,.025,4.5],
 armSteel:[0x909da8,'acier',.57,.67,2.7],
 serviceDeck:[0x7c8994,'acier',.64,.59,3.8]
});
export const JANUS_FLOOR_SOURCE=Object.freeze({
 beton:'./assets/cc0/concrete_floor_diff_512.jpg',
 bitume:'./assets/cc0/asphalt_03_diff_512.jpg',
 acier:'./assets/ligne9/l9-metal_plate_diff_512.jpg',
 caillebotis:'./assets/ligne9/l9-rusty_metal_grid_diff_512.jpg'
});
export function janusFloorPractical(hex){
 const r=hex>>16&255,g=hex>>8&255,b=hex&255;
 if(r<=b+6&&g<=b+6)return hex; // preserve the cool night and brand colors
 const hi=Math.max(r,g,b);
 return ((Math.max(0,hi-10))<<16)|((Math.max(0,hi-5))<<8)|hi;
}
