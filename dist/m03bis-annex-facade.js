import {shadowOverlay} from './shadow-reach-policy.js';
import {loadM01ArchivesModel} from './m01-archives-model.js';
import {shadowsEnabled} from './shadow-options.js';
export const ANNEX_FRONTON=Object.freeze({x:-10.28,y:5.72,z:40.45,yaw:Math.PI/2,wall:[33.5,52.5]});
const asset=new URL('./assets/m03bis/annexe-fronton.glb.gz?v=annexe-fronton-1',import.meta.url);

function wetGlint(T,doc){
 const canvas=doc.createElement('canvas');canvas.width=32;canvas.height=128;
 const ctx=canvas.getContext('2d');const fade=ctx.createLinearGradient(0,0,0,128);
 fade.addColorStop(0,'rgba(255,255,255,0)');fade.addColorStop(.36,'rgba(255,255,255,.82)');fade.addColorStop(1,'rgba(255,255,255,0)');
 let seed=501;
 for(let y=1;y<128;y+=2){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const w=5+seed%25;ctx.globalAlpha=.30+(seed%68)*.01;ctx.fillStyle=fade;
  ctx.fillRect((32-w)/2,y,w,1+(seed%3===0?1:0));
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map;
}

// One baked wet-road glint layer, one proxy contact shadow and zero extra
// shadow maps. Lamps go through the existing pool, not additional lights.
export function createM03bisAnnexFacade(T,parent,{doc=globalThis.document,load=()=>loadM01ArchivesModel(asset)}={}){
 const root=new T.Group();root.name='Vesper / fronton de l’annexe';parent.add(root);
 const spec=ANNEX_FRONTON,fit=new T.Group();
 fit.position.set(spec.x,spec.y,spec.z);fit.rotation.y=spec.yaw;root.add(fit);
 let state='idle',lenses=[],triangles=0,materials=0,alive=true;
 const points=[
  {x:-9.69,y:3.85,z:spec.z-2.46,color:new T.Color(0xffc789),intensity:67,range:13,annexFront:true},
  {x:-9.69,y:3.85,z:spec.z+2.46,color:new T.Color(0xffc789),intensity:67,range:13,annexFront:true},
  {x:-9.81,y:5.67,z:spec.z,color:new T.Color(0xf85c9f),intensity:14,range:9,annexFront:true}
 ];
 const wet=new T.Group();wet.name='Reflets humides / entrée annexe';root.add(wet);
 const geo=new T.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);
 const map=doc?wetGlint(T,doc):null;
 const magenta=new T.MeshBasicMaterial({color:0xfd438d,map,transparent:true,opacity:.30,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 const amber=new T.MeshBasicMaterial({color:0xf9bd79,map,transparent:true,opacity:.32,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 const graphite=new T.MeshBasicMaterial({color:0x101521,map,transparent:true,opacity:.21,depthWrite:false,toneMapped:false});
 for(const [m,x,z,w,d,a] of [
  [magenta,-7.34,spec.z+2.6,.75,5.7,-.17],[magenta,-5.64,spec.z+4.4,.45,4.2,-.25],
  [amber,-7.30,spec.z-2.1,.62,5.3,.19],[amber,-5.68,spec.z+1.91,.61,5.16,.19]
 ]){
  const mesh=new T.Mesh(geo,m);mesh.position.set(x,.039,z);mesh.rotation.y=a;mesh.scale.set(w,1,d);wet.add(mesh);
 }
 const shade=new T.Mesh(geo,shadowOverlay(graphite));shade.name='Ombre de contact du fronton';
 shade.position.set(-10.56,.035,spec.z);shade.scale.set(1.40,1,7.2);root.add(shade);
 return {points,update(eye,powered=false){
  if(!eye)return;const near=Math.hypot(eye.x-spec.x,eye.z-spec.z)<75;
  root.visible=near;wet.visible=near&&powered;shade.visible=near&&shadowsEnabled();
  for(const light of points)light.enabled=near&&powered;
  for(const m of lenses)if(m.emissiveIntensity!==(powered?1.38:0))m.emissiveIntensity=powered?1.38:0;
  if(near&&state==='idle'){
   state='loading';
   Promise.resolve().then(load).then(model=>{
    if(!alive)return;
    const lens=[],unique=new Set();let tris=0,meshes=0;
    model.traverse(o=>{if(o.isMesh){meshes++;tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
     for(const m of [].concat(o.material)){unique.add(m);if(/Secours magenta|Diffusion ambre/.test(m.name))lens.push(m);}
     o.castShadow=false;o.receiveShadow=true;
    }});
    if(!meshes||meshes>7||tris>8300||lens.length!==2)throw Error('Fronton incompatible');
    lenses=lens;triangles=tris;materials=unique.size;fit.add(model);state='ready';
   }).catch(()=>{state='fallback';});
  }
 },stats:()=>({state,triangles,materials,points:points.length,powered:wet.visible}),dispose(){
  alive=false;root.removeFromParent();fit.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of [].concat(o.material))m.dispose();}});
  for(const m of [magenta,amber,graphite])m.dispose();geo.dispose();map?.dispose();
 }};
}
