import {Assembly,limb,matrix} from './geo.js';
import {GENERATORS} from './m12-layout.js?v=refuge-shell-1';

export const REFUGE_GENERATOR_SITES=Object.freeze([...GENERATORS].reverse().map(([x,z],i)=>Object.freeze({
 id:'gen-'+'abc'[i],label:'GÉNÉRATEUR '+'ABC'[i],x,z,y:4
})));

// Keep the return on its service slab; the old end intersected the middle guardrail.
export function generatorReturn({x,y,z}){
 const at=(u,v,w)=>[x+u,y+v,z+w];
 return {line:[at(0,.45,-1.55),at(0,.42,-2.07),at(0,.21,-2.48),at(0,.19,-3.70),at(0,.106,-5.86)],
  shoe:at(0,.095,-5.86),brackets:[2.67,4.07,5.48].map(d=>at(0,.086,-d))};
}

export function generatorWitnessProfile(active){
 return active?{bar:0x95d8e3,pin:0xb9f9e4,core:0x587b86}:{bar:0x46525c,pin:0xc2a07e,core:0x30414d};
}

// Chamfered metal plates are eight-sided rather than heavily subdivided boxes.
function chamferPlate(T,[w,h,d],radius){
 const x=w/2,z=d/2,r=Math.min(radius,x*.48,z*.48),ring=[[-x+r,z],[x-r,z],[x,z-r],[x,-z+r],[x-r,-z],[-x+r,-z],[-x,-z+r],[-x,z-r]];
 const vertices=[-h/2,h/2].flatMap(y=>ring.flatMap(([u,v])=>[u,y,v]));
 const ids=[];
 for(let i=0;i<8;i++){const j=(i+1)%8;ids.push(i,j,j+8,i,j+8,i+8);}
 for(let i=1;i<7;i++)ids.push(0,i+1,i,8,i+8,i+9);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setIndex(ids);const facets=g.toNonIndexed();g.dispose();facets.computeVertexNormals();
 const uv=[];for(let i=0;i<facets.attributes.position.count;i++)uv.push(facets.attributes.position.getX(i)/w+.5,facets.attributes.position.getY(i)/h+.5);
 facets.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 return facets;
}

