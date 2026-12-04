import {m11ArchSection,M11_SPILL_BAYS,M11_DAM_BOTTOM,M11_DAM_CROWN} from './m11-gorge-structure.js';
import {BUILDINGS,AREAS,walkSurfaces,buildCollisions} from './m11-layout.js?v=clearance-1';
import {loft} from './geo.js';
export const VESPER_CLEARING_SKY='./assets/cc0-m11-env/vesper-eclaircie.webp';
export const INTAKE_SILHOUETTES=Object.freeze([
 {x:18,z:-70,y:32,r:3.85},{x:56,z:-78,y:33,r:3.42},{x:83,z:-66.3,y:31,r:3.06},
].map(Object.freeze));
export const CASCADE_AXES=Object.freeze([14,46,78]);
const rngFrom=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
export function runoffPlan(){
 const rnd=rngFrom(2254),spots=[];
 for(let x=-20;x<104;x+=2.56){
  const u=x+rnd()*.9;
  if(CASCADE_AXES.some(c=>Math.abs(u-c)<8.05)||[-20,3,26,49,72,95,104].some(c=>Math.abs(u-c)<1.70))continue;
  spots.push({x:u,y:4+rnd()*10.5,h:3+rnd()*10.7,w:.23+rnd()*.77});
 }
 return spots;
}
const floorOptions=[
 [-94,59,2],[-86,54,2],[-86,41,2],[-97,34.3,2],[-75,39.2,2],
 [-64,31.9,8],[-82,18.5,8],[-74,6.1,8],[-59,7.3,8],[-64,25,8],
 [-56,-10,12],[-59,-6.1,12],[-50,-18.9,12],[-40,-10,12],
 [-37,-47,25],[-25,-42,25],[-18,-38,25],[8,-38,25],[31,-38,25],
 [57,-37,25],[97,-35.8,25],[100,-60,32],[118,-77,32]
];
export function crossingDrainPlan(){
 const colliders=buildCollisions();
 return floorOptions.filter(([x,z,y])=>
  [-.95,.95].every(d=>walkSurfaces(x+d,z).some(f=>f.height===y))&&
  !colliders.some(b=>!b.walkableSurface&&y>=b.y-.05&&y<b.y+b.height+.22&&Math.abs(z-b.z)<b.hz+.25&&Math.abs(x-b.x)<b.hx+1.01)
 );
}
export function paintCrossingDepth(kit,{low=false}={}){
 const {box,rod,quad,add,stamp,sector}=kit;
 let details=0,louvres=0;
 const piece=(...v)=>{details++;box(...v);};
 const beam=(...v)=>{details++;rod(...v);};
 for(const [i,[x,z,y,w,d,h]] of BUILDINGS.entries()){
  sector('Vesper / plinthes habitées '+i);
  const family=i<2?'helix':i<7?'civic':'ordre';
  for(const s of [-1,1])for(const axis of ['x','z']){
   const side=axis==='x',along=side?d:w,fixed=side?x:z,centre=side?z:x,half=(side?w:d)*.5;
   const supports=(material,u,a,b,c,k=0)=>{
    const v=fixed+s*(half+c*.5+k),at=centre+u;
    piece([side?v:at,y+a,side?at:v],side?[c,b[1],b[0]]:[b[0],b[1],c],material);
   };
   // Exclude the front doorway and physical wayfinding. All brackets mount to existing facade.
   for(const u of [-along*.33,along*.33]){
    supports(family==='civic'?'wetRock':'paint',u,.57,[Math.min(along*.19,2.38),.53],.046,.072);
    supports('edge',u,.82,[Math.min(along*.19,2.38),.08],.06,.105);
    if(family==='civic'){
     // Tapered rain stain and rooted leaf clusters on the side without a threshold.
     if(axis==='x'||s<0)for(let k=0;k<(low?2:4);k++){
      const v=fixed+s*(half+.118),at=centre+u+(k-1)*.28;
      stamp('leaf','olive',[side?v:at,y+.075,side?at:v],[.43,.57,.53],[0,i*.53+k,0]); details++;
     }
    }
   }
   if(s>0&&axis==='z')continue;
   if(h>=6){
    const deck=h-.87,n=along>=12?2:1;
    for(let k=0;k<n;k++){
     const u=n===1?0:(k-.5)*along*.50,wide=Math.min(2.8,along*.27);
     supports('dark',u,deck,[wide,.77],.065,.024);
     supports('paint',u,deck+.42,[wide+.16,.11],.28,.071);
     for(const a of [-.25,-.08,.09,.26])supports('steel',u,deck+a,[wide-.19,.041],.074,.095);
     louvres++;
    }
   }
  }
  // Recover the civic roofs as sanded steel profiles, joined to the original parapet.
  for(const a of [1,-1]){
   const at=a*Math.min(d*.21,3.8);
   piece([x-w*.19,y+h+.42,z+at],[Math.min(w*.33,2.8),.24,.61],family==='civic'?'rust':'steel');
   if(family==='civic')beam([x-w*.29,y+h+.49,z+at],[x-w*.29,y+h+.54,z+at+.66],.05,'edge');
  }
 }
 const stains=runoffPlan();
 sector('Barrage / ruissellement ancien');
 for(const [i,p] of stains.entries()){
  const l=.49*p.w;
  function onArch(x,y){
   const index=M11_SPILL_BAYS.findIndex((r,i)=>i>0&&x<=r);
   if(index<1)return [x,y,-38.9];
   const a=M11_SPILL_BAYS[index-1],b=M11_SPILL_BAYS[index];
   const at=m11ArchSection(a,b,(x-a)/(b-a),(y-M11_DAM_BOTTOM)/(M11_DAM_CROWN-M11_DAM_BOTTOM));
   at[2]+=.041;return at;
  }
  const a=onArch(p.x-l*.48,p.y-p.h*.48),b=onArch(p.x+l*.57,p.y-p.h*.53);
  const c=onArch(p.x+l*.77,p.y+p.h*.49),d=onArch(p.x-l*.36,p.y+p.h*.67);
  quad(a,b,c,d,i%3===0?'rust':'wetRock',[0,0,.25,0,.25,2.3,0,2.3]);details++;

 }
 for(const [i,p] of INTAKE_SILHOUETTES.entries()){
  sector('Retenue / silhouettes '+i);
  const {x,z,y,r}=p,n=low?10:16,div=.73;
  add(loft([[-25,r*1.12,r*1.12,0],[-13,r,r,0],[18,r*.91,r*.91,0],[y-4.9,r*.83,r*.83,0],[y-4.2,r*.76,r*.76,0]],n),'concrete',[x,0,z]);
  add(loft([[y-5.67,r*.90,r*.90,0],[y-5.44,r*.94,r*.94,0],[y-5.23,r*.91,r*.91,0]],n),'steel',[x,0,z]);
  add(loft([[y-4.6,r*.78,r*.78,0],[y-1.6,r*.70,r*.70,0]],n),'paint',[x,0,z]);
  add(loft([[y-1.67,r*.77,r*.77,0],[y-.60,r*.62,r*.62,0],[y+.21,r*.46,r*.46,0]],n),'wetRock',[x,0,z]);details+=4;
  for(let j=0;j<(low?6:9);j++){
   const a=j*(Math.PI*2)/(low?6:9),c=Math.cos(a),s=Math.sin(a);
   beam([x+c*r*.912,19,z+s*r*.912],[x+c*r*.84,y-5.35,z+s*r*.84],.105,'edge',.085);
   piece([x+c*r*.73,y-2.95,z+s*r*.73],[.23,1.14,.42],j%3?'glass':'warmglass',-a);
   for(const h of [y-4.50,y-4.02])beam([x+c*r*div,h,z+s*r*div],[x+Math.cos(a+.48)*r*div,h,z+Math.sin(a+.48)*r*div],.040,'edge');
  }
  beam([x,y+.16,z],[x,y+3.1,z],.085,'edge',.06);
 }
 const drains=crossingDrainPlan();
 sector('Sols / collecte');
 for(const [x,z,y] of drains){
  piece([x,y+.014,z],[1.84,.010,.257],'rubber');
  for(let w=-.83;w<.86;w+=low?.145:.11)piece([x+w,y+.022,z],[.040,.010,.184],'edge');
 }
 return {facades:BUILDINGS.length,louvres,stains:stains.length,intakes:INTAKE_SILHOUETTES.length,drains:drains.length,details};
}
