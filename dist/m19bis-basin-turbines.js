import {fetchPinkBinary} from './pink-binary-payload.js';
const URL_ASSET=new URL('./assets/m19bis/basin-rotor.glb.gz',import.meta.url);
export const BASIN_ROTOR_BYTES=71044;

export function basinTurbineMount(p,index){
 const side=index===0?1:-1;
 return {
  saddles:[p.x-p.r*.49,p.x+p.r*.49],
  intake:[
   [p.x+side*p.r*.73,p.y-.30,p.z-1.42],
   [p.x+side*p.r*1.12,p.y-.30,p.z-1.42],
   [p.x+side*p.r*1.35,p.y-.57,p.z-1.55],
   [p.x+side*p.r*1.57,p.y-1.24,p.z-1.77],
   [p.x+side*p.r*1.58,p.y-3.61,p.z-1.77]
  ],
  rotor:[p.x,p.y,p.z+.94],
 };
}

export function detailBasinTurbine(T,p,index,{rod,box,ring}){
 const {r,z,y}=p,q=basinTurbineMount(p,index),bed=-14.93;
 for(const x of q.saddles){
  const pitch=y-r*.72,base=bed+.26;
  box('wetConcrete',[x,bed,z-.79],[r*.65,.75,r*.90],0,.145);
  box('coal',[x,(pitch+base)/2,z-.76],[r*.27,pitch-base,r*.56],0,.098);
  box('wetSteel',[x,pitch-.12,z-.70],[r*.46,.26,r*.71],0,.063);
  for(const s of [-1,1]){
   rod('iron',[x+s*r*.14,pitch-.14,z-r*.18],[x+s*r*.32,base,z+r*.08],.087*r);
   for(const a of [-.40,.12])rod('iron',[x+s*r*.184,pitch+.01,z+a],[x+s*r*.184,pitch+.115,z+a],.024*r);
  }
 }
 const radius=r*.172;
 for(let i=1;i<q.intake.length;i++){
  const a=q.intake[i-1],b=q.intake[i];
  rod(i%2?'frost':'wetSteel',a,b,radius,radius*.98);
  if(i===2||i===4){
   const axis=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
   const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),axis));
   ring('iron',radius*1.045,.082,...a,[e.x,e.y,e.z]);
  }
 }
 const last=q.intake.at(-1),d=last[1]-bed;
 box('wetConcrete',[last[0],bed,last[2]],[r*.50,.49,r*.52],0,.101);
 if(d>.15)rod('coal',[last[0],bed+.15,last[2]],[last[0],last[1],last[2]],radius*.62);
}

export function attachBasinRotors(rotors,specs){
 let mounted=0;
 const ready=Promise.all([
  import('./vendor/s19-gltf-loader.js'),
  fetchPinkBinary(URL_ASSET,{expectedBytes:BASIN_ROTOR_BYTES,valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70})
 ]).then(([{GLTFLoader},bytes])=>new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('.',URL_ASSET).href))
 .then(({scene})=>{
  const model=scene.getObjectByName('BasinRotor');if(!model?.children.length)return;
  for(const [i,root] of rotors.entries()){
   for(const item of [...root.children]){item.geometry?.dispose();item.removeFromParent();}
   const r=specs[i].r,instance=model.clone();instance.scale.set(r,r,r*.68);
   instance.name='05 / roue carénée';root.add(instance);mounted++;
  }
 }).catch(()=>{});
 return {ready,count:()=>mounted};
}
