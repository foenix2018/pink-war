import {bevelBox} from './geo.js';
// Existing apartment retained. Details are mounted above the physical wall
// colliders and on the safe sides of their surfaces, not in the walking aisle.
export const APARTMENT_DETAIL_REV=1;
export const APARTMENT_FIXTURES=Object.freeze([
 {id:'ghju-reading',room:'dortoir',x:-9.0,y:2.18,z:-5.11,yaw:Math.PI,accent:'Néon rose'},
 {id:'lylu-reading',room:'dortoir',x:-6.45,y:2.18,z:-5.11,yaw:Math.PI,accent:'Néon bleu'},
 {id:'living-west',room:'salon',x:-2.84,y:2.25,z:.95,yaw:Math.PI/2,accent:'Néon rose'},
 {id:'living-east',room:'salon',x:2.84,y:2.25,z:.95,yaw:-Math.PI/2,accent:'Néon bleu'},
 {id:'bath-utility',room:'bain',x:4.66,y:2.28,z:-9.20,yaw:Math.PI/2,accent:'Néon blanc'}
]);
export function createApartmentDetail(T,materials,{low=false}={}){
 const root=new T.Group();root.name='AEGIS / appartement · éclairage, textile et installations domestiques';
 const steel=materials.get('Métal brossé'),body=materials.get('Acier patiné'),dark=materials.get('Cadres anthracite'),rubber=materials.get('Cuir et joints');
 const pink=materials.get('Tissu rose'),blue=materials.get('Tissu bleu'),neutral=materials.get('Tissu neutre'),paper=materials.get('Papier ivoire');
 const geometries=[],groups=new Map(),tmp=new T.Object3D();
 const box=bevelBox(1,1,1,.045,1),cylinder=new T.CylinderGeometry(1,1,1,low?8:12),torus=new T.TorusGeometry(1,.14,low?4:6,low?12:20);
 geometries.push(box,cylinder,torus);
 function put(g,m,origin,x,y,z,w,h,d,rx=0,rz=0){
  if(!m)return;
  const yaw=origin.yaw||0,c=Math.cos(yaw),s=Math.sin(yaw);
  tmp.position.set(origin.x+c*x+s*z,origin.y+y,origin.z-s*x+c*z);
  tmp.rotation.set(rx,yaw,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix();
  const key=g.id+'/'+m.id;if(!groups.has(key))groups.set(key,{g,m,matrices:[]});
  groups.get(key).matrices.push(tmp.matrix.clone());
 }
 const B=(m,o,x,y,z,w,h,d)=>put(box,m,o,x,y,z,w,h,d);
 const C=(m,o,x,y,z,r,h,rx=0,rz=0)=>put(cylinder,m,o,x,y,z,r,h,r,rx,rz);
 for(const f of APARTMENT_FIXTURES){
  const light=materials.get(f.accent);
  B(dark,f,0,0,.033,.78,.26,.066);
  B(steel,f,0,.04,.075,.72,.15,.058);
  B(body,f,0,.095,.135,.78,.055,.18);
  B(light,f,0,-.013,.126,.60,.028,.052);
  for(const x of [-.30,.30]){
   C(steel,f,x,.04,.111,.018,.018,Math.PI/2);
   B(rubber,f,x,-.045,.11,.075,.04,.066);
  }
  // Protected cable return and wall-mounted switch, clear of the doorway.
  B(dark,f,.32,-.24,.025,.048,.38,.045);
  B(body,f,.32,-.44,.038,.12,.14,.08);
  B(light,f,.32,-.43,.083,.045,.02,.008);
 }
 // Name-specific personal textile panels on the shared bedroom's solid wall.
 for(const [x,cloth] of [[-9.0,pink],[-6.45,blue]]){
  const o={x,y:1.55,z:-5.10,yaw:Math.PI};
  B(dark,o,0,0,.025,.84,.59,.055);
  B(cloth,o,0,0,.062,.76,.51,.035);
  B(steel,o,0,.29,.075,.89,.035,.065);
  for(let i=0;i<5;i++)B(neutral,o,(i-2)*.13,-.11,.085,.075,.016,.009);
  for(const x of [-.34,.34])C(steel,o,x,.25,.106,.017,.022,Math.PI/2);
 }
 // Bathroom towel rail and separate mounting plates on the solid partition.
 const bath={x:4.66,y:1.37,z:-8.35,yaw:Math.PI/2};
 for(const x of [-.25,.25]){B(body,bath,x,0,.035,.13,.13,.07);B(steel,bath,x,0,.11,.045,.045,.17);}
 C(steel,bath,0,0,.20,.027,.59,0,Math.PI/2);
 B(neutral,bath,-.035,-.19,.22,.33,.41,.035);
 for(const x of [-.16,.09])B(blue,bath,x,-.34,.245,.018,.09,.013);
 // A bedside wall-mounted twin outlet for each occupant; no floor prop.
 for(const x of [-9,-6.45]){
  const o={x,y:.81,z:-5.10,yaw:Math.PI};
  B(dark,o,0,0,.028,.24,.14,.055);
  for(const q of [-1,1]){
   C(steel,o,q*.059,0,.064,.037,.018,Math.PI/2);
   for(const dx of [-.012,.012])C(rubber,o,q*.059+dx,0,.076,.006,.008,Math.PI/2);
  }
 }
 let count=0;for(const {g,m,matrices} of groups.values()){
  const mesh=new T.InstancedMesh(g,m,matrices.length);mesh.name='AEGIS / détail domestique';
  matrices.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=!low;root.add(mesh);count+=matrices.length;
 }
 // One movable light budget rather than five simultaneous lights on mobile.
 const local=new T.PointLight(0xffccad,0,5.2,2);root.add(local);
 let last=null;
 function update(player){
  const p=player?.elevation??-99;
  if(Math.abs(p)>.65){local.intensity=0;last=null;return;}
  const nearest=APARTMENT_FIXTURES.map(f=>({f,d:Math.hypot(f.x-player.x,f.z-player.z)})).sort((a,b)=>a.d-b.d)[0];
  if(!nearest||nearest.d>4.5){local.intensity=0;last=null;return;}
  const f=nearest.f;if(last!==f.id){
   last=f.id;local.position.set(f.x+Math.sin(f.yaw)*.28,f.y-.12,f.z+Math.cos(f.yaw)*.28);
   local.color.setHex(f.accent==='Néon rose'?0xffa6bd:f.accent==='Néon bleu'?0xa9d9ff:0xffe6cc);
  }
  local.intensity=(low?8:14)*Math.max(0,1-nearest.d/5);
 }
 return {root,update,snapshot:()=>({revision:APARTMENT_DETAIL_REV,fixtures:APARTMENT_FIXTURES.length,instances:count,batches:groups.size}),dispose(){root.removeFromParent();for(const mesh of root.children)if(mesh.isInstancedMesh)mesh.dispose();for(const g of geometries)g.dispose();}};
}
