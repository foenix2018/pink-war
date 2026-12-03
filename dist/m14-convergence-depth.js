import {WALLS,BRIDGES,TERRACES,DECKS,RAMPS,terrainHeight} from './m14-layout.js';

export const CONVERGENCE_SKY='./assets/cc0-m14-env/convergence-cuivre.webp';
export const UPLAND_STATIONS=Object.freeze([
 [-181,33,8,7,18],[-176,-83,9,7,19],[-125,-171,8,8,22],[49,-179,11,7,25],[167,-98,10,9,22],[171,97,9,8,16]
].map(([x,z,hx,hz,height])=>Object.freeze({x,z,hx,hz,height,y:terrainHeight(x,z)})));
export function convergenceWallBays({compact=false}={}){
 const b=[];
 for(const a of WALLS){
  const along=a.w>a.d,len=along?a.w:a.d,n=Math.max(2,Math.round(len/(compact?4.7:3.3))),width=len/n;
  for(let i=0;i<n;i++)b.push({a,along,width,centre:(i+.5-n/2)*width,detail:i%2===0});
 }
 return b;
}
export function paintConvergenceDepth({box,beam,inst,cyl},{compact=false}={}){
 let n=0,braces=0,collars=0;
 const draw=(...a)=>{n++;box(...a);};const rod=(...a)=>{n++;beam(...a);};
 const walls=convergenceWallBays({compact});
 for(const p of walls)for(const side of [-1,1]){
  const {a,along,width,centre,detail}=p,base=a.y;
  const f=(m,u,y,w,h,t,o=0)=>{
   const at=(along?a.z:a.x)+side*((along?a.d:a.w)*.5+t/2+o),span=centre+u;
   draw(along?a.x+span:at,base+y,along?at:a.z+span,along?w:t,h,along?t:w,m);
  };
  const accent=a.id.startsWith('lab')?'paint':a.id.startsWith('locks')?'gold':'steel';
  f('dark',0,1.08,width-.17,.25,.081);
  f(accent,0,1.25,width-.19,.063,.065,.044);
  f('concrete',0,5.25,width-.18,1.30,.078);
  f('steel',0,4.62,width-.20,.082,.14);
  f('rubber',-width*.42,5.20,.12,1.69,.06,.060);
  if(detail){
   f('dark',0,5.39,Math.min(width-.30,1.61),.65,.084,.057);
   for(const v of [-.21,0,.21])f('grate',0,5.39+v,Math.min(width-.38,1.48),.043,.089,.111);
  }
  f(accent,0,base>=44?6.43:6.14,width-.15,.077,.102);
 }
 for(const p of BRIDGES){
  const steps=Math.max(2,Math.ceil(p.w/(compact?5.8:4.7)));
  for(const s of [-1,1]){
   const z=p.z+s*(p.d*.5-.24),y=p.height-1.10;
   draw(p.x,y,z,p.w,.71,.29,'steel');draw(p.x,y-3.05,z,p.w,.32,.28,'dark');
   for(let j=1;j<=steps;j++){
    const le=p.x1+(j-1)*p.w/steps,ri=p.x1+j*p.w/steps,delta=(j%2?.2:p.w/steps-.2);
    rod([le+.12,y-.04,z],[le+delta,y-3,z],.20,'steel');
    rod([le+delta,y-3,z],[ri-.10,y-.03,z],.18,'steel');
    draw(ri-.05,y-.12,z,.17,.55,.44,'paint');braces++;
   }
  }
 }
 // The added rings are segmented maintenance access and are entirely attached
 // to the original centre tower envelope, not to the moving lift.
 const sx=35,sz=-83;
 for(const [j,y] of [41,58,88,103,127,144].entries()){
  const r=13-(y+30)/192*3.5,n0=compact?10:16;
  for(let i=0;i<n0;i++){
   const a=i/n0*Math.PI*2,b=(i+.94)/n0*Math.PI*2;
   const node=(t,h,r0)=>[sx+Math.cos(t)*r0,h,sz+Math.sin(t)*r0*.92];
   rod(node(a,y,r+.24),node(b,y,r+.24),.34,'dark');
   rod(node(a,y+.23,r+.27),node(b,y+.23,r+.27),.11,'steel');
   if(i%2===j%2)rod(node(a,y-.73,r-.64),node(a,y+.1,r+.34),.16,'steel','cyl');
  }
  collars++;
 }
 // Small side facilities on terrain shoulders; silhouetted roofs and recessed
 // high strips, with space remaining between them and the campaign structures.
 for(const {x,z,y,hx,hz,height:h} of UPLAND_STATIONS){
  const b=y-4;
  draw(x,b+h*.43,z,hx*2,h*.86,hz*2,'dark');
  draw(x,b+h-.70,z,hx*1.72,1.4,hz*1.76,'steel');
  for(const s of [-1,1]){
   inst('box','concrete',x+s*hx*.46,b+h*.92,z,hx*1.10,.33,hz*2.08,0,0,-s*.145);n++;
   draw(x+s*hx*.80,b+h*.74,z,hx*.32,.7,hz*1.91,'paint');
   for(let j=-1;j<=1;j++){
    draw(x+j*hx*.54,b+h*.63,z+s*(hz+.060),hx*.35,1.55,.14,'rubber');
    draw(x+j*hx*.54,b+h*.62,z+s*(hz+.141),hx*.29,.83,.090,'glass');
   }
  }
  for(const q of [-1,1])rod([x+q*hx*.35,b+h-.24,z-hz*.42],[x+q*hx*.35,b+h+3.1,z-hz*.42],.105,'steel','cyl');
 }
 let drains=0;
 for(const f of TERRACES){
  for(const s of [-1,1]){
   const x=f.x+s*f.w*.31,z=f.z,y=f.height;
   draw(x,y+.017,z,1.70,.013,.264,'rubber');
   for(let u=-.78;u<.79;u+=compact?.128:.103)draw(x+u,y+.027,z,.039,.010,.185,'grate');
   drains++;
  }
 }
 return {wallBays:walls.length,braces,collars,stations:UPLAND_STATIONS.length,drains,pieces:n};
}
