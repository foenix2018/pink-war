import {limb,merge} from './geo.js';
import {indexStationGeometry} from './m01bis-index-static.js';

export const SHUTTER72=Object.freeze({
 clearX:Object.freeze([-.71,5.00]), curtainZ:-37.15, driveY:5.79,
 features:Object.freeze(['béton du seuil','profil de joint','plaques du seuil',
 'platines de guidage','protections de jambage','chevilles du linteau',
 'capot du moteur','gaine et boîte haute','cellules de présence','balisage latéral'])
});
export const seesShutter72=(x,z)=>x>-11.5&&x<15&&z<-23.5&&z> -52;
export function makeM01ShutterFinishV72(T,{source,low=false}={}){
 const group=new T.Group();group.name='AEGIS 07 · seuil et guides du rideau';
 const mats=[
  new T.MeshStandardMaterial({name:'Béton mécanique · seuil',vertexColors:true,roughness:.89,metalness:.035}),
  new T.MeshStandardMaterial({name:'Tôle peinte · guides',vertexColors:true,roughness:.73,metalness:.17}),
  new T.MeshStandardMaterial({name:'Galvanisé vieilli · seuil',vertexColors:true,roughness:.52,metalness:.50}),
  new T.MeshStandardMaterial({name:'Cellules et balisage · seuil',vertexColors:true,roughness:.59,emissive:0xd9ad76,emissiveIntensity:.31})
 ];
 const bins=[[],[],[],[]],packing=[];
 let seed=72219;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function add(k,c,g,s=1){
  if(g.index){const a=g;g=a.toNonIndexed();a.dispose();}
  const rgb=new T.Color(c).multiplyScalar(.92+rand()*.16),a=g.attributes.position,uv=g.attributes.uv,v=new Float32Array(a.count*3),u0=rand(),v0=rand();
  for(let i=0;i<a.count;i++){
   const l=.94+.043*Math.sin(a.getX(i)*8.6+a.getZ(i)*13.2)+.026*Math.cos(a.getY(i)*5.5-a.getZ(i)*9.1);
   v.set([rgb.r*l,rgb.g*l,rgb.b*l],3*i);
   uv.setXY(i,u0+uv.getX(i)*s,v0+uv.getY(i)*s);
  }
  bins[k].push({g,v});
 }
 const box=(k,c,x,y,z,w,h,d)=>add(k,c,new T.BoxGeometry(w,h,d).translate(x,y,z),Math.max(w,h,d,.31)*.82);
 const floor=(k,c,x,y,z,w,d)=>add(k,c,new T.PlaneGeometry(w,d).rotateX(-Math.PI/2).translate(x,y,z),Math.max(w,d)*.78);
 const tube=(k,c,p,r,n=10)=>{for(let i=1;i<p.length;i++)add(k,c,limb(p[i-1],p[i],r,r,low?Math.min(n,8):n));};
 const zinc=0xb3bbbf,steel=0x75818a,graphite=0x42494e,black=0x303a42,amber=0xa98c55;
 // 1. Saw-cut repairs on both sides of the weather strip, below the existing patina.
 for(const [a,b,z0,z1,col] of [
  [-.69,1.19,-36.96,-36.67,0x89949a],[1.206,3.55,-36.96,-36.60,0xa0a5a9],[3.57,4.91,-36.96,-36.69,0x8e989c],
  [-.47,1.83,-37.72,-37.31,0x8a959a],[1.848,3.28,-37.71,-37.31,0x999fa3],[3.30,4.88,-37.64,-37.31,0x92999d]
 ])floor(0,col,(a+b)/2,.010,(z0+z1)/2,b-a,z1-z0);
 // 2. Flush compressible seal in the underside of the door line.
 box(1,black,2.14,.009,-37.145,5.705,.010,.061);
 // 3. Steel plates with joint cuts, lands and recessed screws.
 // All parts facing the playable aisle are 17 mm high or less.
 for(const [a,b,z] of [[-.69,.63,-37.05],[.648,2.19,-37.05],[2.207,3.69,-37.05],[3.707,4.96,-37.05]]){
  box(2,steel,(a+b)/2,.011,z,b-a,.009,.105);
  for(const x of [a+.069,b-.069])tube(2,zinc,[[x,.014,z],[x,.017,z]],.012,8);
 }
 // 4. Guide brackets bolted outside the opening and ahead of the curtain plane.
 for(const [x,sign] of [[-.988,-1],[5.285,1]]){
  for(const y of [.27,2.03,3.48,4.86]){
   const z=y<2.1?-36.79:-36.65;
   box(2,steel,x,y,z,.216,.135,.134);
   for(const dx of [-.068,.068])tube(2,zinc,[[x+dx,y,z+.065],[x+dx,y,z+.084]],.023,8);
   box(2,graphite,x-sign*.070,y-.099,z+.022,.079,.081,.120);
  }
  // 5. Jamb rubbing bar; deliberate break leaves the real play control untouched.
  if(sign<0){
   box(1,graphite,-1.035,.668,-36.81,.121,1.073,.121);
   box(2,steel,-1.035,.162,-36.818,.195,.114,.130);
  }else{
   box(1,graphite,5.291,.614,-36.81,.106,.984,.115);
   box(2,steel,5.291,.161,-36.818,.172,.108,.130);
  }
  // 6. Linteau flange bolts, above the sweep of the shutter opening.
  for(const yy of [5.67,5.87])for(const dx of [-.079,.079])
   tube(2,zinc,[[x+dx,yy,-36.429],[x+dx,yy,-36.399]],.026,8);
  // 9. Paired safety cells are below the handles but outside the clear passage.
  box(2,graphite,x,.474,-36.507,.132,.112,.166);
  box(3,0xa1cbc1,x-sign*.069,.477,-36.50,.013,.043,.049);
  // 10. Small recessed lamps, ambient emissive only (no new light sources).
  box(2,graphite,x+sign*.189,1.063,-36.854,.166,.30,.103);
  box(3,amber,x+sign*.189,1.083,-36.797,.063,.132,.015);
 }
 // 7. Ribbed hood and support around the existing high right axle.
 box(1,graphite,5.43,5.82,-36.585,.631,.387,.376);
 box(2,steel,5.435,5.83,-36.384,.560,.306,.058);
 for(let i=0;i<(low?7:10);i++)
  box(2,graphite,5.225+i*(low?.068:.046),5.829,-36.348,.023,.228,.027);
 box(2,steel,5.428,5.591,-36.560,.69,.083,.349);
 // 8. From the motor gland to the high junction, secured above the real control.
 const path=[[5.72,5.748,-36.48],[5.88,5.747,-36.48],[5.966,5.67,-36.49],[5.966,4.47,-36.78],[6.018,4.39,-36.78]];
 tube(2,graphite,path,.035);
 for(const y of [5.52,5.05,4.64])box(2,zinc,5.964,y,-36.57,.14,.044,.21);
 box(1,0x838e96,6.12,4.241,-36.837,.335,.325,.203);
 box(2,graphite,6.122,4.242,-36.718,.302,.288,.042);
 for(const x of [6.012,6.23])for(const y of [4.131,4.354])tube(2,zinc,[[x,y,-36.694],[x,y,-36.679]],.014,8);
 for(const [i,parts] of bins.entries()){
  const g=merge(parts.map(({g})=>g)),color=new Float32Array(g.attributes.position.count*3);
  let at=0;for(const e of parts){color.set(e.v,at);at+=e.v.length;e.g.dispose();}
  g.setAttribute('color',new T.BufferAttribute(color,3));packing.push(indexStationGeometry(T,g));g.computeBoundingSphere();
  const mesh=new T.Mesh(g,mats[i]);mesh.receiveShadow=i<3;group.add(mesh);
 }
 let maps=false;
 const ready=source?.ready?.then(ok=>{
  const src=source.materials;
  for(let i=0;i<3;i++){
   if(!src[i])continue;
   mats[i].map=src[i].map;mats[i].normalMap=src[i].normalMap;mats[i].normalScale.setScalar(i===0?.73:.51);mats[i].needsUpdate=true;
  }
  return maps=!!ok&&mats.slice(0,3).every(m=>m.map&&m.normalMap);
 })??Promise.resolve(false);
 return {root:group,ready,update:(x,z)=>{group.visible=seesShutter72(x,z);},stats:()=>({maps,packing,visible:group.visible,draws:group.children.length})};
}
