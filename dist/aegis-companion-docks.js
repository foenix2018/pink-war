import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {merge,bevelBox} from './geo.js';
import {domesticLine} from './aegis-domestic-lines.js';

export const COMPANION_DOCKS=Object.freeze([
 {id:'gaby',x:-2.15,z:7.30,accent:0xff6fa6},{id:'cara',x:2.15,z:7.30,accent:0x68d4ff}
].map(Object.freeze));

export const DOCK_BYTES=317296;
export function loadAegisDockKit(read){
 return loadAegisAssemblyKit({
  url:new URL('./assets/aegis-blender/bornes.glb.gz',import.meta.url),
  size:DOCK_BYTES,names:COMPANION_DOCKS.map(d=>'dock-'+d.id),
  finishes:['Graphite','Steel','Blanket','Linen']
 },read);
}

export function replaceDockFoyer(primitives,layout){
 let pedestal=0,flexibles=0;
 for(const {material,geometry:g} of primitives){
  if(!g.index)continue;
  const p=g.attributes.position,i=g.index,keep=[];
  const oldConsole=j=>Math.abs(p.getX(j))<.363&&p.getY(j)>-.012&&p.getY(j)<1.50&&p.getZ(j)>6.385&&p.getZ(j)<6.924;
  const oldLead=(d,j)=>{const a=Math.abs(p.getX(j)-d.x);
   return a>.315&&a<.604&&p.getY(j)>.112&&p.getY(j)<.417&&p.getZ(j)>6.985&&p.getZ(j)<7.616;};
  for(let n=0;n<i.count;n+=3){
   const q=[i.getX(n),i.getX(n+1),i.getX(n+2)];
   if(q.every(oldConsole)){pedestal++;continue;}
   if(material==='Cuir et joints'&&COMPANION_DOCKS.some(d=>q.every(j=>oldLead(d,j)))){flexibles++;continue;}
   keep.push(...q);
  }
  if(keep.length!==i.count)g.setIndex(keep);
 }
 const n=layout.colliders.length;layout.colliders=layout.colliders.filter(b=>b.kind!=='Stations des compagnons');
 return{pedestal,flexibles,retiredColliders:n-layout.colliders.length};
}

