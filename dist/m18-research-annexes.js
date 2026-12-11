import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {attachHelixBenches} from './m18-janus-benches.js';

const SPECS=Object.freeze({
 's18-sector-4-0-furn':{file:'analysis-station',bytes:176188,light:0xffe6c1},
 's18-sector-4-1-furn':{file:'preparation-station',bytes:214148,light:0xb8e6ff},
});
export const researchAnnex=p=>Object.hasOwn(SPECS,p.id);
const isPrep=p=>p.id.endsWith('-1-furn');
const measurements=p=>[
 ...[-.436,.436].map(x=>[x,.455,.008,.107,.455,.51]),
 [0,.92,0,.575,.053,.52],
 ...(isPrep(p)?[
  [-.15,1.666,-.212,.372,.051,.237],
  [-.15,1.380,-.013,.324,.209,.008,'glass'],
  [-.15,1.362,-.417,.336,.273,.024],
  ...[-.495,.19].flatMap(x=>[-.417,-.011].map(z=>[x,1.361,z,.025,.290,.025])),
  [.385,1.045,-.105,.15,.06,.175],
 ]:[
  [0,1.055,-.078,.46,.085,.315],[-.142,1.402,-.283,.215,.219,.125],
  [-.134,1.51,-.08,.15,.116,.17],[.319,1.329,-.246,.166,.119,.046],
 ]),
];
const storageUnits=Object.freeze([
 {x:-1.84,z:-1.00,w:1.04,d:.59,h:1.58},
 {x:1.84,z:-1.00,w:1.04,d:.59,h:1.58},
]);
export function researchStorageColliders(plans){
 return plans.filter(researchAnnex).flatMap(p=>storageUnits.map((v,i)=>{
  const c=Math.cos(p.face),s=Math.sin(p.face);
  return {id:p.id+'-storage-'+i,kind:'chapter storage',x:p.x+v.x*c+v.z*s,z:p.z-v.x*s+v.z*c,y:p.y,
   hx:(Math.abs(c)*v.w+Math.abs(s)*v.d)/2,hz:(Math.abs(s)*v.w+Math.abs(c)*v.d)/2,height:v.h,navPad:.08};
 }));
}
export function fitResearchFurniture(colliders,plans){
 const map=new Map(plans.filter(researchAnnex).map(p=>[p.id,p]));
 const used=new Set();
 return colliders.flatMap(original=>{
  const id=original.id?.replace(/-part-\d+$/,''),p=map.get(id);
  if(!p)return [original];
  if(used.has(id))return [];
  used.add(id);
  const c=Math.cos(p.face),s=Math.sin(p.face);
  const parts=measurements(p).map(([x,y,z,hx,hy,hz,surface='metal'])=>({
   x:p.x+x*c+z*s,y:p.y+y+.011,z:p.z-x*s+z*c,axes:[[c,0,-s],[0,1,0],[s,0,c]],halves:[hx,hy,hz],surface
  }));
  const r=parts.map((q,i)=>({
   id:id+'-part-'+i,kind:original.kind,x:q.x,y:q.y-q.halves[1],z:q.z,
   hx:Math.abs(c)*q.halves[0]+Math.abs(s)*q.halves[2],
   hz:Math.abs(s)*q.halves[0]+Math.abs(c)*q.halves[2],
   height:q.halves[1]*2,navPad:.07,...(i?{ballistic:false}:{})
  }));
  r[0].shotParts=parts;
  r[0].shotBounds={x:p.x,z:p.z,y:p.y,hx:.55,hz:.585,height:Math.max(...r.map(q=>q.y+q.height))-p.y};
  return r;
 });
}

