// Service test cell beyond Orme. World dimensions are shared with collision and combat rules.
export const CERBERE_ARENA=Object.freeze({
 minX:51,maxX:81,minZ:69.5,maxZ:93.5,ceiling:7.1,
 entryX:51,entryZ:79.4,gate:'cerbere-airlock',room:'cerbere-arena',corridor:'cerbere-corridor',
 checkpoint:Object.freeze({x:54.76,z:79.4,yaw:-Math.PI/2}),
 cover:Object.freeze([
  Object.freeze({x:57.35,z:74.08,hx:1.04,hz:.55,height:1.16}),
  Object.freeze({x:57.44,z:86.44,hx:1.01,hz:.57,height:1.16}),
  Object.freeze({x:67.06,z:71.27,hx:1.48,hz:.62,height:1.92}),
  Object.freeze({x:68.93,z:91.95,hx:1.48,hz:.56,height:1.92}),
  Object.freeze({x:75.59,z:74.52,hx:.64,hz:.73,height:1.38}),
  Object.freeze({x:75.53,z:87.95,hx:.65,hz:.74,height:1.38})
 ])
});
export const isCerbereArena=(x,z)=>x>52.9&&x<CERBERE_ARENA.maxX&&z>CERBERE_ARENA.minZ&&z<CERBERE_ARENA.maxZ;

