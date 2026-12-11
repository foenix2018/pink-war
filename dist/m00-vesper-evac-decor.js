import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {compactFixedVertices} from './fixed-vertex-packing.js';

// The shelter is only a composed view of an evacuation notice and aid stop.
// Traffic lanes and the existing Vesper shots/time cues remain untouched.
export const VESPER_REPLIS=Object.freeze([{x:12.06,z:-56.42},{x:12.06,z:-61.37}].map(Object.freeze));
export function attachVesperEvacDecor(T,city){
 const group=new T.Group();city.add(group);group.name='Vesper / halte de secours';
 const runs=new Map(),fixed=[],mat={
  floor:new T.MeshStandardMaterial({color:0x99978f,roughness:.92}),
  steel:new T.MeshStandardMaterial({color:0x52636a,roughness:.65,metalness:.32}),
  amber:new T.MeshStandardMaterial({color:0xbba272,roughness:.8,emissive:0x91602f,emissiveIntensity:.23}),
  aid:new T.MeshStandardMaterial({color:0xb8c3ba,roughness:.90}),
  dark:new T.MeshStandardMaterial({color:0x354748,roughness:.82}),
  enamel:new T.MeshStandardMaterial({color:0x687d75,roughness:.87}),
  strip:new T.MeshStandardMaterial({color:0xd9d3a9,emissive:0xe9ca86,emissiveIntensity:.39}),
 };
 const b=(m,x,y,z,w,h,d)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);if(!runs.has(m))runs.set(m,[]);runs.get(m).push(g);};
 const get=(g,key,x,y,z)=>{const o=new T.Mesh(g,mat[key]);o.position.set(x,y,z);group.add(o);return o;};
 for(const [i,p] of VESPER_REPLIS.entries()){
  const {x,z}=p;
  b('floor',x,.05,z,3.44,.102,4.67);
  for(let j=0;j<4;j++)b('dark',x-.16,.105,z+(j-1.5)*1.12,2.94,.013,.024);
  b('amber',x-1.64,.112,z,.127,.013,4.51);
  for(const s of [-1,1])for(const u of [-1.40,1.43]){
   b('steel',x+u,1.534,z+s*2.11,.115,2.98,.114);
   b('dark',x+u,.17,z+s*2.11,.224,.141,.231);
  }
  b('steel',x,3.10,z,3.48,.187,4.59);
  b('enamel',x,2.982,z,3.203,.053,4.303);
  for(const dz of [-1.68,0,1.68])b('steel',x,2.932,z+dz,3.192,.096,.082);
  b('strip',x-1.09,2.882,z,.098,.039,3.80);
  b('aid',x+1.416,1.575,z,.070,2.66,4.57);
  b('enamel',x+1.345,.639,z,.076,.95,4.47);
  if(i===0){
   b('dark',x+1.176,.566,z,.53,.101,2.57);
   for(const dz of [-.98,.98])b('steel',x+1.176,.287,z+dz,.181,.476,.155);
   b('steel',x+1.32,1.919,z,.132,.71,2.33);
   b('aid',x+1.241,1.919,z,.039,.591,2.18);
   b('amber',x+1.215,2.076,z,.013,.086,1.87);
   for(const dz of [-.49,0,.49])for(const dy of [-.10,0,.098])b('dark',x+1.214,1.838+dy,z+dz,.010,.023,.34);
  }else{
   b('steel',x+1.074,.943,z,.641,.083,2.66);
   for(const dz of [-1.06,1.06])b('dark',x+1.086,.468,z+dz,.523,.84,.231);
   for(const dz of [-.62,.56]){
    b('dark',x+1.074,1.068,z+dz,.478,.172,.770);
    b('enamel',x+1.074,1.183,z+dz,.505,.072,.804);
    b('aid',x+.820,1.097,z+dz,.022,.066,.160);
   }
  }
 }
 for(const [k,g] of runs){
  const geom=mergeGeometries(g);g.forEach(p=>p.dispose());compactFixedVertices(T,geom);fixed.push(geom);get(geom,k,0,0,0);
 }
 function update(index){group.visible=index===3;}
 return {group,update,stats:()=>({stops:VESPER_REPLIS.length,draws:fixed.length,visible:group.visible}),dispose(){group.removeFromParent();fixed.forEach(g=>g.dispose());Object.values(mat).forEach(m=>m.dispose());}};
}
