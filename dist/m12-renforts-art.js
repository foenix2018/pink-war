import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {transportPose} from './m12-renforts.js';

export function createM12ReinforcementArt(T,parent,{compact=false}={}){
 const root=new T.Group();root.name='ORDRE / transport cargo TAUR-12';root.visible=false;parent.add(root);
 const dark=(color,metalness,roughness,emissive,emissiveIntensity)=>new T.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity});
 const mat={
  shell:dark(0x697588,.51,.53,0x354459,.36),
  inset:dark(0x202c3b,.39,.69,0x202e41,.27),
  alloy:dark(0x9ba9b2,.66,.48,0x41586b,.28),
  accent:dark(0x906843,.43,.58,0x674529,.42),
  glow:new T.MeshBasicMaterial({color:0xf4a565,toneMapped:false}),
  window:dark(0x465b70,.24,.31,0x415771,.55),
  cabin:dark(0x434a50,.26,.88,0x8e684d,.37)
 };
 const geometries=new Set(),pending=new Map(),add=(to,k,g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{
  const o=new T.Object3D();o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.updateMatrix();g.applyMatrix4(o.matrix);
  if(!pending.has(to))pending.set(to,new Map());
  if(!pending.get(to).has(k))pending.get(to).set(k,[]);
  pending.get(to).get(k).push(g);
 };
 const box=(to,k,x,y,z,w,h,d)=>add(to,k,new T.BoxGeometry(w,h,d),x,y,z);
 const cyl=(to,k,x,y,z,a,b,h,n=12)=>add(to,k,new T.CylinderGeometry(a,b,h,n),x,y,z);
 const panels=(to,k,polys)=>{
  const a=[],uv=[];
  for(const p of polys)for(let i=1;i<p.length-1;i++)for(const v of [p[0],p[i],p[i+1]]){a.push(...v);uv.push(v[0],v[2]);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  // Merge against the indexed primitive geometry in the same batch.
  g.setIndex(Array.from({length:a.length/3},(_,i)=>i));add(to,k,g);
 };
 const frame=(w,y,h,z)=>[[-w*.72,y-h,z],[-w,y-h*.51,z],[-w,y+h*.32,z],[-w*.68,y+h,z],
  [w*.68,y+h,z],[w,y+h*.32,z],[w,y-h*.51,z],[w*.72,y-h,z]];
 const stations=[frame(.59,1.35,.43,-3.18),frame(1.11,1.59,.77,-2.16),frame(1.43,1.57,.96,-.76),frame(1.38,1.51,.91,2.52)];
 for(let q=1;q<stations.length;q++)for(let n=0;n<8;n++){
  const a=stations[q-1],b=stations[q],i=(n+1)%8,k=n===7?'inset':q===1&&[2,3,4].includes(n)?'window':q===2&&[1,5].includes(n)?'accent':'shell';
  panels(root,k,[[a[i],a[n],b[n],b[i]]]);
 }
 panels(root,'inset',[stations[0]]);
 // Open cargo bay: metal box compartments, lit walls and roof. Rear ramp
 // exposes an actual opening (not a panel clipping into a closed tail).
 box(root,'cabin',0,.73,1.61,2.19,.18,2.08);
 box(root,'inset',0,1.39,.51,2.28,1.05,.08);
 box(root,'cabin',0,2.18,1.60,2.14,.085,2.04);
 for(const s of [-1,1]){
  box(root,'inset',s*1.12,1.49,1.57,.12,1.48,2.08);
  box(root,'alloy',s*1.18,1.5,2.47,.19,1.45,.19);
  box(root,'accent',s*1.184,2.014,2.57,.14,.27,.15);
  box(root,'glow',s*1.187,2.021,2.652,.093,.176,.024);
  box(root,'glow',s*.69,2.117,1.60,.053,.041,1.58);
  for(const z of [-1.57,.26,1.32]){
   box(root,'alloy',s*1.381,1.67,z,.126,.22,.52);
   box(root,'inset',s*1.452,1.67,z,.075,.133,.356);
   box(root,'accent',s*1.439,1.42,z,.106,.078,.494);
  }
  for(const z of [-1.91,1.81]){
   box(root,'inset',s*.967,.38,z,.24,.62,.307);
   box(root,'alloy',s*.969,.115,z,.442,.222,.57);
  }
  box(root,'alloy',s*1.012,.076,-.023,.34,.15,4.32);
  box(root,'inset',s*1.012,.031,-.023,.39,.062,4.05);
  box(root,'inset',s*1.61,1.28,-.02,.512,.44,1.35);
  box(root,'shell',s*1.67,1.46,-.02,.598,.17,1.27);
  const x=s*2.032;
  add(root,'alloy',new T.TorusGeometry(.667,.094,compact?5:7,compact?16:24),x,1.52,-.02,-Math.PI/2);
  add(root,'accent',new T.TorusGeometry(.665,.048,compact?4:6,compact?16:24),x,1.61,-.02,-Math.PI/2);
  for(const q of [-1,1])box(root,'inset',x,1.426,-.02+q*.53,.66,.044,.077);
  box(root,'glow',s*2.713,1.53,-.01,.058,.099,.228);
 }
 box(root,'shell',0,2.458,.49,1.19,.14,1.59);
 box(root,'alloy',0,2.572,.53,.74,.09,1.39);
 for(const z of [-.02,.25,.52,.79,1.06])box(root,'inset',0,2.628,z,.595,.028,.093);
 box(root,'alloy',0,2.243,2.47,2.17,.142,.197);
 box(root,'glow',0,2.25,2.586,1.58,.044,.022);
 box(root,'accent',0,.73,2.58,2.09,.075,.13);
 // Split livery marks away from the manoeuvring cues.
 for(const s of [-1,1])for(let i=0;i<3;i++)box(root,'glow',s*(.30+i*.16),1.109,-3.201,.079,.049,.043);
 const ramp=new T.Group();ramp.name='Rampe arrière cargo';ramp.position.set(0,.70,2.584);root.add(ramp);
 box(ramp,'alloy',0,0,.81,2.03,.109,1.66);box(ramp,'inset',0,.064,.81,1.88,.053,1.57);
 for(const s of [-1,1]){
  box(ramp,'accent',s*.974,.068,.81,.065,.082,1.58);
 }
 for(const z of [.38,.78,1.18,1.55])box(ramp,'alloy',0,.101,z,1.78,.033,.049);
 const impellers=[-1,1].map(s=>{
  const mount=new T.Group();mount.name='Anneau de sustentation fictif';mount.position.set(s*2.032,1.528,-.02);root.add(mount);
  cyl(mount,'alloy',0,0,0,.17,.22,.096,compact?8:12);
  for(let i=0;i<(compact?4:6);i++){
   const a=i*(Math.PI*2)/(compact?4:6);
   add(mount,'alloy',new T.BoxGeometry(.152,.028,.47),Math.sin(a)*.335,0,Math.cos(a)*.335,0,a+.31);
  }
  return mount;
 });
 let triangleCount=0,drawCalls=0,closed=false;
 for(const [to,by] of pending)for(const [k,parts] of by){
  const g=mergeGeometries(parts,false);
  for(const p of parts)p.dispose();
  if(!g)throw new Error('incompatible transport geometry: '+k);
  g.computeBoundingSphere();geometries.add(g);triangleCount+=(g.index?.count??g.attributes.position.count)/3;drawCalls++;
  const mesh=new T.Mesh(g,mat[k]);mesh.receiveShadow=false;mesh.castShadow=false;mesh.userData.noWorldShadow=true;to.add(mesh);
 }
 function update(time,flight){
  if(closed)return;
  const p=transportPose(flight,time);
  root.visible=!!p?.visible;if(!root.visible)return;
  root.position.set(p.x,p.y,p.z);root.rotation.set(p.bank,p.yaw,p.roll,'YXZ');
  ramp.rotation.x=-Math.PI*.48+p.extend*Math.PI*.61;
  for(let i=0;i<impellers.length;i++)impellers[i].rotation.y=time*(i===0?8.3:-8.3);
 }
 return {root,update,stats:()=>({visible:root.visible,triangles:triangleCount,batches:drawCalls}),
  dispose(){if(closed)return;closed=true;root.removeFromParent();for(const g of geometries)g.dispose();for(const m of Object.values(mat))m.dispose();root.clear();}};
}
