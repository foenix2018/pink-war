import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export function m07LandingApronPlan(){
 const grates=[];
 const start=31.36,count=15,width=(78.25-start)/count;
 for(let k=0;k<count;k++)grates.push({x:start+(k+.5)*width,z:29.805,w:width-.045,d:.49});
 return {slab:{x:55,z:12,size:16},
  beacons:[[47.98,5.14],[62.02,5.14],[47.98,18.86],[62.02,18.86],[48.08,11.86],[61.92,12.34]]
   .map(([x,z])=>({x,z,r:.128})),grates};
}

export function buildM07LandingApron(T,scene,height,{low=false,micro,loader=new T.TextureLoader()}={}){
 const root=new T.Group();root.name='Cour VEILLE · dalle d’extraction et drainage';scene.add(root);
 const plan=m07LandingApronPlan(),s=plan.slab;
 const mats=new Map(),add=(m,g)=>{if(!mats.has(m))mats.set(m,[]);mats.get(m).push(g);};
 const material=(name,color,roughness,metalness=0)=>new T.MeshStandardMaterial({name,color,roughness,metalness});
 const steel=material('Grilles et couronnes en acier',0x697778,.67,.67),
  dark=material('Fond du caniveau',0x2a3432,.93,.12),
  pads=material('Béton de la dalle de secours',0xffffff,.94),
  glass=new T.MeshBasicMaterial({name:'Optiques au ras du sol',color:0x7c9f96,toneMapped:true});
 // Preload the single local map; keep a neutral concrete fallback on a missing file.
 if(micro){pads.normalMap=micro;pads.normalScale.set(.115,.115);}
 const url=new URL('./assets/m07-cour/dalle-veille.webp',import.meta.url);
 const ready=new Promise(resolve=>{
  loader.load(url.href,t=>{
   t.colorSpace=T.SRGBColorSpace;t.anisotropy=low?2:4;pads.map=t;pads.needsUpdate=true;resolve(true);
  },undefined,()=>{pads.color.setHex(0x858f90);resolve(false);});
 });
 const surface=new T.PlaneGeometry(s.size,s.size,16,16).rotateX(-Math.PI/2),p=surface.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=s.x+p.getX(i),z=s.z+p.getZ(i);
  p.setXYZ(i,x,height(x,z)+.052,z);
 }
 surface.computeVertexNormals();add(pads,surface);
 const fitted=(geometry,x,z)=>{
  const p=geometry.attributes.position,h=height(x,z);
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+height(p.getX(i),p.getZ(i))-h);
  geometry.computeVertexNormals();return geometry;
 };
 const box=(m,x,y,z,w,h,d)=>add(m,fitted(new T.BoxGeometry(w,h,d).translate(x,height(x,z)+y,z),x,z));
 for(const b of plan.beacons){
  const y=height(b.x,b.z)+.052,segments=low?10:16;
  add(dark,fitted(new T.CylinderGeometry(.132,.134,.016,segments).translate(b.x,y-.002,b.z),b.x,b.z));
  const ring=new T.TorusGeometry(.098,.020,4,segments).rotateX(-Math.PI/2).translate(b.x,y+.010,b.z);
  add(steel,fitted(ring,b.x,b.z));
  add(glass,fitted(new T.CylinderGeometry(.076,.082,.014,segments).translate(b.x,y+.009,b.z),b.x,b.z));
 }
 const channel=new T.PlaneGeometry(46.89,.55,32,1).rotateX(-Math.PI/2),c=channel.attributes.position;
 for(let i=0;i<c.count;i++){
  const x=54.805+c.getX(i),z=29.805+c.getZ(i);
  c.setXYZ(i,x,height(x,z)+.031,z);
 }
 channel.computeVertexNormals();add(dark,channel);
 for(const a of plan.grates){
  const y=.044;
  for(const z of [-1,1])box(steel,a.x,y,a.z+z*(a.d*.5-.014),a.w,.016,.027);
  for(const x of [-1,1])box(steel,a.x+x*(a.w*.5-.018),y,a.z,.036,.016,a.d-.056);
  const bars=low?13:19;
  for(let i=0;i<bars;i++){
   const x=a.x+(i-(bars-1)*.5)*a.w/(bars+1);
   if(low)add(steel,fitted(new T.PlaneGeometry(.082,a.d-.040).rotateX(-Math.PI/2).translate(x,height(x,a.z)+.052,a.z),x,a.z));
   else box(steel,x,.043,a.z,.059,.014,a.d-.038);
  }
  if(!low)box(steel,a.x,y+.005,a.z,a.w-.04,.010,.030);
 }
 let triangles=0;
 for(const [m,g] of mats){
  // Plane/box/cylinder/torus all share indexed position, normal, UV.
  const geometry=mergeGeometries(g);for(const q of g)q.dispose();
  if(!geometry)continue;
  const mesh=new T.Mesh(geometry,m);mesh.name='VEILLE / '+m.name;mesh.receiveShadow=true;root.add(mesh);
  triangles+=geometry.index.count/3;
 }
 return {root,ready,stats:{triangles,draws:root.children.length,beacons:plan.beacons.length,grates:plan.grates.length}};
}
