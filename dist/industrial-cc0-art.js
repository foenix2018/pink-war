// Shared industrial art pass for M03/M04, only attached detail, no gameplay collision changes.
import {installM02Assets} from './m02-cc0-assets.js';
export const INDUSTRIAL_CATALOG=Object.freeze({
 grille:{id:24241,triangles:204,fit:[.50,.52,.107],source:'https://3dassets.dev/assets/modular-survival-base-builder-ventilation-grille-4fabf1c0'},
 stock:{id:27758,triangles:364,fit:[1.2,.32,1],source:'https://3dassets.dev/assets/machine-shop-and-factory-hall-machine-shop-and-factory-e31c5df7'},
 parts:{id:37827,triangles:3304,fit:[.66,.44,.248],source:'https://3dassets.dev/assets/cyberpunk-apartment-and-neon-block-parts-tray-stack-7e38adf8'}
});
export function industrialPlacements(chapter,compact=false){
 const p=(x,y,z,yaw=0)=>({x,y,z,yaw});
 if(chapter===3)return {
  grille:[p(-52,3,-87.84),p(-36,3,-87.84),...(!compact?[p(-28,3,-87.84)]:[])],
  stock:[p(30,1.05,30,0)], // existing workshop island top
  parts:[p(31.05,1.05,30,0)]
 };
 if(chapter===4)return {
  grille:[p(-82,4,.26),p(-50,4,.26),p(91.74,3.1,22,-Math.PI/2),...(!compact?[p(91.74,3.1,36,-Math.PI/2)]:[])],
  stock:[p(-66.9,1,4.6)], // existing hangar workbench
  parts:[p(-64.6,1,4.6)]
 };
 throw Error('Unsupported chapter');
}
export function installIndustrialAssets(T,root,chapter,{compact=false}={}){
 return installM02Assets(T,root,{low:compact,catalog:INDUSTRIAL_CATALOG,placements:industrialPlacements(chapter,compact)});
}
// Local detail always works without external CDN. Use one shared geometry and batch by material.
// All new floor lines are flush; suspended items remain above walkable space.
export function industrialFinish(T,root,M,chapter,{compact=false}={}){
 const groups=new Map(),geom=new T.BoxGeometry(1,1,1);
 const push=(mat,x,y,z,w,h,d,yaw=0)=>{
  if(!mat)return;
  if(!groups.has(mat))groups.set(mat,[]);
  groups.get(mat).push([x,y,z,w,h,d,yaw]);
 };
 const steel=M.galva||M.steel, dark=M.dark, paint=M.yellow, black=M.black;
 const stripe=(x,z,w,d)=>push(paint,x,.014,z,w,.004,d);
 const tray=(x,z,y,span)=>{
  push(dark,x,y,z,.36,.08,span);
  for(const dx of [-.17,.17])push(steel,x+dx,y+.08,z,.035,.14,span);
  for(let zz=z-span/2+.3;zz<z+span/2;zz+=compact?2:1){
   push(steel,x,y-.045,zz,.41,.035,.06);
   if(Math.round(zz)%4===0)push(steel,x,y+.30,zz,.055,.45,.055);
  }
 };
 if(chapter===3){
  // Factory and warehouse walls: high service runs, not inside the door or conveyor footprint.
  tray(-54,-75,17.3,24);tray(-26,-75,17.3,24);
  tray(25,-15,10.3,27);tray(51,-15,10.3,27);
  for(const x of [64.3,95.6])for(let z=-92;z<-74;z+=compact?3:1.5)stripe(x,z,.10,1.05);
  // Ramp retaining wall seam and steel mounting plates above head height.
  for(let z=-94;z<-32;z+=compact?10:5){
   push(dark,96.43,3.45,z,.04,.75,.24);
   push(steel,96.39,3.45,z,.035,.54,.14);
  }
 }else if(chapter===4){
  // Under-roof cable trays over the drone hangar, clear of the skylights and the rack rows.
  tray(-88,28,11.25,52);tray(-44,28,11.25,52);
  tray(43,13,3.85,21);tray(43,43,3.85,21);
  for(const z of [5.3,50.7])for(let x=-88;x<-44;x+=compact?3:1.5)stripe(x,z,1,.085);
  // Safety panels on the reactor court walls (not the doors at z=28).
  for(const x of [-39.72,39.72])for(const z of [-20,-5,12,45,55]){
   push(dark,x,2.65,z,.11,.62,.36);
   push(steel,x-Math.sign(x)*.075,2.65,z,.045,.47,.26);
   push(paint,x-Math.sign(x)*.10,2.72,z,.012,.09,.18);
  }
 }
 const pose=new T.Object3D();let instances=0,batches=0;
 for(const [material,list] of groups){
  const mesh=new T.InstancedMesh(geom,material,list.length);mesh.name='M0'+chapter+' / CC0 art finishing';
  list.forEach(([x,y,z,w,h,d,yaw],i)=>{pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(0,yaw,0);pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);});
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.castShadow=false;mesh.receiveShadow=true;mesh.userData.noWorldShadow=true;root.add(mesh);instances+=list.length;batches++;
 }
 return {instances,batches};
}
