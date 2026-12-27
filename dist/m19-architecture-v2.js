// Architectural shell by zone. Inherits the campaign's visibility and lighting; never registers gameplay colliders.
import {gunzipSync} from './vendor/fflate.module.js';
const zones=new Set(['forge','bassin','usine','cathedrale','hall','ile','ascension','galeries','seuil']);
// A small precomputed contact-shadow mask below the new ribs. Single transparent draw per enclosed hall;
// no point lights, screen-space pass or cast-shadow maps. Footprints follow the existing walkable slab.
const contacts={hall:[324.85,-344.7,43.2,30.5,46.89,[305,312.4,319.8,327.2,334.6,342]],
 usine:[168,-344.7,54,32.2,46.89,[145,154,163,172,181,190]],
 cathedrale:[105,-344.7,52,36.8,46.89,[82.5,91.4,100.3,109.2,118.1,127]]};
function contact(T,id,parent,meshes,textures,mats){
 const def=contacts[id];if(!def)return;
 const [cx,cz,w,d,f,ribs]=def,W=128,H=96,data=new Uint8Array(W*H*4);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const u=(i+.5)/W,v=(j+.5)/H,x=cx+(u-.5)*w,z=(v-.5)*d,edge=Math.abs(z)/(d*.5);
  const bay=Math.min(...ribs.map(a=>Math.abs(x-a))),under=Math.exp(-(bay*bay)/2.6);
  const rim=Math.max(0,Math.min(1,Math.min(u,1-u)*W*.5,Math.min(v,1-v)*H*.5));
  const l=rim*(.10+.47*edge**2.5+.25*under*(.35+.65*edge));
  const k=(i+j*W)*4;data[k]=18;data[k+1]=24;data[k+2]=27;data[k+3]=Math.round(255*Math.min(.65,l));
 }
 const map=new T.DataTexture(data,W,H,T.RGBAFormat);map.needsUpdate=true;map.magFilter=map.minFilter=T.LinearFilter;textures.push(map);
 const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false});mats.push(m);
 const plane=new T.Mesh(new T.PlaneGeometry(w,d),m);plane.rotation.x=-Math.PI*.5;plane.position.set(cx,f+.016,cz);plane.name='N19 Blender / contact '+id;plane.renderOrder=1;parent.add(plane);meshes.push(plane);
}
export function campaignArchitecture(T){
 let materials=null;const textures=[],meshes=[],contactMats=[],tasks=new Map();
 function init(){
  const loader=new T.TextureLoader(),groups={};
  for(const [id,prefix] of Object.entries({beton:'concrete_floor',metal:'rusty_painted_metal'})){
   groups[id]={};
   for(const [suffix,slot] of [['diff','map'],['normal','normalMap'],['rough','roughnessMap']]){
    const tex=loader.load('./assets/cc0/'+prefix+'_'+suffix+'_512.jpg');tex.wrapS=tex.wrapT=T.RepeatWrapping;if(slot==='map')tex.colorSpace=T.SRGBColorSpace;textures.push(tex);groups[id][slot]=tex;
   }
  }
  materials={};for(const [id,tint,kind,metalness] of [['acier',0x909a9d,'metal',.62],['cuivre',0xc58b63,'metal',.63],['beton',0xc9ccca,'beton',.02],['ceramique',0xd3cdb3,'beton',.08],['lampe',0xffe6bd,null,.10]]){
   materials[id]=new T.MeshStandardMaterial({...groups[kind],color:tint,metalness,roughness:.72,emissive:id==='lampe'?0xffc583:0,emissiveIntensity:id==='lampe'?1.5:0});
  }
 }
 async function load(id,parent){
  if(!zones.has(id))return;if(tasks.has(id))return tasks.get(id);
  const job=(async()=>{const r=await fetch('./assets/m19-architecture/'+id+'.json.gz');if(!r.ok)throw Error('architecture '+r.status);const array=new Uint8Array(await r.arrayBuffer()),raw=array[0]===31?gunzipSync(array):array;
   const data=JSON.parse(new TextDecoder().decode(raw));if(!materials)init();
   contact(T,id,parent,meshes,textures,contactMats);
   for(const [name,[v,ix]] of Object.entries(data)){
    const g0=new T.BufferGeometry();g0.setIndex(ix);g0.setAttribute('position',new T.Float32BufferAttribute(v,3));
    const g=g0.toNonIndexed();g0.dispose();g.computeVertexNormals();const pos=g.attributes.position,n=g.attributes.normal,uv=[];
    for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));uv.push((a>b&&a>c?z:x)*.6,(b>a&&b>c?z:y)*.6)}
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeBoundingSphere();const m=new T.Mesh(g,materials[name]);m.name='N19 Blender Architecture / '+id+' / '+name;parent.add(m);meshes.push(m);
   }
  })().catch(e=>{console.warn('[architecture N19]',e.message);tasks.delete(id)});tasks.set(id,job);return job;
 }
 return {load,dispose(){for(const m of meshes){m.removeFromParent();m.geometry.dispose()}[...Object.values(materials||{}),...contactMats].forEach(m=>m.dispose());textures.forEach(t=>t.dispose());tasks.clear()}};
}
