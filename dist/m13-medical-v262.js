import {gunzipSync} from './vendor/fflate.module.js';
export const MEDICAL_PATIENTS_URL=new URL('./assets/m13/refit264/patients-biolab-v264.partage.glb.gz?v=264b',import.meta.url);
export const MEDICAL_VARIANTS=Object.freeze([0,1,2,1]);
export const isBioPatient=p=>p.id.startsWith('bio-pod-');

export function weaveNormal264(T){
 const N=32,data=new Uint8Array(N*N*4);
 const h=(x,y)=>(.6+.4*Math.cos(x*Math.PI/4))*Math.sin(y*Math.PI/4)*.26+Math.sin(x*Math.PI/4)*.17;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const dx=h(x+1,y)-h(x-1,y),dy=h(x,y+1)-h(x,y-1),k=4*(y*N+x),r=Math.hypot(dx,dy,1);
  data[k]=128-Math.round(126*dx/r);data[k+1]=128-Math.round(126*dy/r);data[k+2]=128+Math.round(126/r);data[k+3]=255;
 }
 const t=new T.DataTexture(data,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(16,16);
 t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;
 return t;
}

export function mountMedicalPatients262(T,subjects,legacy,{fetchImpl=globalThis.fetch}={}){
 const bio=subjects.filter(isBioPatient),created=[];
 const geometries=new Set(),mats=new Set();let weave=null;
 let disposed=false,mode='medical-native',triangles=0,bytes=0;
 const discard=()=>{for(const g of geometries)g.dispose();for(const m of mats)m.dispose();geometries.clear();mats.clear();weave?.dispose();weave=null;};
 const ready=(async()=>{
  try{
   const request=fetchImpl(MEDICAL_PATIENTS_URL,{signal:AbortSignal.timeout?.(8000)});
   const [r]=await Promise.all([request,legacy.ready]);
   if(disposed||!r.ok)throw Error('Combinaisons indisponibles');
   const packed=new Uint8Array(await r.arrayBuffer());
   if(packed.byteLength>590000)throw Error('Combinaisons hors budget');
   const maps=legacy.atlases();
   if(maps.length!==3||!maps.every(Boolean))throw Error('Atlas des visages indisponibles');
   const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
   const raw=gunzipSync(packed),gltf=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
   weave=weaveNormal264(T);
   gltf.scene.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);for(const m of [].concat(o.material)){mats.add(m);
    if(m.name.startsWith('Combinaison / sergé')){m.normalMap=weave;m.normalScale?.set(.30,.30);m.roughness=.91;m.needsUpdate=true;}
    const i=/Rocketbox atlas ([0-2])/.exec(m.name);if(i){m.map=maps[Number(i[1])];m.alphaTest=.36;m.transparent=false;m.depthWrite=true;m.needsUpdate=true;}
   }}});
   if(disposed){discard();return false;}
   const roots=[1,2,3].map(i=>gltf.scene.children.find(n=>n.name.startsWith('Patient-0'+i)));
   if(roots.some(x=>!x))throw Error('Variantes de visages absentes');
   for(const [i,p] of bio.entries()){
    const n=roots[MEDICAL_VARIANTS[i]].clone(true);
    n.name='BIO-LAB / Patient '+String(i+1).padStart(2,'0')+' · yeux fermés';
    n.position.copy(p.o.position);n.position.y-=.117;n.rotation.y=[-.08,.09,.16,-.05][i];
    n.traverse(o=>{if(o.isMesh){const g=o.geometry;triangles+=(g.index?.count??g.attributes.position.count)/3;o.userData.noWorldShadow=true;}});
    p.o.parent.add(n);p.o.visible=false;p.visual=n;created.push([p,n]);
   }
   mode='medical-blender';bytes=packed.byteLength;return true;
  }catch{discard();return false;}
 })();
 return {ready,stats:()=>({mode,medical:bio.length,loaded:mode==='medical-blender',triangles,bytes}),dispose(){
  disposed=true;
  for(const [p,o] of created){o.removeFromParent();p.visual=null;p.o.visible=true;}
  discard();
 }};
}
