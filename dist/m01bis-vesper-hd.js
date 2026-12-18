import {fetchPinkBinary} from './pink-binary-payload.js';

export const VESPER_01_DISTRICT=Object.freeze({
 hd:{name:'vesper-district-hd',bytes:1293364},
 compact:{name:'vesper-district-compact',bytes:870212}
});
const labels=['Fondations_Vesper','Voirie_Vesper','Bordures_Vesper','Faubourgs_Vesper','Baies_Vesper','Couronnes_Vesper','Toits_techniques_Vesper','Equipements_de_toit_Vesper'];
export function isRetiredVesperGround(o){return o?.isMesh&&/^Horizon \/ terrain continu · (west|bridge)$/.test(o.name);}
function grain(T,low,doc){
 if(!doc)return null;
 const n=low?64:128,canvas=doc.createElement('canvas');canvas.width=canvas.height=n;
 const c=canvas.getContext('2d');if(!c)return null;
 const a=c.createImageData(n,n);
 let seed=4271;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4,r=rng(),k=2*Math.PI/n;
  let v=241+3*Math.sin(k*x*2)*Math.cos(k*y*5)+(r-.5)*16;
  if(r<.065)v-=7+rng()*23;
  a.data[i]=v;a.data[i+1]=v;a.data[i+2]=v;a.data[i+3]=255;
 }
 c.putImageData(a,0,0);
 const tex=new T.CanvasTexture(canvas);tex.flipY=false;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.anisotropy=low?2:4;tex.colorSpace=T.SRGBColorSpace;return tex;
}
export async function makeVesper01District(T,{loader,scene,low=false,doc=globalThis.document,fetchImpl=globalThis.fetch}={}){
 const spec=VESPER_01_DISTRICT[low?'compact':'hd'];
 const url=new URL('./assets/m01bis/'+spec.name+'.glb.gz',import.meta.url);
 const raw=await fetchPinkBinary(url,{fetchImpl,expectedBytes:spec.bytes,
  valid:d=>new DataView(d.buffer,d.byteOffset,d.byteLength).getUint32(0,true)===0x46546c67});
 const {scene:root}=await loader.parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
 const names=new Map();
 root.traverse(o=>{if(o.isMesh)names.set(o.name,o);});
 if(labels.some(n=>!names.has(n)))throw Error('Quartier HD incomplet');
 const texture=grain(T,low,doc),retired=[];
 for(const n of labels){
  const o=names.get(n);o.receiveShadow=n!=='Baies_Vesper';o.castShadow=false;o.userData.noWorldShadow=true;
  const m=o.material;m.envMapIntensity=n==='Baies_Vesper'?.22:.18;
  if(texture&&n!=='Baies_Vesper'){
   m.map=texture;
   if(!low&&/Voirie|Toits|Fondations/.test(n)){m.bumpMap=texture;m.bumpScale=.023;}
   m.needsUpdate=true;
  }
 }
 scene.traverse(o=>{if(isRetiredVesperGround(o))retired.push(o);});
 root.name='Vesper 01 / tissu urbain HD';scene.add(root);
 let enabled=true,roofs=true;
 function setEnabled(on){enabled=!!on;root.visible=enabled;for(const m of retired)m.visible=!enabled;}
 setEnabled(true);
 return {
  root,setEnabled,setRoofVisibility(on){
   if(roofs===!!on)return;roofs=!!on;
   for(const n of ['Toits_techniques_Vesper','Equipements_de_toit_Vesper'])names.get(n).visible=roofs;
  },
  stats:()=>({enabled,roofs,profile:low?'compact':'hd',batches:names.size,retired:retired.length,
   bytes:raw.byteLength,triangles:[...names.values()].reduce((s,o)=>s+(o.geometry.index?.count??o.geometry.attributes.position.count)/3,0)})
 };
}
