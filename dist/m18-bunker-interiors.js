import {Assembly,bevelBox,limb,matrix} from './geo.js';

export const bunkerFurniture=p=>/^s18-sector-3-[01]-furn$/.test(p.id);
const maintenance=p=>p.id.endsWith('-0-furn');
const bounds=p=>maintenance(p)?[
 [-.43,.46,.014,.13,.46,.516],[.43,.46,.014,.13,.46,.516],[0,.93,0,.56,.05,.52],
 [0,1.31,-.42,.54,.34,.08],[0,1.33,-1.27,1.36,1.26,.15]
]:[
 [0,1.14,-1.012,1.25,1.14,.41]
];
export function fitBunkerFurniture(colliders,plans){
 const map=new Map(plans.filter(bunkerFurniture).map(p=>[p.id,p]));
 const used=new Set();
 return colliders.flatMap(c=>{
  const id=c.id?.replace(/-part-\d+$/,''),p=map.get(id);
  if(!p)return [c];
  if(used.has(id))return [];
  used.add(id);
  const a=Math.sin(p.face),b=Math.cos(p.face);
  const parts=bounds(p).map(([x,y,z,hx,hy,hz])=>({
   x:p.x+x*b+z*a,y:p.y+y,z:p.z-x*a+z*b,axes:[[b,0,-a],[0,1,0],[a,0,b]],halves:[hx,hy,hz],surface:'metal',
  }));
  const r=parts.map((q,i)=>({id:id+'-part-'+i,kind:c.kind,x:q.x,z:q.z,y:q.y-q.halves[1],
   hx:Math.abs(b)*q.halves[0]+Math.abs(a)*q.halves[2],hz:Math.abs(a)*q.halves[0]+Math.abs(b)*q.halves[2],
   height:q.halves[1]*2,navPad:.08,ballistic:i===0}));
  const min=k=>Math.min(...r.map(q=>q[k]-q['h'+k]));
  const max=k=>Math.max(...r.map(q=>q[k]+q['h'+k]));
  r[0].shotParts=parts;
  r[0].shotBounds={x:(min('x')+max('x'))/2,z:(min('z')+max('z'))/2,y:p.y,hx:(max('x')-min('x'))/2,hz:(max('z')-min('z'))/2,height:Math.max(...r.map(q=>q.y+q.height))-p.y};
  return r;
 });
}

