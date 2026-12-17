import {subtractRects} from './couronne-layout.js';

export const HELIX_FLOORS=Object.freeze({
 arrivee:'asphalt',esplanade:'esplanade-concrete','terrasse-est':'grip',parvis:'parvis-concrete',hall:'lobby',ancrage:'crown',
 laboratoires:'laboratory',archives:'archive','liaison-aegis':'bridge','quai-aegis':'deck',
});
const METAL=new Set(['archives','liaison-aegis','quai-aegis','bastion-annexe','bastion-passerelle','grand-escalier','rampe-est','escalier-est','montee-ouest','montee-est']);
export const helixStepType=id=>id==='arrivee'?'tarmac':METAL.has(id)?'metal':'concrete';
export const HELIX_FLOOR_REPORT=Object.freeze(Object.entries(HELIX_FLOORS));

const HALL=Object.freeze({id:'hall',x1:-19.6,x2:19.6,z1:-33.6,z2:-16.2});
export function helixParvisPatches(parvis){return [...subtractRects(parvis,[HALL]).map(p=>({...p,id:'parvis'})),HALL];}
export function helixCrownPatches(crown,rooms){
 const outer=subtractRects(crown,rooms).map(p=>({...p,id:'ancrage'}));
 return [...outer,...rooms.map(({id,x1,x2,z1,z2})=>({id,x1,x2,z1,z2}))];
}
export function helixDeckPatches(bridge,quay){
 return [{...bridge,x2:Math.min(bridge.x2,quay.x1)},{...quay}];
}
export function stripHelixDeckTops(T,geometry,height=12){
 const source=geometry.index.array,positions=geometry.attributes.position.array,normal=geometry.attributes.normal.array;
 const keep=new source.constructor(source.length);let n=0;
 for(let i=0;i<source.length;i+=3){
  const a=source[i]*3+1,b=source[i+1]*3+1,c=source[i+2]*3+1;
  if([a,b,c].every(j=>Math.abs(positions[j]-height)<.028&&normal[j]>.88))continue;
  keep[n++]=source[i];keep[n++]=source[i+1];keep[n++]=source[i+2];
 }
 geometry.setIndex(new T.BufferAttribute(keep.slice(0,n),1));
 return (source.length-n)/3;
}

export function createHelixFloorMaterials(T,{low=false}={}){
 const definitions={
  asphalt:['cc0','asphalt_03',0x646e81,.92,.022,3.9],
  concrete:['cc0','concrete_floor',0xaab2bd,.89,.02,3.25],
  'parvis-concrete':['cc0','concrete_floor',0x94adc0,.91,.025,3.8,'vesper-concrete'],
  'esplanade-concrete':['cc0','concrete_floor',0x9caec2,.86,.021,3.25,'vesper-concrete'],
  grip:['ligne9','anti_skid_tiles',0x8e9ba8,.72,.12,2.25],
  lobby:['ligne9','worn_tile_floor',0xadb4c0,.66,.03,2.8],
  laboratory:['ligne9','long_white_tiles',0xcdd9df,.71,.015,2.2],
  archive:['ligne9','metal_plate',0x788f9e,.72,.36,2.3],
  bridge:['ligne9','anti_skid_tiles',0x8497a6,.74,.42,1.8],
  deck:['ligne9','metal_plate',0x9fabb0,.82,.34,3.2],
  stair:['ligne9','metal_plate',0x8a969e,.78,.53,1.35],
 };
 const loader=new T.TextureLoader(),cache=new Map(),owned=new Set(),map=new Map(),jobs=[];
 let loaded=0,failed=0,disposed=false;
 for(const [name,[folder,file,color,roughness,metalness,tile,diffuse]] of Object.entries(definitions)){
  const material=new T.MeshStandardMaterial({color,roughness,metalness});
  material.name='HELIX / '+name; material.userData.tile=tile;map.set(name,material);
  const assets=[['map','diff',true],['roughnessMap','rough',false],...((!low||name==='asphalt'||name==='concrete'||name==='esplanade-concrete'||name==='parvis-concrete'||name==='lobby')?[['normalMap',folder==='cc0'?'normal':'nor',false]]:[])];
  for(const [channel,suffix,srgb] of assets){
   const path='./assets/'+folder+'/'+(folder==='ligne9'?'l9-':'')+(diffuse&&channel==='map'?diffuse:file)+'_'+suffix+'_512.jpg';
   if(!cache.has(path))cache.set(path,loader.loadAsync(new URL(path,import.meta.url).href).then(tex=>{
    if(disposed){tex.dispose();return null;}tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
    tex.anisotropy=low?2:4;owned.add(tex);loaded++;return tex;
   }).catch(()=>{failed++;return null;}));
   jobs.push(cache.get(path).then(t=>{if(!t||disposed)return;material[channel]=t;if(channel==='normalMap')material.normalScale.set(.27,.27);material.needsUpdate=true;}));
  }
 }
 return {get:id=>map.get(HELIX_FLOORS[id]||id),ready:Promise.all(jobs),
  stats:()=>({sectors:HELIX_FLOOR_REPORT,loaded,failed,textures:owned.size}),
  dispose(){if(disposed)return;disposed=true;owned.forEach(t=>t.dispose());map.forEach(m=>m.dispose());}};
}

const PAD_RADII={amber:12.7,steel:12.1,ice:10.5};
export function stripHelixPadRings(T,geometry,material){
 const r=PAD_RADII[material];if(!r)return 0;
 const source=geometry.index.array,p=geometry.attributes.position.array,keep=new source.constructor(source.length);
 let n=0;
 const near=i=>{
  const dx=p[i]-58,dz=p[i+2]+64,d=dx*dx+dz*dz;
  return Math.abs(p[i+1]-12.055)<.097&&d>(r-.102)**2&&d<(r+.102)**2;
 };
 for(let i=0;i<source.length;i+=3){
  if(near(source[i]*3)&&near(source[i+1]*3)&&near(source[i+2]*3))continue;
  keep[n++]=source[i];keep[n++]=source[i+1];keep[n++]=source[i+2];
 }
 if(n!==source.length)geometry.setIndex(new T.BufferAttribute(keep.slice(0,n),1));
 return (source.length-n)/3;
}
