import {planM20MemoryGallery} from './m20-memory-gallery-shell.js';

export function renderM20MemoryGalleryFinish(bridges,rooms,{box,beam,light,fixtureBox=box}){
 const p=planM20MemoryGallery(bridges),r=rooms.find(s=>s.id==='sector-4');
 if(!p||!r)return;
 const {y,half,link,stations}=p,z=link.z;
 // The beam line follows the existing arch stations. Feet remain untouched.
 for(const side of [-1,1]){
  const n=z+side*(half-1.62);
  for(let i=1;i<stations.length;i++){
   const a=stations[i-1],b=stations[i],w=b-a-.56,x=(a+b)/2;
   box(x,y+4.31,n,w,.081,.21,'steel');
   box(x,y+4.248,n,w-.12,.040,.137,'dark');
   fixtureBox(x,y+4.177,n,1.96,.082,.240,'ivory');
   fixtureBox(x,y+4.127,n,1.78,.019,.170,'blue');
   for(const u of [a+.55,b-.55])box(u,y+4.649,n,.063,.632,.16,'steel');
   if(i%2!==0)light(x,y+3.99,n,0xc0e4ff,13,9.0);
  }
  // Slim line marking inlaid along the edge without obstructing the passage.
  box((stations[0]+stations.at(-1))/2,y+.070,z+side*2.35,stations.at(-1)-stations[0],.014,.055,'steel');
 }
 // Archive hall threshold, fixed to the roof rather than floating over the entry.
 for(const side of [-1,1]){
  const n=r.z+side*3.47,west=r.x-r.w/2;
  box(west+2.2,r.height+r.h-.51,n,4.26,.092,.28,'dark');
  box(west+2.2,r.height+r.h-.566,n,4.0,.021,.140,'blue');
  for(const u of [west+.34,west+3.95])beam([u,r.height+r.h-.50,n],[u,r.height+r.h-.14,n],.08,'steel');
  light(west+2.2,r.height+r.h-.71,n,0xd5e9ff,14,11);
 }
}
