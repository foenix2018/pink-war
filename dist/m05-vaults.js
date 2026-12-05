import {attachM05InspectionBays} from './m05-p9-inspection-bays.js';
// Original section profiles for Halles-Basses. Architectural shells only:
// collision, traction power, water and objectives still come from ligne9-layout.
export const LIGNE9_VAULTS=Object.freeze({
  hall:Object.freeze({axis:'z',spring:4.15,crown:5.97,exponent:.49,interval:4.25,relief:.19,tile:true}),
  quai:Object.freeze({axis:'x', spring:4.83, crown:7.92, exponent:.65, interval:7.6, relief:.24, tile:true}),
  tunnel:Object.freeze({axis:'x', spring:2.61, crown:3.18, exponent:.72, interval:5.7, relief:.10}),
  voie:Object.freeze({axis:'x', spring:3.86, crown:5.92, exponent:.61, interval:3.45, relief:.19}),
  sas:Object.freeze({axis:'z', spring:7.69, crown:9.94, exponent:.74, interval:3.28, relief:.29}),
});
const bounds=(r,axis)=>axis==='x'?[r.z1,r.z2,r.x1,r.x2]:[r.x1,r.x2,r.z1,r.z2];
const section=(r,v,t,depth=0)=>{
  const [a,b]=bounds(r,v.axis);
  return [(a+b)/2+(b-a)*.5*Math.cos(t),v.spring+(v.crown-v.spring)*Math.pow(t<=0||t>=Math.PI?0:Math.sin(t),v.exponent)-depth];
};
export function ligne9VaultY(r,cross){
  const v=LIGNE9_VAULTS[r.id];
  if(!v)return r.ceiling;
  const [a,b]=bounds(r,v.axis),t=Math.acos(Math.max(-1,Math.min(1,(2*cross-a-b)/(b-a))));
  return section(r,v,t)[1];
}
const sub=(a,b)=>a.map((n,i)=>n-b[i]);
export function buildLigne9Vault(r,{M,quad,piece,low}){
  const v=LIGNE9_VAULTS[r.id];
  if(!v)return null;
  const [a,b,from,to]=bounds(r,v.axis),N=low?20:28;
  const angle=i=>i*Math.PI/N;
  function pt(i,s,depth=0){
    const [cross,y]=section(r,v,angle(i),depth);
    return v.axis==='x'?[s,y,cross]:[cross,y,s];
  }
  let quads=0,ribs=0;
  function face(m,p,q,w){quad(m,p,sub(q,p),sub(w,p));quads++;}
  // Flip the longitudinal edge between floorplan axes so the intrados
  // always faces the floor. Profile strips are continuous across bays.
  function liner(m,i,s,e,d){
    if(v.axis==='x')face(m,pt(i,s,d),pt(i+1,s,d),pt(i,e,d));
    else face(m,pt(i,e,d),pt(i+1,e,d),pt(i,s,d));
  }
  for(let i=0;i<N;i++){
    const m=v.tile?(i<3||i>=N-3?M.dirtyTile:M.whiteTile):M.ceiling;
    liner(m,i,from,to,0);
  }
  const thick=r.id==='quai'?.64:r.id==='sas'?.68:r.id==='tunnel'?.32:.44;
  for(let s=from+.33;s+thick<to-.07;s+=v.interval){
    const e=s+thick;
    for(let i=0;i<N;i++){
      liner(r.id==='tunnel'?M.plate:M.concrete,i,s,e,v.relief);
      liner(r.id==='quai'?M.rust:M.steel,i,s+.07,s+.13,v.relief+.018);
      if(v.axis==='x'){
        face(M.dark,pt(i,s),pt(i+1,s),pt(i,s,v.relief));
        face(M.dark,pt(i+1,e),pt(i,e),pt(i+1,e,v.relief));
      }else{
        face(M.dark,pt(i+1,s),pt(i,s),pt(i+1,s,v.relief));
        face(M.dark,pt(i,e),pt(i+1,e),pt(i,e,v.relief));
      }
    }
    ribs++;
  }
  if(r.id==='quai'){
    // Spring-line cap and glazed wall frieze, above the signs and doorways.
    for(const z of [a+.24,b-.24]){
      piece(M.rust,(from+to)/2,4.50,z,to-from-.32,.145,.16);
      piece(M.dirtyTile,(from+to)/2,4.33,z,to-from-.32,.156,.195);
      piece(M.steel,(from+to)/2,4.487,z,to-from-.32,.036,.22);
    }
    // Cold industrial strip braced to the crown, not suspended in free air.
    for(const z of [36,58]){
      const y=ligne9VaultY(r,z)-.35;
      piece(M.dark,(from+to)/2,y,z,to-from-.6,.095,.42);
      for(let x=from+1.6;x<to-.8;x+=4.5)piece(M.steel,x,y+.095,z,.16,.28,.19);
    }
  }
  if(r.id==='hall')for(const x of [a+.075,b-.075]){
    const z=(from+to)/2,d=to-from-.10;
    piece(M.dirtyTile,x,4.04,z,.16,.29,d);
    piece(M.rust,x,4.29,z,.20,.07,d);
  }
  return {ribs,quads,bottom:v.spring-v.relief-.018};
}
function turn(M,quad,{cx,cy,z,r=.7,length=3}){
  const n=10,y=cy;
  for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n,b=2*Math.PI*(i+1)/n;
    const p=[cx+r*Math.cos(a),y+r*Math.sin(a),z],q=[cx+r*Math.cos(b),y+r*Math.sin(b),z];
    quad(M,p,sub(q,p),[0,0,length]);
  }
}
export function buildLigne9PumpGalleries(M,quad,piece){
  // Two elevated inspection catwalks, carried by brackets fixed to both
  // concrete walls. The existing tall crane, pumps and gangways stay put.
  const ranges=[[-92.9,-80.6],[-79.8,-61.1]];
  for(const z of [20.17,51.83]){
    const side=z<36?1:-1, edge=z+side*2.08;
    for(const [a,b] of ranges){
      const x=(a+b)/2,len=b-a,endZ=Math.max(z,edge);
      quad(M.grid,[a,9.37,endZ],[len,0,0],[0,0,-2.08]);
      quad(M.steel,[a,9.24,Math.min(z,edge)],[len,0,0],[0,0,2.08]);
      piece(M.dark,x,9.24,edge,len,.19,.16);
      for(const h of [9.94,10.48])piece(M.yellow,x,h,edge,len,.062,.062);
      for(let s=a+.16;s<=b;s+=1.75)piece(M.dark,s,9.37,edge,.066,1.18,.066);
      for(let s=a+.34;s<b;s+=3.8){
        // Closed triangular steel bracket under each span, not a floating block.
        const wall=z+side*.04,foot=edge-side*.045,dy=1.34,dz=foot-wall;
        const u=[0,dy,dz],p=[s-.105,7.89,wall];
        quad(M.plate,p,[.21,0,0],u);quad(M.plate,[s+.105,7.80,wall],[-.21,0,0],u);
        quad(M.dark,[s-.105,7.80,wall],[0,.09,0],u);
        quad(M.dark,[s+.105,7.89,wall],[0,-.09,0],u);
        piece(M.steel,s,7.70,z+side*.065,.39,1.67,.14);
      }
    }
    for(const x of [-89,-66]){
      // Cylindrical supply manifold physically sleeved at the wall.
      const start=Math.min(z,z+side*1.94);
      turn(M.rust,quad,{cx:x,cy:6.62,z:start,r:.47,length:1.94});
      turn(M.plate,quad,{cx:x,cy:6.62,z:start+.25,r:.51,length:.1});
      turn(M.dark,quad,{cx:x,cy:6.62,z:start+1.59,r:.52,length:.10});
    }
  }
  return {catwalks:4,manifolds:4,inspectionBays:attachM05InspectionBays(M,quad,piece)};
}
