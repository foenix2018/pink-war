import {janusRoofBands} from './m08-joint-roofs.js';
import {JANUS_SAS_SHELL} from './m08-centre-passage.js?v=2';

export const JANUS_ENCLOSED=Object.freeze(['ateliers','centre','couloir','securite','archives','supervision']);
export const JANUS_RAIN_SLOPE=.05;
export const JANUS_RAIN_LIP=.029;

export function planJanusWeatherRoof(areas,lift){
 const glazing=areas.filter(a=>JANUS_ENCLOSED.includes(a.id)).flatMap(a=>janusRoofBands(a)
  .filter(q=>q.open).map(({open:[z1,z2]})=>({kind:'skylight',area:a.id,x1:a.x1,x2:a.x2,z1,z2,y:a.roof,top:a.roof+.08})));
 const [west,east]=JANUS_SAS_SHELL.wings;
 const seam={kind:'sas-join',x1:west.x2,x2:east.x1,z1:JANUS_SAS_SHELL.z1,z2:JANUS_SAS_SHELL.z2,y:5.82,top:JANUS_SAS_SHELL.top};
 const shaft={kind:'shaft-cap',x1:lift.x-lift.hx-1,x2:lift.x+lift.hx+1,z1:lift.z-lift.hz-.50,z2:lift.z+lift.hz+1,y:21.97,top:22.09};
 return [...glazing,seam,shaft];
}

export function rainCabinCovers(obstacles,helix){
 return [
  ...obstacles.filter(o=>o.kind==='guardhouse'||o.kind==='booth'||o.kind==='quay-watch-roof').map(o=>{
   const over=o.kind==='guardhouse'?.03:0;
   return {x1:o.x-o.hx-over,x2:o.x+o.hx+over,z1:o.z-o.hz-over,z2:o.z+o.hz+over,top:o.kind==='quay-watch-roof'?o.y+o.height:o.kind==='guardhouse'?o.height:o.height-.02};
  }),{...helix,top:helix.h}
 ];
}

// Slabs, the join and the visible panes share exactly the same world plan as rain.
export function renderJanusWeatherRoof({plan,M,box,piece,quad,low}){
 let panes=0,spans=0;
 for(const p of plan){
  const {kind,x1,x2,z1,z2,y,top}=p,w=x2-x1,d=z2-z1,z=(z1+z2)*.5;
  if(kind!=='skylight'){
   box(M.graphite,x1,x2,y,top,z1,z2,{skip:[]});
   if(kind==='shaft-cap')for(const q of [z1+.10,z2-.10])piece(M.agedSteel,(x1+x2)*.5,top-.041,q,w+.12,.14,.13);
   spans++;continue;
  }
  // Existing openings become real glazing: still visible sky, no weather beneath.
  // Broad panes are submitted together by the existing geometry material batch.
  const h=y+.031;
  quad(M.skyGlass,[x1,h,z1],[w,0,0],[0,0,d]);
  for(const zc of [z1+.034,z2-.034])piece(M.agedSteel,(x1+x2)*.5,y-.027,zc,w,.112,.105);
  const n=Math.max(1,Math.ceil(w/(low?4.7:3.72)));
  for(let i=0;i<=n;i++){
   const x=x1+.033+(w-.066)*i/n;
   piece(i%3===0?M.helixSteel:M.agedSteel,x,y-.038,z,.093,.132,d);
  }
  panes++;
 }
 return {panes,spans};
}

// Write contiguous rain vertices and never emit a line that crosses a covered
// footprint below its roof, including its 5 cm wind lean.
export function updateJanusRainStreaks(R,eye,dt){
 const {pos,seeds,cache,roofAt}=R,refresh=R.x!==eye.x||R.z!==eye.z;
 let visible=0,roofClipped=0;
 for(let i=0;i<R.N;i++){
  const j=i*3;
  let seedY=seeds[j+1]-dt*22;if(seedY<0)seedY+=24;
  if(seedY<0)seedY=(seedY%24+24)%24;
  seeds[j+1]=seedY;
  const x=eye.x+seeds[j],z=eye.z+seeds[j+2],lower=eye.y-4+seedY,end=lower+.9;
  if(refresh)cache[i]=roofAt.lookup(x,z,x+JANUS_RAIN_SLOPE);
  const stop=cache[i]+JANUS_RAIN_LIP;
  if(stop>lower)roofClipped++;
  const start=Math.max(lower,stop,.025);
  if(start>=end)continue;
  const k=visible++*6;
  pos[k]=x+(JANUS_RAIN_SLOPE/.9)*(start-lower);pos[k+1]=start;pos[k+2]=z;
  pos[k+3]=x+JANUS_RAIN_SLOPE;pos[k+4]=end;pos[k+5]=z;
 }
 R.x=eye.x;R.z=eye.z;R.visible=visible;R.roofClipped=roofClipped;
 return visible;
}
