import {createEnemyFactory} from './enemies.js';
const scenes=new WeakMap();
export const fieldVisual=e=>({form:e.form,elite:!!e.elite,ranged:!!e.ranged||e.form==='stalker'||e.form==='probe'||['seer','brute','listener','bulwark','synth'].includes(e.form)});
const key=e=>[e.form,e.elite,e.ranged].join(':');
export function makeFieldVisualBank(create,discard,{capacity=8,clock=()=>performance.now()}={}){
 const reserves=new Map();
 let stock=0, frame;
 const stats={prebuilt:0,readyHits:0,liveBuilt:0,peakLiveBuilt:0,peakLiveMs:0};
 return {
  prime(sites,limit=capacity){
   const wanted=new Map();
   let done=0;
   for(const s of sites){
    const e=fieldVisual(s),id=key(e),n=(wanted.get(id)||0)+1;wanted.set(id,n);
    const group=reserves.get(id)||[];
    if(group.length>=n)continue;
    if(done>=limit||stock>=capacity)break;
    const mesh=create(e.elite,e.ranged,e.form);group.push(mesh);reserves.set(id,group);stock++;done++;stats.prebuilt++;
   }
   return done;
  },
  begin(){frame={count:0,ms:0};},
  take(site){
   const e=fieldVisual(site),group=reserves.get(key(e));
   if(group?.length){stock--;stats.readyHits++;return group.pop();}
   const t=clock(),mesh=create(e.elite,e.ranged,e.form);
   stats.liveBuilt++;frame.count++;frame.ms+=clock()-t;return mesh;
  },
  end(){stats.peakLiveBuilt=Math.max(stats.peakLiveBuilt,frame.count);stats.peakLiveMs=Math.max(stats.peakLiveMs,frame.ms);return frame.count;},
  stats:()=>({...stats,stock}),
  dispose(){for(const group of reserves.values())for(const m of group)discard(m);reserves.clear();stock=0;}
 };
}
export function m01VisualBank(T,scene){
 let bank=scenes.get(scene);if(bank)return bank;
 const flare=c=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.55,roughness:.65});
 const factory=createEnemyFactory({monster:new T.MeshStandardMaterial({color:0x374150,metalness:.45,roughness:.63}),monsterFace:new T.MeshStandardMaterial({color:0x161b23}),cyan:flare(0x82eaf6),rose:flare(0xeb416f),violet:flare(0x905ae1),pale:flare(0xe3e9ee)},{detail:'low'});
 bank=makeFieldVisualBank(factory.create,mesh=>{if(mesh.userData.dispose)mesh.userData.dispose();else mesh.dispatchEvent({type:'removed'});});
 scenes.set(scene,bank);
 return bank;
}
