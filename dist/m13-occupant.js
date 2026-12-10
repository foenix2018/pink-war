import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const OCCUPANT_URL=new URL('./assets/m13/occupant.pwm.gz',import.meta.url);
const color={suit:0x70858b,trousers:0x485d66,skin:0x9c796a,hair:0x40322d,seam:0x30464d,boots:0x273337,patch:0x84b0ae};

export function attachM13Occupants(T,subjects,{fetchImpl=globalThis.fetch}={}){
 let disposed=false,mode='loading',triangles=0,bytes=0;
 const owned=[];
 const ready=(async()=>{
  try{
   const r=await fetchImpl(OCCUPANT_URL,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Silhouette indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>2400||model.primitives.length!==7||model.primitives.some(p=>!color[p.material])){
    for(const p of model.primitives)p.geometry.dispose();
    throw Error('Silhouette hors budget');
   }
   for(let v=0;v<3;v++){
    const verts=[],normals=[],colors=[];
    for(const p of model.primitives){
     const g=p.geometry, a=g.attributes.position,n=g.attributes.normal;
     const c=new T.Color(p.material==='suit'?[0x728a92,0x897976,0x716e85][v]:p.material==='skin'?[0xa7806e,0x92725e,0x8e685c][v]:color[p.material]);
     for(const i of g.index.array){verts.push(a.getX(i),a.getY(i),a.getZ(i));normals.push(n.getX(i),n.getY(i),n.getZ(i));colors.push(c.r,c.g,c.b);}
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeBoundingSphere();owned.push(g);
   }
   for(const p of model.primitives)p.geometry.dispose();
   for(const [i,p] of subjects.entries()){
    p.o.geometry=owned[i%3];p.o.rotation.y=[-.11,.16,-.19][i%3];
    if(p.id.startsWith('bio-'))p.o.position.y-=.12; // feet land on the visible plinth
    p.o.material.roughness=.87;
   }
   mode='blender';triangles=subjects.length*model.triangles;bytes=packed.byteLength;return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 return {ready,stats:()=>({mode,triangles,bytes}),dispose(){disposed=true;for(const g of owned)g.dispose();}};
}