export function createCompanionDockArt(T,materials,{low=false,dockKit}={}){
 const root=new T.Group();root.name='AEGIS / recharge des deux sphères';
 const pools=new Map(),owned=[],geo=[],fx=[];
 let previous=0;
 function mat(color,roughness=.65,metalness=.1){
  const m=new T.MeshStandardMaterial({color,roughness,metalness});owned.push(m);return m;
 }
 const steel=materials.get('Métal brossé')||mat(0x6a6d74,.49,.59);
 const shell=materials.get('Cadres anthracite')||mat(0x252930,.61,.18);
 const rubber=mat(0x2a292c,.84,.04),coupler=mat(0x9b775e,.47,.69),ceramic=mat(0xcbbba1,.67,.06);
 function put(m,g,x=0,y=0,z=0){
  if(g.index){const h=g.toNonIndexed();g.dispose();g=h;}g.translate(x,y,z);
  if(!pools.has(m))pools.set(m,[]);pools.get(m).push(g);
 }
 function box(m,x,y,z,w,h,d){
  put(m,Math.min(w,h,d)<.072?new T.BoxGeometry(w,h,d):bevelBox(w,h,d,.023,1),x,y,z);
 }
 function cylinder(m,x,y,z,r,h,axis='y',s=low?8:14){
  const g=new T.CylinderGeometry(r,r,h,s);if(axis==='z')g.rotateX(Math.PI/2);put(m,g,x,y,z);
 }
 function lead(m,path,r,bellows=0){put(m,domesticLine(T,path,r,{low,bellows}));}
 // Mount the validated kit before retiring anything; if it fails the complete
 // old physical fittings remain, along with the same live effects.
 let authored=null;
 if(dockKit){
  const anchors=COMPANION_DOCKS.map(d=>{const a=new T.Group();a.position.set(d.x,0,d.z);root.add(a);return ['dock-'+d.id,a];});
  try{authored=dockKit.mount(T,root,anchors,{Graphite:shell,Steel:steel,Blanket:rubber,Linen:ceramic},{low});geo.push(...authored.geometries);}
  catch{/* keep legacy fittings */}
  finally{for(const [,a] of anchors)a.removeFromParent();}
 }
 const t=new T.Object3D();
 for(const d of COMPANION_DOCKS){
  const {x,z,accent}=d,lamp=mat(accent,.48,0);lamp.emissive.setHex(accent);lamp.emissiveIntensity=.76;
  // Local nano cartridge is mechanically tied into the existing dock backplate.
  // Its two circuits are distinct: a clamped supply at the top and the short
  // high-pressure return at the bottom. Neither enters the central aisle.
  const side=Math.sign(x),rx=x+side*.66,rz=z-.225;
  const fluid=mat(accent,.3,.28);fluid.emissive.setHex(accent);
  cylinder(fluid,rx,.906,rz,.101,.64,'y',low?12:20);
  if(!authored){
  box(shell,rx,.88,rz-.076,.24,1.04,.135);
  cylinder(shell,rx,.48,rz,.139,.105);cylinder(steel,rx,.555,rz,.128,.10);
  cylinder(shell,rx,1.27,rz,.135,.16);cylinder(steel,rx,1.365,rz,.107,.04);
  for(const yy of [.60,.81,1.22])cylinder(coupler,rx,yy,rz,.117,.037);
  for(const a of [-.90,.90,Math.PI]){
   const g=new T.CylinderGeometry(.013,.013,.64,6);
   put(steel,g,rx+Math.sin(a)*.116,.909,rz+Math.cos(a)*.116);
  }
  for(const yy of [.57,1.28])for(const s of [-1,1])cylinder(steel,rx+s*.072,yy,rz+.097,.016,.027,'z',6);
  cylinder(coupler,rx,1.408,rz,.047,.061);cylinder(coupler,rx,.421,rz,.055,.064);
  const tx=x+side*.22,tz=z-.235;
  lead(rubber,[[rx,1.432,rz],[rx,1.52,rz+.005],[rx-side*.084,1.58,rz+.011],
   [rx-side*.24,1.58,tz],[tx,1.52,tz],[tx,1.433,tz]],.027,.041);
  box(shell,tx,1.38,tz-.047,.116,.127,.106);
  cylinder(steel,tx,1.40,tz,.05,.077);
  lead(coupler,[[rx,.405,rz],[rx,.355,rz+.021],[rx,.323,rz+.105],[rx-side*.047,.309,rz+.18],[rx-side*.104,.309,rz+.196]],.025);
  cylinder(shell,rx-side*.105,.304,rz+.193,.049,.054);
  }
  box(lamp,rx,1.276,rz+.132,.079,.023,.012);
  // Field coils power three light bands about the sphere. The solid emitter
  // shoes live at the edge of the pad; the field itself has no collision.
  for(const a of [-.95,.95,Math.PI]){
   const X=x+Math.sin(a)*.615,Z=z+Math.cos(a)*.615;
   if(!authored){cylinder(steel,X,.345,Z,.06,.062);cylinder(shell,X,.388,Z,.043,.043);}
   cylinder(lamp,X,.417,Z,.036,.014);
  }
  const ringsMaterial=new T.MeshBasicMaterial({color:accent,transparent:true,opacity:.73,depthWrite:false,toneMapped:false});owned.push(ringsMaterial);
  const trailMaterial=new T.MeshBasicMaterial({color:accent,transparent:true,opacity:.54,depthWrite:false,toneMapped:false});owned.push(trailMaterial);
  const vortex=new T.Group();vortex.name='AEGIS / vortex '+d.id;vortex.position.set(x,.375,z);root.add(vortex);
  const radius=u=>.59-.33*u+.029*Math.sin(u*Math.PI);
  const curves=[];
  for(const phase of [0,Math.PI]){
   const n=low?42:66,p=[];
   for(let j=0;j<=n;j++){
    const u=j/n,a=u*Math.PI*4.4+phase,r=radius(u);
    p.push(new T.Vector3(r*Math.cos(a),u*1.50,r*Math.sin(a)));
   }
   const g=new T.TubeGeometry(new T.CatmullRomCurve3(p),n,low?.010:.012,low?4:6,false);
   curves.push(g);
  }
  const winding=merge(curves);curves.forEach(g=>g.dispose());geo.push(winding);
  vortex.add(new T.Mesh(winding,trailMaterial));
  const rings=[],ringGeo=new T.TorusGeometry(1,.018,low?5:7,low?48:68);geo.push(ringGeo);
  for(let i=0;i<3;i++){
   const ring=new T.Mesh(ringGeo,ringsMaterial);ring.name='AEGIS / onde montante '+d.id+' '+(i+1);
   ring.rotation.x=Math.PI/2;vortex.add(ring);rings.push(ring);
  }
  if(!authored){
  // Both service returns begin in the dock backplate and end in the foot collar;
  // nothing is strung across the hall or attached to the floating companion.
  for(const s of [-1,1]){
   const X=x+s*.39;
   box(shell,X,.68,z-.301,.24,.25,.135);
   box(steel,X,.685,z-.228,.182,.171,.035);
   cylinder(steel,X,.646,z-.202,.065,.045,'z');cylinder(coupler,X,.646,z-.167,.048,.045,'z');
   const endX=x+s*.499,endZ=z+.310;
   lead(rubber,[[X,.646,z-.145],[X+s*.089,.590,z-.061],[X+s*.153,.442,z+.043],
    [X+s*.173,.296,z+.153],[X+s*.155,.245,z+.245],[endX,.27,endZ]],.041,.047);
   cylinder(shell,endX,.226,endZ,.071,.104);
   cylinder(coupler,endX,.281,endZ,.051,.041);
   cylinder(ceramic,endX,.310,endZ,.037,.026);
   box(steel,X+s*.171,.360,z+.127,.094,.045,.080);
   box(shell,X+s*.171,.355,z+.163,.070,.030,.023);
   for(const v of [-1,1])cylinder(steel,endX+v*.083,.243,endZ,.019,.016);
  }
  box(shell,x,1.055,z-.251,.487,.175,.064);
  box(steel,x,1.064,z-.210,.432,.132,.029);
  box(shell,x-.068,1.078,z-.184,.234,.065,.021);
  cylinder(coupler,x+.131,1.063,z-.181,.041,.035,'z');
  }
  box(lamp,x-.068,1.079,z-.171,.180,.031,.011);
  // Localised charging glow and timing rise with the actual charging state.
  const sparkMat=new T.MeshBasicMaterial({color:accent,opacity:.35,transparent:true,depthWrite:false,toneMapped:false});owned.push(sparkMat);
  const g=new T.SphereGeometry(1,6,4);geo.push(g);
  const points=low?16:25,mesh=new T.InstancedMesh(g,sparkMat,points);
  mesh.name='AEGIS / champ de charge '+d.id;mesh.position.set(x,.31,z);mesh.frustumCulled=false;root.add(mesh);fx.push({d,lamp,mesh,points,sparkMat,rings,ringsMaterial,trailMaterial,vortex,radius,fluid,last:-1,strength:0});
 }
 let triangles=authored?.triangles??0;
 for(const [m,list] of pools){
  const g=merge(list);for(const q of list)q.dispose();geo.push(g);triangles+=g.attributes.position.count/3;
  const mesh=new T.Mesh(g,m);mesh.receiveShadow=!low;root.add(mesh);
 }
 function update(time,player,charging){
  const seen=!player||Math.abs(player.elevation??0)<.8&&player.z>1&&player.z<14&&Math.abs(player.x)<7;
  const dt=Math.max(0,Math.min(.125,time-previous));previous=time;
  const lift={};
  for(const f of fx){
   const active=charging==='charge-'+f.d.id;f.mesh.visible=f.vortex.visible=seen;
   f.strength+=((active?1:0)-f.strength)*(1-Math.exp(-dt*(active?6.0:4.7)));
   lift[f.d.id]=f.lift=f.strength*(.22+.055*Math.sin(time*5.2));
   f.vortex.rotation.y=-time*(.54)+f.strength*Math.sin(time*.75)*.38;
   f.vortex.scale.y=.94+f.strength*.22;
   f.rings.forEach((g,i)=>{
    const u=(time*.31+i/3)%1,r=f.radius(u);
    g.position.y=u*1.50;g.scale.set(r,r,.76);
   });
   f.ringsMaterial.opacity=.54+f.strength*.35;
   f.trailMaterial.opacity=.44+f.strength*.46;
   f.fluid.emissiveIntensity=.54+f.strength*1.04;
   if(!seen)continue;
   f.mesh.count=active?f.points:5;
   f.sparkMat.opacity=active?.76:.33;
   f.lamp.emissiveIntensity=active?1.32:.57;
   const tick=Math.floor(time*(active?30:14));if(tick===f.last)continue;f.last=tick;
   for(let i=0;i<f.mesh.count;i++){
    const u=(i/f.mesh.count+time*(active?.51:.16))%1,a=i*2.399+time*(active?2.45:.73);
    const rr=f.radius(u)*(.82+.16*Math.cos(i));
    t.position.set(Math.sin(a)*rr,u*(active?1.72:1.37)+.067,Math.cos(a)*rr);
    t.scale.setScalar((active?.013:.009)*(.55+.45*Math.sin(Math.PI*u)));t.updateMatrix();f.mesh.setMatrixAt(i,t.matrix);
   }
   f.mesh.instanceMatrix.needsUpdate=true;
  }
  return lift;
 }
 update(0,null,null);
 return{root,update,snapshot:()=>({revision:4,triangles,blender:authored?{assemblies:authored.assemblies,batches:authored.batches}:null,systems:2,flexibles:4,reservoirs:2,nanoFeedLines:4,fieldRings:6,vortices:2,effects:fx.map(f=>({id:f.d.id,points:f.mesh.count,active:f.mesh.count>5,rings:f.rings.length,visible:f.vortex.visible,lift:f.lift}))}),dispose(){root.removeFromParent();fx.forEach(f=>f.mesh.dispose());geo.forEach(g=>g.dispose());owned.forEach(m=>m.dispose());}};
}