export function makeCerbereArena(T,merge){
 const group=new T.Group();group.name='CERBÈRE-Ω · cellule d’essai hydraulique';
 const mat=(color,r,m=0,e=0)=>new T.MeshStandardMaterial({color,roughness:r,metalness:m,emissive:e,emissiveIntensity:e?1.85:0});
 const graphite=mat(0x46525b,.81,.39),steel=mat(0x737975,.57,.53),concrete=mat(0x65625b,.96),teal=mat(0x426269,.67,.42);
 const oldGold=mat(0xa58a4d,.76,.14),black=mat(0x25292d,.86,.27),orange=mat(0xff9b58,.43,.06,0xff530d),cold=mat(0xc3dad4,.47,.03,0xb6f2ee);
 const cube=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,12),small=new T.CylinderGeometry(1,1,1,8);
 function part(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;group.add(o);return o;}
 function box(x,y,z,w,h,d,m){const o=part(cube,m,x,y,z);o.scale.set(w,h,d);return o;}
 function pipe(a,b,r,m,g=cylinder){
   const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),p=A.clone().addScaledVector(d,.5);
   const o=part(g,m,p.x,p.y,p.z);o.scale.set(r,d.length(),r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;
 }
 function bevel(x,y,z,w,h,d,m){
  const s=new T.Shape();s.moveTo(-.5,-.35);s.lineTo(-.35,-.5);s.lineTo(.35,-.5);s.lineTo(.5,-.35);s.lineTo(.5,.35);s.lineTo(.35,.5);s.lineTo(-.35,.5);s.lineTo(-.5,.35);s.closePath();
  const o=part(new T.ExtrudeGeometry(s,{depth:.8,bevelEnabled:true,bevelSize:.038,bevelThickness:.05,bevelSegments:1,curveSegments:1,steps:1}),m,x,y,z-d*.40);o.scale.set(w,h,d);return o;
 }
 // Overhead crane rails and bolted arch supports are above the gameplay volume.
 for(const x of [51.23,57.13,63.14,69.14,75.15,80.82]){
  box(x,6.53,81.49,.18,.39,23.68,graphite);
  for(const z of [69.78,93.22]){
   bevel(x,3.54,z,.32,6.39,.38,steel);box(x,6.245,z,.56,.11,.73,graphite);
  }
  for(const y of [6.30,6.77])box(x,y,81.49,.42,.071,23.7,steel);
 }
 for(const z of [75.08,88.65]){
  box(66,6.27,z,29.52,.194,.205,graphite);
  box(66,6.142,z,29.48,.06,.36,steel);
  for(const x of [56.4,64.64,72.87,78.4]){
   bevel(x,6.04,z,1.67,.16,.296,black);
   box(x,5.940,z,1.39,.053,.17,cold);
  }
 }
 for(const [x,z,s] of [[53.80,69.82,1],[72.64,69.82,1],[54.62,93.18,-1],[76.95,93.18,-1]]){
  // Irrigation return-style industrial pipework, right up against the wall.
  const cx=x+.83;
  pipe([x,.15,z],[x,4.91,z],.081,graphite);
  pipe([x,4.90,z],[cx,5.43,z],.08,teal);
  for(const y of [.42,1.31,2.38,4.36]){
   pipe([x,y-.052,z],[x,y+.055,z],.126,steel,small);
   box(x,y,z-.12*s,.245,.099,.156,graphite);
  }
  bevel(cx,2.12,z+.068*s,.646,.90,.258,teal);
  box(cx,2.109,z+.214*s,.51,.051,.041,orange);
 }
 for(const c of CERBERE_ARENA.cover){
  const {x,z,hx,hz,height:h}=c,w=hx*2,d=hz*2;
  bevel(x,.36*h,z,w*.94,.70*h,d*.96,concrete);
  bevel(x,.82*h,z,w*.91,.28*h,d*.91,graphite);
  for(const s of [-1,1]){
   const zz=z+s*(hz-.026);
   for(const dx of [-.35,.35]){
    box(x+dx*w,.38*h,zz,.07,.63*h,.056,steel);
    box(x+dx*w,.707*h,zz+s*.044,.126,.091,.053,black);
   }
   for(let j=0;j<5;j++){
    const o=box(x+(j-2)*w*.15,.835*h,zz+s*.014,w*.082,.118,.023,oldGold);
    o.rotation.z=.24;
   }
  }
 }
 // Recessed floor trench with real draining bars; not greased gameplay surfaces.
 for(const z of [70.29,92.71]){
  box(65.93,.014,z,27.5,.026,.31,graphite);
  for(let i=0;i<32;i++)box(52.55+i*.83,.029,z,.066,.028,.23,steel);
 }
 for(const x of [56.8,61.4,66,70.6,75.2]){
  for(const z of [77.12,83.10])box(x,.017,z,1.34,.009,.071,oldGold);
 }
 for(const z of [76.97,81.85]){
  bevel(51.24,2.06,z,.38,4.12,.295,steel);
  box(51.40,2.02,z,.087,.73,.079,orange);
  for(const y of [.41,1.89,3.32])pipe([51.4,y,z],[51.48,y,z],.045,graphite,small);
 }
 bevel(51.18,4.06,79.40,.41,.42,5.05,graphite);
 for(let i=0;i<9;i++){
  const g=box(51.414,4.06,77.46+i*.47,.029,.213,.17,oldGold);g.rotation.x=.41;
 }
 // Chamber landmarks darken under the roof, with warm test lights beneath them.
 const hot=new T.PointLight(0xffb978,31,16,2);hot.position.set(79.4,4.54,81.81);group.add(hot);
 const key=new T.PointLight(0xaddef1,28,18,2);key.position.set(58.62,4.88,79.33);group.add(key);
 for(const z of [72.89,89.48]){
  bevel(80.62,4.61,z,.35,.21,.76,black);box(80.43,4.57,z,.028,.105,.57,orange);
 }
 // All fittings are static: one GPU draw call per material instead of
 // submitting each fastener, clamp or grate bar individually on mobile.
 if(typeof merge==='function'){
  const byMaterial=new Map(),discard=new Set();
  for(const mesh of group.children.slice()){
   if(!mesh.isMesh)continue;
   mesh.updateMatrix();
   const g=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();
   g.applyMatrix4(mesh.matrix);
   if(!byMaterial.has(mesh.material))byMaterial.set(mesh.material,[]);
   byMaterial.get(mesh.material).push(g);discard.add(mesh.geometry);group.remove(mesh);
  }
  for(const [material,parts] of byMaterial){
   const geo=merge(parts,false);
   if(geo){const mesh=new T.Mesh(geo,material);mesh.receiveShadow=true;group.add(mesh);}
   for(const g of parts)g.dispose();
  }
  for(const g of discard)g.dispose();
 }
 return group;
}
