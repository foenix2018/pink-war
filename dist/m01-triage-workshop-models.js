import {limb,matrix} from './geo.js';
import {basinPlane,profileStrips} from './m01-greenhouse-basin.js';

// Exact triangle runs in the Blender material batches, validated by geometry
// fingerprint rather than deleting everything found inside a volume.
export const LEGACY_FURNITURE=[
 ['triage-north-desk','steel',1192,-28,49.5,3.3,1.2,1.1],
 ['triage-back-desk','steel',1236,-18,66.8,3.3,1.05,1.3],
 ['triage-south-cabinet','rust',13704,-29,68.8,2.4,.85,2.2],
 ['workshop-lathe','steel',1632,-62,26,3.2,1.3,1.2],
 ['convoy-crates','rust',13868,-34,78,1.8,2,1.9],
 ['workshop-bench','rust',14168,-44,16,4,1,1.12],
 ['workshop-rack','steel',1676,-51,34,1.6,3,1.8],
];
export const FINGERPRINTS=Object.freeze({"triage-north-desk":3460309277,"triage-back-desk":2802023429,"triage-south-cabinet":1792633253,"workshop-lathe":1510415069,"convoy-crates":3952387693,"workshop-bench":230099197,"workshop-rack":2035005885});

export function furnitureSignature(pos,index,first){
 let hash=2166136261;
 if(first*3+132>index.length)return null;
 for(let i=first*3;i<first*3+132;i++){
  const j=index[i];
  for(const a of [pos.getX(j),pos.getY(j),pos.getZ(j)]){
   if(!Number.isFinite(a))return null;
   hash=Math.imul(hash^Math.round(a*10000),16777619);
  }
 }
 return hash>>>0;
}
export function removeLegacyFurniture(g,material){
 const pos=g.getAttribute('position'),index=g.getIndex()?.array;
 if(!index)return [];
 const specs=LEGACY_FURNITURE.filter(([id,mat,start])=>mat===material&&furnitureSignature(pos,index,start)===FINGERPRINTS[id]);
 if(!specs.length)return [];
 const out=new Uint32Array(index.length-132*specs.length);
 let to=0,from=0;
 for(const [, ,first] of [...specs].sort((a,b)=>a[2]-b[2])){
  const chunk=index.subarray(from,first*3);out.set(chunk,to);to+=chunk.length;from=(first+44)*3;
 }
 out.set(index.subarray(from),to);
 // Keep a 32-bit index and reuse the untouched interleaved vertices.
 g.getIndex().array=out;g.getIndex().count=out.length;
 return specs.map(s=>s[0]);
}

function shapeTools(T,a,map,x,z){
 const add=(g,m,p)=>{a.add(g,m,p);g.dispose();};
 const box=(m,X,Y,Z,w,h,d)=>add(new T.BoxGeometry(w,h,d),map[m],matrix([x+X,Y,z+Z]));
 const point=([X,Y,Z])=>[x+X,Y,z+Z];
 const rod=(m,A,B,r,s=r,n=8)=>add(limb(point(A),point(B),r,s,n),map[m]);
 const ring=(w,d,c,X=0,Z=0)=>[
  [-w/2+c+X,-d/2+Z],[w/2-c+X,-d/2+Z],[w/2+X,-d/2+c+Z],[w/2+X,d/2-c+Z],
  [w/2-c+X,d/2+Z],[-w/2+c+X,d/2+Z],[-w/2+X,d/2-c+Z],[-w/2+X,-d/2+c+Z],
 ];
 const profile=(m,slices)=>{
  const rings=slices.map(([y,w,d,c,X,Z])=>[y,ring(w,d,c,X,Z)]);
  const at=matrix([x,0,z]),[last,top]=rings.at(-1);
  add(profileStrips(T,rings,.68),map[m],at);add(basinPlane(T,top,last),map[m],at);
 };
 const pull=(m,X,Y,Z,w=.23)=>{
  for(const s of [-1,1])rod(m,[X+s*w/2,Y,Z-.022],[X+s*w/2,Y,Z+.018],.013);
  rod(m,[X-w/2,Y,Z+.016],[X+w/2,Y,Z+.016],.014);
 };
 return {add,box,rod,profile,pull};
}

