import {M01_CEILING_ROOMS} from './m01-ceiling-layout.js';
import {ROOMS} from './m01-extension-layout.js';

const palettes = {
 workshop:[0xffdfb5,.53,.74], triage:[0xd8f2ed,.58,.80], connector:[0xe2eddf,.29,.86],
 shop:[0xedcf9f,.51,.73], laboratory:[0xbfdce9,.41,.82],
 couloir:[0xc3d1dd,.16,.82], technique:[0xdfc3a9,.13,.78], cta:[0xadced9,.23,.77],
 vestiaires:[0xe1d6bb,.14,.76], remise:[0xd2d4d7,.26,.74],
 hall:[0xdde8ee,.51,.77], galerie:[0xd8ddcd,.29,.62], bureau:[0xe7d2af,.26,.70],
 serveur:[0xa0c9e8,.12,.87], registres:[0xd1d7dc,.22,.75], herbiers:[0xdfdfbc,.27,.68],
 serre:[0xdbe7d4,.88,.40], 'monte-charge':[0xb4c9da,.12,.82],
};
export const M01_LIGHT_PALETTES=Object.freeze(Object.fromEntries(
 Object.entries(palettes).map(([id,[tint,daylight,mix]])=>[id,Object.freeze({tint,daylight,mix})])
));
const coreRooms=M01_CEILING_ROOMS.map(({id,x,z,w,d,y,roofY})=>({id,x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2,ceiling:y,roofY}));
export function m01LightingRoom(x,y,z){
 // The same X/Z has daylight on top of a roof and practical light below it.
 return ROOMS.find(r=>r.ceiling>0&&y>=-.1&&y<r.ceiling+.12&&x>=r.x1&&x<=r.x2&&z>=r.z1&&z<=r.z2)
  ?? coreRooms.find(r=>y>=-.1&&y<r.roofY&&x>=r.x1&&x<=r.x2&&z>=r.z1&&z<=r.z2)
  ?? null;
}
const entries=[
 // Existing fittings in the workshop, triage and connector (ceiling kit).
 ...[-64.822,-53.5,-42.178].flatMap(x=>[12.2,17.6,23,28.4,33.8].map(z=>
  ['workshop',x,3.284,z,0xffd0a0,31,7.2,'z',true])),
 ['triage',-24,3.194,51.25,0xe2fff6,22,5.7,'z',true],
 ['triage',-24,3.194,59.65,0xe2fff6,24,5.7,'z',true],
 ['triage',-24,3.194,68.05,0xd7f0ff,21,5.7,'z',true],
 ['connector',-12.5,3.114,57.45,0xf6efcf,16,5.0,'z',true],
 // Enameled, ceiling-mounted tubes, never in the door openings.
 ['shop',-27,3.205,13.2,0xffd3a0,19,6.4,'z'],
 ['shop',-19,3.205,20.8,0xffe2b9,24,6.0,'x'],
 ['shop',-26,3.205,29.3,0xffd8ad,20,6.4,'z'],
 ['laboratory',-5.3,4.96,63.4,0xc3e6fa,32,8.0,'z'],
 ['laboratory',4.7,4.96,63.4,0xe2f3fc,23,6.2,'z'],
 ['laboratory',-4.8,4.96,54.0,0xcceafa,22,6.8,'z'],
 ['laboratory',4.8,4.96,54.0,0xdff4fd,24,6.4,'z'],
 // Undamaged lamps above the irrigation aisle, high up on the greenhouse glazing.
 ['serre',18.5,8.9,-80,0xe6eee4,34,11.0,'z'],
 ['serre',37.5,8.9,-85,0xf9edd4,30,11.0,'z'],
];
export const M01_ROOM_PRACTICALS=Object.freeze(entries.map(([room,x,y,z,color,intensity,range,axis,integrated=false])=>
 Object.freeze({room,x,y,z,color,intensity,range,axis,integrated})));
export function m01LocalScore(f,room,eye){
 if(!room||f.room!==room.id||f.intensity<=0) return Infinity;
 const d=Math.hypot(f.x-eye.x,f.y-eye.y,f.z-eye.z);
 return d<f.range+.45?d/Math.sqrt(f.intensity/12):Infinity;
}
