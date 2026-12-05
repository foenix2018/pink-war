import {compactFixedVertices} from './fixed-vertex-packing.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

// Foundry operations identified in-world by what workers need to handle.
// Keeping the original footprints retains navigation and cover in this art-only pass.
export const FOUNDRY_OBJECT_EDITS = Object.freeze(['sleepers','pallets','moulds','mould-block','parts']);
export const SHOP_ROLES = Object.freeze({ferraille:'grading',coulee:'cutout',chaine:'gauging',quai:'dispatch'});

export function createFoundryRoomObjects(T,root,M,{low=false}={}){
 const group=new T.Group();group.name='M06 · postes de travail et logistique';root.add(group);
 const batches=new GroupedMeshes(T,group),p={iron:M.plate,dark:M.dark,edge:M.steel,amber:M.yellow,brick:M.oxidised,worn:M.rust,glass:M.screen,blue:M.ledCyan,pale:M.ledWhite};
 const handled={};
 function build(o,style){
  const area=new T.Group();area.position.set(o.x,o.y??0,o.z);group.add(area);
  const x=o.w??o.hx*2,z=o.d??o.hz*2,y=o.h??o.height;
  const B=(u,v,w,a,b,c,role)=>batches.box(area,u*x,v*y,w*z,a*x,b*y,c*z,p[role]);
  const C=(u,v,w,r,ht,role,axis='y',r2=r)=>batches.cyl(area,u*x,v*y,w*z,r,ht,r2,p[role],axis);
  const P=(u,v,w,a,b,c,role)=>batches.chamfer(area,u*x,v*y,w*z,a*x,b*y,c*z,p[role]);
  const F=(u,v,w,a,b,c,role,rx)=>batches.box(area,u*x,v*y,w*z,a*x,b*y,c*z,p[role],rx);
  if(style==='sleepers'){
   for(const u of [-.32,.32])B(u,.059,0,.087,.11,.86,'dark');
   for(let j=0;j<4;j++)for(const w of [-.27,0,.27])P((j%2)*.012,.21+j*.205,w,.96,.16,.149,j===3?'iron':'worn');
   for(const u of [-.29,.29])for(const w of [-.13,.13])B(u,.505,w,.031,.89,.032,'edge');
   for(const u of [-.29,.29])B(u,.934,0,.031,.061,.67,'amber');
  } else if(style==='moulds'||style==='mould-block'){
   const n=style==='moulds'?3:1;
   for(let j=0;j<n;j++){
    const u=(j-(n-1)/2)/n;
    P(u,.16,0,.94/n,.31,.76,'brick');P(u,.52,0,.89/n,.43,.83,'iron');
    P(u,.775,0,.70/n,.09,.63,'dark');
    for(const s of [-1,1]){
     P(u+s*.39/n,.885,0,.084/n,.21,.78,'edge');P(u,.88,s*.345,.78/n,.19,.082,'worn');
     C(u+s*.32/n,.515,0,.088,.084,'edge','x');
    }
    for(const w of [-.18,.18])C(u,.816,w,.09,.027,'worn');
   }
  } else if(style==='parts'){
   for(const u of [-.46,.46])for(const w of [-.46,.46]){B(u,.49,w,.051,.98,.038,'edge');B(u,.032,w,.078,.06,.073,'dark');}
   for(const v of [.12,.45,.77]){
    P(0,v,0,.944,.061,.95,'iron');
    for(const w of [-.46,.46])B(0,v+.028,w,.92,.032,.035,'amber');
    for(const w of [-.29,0,.29])if(v===.77)P(0,v+.10,w,.65,.14,.208,'dark');
    else for(const u of [-.20,.20]){
     C(u,v+.115,w,.22,.38,'brick','z',.17);C(u,v+.115,w-.033,.224,.057,'edge','z');
    }
   }
  } else if(style==='pallets'){
   for(const w of [-.32,0,.32])B(0,.067,w,.92,.129,.124,'dark');
   for(const u of [-.37,-.185,0,.185,.37])B(u,.162,0,.138,.07,.87,'worn');
   for(const [u,w,a,c,h] of [[-.23,.02,.44,.72,.69],[.23,-.145,.40,.37,.45],[.22,.25,.40,.29,.26]]){
    P(u,.204+h/2,w,a,h,c,'brick');
    P(u,.211+h,w,a+.015,.065,c+.015,'iron');
    for(const shift of [-.13,.13])B(u+shift,.212+h*.51,w+c*.503,.037,h*.89,.02,'edge');
    B(u,.23+h*.69,w+c*.506,.12,.064,.023,'amber');
   }
  } else {
   const tool=style==='grading'||style==='gauging';
   for(const u of [-.44,.44]){
    B(u,.315,0,.072,.63,.74,'dark');B(u,.045,0,.12,.086,.86,'edge');
   }
   B(0,.19,-.17,.82,.055,.44,'iron');
   P(0,.665,0,.97,.105,.91,'iron');
   B(0,.628,.438,.90,.04,.040,'amber');
   if(tool){
    P(-.24,.767,-.03,.32,.113,.52,'worn');
    if(style==='grading'){
     P(-.24,.845,-.11,.36,.069,.29,'edge');
     C(-.22,.977,-.11,.124,.028,'amber','y');
     C(-.22,.91,-.11,.067,.11,'dark','y');
     C(.27,.801,.07,.097,.194,'brick');
     P(.12,.769,-.18,.15,.087,.204,'iron');
    } else {
     C(.23,.840,-.12,.148,.255,'edge','x');
     C(.23,.840,-.12,.101,.280,'worn','x');
     B(.20,.764,.217,.34,.052,.203,'dark');
     for(let q=0;q<4;q++)B(.08+q*.067,.803,.217,.031,.028,.157,'edge');
    }
   } else{
    const bulk=style==='booth';
    for(const u of bulk?[-.315,0,.315]:[0]){
     P(u,.809,-.048,bulk?.267:.65,.19,.636,'dark');
     F(u,.907,.022,bulk?.212:.51,.027,.275,'glass',.14);
     F(u,.882,.26,bulk?.204:.474,.016,.111,'edge',.13);
     for(const q of [-1,1])B(u+q*(bulk?.066:.135),.900,.272,bulk?.039:.092,.02,.033,style==='cutout'?'amber':'pale');
    }
    if(!bulk){C(.378,.741,-.124,.043,.1,'edge');P(-.37,.78,-.19,.12,.12,.34,'worn');}
   }
  }
  handled[style]=(handled[style]||0)+1;
 }
 return {build,finish(){
  // Opaque low-profile shapes share one colored PBR material; only powered faces
  // need the visibly different emissive response. Keep sector bounds local.
  const keyOf=(node,emissive)=>[Math.floor(node.position.x/42),Math.floor(node.position.z/42),emissive?'lit':'opaque'].join(':');
  const opaque=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.27});
  const lit=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const sectors=new Map();let input=0;
  for(const node of [...group.children]){
   node.updateMatrix();
   for(const mesh of node.children){
    mesh.updateMatrix();
    const isLit=Boolean(mesh.material.isMeshBasicMaterial),key=keyOf(node,isLit);
    const geometry=(mesh.geometry.index ? mesh.geometry.toNonIndexed():mesh.geometry.clone());
    geometry.clearGroups();geometry.applyMatrix4(node.matrix.clone().multiply(mesh.matrix));
    const tint=mesh.material.color.clone(),colors=new Float32Array(geometry.attributes.position.count*3);
    // Mapped materials already expose their base hue; darken it subtly to retain
    // the worn tonal hierarchy without carrying an extra mobile scan sampler.
    if(mesh.material.map&&!isLit)tint.multiplyScalar(.67);
    for(let i=0;i<colors.length;i+=3)tint.toArray(colors,i);
    geometry.setAttribute('color',new T.BufferAttribute(colors,3));
    if(!sectors.has(key))sectors.set(key,{isLit,items:[]});
    sectors.get(key).items.push(geometry);mesh.geometry.dispose();input++;
   }
   node.removeFromParent();
  }
  for(const [key,{isLit,items}] of sectors){
   const g=mergeGeometries(items,false);items.forEach(p=>p.dispose());compactFixedVertices(T,g);g.computeBoundingSphere();
   const mesh=new T.Mesh(g,isLit?lit:opaque);mesh.name='M06 · mobilier groupé · '+key;group.add(mesh);
  }
  return {handled:{...handled},input,output:sectors.size,savedDraws:input-sectors.size};
 }};
}
class GroupedMeshes {
 constructor(T,group){this.T=T;this.group=group;}
 add(group,g,m,x,y,z,rx=0,rz=0){const mesh=new this.T.Mesh(g,m);mesh.position.set(x,y,z);mesh.rotation.set(rx,0,rz);group.add(mesh);}
 box(group,x,y,z,w,h,d,m,rx=0){this.add(group,new this.T.BoxGeometry(w,h,d),m,x,y,z,rx);}
 cyl(group,x,y,z,r,h,r2,m,axis){this.add(group,new this.T.CylinderGeometry(r2,r,h,8),m,x,y,z,axis==='z'?Math.PI/2:0,axis==='x'?Math.PI/2:0);}
 chamfer(group,x,y,z,w,h,d,m){
  const T=this.T,a=w/2,b=h/2,k=Math.min(a,b)*.34,shape=new T.Shape();
  const line=[[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]];
  line.forEach(([u,v],i)=>i?shape.lineTo(u,v):shape.moveTo(u,v));shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,steps:1});g.translate(0,0,-d/2);this.add(group,g,m,x,y,z);
 }
}