export function buildTriageFurniture(T,a,maps,replaced){
 for(const [id,, ,x,z,w,d,h] of LEGACY_FURNITURE){
  if(!id.startsWith('triage-')||!replaced.has(id))continue;
  const {box,rod,profile,pull}=shapeTools(T,a,maps,x,z);
  if(id==='triage-south-cabinet'){
   // Dark continuous casing with pressed door skins and a shadow at each joint.
   // Faces point into the room (-Z) rather than out through the exterior wall.
   profile('dark',[[.015,w-.20,d-.14,.13],[.12,w-.20,d-.14,.13],[.20,w,d,.12],[h-.085,w,d,.12],[h,w-.09,d-.09,.12]]);
   for(const s of [-1,1]){
    const X=s*.557;
    profile('steel',[[.23,1.07,.041,.013,X,-d/2+.011],[.28,1.10,.047,.015,X,-d/2+.006],[2.05,1.10,.047,.015,X,-d/2+.006],[2.10,1.07,.041,.013,X,-d/2+.011]]);
    for(let i=0;i<5;i++)box('dark',X,1.78+i*.037,-d/2-.021,.67,.011,.012);
    const grip=X-s*.385;
    for(const dy of [-.085,.085])rod('steel',[grip,1.09+dy,-d/2-.014],[grip,1.09+dy,-d/2-.071],.013);
    rod('steel',[grip,1.005,-d/2-.070],[grip,1.175,-d/2-.070],.015);
    box('rust',X,.59,-d/2-.021,.24,.065,.016);
   }
   continue;
  }
  // Body remains a cover object. Recesses are toe-kicks, drawer seams, and a
  // shallow knee inset, not a crawl-through opening in the ballistics proxy.
  profile('dark',[[.018,w-.28,d-.28,.12],[.095,w-.28,d-.28,.12],[.165,w-.17,d-.15,.17],[h-.16,w-.17,d-.15,.17]]);
  profile('steel',[[h-.159,w-.16,d-.12,.16],[h-.110,w,d,.17],[h-.046,w,d,.17],[h,w-.10,d-.10,.15]]);
  for(const X of [-1.04,1.04]){
   profile('steel',[[.15,.88,d-.11,.12,X,0],[.22,.91,d-.065,.12,X,0],[h-.16,.91,d-.065,.12,X,0]]);
   for(let i=0;i<3;i++){
    const y=.32+i*(h-.33)/3;
    box('rust',X,y,d/2-.022,.69,.095,.028);
    pull('steel',X,y+.009,d/2+.001);
   }
  }
  box('steel',0,.24,d/2-.078,1.12,.18,.041);
  const xPlate=id==='triage-north-desk'?-.47:.39;
  profile('rust',[[h-.003,.85,.39,.09,xPlate,-.18],[h+.018,.85,.39,.09,xPlate,-.18],[h+.068,.81,.35,.08,xPlate,-.18]]);
  box('steel',xPlate,h+.072,-.18,.69,.015,.25);
 }
}