export function attachResearchAnnexes(T,root,plans,mats,{compact=false,light,fallback}={}){
 const chosen=plans.filter(researchAnnex),group=new T.Group();
 group.name='M18 / annexes d’analyse et de préparation';root.add(group);
 const benches=attachHelixBenches(T,group,chosen,SPECS,'m18-research',{compact,light,fallback});
 const all=[];
 const finish=(color,metalness=.31,roughness=.65)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const own={work:finish(0x536768),clean:finish(0xa6b2ae,.23,.55),alloy:finish(0x879a9c,.57,.45),
  casing:finish(0x333e46),tray:finish(0x97805c,.17,.76),joint:finish(0x282f32,.12,.87),hose:finish(0x826557,.18,.73)};
 for(const p of chosen){
  const dense=new Assembly(),room=new T.Group();room.name=p.key+' / revêtements';group.add(room);
  const s=Math.sin(p.face),c=Math.cos(p.face),prep=isPrep(p);
  const pt=([x,y,z])=>[p.x+x*c+z*s,p.y+y,p.z-x*s+z*c];
  function add(k,g,transform){dense.add(g,own[k]??mats[k],transform,!compact);g.dispose();}
  const b=(k,x,y,z,w,h,d,r=.016)=>add(k,r?bevelBox(w,h,d,Math.min(w,h,d,r*3)/3,1):new T.BoxGeometry(w,h,d),matrix(pt([x,y,z]),[0,p.face,0]));
  const l=(k,v,r)=>v.slice(1).forEach((a,i)=>add(k,limb(pt(v[i]),pt(a),r,r,6)));
  for(let i=0;i<5;i++){
   const x=(i-2)*1.074;
   b(prep?'clean':'work',x,1.49,-1.263,1.053,2.81,.088,.012);
   b('alloy',x,1.223,-1.205,1.051,.105,.052);
   b('casing',x,.167,-1.211,1.047,.236,.062);
   for(const a of [-.47,.47])b('joint',x+a,1.225,-1.175,.031,.067,.017,.004);
  }
  b('casing',0,2.991,-1.224,5.36,.222,.21,.022);
  b('alloy',0,3.102,-1.227,5.33,.038,.232,.009);
  for(const x of [-2.10,2.10]) {
   b('casing',x,2.404,-1.16,.33,.442,.165,.025);
   b('alloy',x,2.42,-1.064,.269,.35,.055,.014);
   for(const t of [-1,1])b('casing',x+t*.073,2.413,-1.028,.03,.069,.023,.005);
   l(prep?'hose':'joint',[[x,2.632,-1.14],[x,2.906,-1.155]],.035);
  }
  // Consumables sit off the worktop on two fitted storage units. Neither
  // projects beyond the bench front or into the circulation lane.
  for(const [i,v] of storageUnits.entries()){
   const {x,z,w,d,h}=v,k=prep?'clean':'work';
   b('casing',x,.067,z,w,.134,d,.032);
   b(k,x,h-.035,z,w,.07,d,.024);
   b('casing',x,h*.5,z-d*.42,w,.91*h,.065);
   for(const a of [-1,1])b(k,x+a*.488,h*.5,z,.063,h*.89,d-.03);
   for(let j=0;j<4;j++){
    const y=.224+j*.341;
    b('alloy',x,y,z,w-.114,.037,d-.078);
    for(let n=0;n<3;n++)if(j!==2||n!==1){
     const u=x+(n-1)*.29,zz=z+.014;
     b(j%2===0&&i!==1?'tray':k,u,y+.108,zz,.251,.159,.411,.017);
     b('clean',u,y+.129,zz+.208,.139,.041,.013,.003);
     b('joint',u,y+.121,zz+.217,.087,.014,.011,.003);
    }
   }
  }
  const x0=prep?.47:-.14;
  l(prep?'hose':'joint',[[x0,1.055,-.29],[x0,.99,-.48],[x0,.91,-.62],[x0,.91,-1.152],[x0,1.44,-1.155],[x0,1.44,-1.22]],.019);
  b('casing',x0,1.446,-1.212,.178,.14,.12,.02);
  b('alloy',x0,1.440,-1.145,.122,.102,.017,.007);
  for(const x of [x0-.040,x0+.040])b('joint',x,1.435,-1.133,.024,.021,.015,.004);
  for(const x of [-.56,.56]){
   b('alloy',x,4.274,.49,.09,.253,.099);
   b('casing',x,4.371,.49,.22,.059,.19);
  }
  b('casing',0,4.084,.49,1.63,.179,.408,.027);
  b('alloy',0,4.024,.49,1.53,.125,.331,.026);
  b(prep?'blue':'warm',0,3.950,.49,1.41,.03,.217,.008);
  light?.(...pt([0,3.80,.49]),prep?0xe0f3ff:0xffeee0,57,9);
  dense.build(room);for(const q of dense.items)q.geometry.dispose();dense.items.length=0;all.push(...dense.meshes);
 }
 return {ready:benches.ready,stats:benches.stats,dispose(){benches.dispose();group.removeFromParent();for(const m of all)m.geometry.dispose();for(const m of Object.values(own))m.dispose();}};
}
