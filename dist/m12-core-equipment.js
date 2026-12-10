import {roomCraft} from './m09-room-craft.js';

const dark=0x323d46,rail=0x80939e,rack=0x596c78,steel=0x9caab0,opaque=0x1e2b34,
 green=0x60bba9,blue=0x6bb2d3,amber=0xe0b57c;
// Module the player saw through the old overlaid glass. Its face now
// is the front of the drawer, supported by rails rather than a decal.
export const DIAGNOSTIC_POSITION=Object.freeze({x:0,y:1.55,z:.413,w:1.24,h:.30});

function drawRack(p,i){
 // Closed back and panel edges define the internal cavity. No pane
 // intersects the handles, indicators, nor the drawer face.
 p.shell([0,.075,0],[1.68,.15,.86],dark);
 p.shell([0,2.321,0],[1.68,.148,.87],rack);
 p.box([0,1.197,-.397],[1.62,2.13,.096],opaque);
 for(const side of [-1,1]){
  p.box([side*.789,1.194,-.003],[.119,2.132,.84],rack);
  p.box([side*.684,1.198,.404],[.053,2.126,.065],rail);
  p.box([side*.684,1.199,.204],[.043,2.124,.043],dark);
  for(const y of [.29,.9,1.48,2.08]) p.box([side*.682,y,.447],[.036,.025,.019],steel);
 }
 for(const y of [.23,.83,1.36,1.82])p.box([0,y,.102],[1.353,.043,.594],rail);
 for(const [j,y] of [.48,1.09,1.55,2.06].entries()){
  if(i===0&&j===2){
   const spec=DIAGNOSTIC_POSITION;
   p.box([0,spec.y,.218],[spec.w,.284,.319],dark);
   p.shell([0,spec.y,spec.z],[spec.w,spec.h,.065],rail);
   p.box([0,spec.y+.059,spec.z+.038],[.855,.104,.018],opaque);
   for(const u of [-.30,-.10,.10,.30])
    p.box([u,spec.y+.066,spec.z+.049],[.075,.029,.012],blue,{on:true});
   for(const u of [-.22,.22])p.box([u,spec.y-.077,spec.z+.070],[.046,.029,.070],dark);
   p.box([0,spec.y-.077,spec.z+.111],[.457,.036,.035],steel);
   continue;
  }
  // Alternate a visible empty shelf and a distinct power module.
  if(j===1&&i%3===2)continue;
  const w=j===3?1.22:1.16,depth=j===3?.46:.53;
  p.box([0,y,.141],[w,.33,depth],j===3?rail:rack);
  p.box([-.19,y+.016,.419],[.64,.113,.025],opaque);
  for(const u of [-.41,-.27,-.13,.01])p.box([u,y+.015,.435],[.065,.024,.016],dark);
  p.box([.372,y+.045,.425],[.076,.038,.023],(i+j)%3===0?amber:green,{on:true});
  p.box([.430,y-.065,.426],[.09,.049,.048],rail);
 }
}

export function createM12CoreEquipment(T,root,racks){
 const kit=roomCraft(T,root,'AEGIS / modules du noyau',{span:40});
 for(const [i,r] of racks.entries())drawRack(kit.mk(i===0?'Baie 1 · tiroir de diagnostic':'Baie '+(i+1),[r.x,r.y,r.z]),i);
 return kit.finish();
}
