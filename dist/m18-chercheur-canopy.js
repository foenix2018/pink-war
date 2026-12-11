import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {HELIX_SERVICE_RACKS,HELIX_SYNOPTIC} from './m18-prise-de-decision.js';

export const CHERCHEUR_ZONE=Object.freeze({
 ceiling:20, railY:15.49, railX:-136.38, lampZ:-38.82,
 low:[-135.16,-132.84], drops:HELIX_SERVICE_RACKS.map(r=>Object.freeze({x:r.x,z:r.z,top:14.40})),
});

export function attachChercheurCanopy(T,parent){
 const p=CHERCHEUR_ZONE,group=new T.Group();
 group.name='HELIX / distribution suspendue et casquette d’éclairage du témoignage';parent.add(group);
 const batches=new Assembly();
 const pbr=(color,metalness=.46,roughness=.60)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const mats={frame:pbr(0x435657),zinc:pbr(0x8c9492,.65,.41),graphite:pbr(0x252f35),
  sleeve:pbr(0x796248,.16,.68),rubber:pbr(0x252728,.05,.79),paper:pbr(0xbaa579,.10,.85)};
 function add(k,g,transform){batches.add(g,mats[k],transform,false);g.dispose();}
 const box=(k,x,y,z,w,h,d,r=.016)=>add(k,r?bevelBox(w,h,d,Math.min(w,h,d,r*3)/3,1):new T.BoxGeometry(w,h,d),matrix([x,y,z]));
 const line=(k,points,r,n=6)=>points.slice(1).forEach((v,i)=>add(k,limb(points[i],v,r,r,n)));
 // Structural bridge above the testimony light. The short original supports
 // terminate into its lower face, while the paired rods reach the actual slab.
 box('graphite',-134,15.322,p.lampZ,2.88,.275,.62,.042);
 box('frame',-134,15.475,p.lampZ,3.04,.105,.76,.032);
 box('zinc',-134,15.183,p.lampZ,2.82,.095,.64,.020);
 for(const x of p.low){
  for(const z of [-39.065,-38.575]){
   box('frame',x,19.92,z,.32,.17,.28);
   box('zinc',x,15.59,z,.18,.13,.14);
   line('zinc',[[x,15.61,z],[x,19.86,z]],.035);
   for(const y of [15.76,19.72])box('graphite',x,y,z,.114,.10,.102,.018);
  }
  for(const dz of [-.22,.22])box('zinc',x,15.152,p.lampZ+dz,.22,.036,.083,.012);
 }
 // Covered overhead cable route, separate drops onto the existing rack tops.
 box('frame',p.railX,p.railY,-40.26,.46,.217,5.16,.031);
 box('zinc',p.railX,p.railY+.125,-40.26,.51,.061,5.18,.024);
 for(const z of [-42.31,-40.31,-38.31]){
  for(const x of [p.railX-.17,p.railX+.17]){
   line('zinc',[[x,15.65,z],[x,19.88,z]],.026);
   box('frame',x,19.93,z,.235,.17,.172);
  }
  box('zinc',p.railX,p.railY+.191,z,.66,.058,.103);
 }
 for(const r of p.drops){
  box('graphite',r.x,14.427,r.z,.32,.074,.29,.022);
  for(const dz of [-.076,.076]){
   const z=r.z+dz;
   line(dz<0?'sleeve':'rubber',[[r.x,14.46,z],[r.x,14.70,z],[r.x-.12,14.86,z],[r.x-.12,15.39,z]],.028);
   box('paper',r.x-.119,15.04,z,.064,.089,.066,.005);
  }
  box('frame',r.x-.10,15.35,r.z,.23,.162,.26,.026);
 }
 box('frame',-135.67,p.railY,-38.83,1.58,.174,.26,.028);
 box('zinc',-135.67,p.railY+.094,-38.83,1.60,.045,.30,.015);
 // A recessed conduit skirt at the back of the existing display, not a second station.
 const s=HELIX_SYNOPTIC,h=(x,y,z)=>[s.x+x*Math.cos(s.yaw)+z*Math.sin(s.yaw),s.y+y,s.z-x*Math.sin(s.yaw)+z*Math.cos(s.yaw)];
 const a=h(-.53,1.24,-.286),b=h(-.53,.125,-.286);
 line('rubber',[a,h(-.53,1.10,-.31),h(-.57,.93,-.33),b],.022);
 for(const y of [.23,.88])box('zinc',...h(-.53,y,-.294),.092,.045,.076,.010);
 batches.build(group);for(const q of batches.items)q.geometry.dispose();batches.items.length=0;
 return {stats:{drops:p.drops.length,ceiling:p.ceiling,batches:batches.meshes.length,triangles:batches.meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)},
  dispose(){group.removeFromParent();for(const m of batches.meshes)m.geometry.dispose();for(const m of Object.values(mats))m.dispose();}};
}
