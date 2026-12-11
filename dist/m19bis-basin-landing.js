export const BASIN_LANDING=Object.freeze({
 join:-245.8,north:-243.80,south:-245.14,forgeY:-3.03,basinY:-3.07,
 from:[7.935,17.055],to:[8.65,16.34],
});
const mix=(a,b,t)=>a+(b-a)*t;

export function basinLandingRails(){
 const p=BASIN_LANDING;
 return p.from.map((x,i)=>({a:[x,p.north],b:[p.to[i],p.south]}));
}
export function basinLandingCollision(){
 const p=BASIN_LANDING;
 return basinLandingRails().flatMap(({a,b},side)=>Array.from({length:5},(_,i)=>{
  const t=(i+.5)/5;
  return {id:'liaison-garde-corps-'+side+'-'+i,
   x:mix(a[0],b[0],t),z:mix(a[1],b[1],t),
   hx:.16,hz:.151,y:p.basinY,height:1.28,kind:'basin',surface:'metal'};
 }));
}
export function trimBasinEntry(deck){
 const low=deck.z-deck.hz,high=Math.min(deck.z+deck.hz,BASIN_LANDING.join);
 return {...deck,z:(low+high)*.5,hz:(high-low)*.5};
}

export function buildBasinLanding(T,{box,rod,ring,add}){
 const p=BASIN_LANDING,rails=basinLandingRails();
 for(const [i,{a,b}] of rails.entries()){
  const x=i===0?8.23:16.68;
  for(const yy of [.47,1.08])
   rod('wetSteel',[a[0],p.forgeY+yy,a[1]],[b[0],p.basinY+yy,b[1]],yy>.8?.056:.040);
  for(const t of [.22,.80]){
   const X=mix(a[0],b[0],t),z=mix(a[1],b[1],t),y=mix(p.forgeY,p.basinY,t);
   rod('iron',[X,y+.049,z],[X,y+1.12,z],.05);
   box('wetSteel',[X,y+.015,z],[.19,.084,.20],0,.027);
  }
  // The coolant lines run outboard and below the walkway. Both elbows are
  // braced to the landing, not through the playable area.
  const side=i===0?-1:1,yy=p.basinY-1.10;
  const nodes=[[x+side*.30,yy,-242.3],[x+side*.30,yy,-244.7],
   [x+side*.51,yy-.24,-245.4],[x+side*.69,yy-.73,-246.15],
   [x+side*.79,yy-1.24,-247.18],[x+side*.88,yy-1.90,-249.1]];
  for(let n=1;n<nodes.length;n++)rod('wetSteel',nodes[n-1],nodes[n],.31);
  for(const n of [1,3,5]){
   const [X,Y,Z]=nodes[n];ring('frost',.347,.045,X,Y,Z);
   rod('coal',[X,Y-.12,Z],[x, p.basinY-.39,Z],.091);
  }
  for(const z of [-246.75,-249.10]){
   box('frost',[p.to[i]-side*.23,p.basinY+.024,z],[.097,.029,.66],0,0);
   box('iron',[p.to[i]-.085,p.basinY-.39,z],[.67,.24,.31],0,.041);
  }
 }
 // The textured, fastened landing seam is a narrow tapered skin, rather
 // than one deck drawn over the other. The 4 cm visual step is blended here.
 const geo=new T.BufferGeometry(),y=p.basinY+.025,high=p.forgeY+.018;
 const corners=[[8.66,y,p.join-.54],[16.36,y,p.join-.54],[8.49,high,p.join+.33],[16.50,high,p.join+.33]];
 geo.setAttribute('position',new T.Float32BufferAttribute(corners.flat(),3));
 geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));
 geo.setIndex([0,2,1,1,2,3]);geo.computeVertexNormals();add(geo,'wetSteel');
 for(let i=0;i<9;i++){
  const x=8.94+i*.90;
  box('iron',[x,p.forgeY+.020,p.join+.11],[.73,.020,.071],0,.012);
  box('frost',[x,p.basinY+.036,p.join-.34],[.11,.019,.067],0,.009);
 }
 return {guardLinks:rails.length,coolantPipes:2,joint:p.join};
}