export function buildWorkshopLathe(T,a,maps){
 const {add,box,rod,profile,pull}=shapeTools(T,a,maps,-62,26);
 profile('dark',[[0,2.99,1.10,.185],[.089,3.13,1.18,.19],[.146,3.19,1.24,.19],[.235,2.95,1.11,.16],[1.06,2.93,1.12,.17],[1.145,3.18,1.29,.19]]);
 profile('rust',[[1.136,3.18,1.29,.18],[1.195,3.22,1.30,.18],[1.270,3.14,1.25,.17]]);
 for(const X of [-.96,.89]){
  profile('steel',[[.238,1.06,.17,.052,X,.52],[.32,1.14,.20,.060,X,.52],[.91,1.14,.20,.060,X,.52],[1.00,1.06,.17,.053,X,.52]]);
  pull('dark',X,.86,.625,.30);
  for(let i=0;i<6;i++)box('dark',X,.42+i*.045,.625,.64,.015,.018);
 }
 // Twin guideways, chamfered headstock, jawed chuck, carriage and tailstock.
 for(const zz of [-.33,.33]){
  box('dark',0,1.295,zz,2.79,.11,.14);
  box('steel',0,1.363,zz,2.79,.049,.12);
 }
 profile('steel',[[1.30,.88,.86,.11,-1.03,0],[1.42,.88,.86,.11,-1.03,0],[1.81,.81,.74,.15,-1.08,-.035],[1.95,.56,.58,.13,-1.12,-.045]]);
 rod('dark',[-.70,1.65,0],[-.40,1.65,0],.245,.203,14);
 rod('steel',[-.41,1.65,0],[-.335,1.65,0],.180,.177,14);
 for(let i=0;i<3;i++){
  const angle=i*Math.PI*2/3,y=1.65+.127*Math.sin(angle),z=.127*Math.cos(angle);
  add(new T.BoxGeometry(.128,.065,.096),maps.steel,matrix([-62-.31,y,26+z],[angle,0,0]));
 }
 profile('rust',[[1.36,.62,.86,.085,.38,0],[1.44,.62,.83,.07,.38,0],[1.53,.47,.70,.07,.38,0]]);
 profile('steel',[[1.521,.29,.26,.055,.31,-.02],[1.67,.28,.25,.055,.31,-.02]]);
 profile('steel',[[1.34,.60,.72,.08,1.06,0],[1.43,.58,.69,.09,1.06,0],[1.76,.46,.54,.11,1.16,0],[1.82,.33,.41,.09,1.19,0]]);
 rod('steel',[1.03,1.65,0],[.65,1.65,0],.081,.066,12);
 rod('dark',[.66,1.65,0],[.54,1.65,0],.063,.008,12);
 rod('dark',[.38,1.46,.51],[.38,1.46,.72],.054,.05);
 add(new T.TorusGeometry(.117,.017,5,16),maps.steel,matrix([-62+.38,1.46,26.726]));
 for(const theta of [0,2.0944,4.1888])rod('steel',[.38,1.46,.726],[.38+.112*Math.cos(theta),1.46+.112*Math.sin(theta),.726],.012,.012,6);
}

export function buildConvoyCrates(T,a,maps){
 const {box,rod,profile,pull}=shapeTools(T,a,maps,-34,78);
 // Rescue-freight cases on a skid; lid overlap and edge channels carry the stack.
 for(const X of [-.61,0,.61])box('dark',X,.072,0,.14,.144,1.99);
 for(const Z of [-.64,.64])box('steel',0,.160,Z,1.79,.084,.31);
 for(const [Y,W,D,H,C,X,Z,mat] of [
  [.195,1.79,1.99,.96,.11,0,0,'steel'],
  [1.155,1.67,1.80,.745,.12,.02,-.025,'dark'],
 ]){
  profile(mat,[[Y,W-.09,D-.085,C,X,Z],[Y+.07,W,D,C,X,Z],[Y+H-.135,W,D,C,X,Z],[Y+H-.078,W-.09,D-.095,C,X,Z]]);
  profile('rust',[[Y+H-.093,W-.05,D-.06,C,X,Z],[Y+H-.060,W,D,C,X,Z],[Y+H-.023,W,D,C,X,Z],[Y+H,W-.10,D-.10,C,X,Z]]);
  for(const s of [-1,1]){
   const f=Z+s*(D/2+.001);
   for(const dx of [-.29,.29]){
    box('dark',X+dx,Y+H-.20,f,.13,.18,.029);
    rod('steel',[X+dx-.05,Y+H-.193,f+s*.022],[X+dx+.05,Y+H-.193,f+s*.022],.015,.015,8);
   }
   for(const side of [-.39,.39])box('rust',X+side,Y+.34,f,.027,.41,.035);
  }
  pull('steel',X,Y+.59,Z+D/2+.012,.29);
  for(const s of [-1,1])box('steel',X+s*(W/2-.012),Y+.31,Z,.032,.15,.38);
 }
}