// Sculpted scene props. The three authored collider bodies, mission stations
// and generator activation rules remain in the chapter layout.
export function createRefugeGeneratorArt(T,parent,mats,{compact=false}={}){
 const group=new T.Group();group.name='AEGIS / groupes auxiliaires du refuge';parent.add(group);
 const body=new Assembly(),witness=new Map(),fixedFrom=new Set();
 const seg=compact?16:24,count=REFUGE_GENERATOR_SITES.length;
 const markerMaterial=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
 const coil=new T.InstancedMesh(new T.RingGeometry(.54,.724,seg,1),markerMaterial,count);
 const face=new T.InstancedMesh(new T.BoxGeometry(1,1,1),markerMaterial,count*2);
 coil.name='AEGIS / témoins des volants';face.name='AEGIS / témoins de ligne';
 group.add(coil,face);
 const tint=new T.Color(),pose=new T.Object3D();
 const place=(mesh,i,position,scale=[1,1,1])=>{
  pose.position.set(...position);pose.scale.set(...scale);pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
 };
 const push=(g,m,pos=null,angle=null)=>{
  if(pos)body.add(g,m,matrix(pos,angle??[0,0,0]),false);else body.add(g,m,null,false);
  g.dispose();
 };
 const box=(size,at,material,r=.02)=>push(chamferPlate(T,size,r),material,at);
 const tube=(a,b,r,m)=>push(limb(a,b,r,r,compact?6:9),m);
 const cap=(r,d,at,m)=>push(new T.CylinderGeometry(r,r,d,seg,1,false),m,at,[Math.PI/2,0,0]);
 const torus=(r,t,at,m)=>push(new T.TorusGeometry(r,t,compact?4:6,seg),m,at);
 for(const [index,{id,x,z,y}] of REFUGE_GENERATOR_SITES.entries()){
  const at=(u,v,w)=>[x+u,y+v,z+w];
  const baseShell=new T.LatheGeometry([
   [.39,-1.62],[.99,-1.62],[1.22,-1.47],[1.43,-1.15],
   [1.50,-.80],[1.50,.70],[1.44,.95],[1.35,1.24],[1.21,1.48],[.94,1.57]
  ].map(p=>new T.Vector2(...p)),seg);
  const localTone=id==='gen-b'?mats.dark:mats.steel;
  push(baseShell,localTone,at(0,2.13,0),[Math.PI/2,0,0]);
  box([3.38,.19,3.37],at(0,.098,0),mats.dark,.042);
  for(const s of [-1,1]){
   box([.55,.47,2.86],at(s*.91,.38,-.015),mats.steel,.082);
   box([.39,.22,2.48],at(s*1.14,.36,-.015),mats.rubber,.046);
   for(const k of [-1,1])box([.28,.071,.29],at(s*1.36,.213,k*1.21),mats.steel,.019);
  }
  for(const zc of [-.97,.85]){
   torus(zc<0?1.478:1.482,.057,at(0,2.13,zc),mats.dark);
   for(const s of [-1,1])tube(at(s*1.26,.52,zc),at(s*1.43,1.61,zc),.064,mats.steel);
  }
  cap(1.12,.15,at(0,2.13,1.559),mats.dark);
  cap(.87,.098,at(0,2.13,1.67),mats.rubber);
  torus(.896,.052,at(0,2.13,1.708),mats.steel);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,yc=2.13+Math.sin(a),xc=Math.cos(a);
   push(new T.CylinderGeometry(.047,.054,.041,6),mats.steel,at(xc,yc,1.637),[Math.PI/2,0,0]);
  }
  for(let i=-3;i<=3;i++){
   const yy=i*.214,xr=Math.sqrt(.821*.821-yy*yy);
   box([xr*2,.055,.12],at(0,2.13+yy,1.747),mats.steel,.012);
  }
  // Old detached boxes are gone: indicator, collar and hose attach to the
  // flywheel casing or to its fixed base, clear of the player's walk line.
  place(coil,index,at(0,2.13,1.727));
  box([1.13,.284,.21],at(0,3.144,1.602),mats.dark,.037);
  box([.64,.258,.217],at(0,1.006,1.68),mats.dark,.040);
  place(face,index*2,at(-.048,1.023,1.808),[.381,.077,.034]);
  place(face,index*2+1,at(.225,1.028,1.808),[.045,.047,.034]);
  for(const s of [-1,1]){
   const hose=[at(s*.86,.31,1.48),at(s*1.19,.33,1.53),at(s*1.38,.56,1.48),at(s*1.46,1.05,1.32),at(s*1.39,1.49,1.22)];
   for(let j=1;j<hose.length;j++)tube(hose[j-1],hose[j],.080,mats.rubber);
   box([.17,.20,.14],at(s*1.402,1.48,1.22),mats.steel,.025);
  }
  cap(1.03,.14,at(0,2.13,-1.595),mats.dark);
  torus(.69,.056,at(0,2.13,-1.676),mats.steel);
  const {line,shoe,brackets}=generatorReturn({x,y,z});
  for(let i=1;i<line.length;i++)tube(line[i-1],line[i],.096,mats.rust);
  for(const at of brackets)box([.37,.07,.29],at,mats.steel,.018);
  // The return ends in the cast, anchored service shoe, not mid-air.
  box([.44,.19,.40],shoe,mats.steel,.042);
  witness.set(id,{index,active:false});
  setPowered(id,false);
 }
 for(const mesh of body.build(group)){mesh.receiveShadow=true;fixedFrom.add(mesh);}
 function setPowered(id,value){
  const p=witness.get(id);if(!p)return;
  p.active=Boolean(value);
  const palette=generatorWitnessProfile(p.active);
  coil.setColorAt(p.index,tint.setHex(palette.core));
  face.setColorAt(p.index*2,tint.setHex(palette.bar));
  face.setColorAt(p.index*2+1,tint.setHex(palette.pin));
  coil.instanceColor.needsUpdate=true;face.instanceColor.needsUpdate=true;
 }
 for(const part of [coil,face]){part.instanceMatrix.needsUpdate=true;part.computeBoundingSphere();}
 return {setPowered,stats:()=>({units:witness.size,active:[...witness].filter(([,p])=>p.active).map(([id])=>id),batches:fixedFrom.size,
  triangles:[...fixedFrom,coil,face].reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.count??1),0)}),
  dispose(){for(const m of fixedFrom)m.geometry.dispose();for(const m of [coil,face]){m.geometry.dispose();m.dispose();}markerMaterial.dispose();group.removeFromParent();}
 };
}
