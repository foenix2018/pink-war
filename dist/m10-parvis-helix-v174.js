import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';

export const HELIX_GLAZING_CUTS=Object.freeze([4.12,6.70,9.37,12.12,14.8,17.42,19.92]);
export const HELIX_FRONT_Z=-16.2;
export const HELIX_DESK_ORIGIN=Object.freeze({x:0,y:6,z:-22.6});
export const isHelixLobbySkin=o=>o.kind==='glass-wall'&&Math.abs(o.z-HELIX_FRONT_Z)<1e-4&&o.y===6;
export const isHelixReception=o=>o.kind==='desk'&&Math.abs(o.z-HELIX_DESK_ORIGIN.z)<1e-4&&o.y===6;
export const isHelixParvisBarrier=o=>o.kind==='barrier'&&o.y===6&&((Math.abs(o.x)===6&&o.z===-10)||(Math.abs(o.x)===17&&o.z===0));
export function helixPanes(){
 const panes=[];
 for(const sign of [-1,1]) for(let i=1;i<HELIX_GLAZING_CUTS.length;i++){
  const a=sign*HELIX_GLAZING_CUTS[i-1],b=sign*HELIX_GLAZING_CUTS[i];
  for(const [y1,y2] of [[6.4,10.40],[10.42,14.67]])panes.push([Math.min(a,b)+.047,Math.max(a,b)-.047,y1,y2]);
 }
 return panes;
}
export function attachHelixParvis(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / entrée vitrée et poste d’accueil';root.add(group);
 const cfg={low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit174/'+name+'.glb.gz?v=174',import.meta.url),
  castShadow:m=>!m.transparent&&/gran|alu|acier|support|inox|ardoise|tôles|zinc/i.test(m.name)
 };
 const frame=createM08BlenderRefit(T,group,cfg),desk=createM08BlenderRefit(T,group,{...cfg,mountOrigin:HELIX_DESK_ORIGIN});
 const title='Structure de la verrière',reception='Banque d’accueil';
 let removed=false,glass,glassGeometry,grooves,grooveGeometry;
 const ready=Promise.all([
  frame.set(title,{standard:'structure-parvis-helix-n10',compact:'structure-parvis-helix-n10-compact',limit:900_000}),
  desk.set(reception,{standard:'banque-accueil-helix-n10',compact:'banque-accueil-helix-n10-compact',limit:1_300_000})
 ]).then(()=>{
  if(removed||!frame.handle(title))return;
  // One thin pane per bay, one batch. No duplicated glass skin and no screen-space reflections.
  const positions=[],indices=[];
  for(const [a,b,y,z] of helixPanes()){
   const k=positions.length/3,depth=HELIX_FRONT_Z;
   positions.push(a,y,depth,b,y,depth,b,z,depth,a,z,depth);
   indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  glassGeometry=new T.BufferGeometry();
  glassGeometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  glassGeometry.setIndex(indices);glassGeometry.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({name:'HELIX / vitrage transparent à reflet',
   color:0x9ca9b9,metalness:.63,roughness:.105,transparent:true,opacity:.37,side:T.DoubleSide,
   envMap:env,envMapIntensity:1.04,depthWrite:false,forceSinglePass:true});
  // At-grade saw-cuts in the apron are reverse staggered across adjacent rows.
  // Shared buffer, one render call; lines stop before both stairs and door edges.
  const xyz=[],ix=[];
  const ribbon=(x1,x2,z1,z2)=>{const a=xyz.length/3,h=6.004;xyz.push(x1,h,z2,x2,h,z2,x2,h,z1,x1,h,z1);ix.push(a,a+1,a+2,a,a+2,a+3);};
  for(let r=0;r<4;r++){
   const z=-14.9+r*3.35;ribbon(-18.4,18.4,z-.013,z+.013);
   if(r<3)for(let x=-15.3+r%2*1.6;x<=18;x+=4.65)ribbon(x-.013,x+.013,z+.014,z+3.335);
  }
  grooveGeometry=new T.BufferGeometry();
  grooveGeometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  grooveGeometry.setIndex(ix);grooveGeometry.computeVertexNormals();
  grooves=new T.Mesh(grooveGeometry,new T.MeshStandardMaterial({color:0x46515b,roughness:.96,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
  grooves.name='HELIX / joints du parvis';grooves.receiveShadow=true;group.add(grooves);
  glass=new T.Mesh(glassGeometry,mat);glass.name=mat.name;glass.userData.noWorldShadow=true;group.add(glass);
 });
 return {ready,
  surface(stone,metal){
   for(const kit of [frame.handle(title),desk.handle(reception)])kit?.root.traverse(o=>{
    const m=o.material;if(!m)return;
    const src=/granit|minéral|céramique/i.test(m.name)?stone:/inox|anodi|bross|acier|alu|métal/i.test(m.name)?metal:null;
    if(src){m.normalMap??=src.normalMap;m.roughnessMap??=src.roughnessMap;m.normalScale?.set(.30,.30);m.needsUpdate=true;}
   });
  },
  stats:()=>({envelope:!!glass,desk:!!desk.handle(reception),panes:glass?helixPanes().length:0,
   structure:frame.stats()[title],counter:desk.stats()[reception]}),
  dispose(){removed=true;glass?.material.dispose();glassGeometry?.dispose();grooves?.material.dispose();grooveGeometry?.dispose();frame.dispose();desk.dispose();group.removeFromParent();}
 };
}
