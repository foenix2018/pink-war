import {janusRoofBands} from './m08-joint-roofs.js';

// A pressed shell above each of the two southern bands. The shallow
// cross-section across the equipment hall reads from the loading dock.
// No panel or seam spans a 2 m roof opening, and the glass front stays clear.
export function planM08InterconnectionCovers(centre){
 if(!centre?.roof||centre.id!=='centre')return [];
 const w=centre.x2-centre.x1,x=centre.x1,base=centre.roof-.014;
 const outlines=[
  [[.055,0],[.09,1.3],[.17,2.4],[.26,2.87],[.42,2.81],[.50,2.02],[.64,1.83],[.84,1.64],[.95,0]],
  [[.044,0],[.095,1.4],[.19,2.22],[.30,2.3],[.41,2.26],[.46,3.55],[.66,3.52],[.73,2.71],[.86,1.73],[.962,0]]
 ];
 return janusRoofBands(centre).slice(-2).flatMap(({from,to},i)=>to-from<4?[]:[{
  z1:from+.28,z2:to-.22,base,section:outlines[i].map(([f,h])=>[x+f*w,base+h]),
  skin:i===0?'graphite':'corrugated',fascia:i===0?'steel':'aegis'
 }]);
}
export function renderM08InterconnectionCovers(areas,M,quad){
 const plans=planM08InterconnectionCovers(areas.find(a=>a.id==='centre'));
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);let triangles=0;
 const Q=(m,a,b,c,tri=false)=>{quad(M[m],a,sub(b,a),sub(c,a),tri);triangles+=tri?1:2;};
 for(const p of plans)for(let i=1;i<p.section.length;i++){
  const [x,y]=p.section[i-1],[X,Y]=p.section[i],a=[x,y,p.z1],b=[X,Y,p.z1],d=[x,y,p.z2];
  Q(i===1||i===p.section.length-1?'plate':p.skin,a,d,b);
  for(const [z,s] of [[p.z1,-1],[p.z2,1]]){
   const A=[x,p.base,z],B=[X,p.base,z],C=[X,Y,z],D=[x,y,z];
   if(Y>p.base+.001)Q(p.fascia,A,s===1?B:C,s===1?C:B,true);
   if(y>p.base+.001)Q(p.fascia,A,s===1?C:D,s===1?D:C,true);
   // Edge profile follows the structural fold; it's interrupted at the two
   // ends of each individual shell and cannot cross to the other band.
   if(y>p.base+.04&&Y>p.base+.04){
    const zz=z+s*.018;
    Q('plate',[x,y-.15,zz],[s===1?X:x,s===1?Y-.15:y,zz],[s===1?x:X,s===1?y:Y-.15,zz]);
   }
  }
 }
 return {covers:plans.length,triangles};
}