export function buildWorkshopBench(T,a,maps){
 const {box,rod,profile,pull}=shapeTools(T,a,maps,-44,16);
 profile('dark',[[.018,3.69,.67,.185],[.11,3.72,.73,.185],[.21,3.85,.86,.16],[1.02,3.85,.86,.16]]);
 profile('steel',[[.987,3.91,.90,.17],[1.029,4,.99,.17],[1.087,4,.99,.17],[1.12,3.98,.96,.15]]);
 for(const [X,w] of [[-1.23,.99],[1.22,.95]]){
  profile('rust',[[.16,w-.065,.19,.04,X,.370],[.21,w,.24,.05,X,.366],[.96,w,.24,.05,X,.366],[.99,w-.055,.19,.04,X,.370]]);
  for(const y of [.36,.58,.80]){
   box('dark',X,y+.051,.485,w-.145,.031,.023);
   pull('steel',X,y,.491,.27);
  }
 }
 for(const s of [-1,1])rod('steel',[s*.49,.18,.416],[s*.64,.91,.416],.049,.030,8);
 // Mounted vice with dovetail-like base, twin jaws and screw; never loose on top.
 profile('dark',[[1.114,.74,.50,.07,.63,0],[1.17,.71,.46,.07,.63,0],[1.26,.55,.35,.08,.63,0]]);
 for(const [X,W] of [[.37,.15],[.81,.20]])profile('rust',[[1.22,W+.10,.35,.038,X,0],[1.31,W+.065,.37,.036,X,0],[1.45,W,.38,.032,X,0]]);
 rod('steel',[.45,1.32,0],[1.07,1.32,0],.052,.048,10);
 rod('steel',[1.06,1.28,-.20],[1.06,1.34,.20],.021,.021,8);
 for(const x of [.45,.71])box('steel',x,1.425,0,.031,.068,.37);
 // Low slotted parts tray at the other end.
 profile('rust',[[1.12,1.07,.42,.09,-.91,-.054],[1.148,1.10,.44,.09,-.91,-.054]]);
 for(const z of [-.25,.14])box('dark',-.91,1.184,z,1.04,.073,.035);
 for(const x of [-1.40,-1.05,-.76,-.412])box('dark',x,1.181,-.054,.031,.060,.366);
}

export function buildWorkshopRack(T,a,maps){
 const {box,rod,profile,pull}=shapeTools(T,a,maps,-51,34);
 // Wide faces are the accessible sides. Rear sheet maintains the cover proxy.
 for(const x of [-.71,.71])for(const z of [-1.39,1.39]){
  profile('steel',[[0,.163,.17,.036,x,z],[.065,.168,.17,.036,x,z],[.115,.102,.107,.023,x,z],[1.76,.102,.107,.023,x,z],[1.80,.078,.084,.019,x,z]]);
 }
 box('dark',-.60,.90,0,.064,1.70,2.77);
 for(const y of [.13,.92,1.77])profile('steel',[[y-.060,1.45,2.92,.080],[y-.020,1.60,3,.083],[y+.021,1.57,2.98,.078]]);
 for(const z of [-1.38,1.38])rod('rust',[.67,.20,z],[-.60,1.69,z],.036,.036,8);
 for(const [x,z,Y,W,D,H] of [
  [.03,-.83,.153,1.11,1.01,.50],[.07,.45,.153,1.16,1.22,.58],
  [.09,-.91,.942,.99,.82,.39],[.11,.23,.942,1.09,.92,.44],[.12,1.02,.942,1.04,.40,.34],
 ]){
  profile('rust',[[Y,W-.09,D-.075,.075,x,z],[Y+.082,W,D,.078,x,z],[Y+H-.077,W,D,.078,x,z]]);
  profile('dark',[[Y+H-.088,W-.028,D-.03,.078,x,z],[Y+H-.05,W+.031,D+.024,.08,x,z],[Y+H,W-.069,D-.067,.073,x,z]]);
  const front=x+W/2+.015;
  rod('steel',[front,Y+H*.66,z-.14],[front,Y+H*.66,z+.14],.016,.016,8);
  box('steel',front,Y+H*.45,z,.022,.097,.18);
 }
}