export function renderBunkerInteriors(T,root,plans,mats,{compact=false,light}={}){
 const group=new T.Group();group.name='M18 / maintenance et distribution du bunker';root.add(group);
 const allBatches=[];
 const mat=(color,roughness,metalness)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const own={ graphite:mat(0x303a3e,.58,.35), trim:mat(0x788588,.48,.54), enamel:mat(0x62716f,.66,.28),
  pale:mat(0x9ca49a,.74,.22), lining:mat(0x44474a,.82,.16), rubber:mat(0x282e30,.88,.01),
  hazard:mat(0xcca562,.65,.16), insulated:mat(0x945438,.73,.11),
  status:new T.MeshBasicMaterial({color:0xa96a29}) };
 const selected=plans.filter(bunkerFurniture);
 for(const p of selected){
  const batches=new Assembly();allBatches.push(batches);
  const a=Math.sin(p.face),b=Math.cos(p.face);
  const pt=([x,y,z])=>[p.x+x*b+z*a,p.y+y,p.z-x*a+z*b];
  function add(k,g,transform){batches.add(g,own[k]??mats[k],transform,!compact);g.dispose();}
  const box=(k,x,y,z,w,h,d,r=.016,tilt=0)=>add(k,r?bevelBox(w,h,d,Math.min(w,h,d,r*3)/3,1):new T.BoxGeometry(w,h,d),matrix(pt([x,y,z]),[tilt,p.face,0]));
  const line=(k,points,r)=>points.slice(1).forEach((v,i)=>add(k,limb(pt(points[i]),pt(v),r,r,compact?6:9)));
  for(const x of [-2.32,2.32]){
   box('lining',x,1.58,-1.27,1.66,2.97,.085);
   box('trim',x,1.39,-1.212,1.61,.12,.064);
   for(const dx of [-.61,.61])box('graphite',x+dx,1.39,-1.17,.085,.19,.04);
  }
  box('graphite',0,.151,-1.29,6.1,.26,.115);
  const side=maintenance(p)?-1:1;
  for(const z of [-.54,.69,1.92,3.15]){
   box('lining',side*3.114,.635,z,.14,1.19,1.222,.013);
   box('trim',side*3.037,1.242,z,.104,.09,1.216,.013);
   for(const dy of [-.027,.027])box('graphite',side*2.983,1.242+dy,z+.40,.012,.014,.052,0);
  }
  for(const y of [2.26,2.50]){
   line(maintenance(p)?'insulated':'trim',[[side*1.50,3.54,-1.11],[side*2.94,3.54,-1.11],[side*3.035,3.45,-1.11],[side*3.035,y,-1.11],[side*3.035,y,3.91]],.026);
   for(const z of [-.1,1.10,2.30,3.62])box('graphite',side*3.08,y,z,.16,.09,.07);
   box('enamel',side*3.12,y,3.94,.106,.161,.14,.026);
  }
  // A wall riser meets the suspended raceway; hangers touch the slab at 4.4 m.
  box('graphite',0,3.54,-1.12,3.42,.186,.244,.034);
  for(const x of [-1.50,0,1.50]){
   box('trim',x,3.97,-1.13,.078,.86,.052);
   box('trim',x,4.35,-1.13,.29,.12,.22);
  }
  for(const x of [-.112,0,.112]){
   box('rubber',x,2.94,-1.14,.033,1.03,.032,0);
   box('trim',x,3.125,-1.135,.069,.095,.073);
  }
  box('graphite',0,4.27,.13,1.94,.27,.39,.042);
  box('trim',0,4.116,.13,1.77,.09,.31);
  box(maintenance(p)?'warm':'blue',0,4.061,.13,1.65,.029,.245);
  light?.(...pt([0,3.905,.44]),maintenance(p)?0xffdfac:0xc9dce6,45,8);
  light?.(...pt([0,2.42,1.2]),maintenance(p)?0xffe6c1:0xd9e6ed,13,6);
  if(maintenance(p)){
   // Repair bench, peg board, drawers and a separate ventilated wall cabinet.
   box('graphite',0,1.29,-1.27,2.72,2.52,.30,.042);
   for(const x of [-.89,0,.89]){
    box('enamel',x,1.27,-1.105,.845,2.39,.075);
    box('trim',x+.31,1.39,-1.046,.048,.215,.055);
    for(let i=0;i<5;i++)box('rubber',x,2.08+i*.043,-1.061,.49,.013,.01,0);
   }
   for(const x of [-.43,.43]){
    box('graphite',x,.46,0,.258,.92,.98);
    for(let i=0;i<4;i++){const y=.154+i*.19;box('enamel',x,y,.488,.224,.165,.027);box('trim',x,y+.033,.512,.119,.021,.029);}
   }
   box('pale',0,.93,0,1.12,.10,1.04,.031);
   box('graphite',0,1.31,-.42,1.08,.68,.16,.031);
   for(let j=0;j<7;j++)for(let i=0;i<13;i++)box('lining',(i-6)*.067,1.105+j*.063,-.334,.012,.012,.008,0);
   for(let i=0;i<4;i++){
    const x=(i-1.6)*.16,y=1.44-i%2*.08;
    line('trim',[[x,y,-.294],[x,y-.19,-.293]],.016);
    box(i%2?'hazard':'insulated',x,y-.133,-.291,.058,.103,.057,.024);
   }
   box('trim',.246,1.02,.224,.31,.078,.29,.032);
   box('graphite',.246,1.092,.224,.214,.091,.168,.026);
   for(const x of [.156,.328])box('trim',x,1.143,.224,.035,.02,.168);
   line('rubber',[[.36,1.008,-.15],[.44,.997,-.31],[.44,1.015,-.50],[.44,1.096,-1.10]],.021);
  }else{
   // Load distribution, with separate doors, recessed control windows and readable state.
   box('graphite',0,.092,-1.06,2.48,.184,.72,.036);
   box('graphite',0,1.21,-1.06,2.48,2.075,.72,.036);
   for(let i=0;i<3;i++){
    const x=(i-1)*.81;
    box('pale',x,1.205,-.685,.781,2.002,.048,.022);
    box('trim',x,.297,-.65,.73,.095,.044);
    box('graphite',x,1.65,-.65,.65,.437,.046,.023);
    box('lining',x,1.65,-.621,.588,.36,.016,.009);
    for(let j=0;j<4;j++)box('trim',x-.19+j*.126,1.65,-.608,.077,.102,.018,.006);
    for(let j=0;j<3;j++)box('status',x-.175+j*.17,1.765,-.605,.053,.027,.014,.006);
    for(let j=0;j<6;j++)box('graphite',x,.456+j*.052,-.65,.46,.013,.013,0);
    for(const y of [.57,1.90])box('trim',x-.366,y,-.638,.037,.139,.043);
    box('graphite',x+.336,1.03,-.641,.043,.19,.056,.013);
    box('hazard',x,2.085,-.654,.21,.057,.029,.008);
    line('insulated',[[x,2.232,-1.00],[x,2.52,-1.00],[x*.45,2.78,-1.10],[x*.45,3.46,-1.10]],.025);
   }
  }
  const room=new T.Group();room.name=p.key;group.add(room);
  batches.build(room);for(const q of batches.items)q.geometry.dispose();batches.items.length=0;
 }
 const meshes=allBatches.flatMap(b=>b.meshes);
 let signal='isolated';
 return {update(power){
   signal=power?'online':'isolated';
   own.status.color.setHex(power?0x54d9c4:0xa96a29);
  },stats:()=>({rooms:selected.length,signal,batches:meshes.length,
    triangles:meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)}),
  dispose(){group.removeFromParent();for(const m of meshes)m.geometry.dispose();for(const m of Object.values(own))m.dispose();}};
}
