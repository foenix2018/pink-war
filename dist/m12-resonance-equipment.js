import {keepWestWingGeometry} from './m12-optique-plan-v238.js?v=238';
import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {roomCraft} from './m09-room-craft.js';
import {RESONANCE_BAYS,bayPoint} from './m12-resonance-bays.js';

export const RESONANCE_EQUIPMENT_MODEL=new URL('./assets/m12/resonance-equipment.pwm.gz',import.meta.url);

export function createResonanceEquipment(T,parent,mats,{fetchImpl=fetch,onlyTriage=false}={}){
 const group=new T.Group();group.name='AEGIS / équipement de Résonance';parent.add(group);
 const make=(color,roughness,metalness,texture,emissive,emissiveIntensity=.20)=>new T.MeshStandardMaterial({
  color,roughness,metalness,map:texture?.map??null,emissive,emissiveIntensity});
 const kit={
  metal:make(0x9cabb1,.66,.42,mats.steel,0x40535c),
  rubber:make(0x344453,.89,.06,null,0x253139,.18),
  enamel:make(0xd0cec0,.68,.22,null,0x70695f,.25),
  foam:make(0x659183,.93,.01,null,0x344d46,.27),
  accent:make(0xaf6e4c,.69,.18,null,0x613728,.25),
  cyan:make(0x577a8d,.38,.28,null,0x327f9b,.48),
 };
 let mode='loading',triangles=0,bytes=0,closed=false,active=false,nativeKit=null;
 function fallback(){
  const p=roomCraft(T,group,'Équipement de secours',{span:40});
  for(const bay of RESONANCE_BAYS){
   if(onlyTriage&&bay.id!=='triage')continue;
   const write=(name,u,h,v)=>p.mk(name,bayPoint(bay,u,h,v),bay.facing*Math.PI/2);
   if(bay.id==='triage'){
    for(const u of [-1.03,1.03]){
     const cot=write('Brancard',u,0,-.52);
     cot.shell([0,.670,0],[.716,.095,2.18],0xa7b2b4);
     cot.shell([0,.75,0],[.656,.105,2.08],0x659183);
     cot.shell([0,.84,-.73],[.51,.104,.48],0xd0cec0);
     for(const s of [-1,1])for(const v of [-.84,.82]){
      cot.box([s*.268,.344,v],[.074,.47,.073],0x8c999d);
      cot.cyl([s*.277,.114,v],[.111,.111,.075],0x343b3c,{rz:Math.PI/2});
     }
     const shelf=write('Bouteilles d’oxygène',u*1.46,0,-1.81);
     shelf.box([0,1.37,0],[.57,.049,.31],0x98a0a5);
     for(const s of [-1,1])shelf.cyl([s*.119,1.57,0],[.071,.084,.368],0xc8cec5);
    }
   }else{
    const bench=write('Banc optique',0,0,-1.45);
    bench.shell([0,.985,0],[3.55,.105,.95],0x839bab);
    for(const x of [-1.6,1.6])for(const z of [-.33,.33])bench.box([x,.487,z],[.10,.952,.10],0x627984);
    for(const x of [-1.02,0,1.02]){
     bench.box([x,1.126,0],[.49,.18,.40],0x6a8590);
     bench.cyl([x,1.265,.028],[.145,.17,.351],0x9cabb1,{rx:Math.PI/2});
     bench.cyl([x,1.265,.211],[.109,.109,.032],0x65a4bc,{rx:Math.PI/2});
    }
    const inverter=write('Alimentation',-1.29,0,.70);
    inverter.shell([0,.49,0],[.655,.89,.65],0x4c5a65);
    inverter.box([0,.887,.337],[.34,.039,.028],0x68aabb,{on:true});
   }
  }
  nativeKit=p.finish();mode='native';triangles=nativeKit.triangles;
 }
 const ready=(async()=>{
  try{
   const res=await fetchImpl(RESONANCE_EQUIPMENT_MODEL);
   if(!res.ok)throw Error('Équipement de Résonance indisponible');
   const packed=new Uint8Array(await res.arrayBuffer());if(closed)return;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(!model.triangles||model.triangles>7600||model.primitives.length!==6||model.primitives.some(p=>!kit[p.material])){
    for(const p of model.primitives)p.geometry.dispose();
    throw Error('Équipement de Résonance invalide');
   }
   for(const p of model.primitives){
    let g=p.geometry;
    if(onlyTriage){const retained=keepWestWingGeometry(T,g);g.dispose();g=retained;}
    if(!g)continue;
    triangles+=(g.index?.count??g.attributes.position.count)/3;
    const o=new T.Mesh(g,kit[p.material]);o.name=group.name+' / '+p.material;
    o.userData.noWorldShadow=true;o.receiveShadow=true;group.add(o);
   }
   mode='blender';bytes=packed.byteLength;
  }catch{if(!closed)fallback();}
 })();
 return{group,ready,setActive(value){active=!!value;kit.cyan.emissiveIntensity=active?.92:.48;},
  stats:()=>({mode,active,triangles,bytes,batches:nativeKit?.drawCalls??group.children.length}),
  dispose(){if(closed)return;closed=true;nativeKit?.dispose();for(const m of Object.values(kit))m.dispose();
   for(const o of group.children)o.geometry.dispose();group.clear();group.removeFromParent();}
 };
}
