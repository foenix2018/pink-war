// Plan local des travées de link-3 ; une même emprise pour rendu et collisions.
export function planMemoryGalleryGlazing(link){
 if(link?.id!=='link-3'||link.w!==80||link.d!==14||!Number.isFinite(link.x+link.z+link.height))return null;
 const half=link.d/2,z=half+.105,lower=.066,upper=3.485,depth=.152;
 const stations=[-17.5,-10.5,-3.5,3.5,10.5,17.5],frames=[],panes=[],frit=[];
 for(const side of [-1,1]){
  const n=side*z;
  const add=(a,x,y,w,h,d,m)=>a.push({x,y,z:n,w,h,d,m,side});
  add(frames,0,lower+.107,35.42,.214,.33,'sill');
  add(frames,0,upper-.057,35.42,.114,.27,'frame');
  for(let i=1;i<stations.length;i++){
   const a=stations[i-1]+.252,b=stations[i]-.252,mid=(a+b)/2;
   add(frames,mid,(lower+upper)/2,.092,upper-lower,.164,'frame');
   for(const [u,v] of [[a,mid-.036],[mid+.036,b]]){
    const x=(u+v)/2,w=v-u,lo=lower+.187,hi=upper-.087;
    add(panes,x,(lo+hi)/2,w,hi-lo,.030,'glass');
    add(frit,x,1.14,w-.058,.022,.032,'mark');
    add(frames,u+.015,(lo+hi)/2,.030,hi-lo,.071,'gasket');
    add(frames,v-.015,(lo+hi)/2,.030,hi-lo,.071,'gasket');
   }
  }
 }
 const colliders=[-1,1].map(side=>({kind:'memory-gallery-glass',x:link.x,z:link.z+side*z,y:link.height+lower,hx:17.71,hz:depth/2,height:upper-lower,navPad:.04}));
 return {link,frames,panes,frit,colliders};
}
export function memoryGalleryGlassCollisions(bridges){
 return planMemoryGalleryGlazing(bridges.find(b=>b.id==='link-3'))?.colliders??[];
}
export function mountMemoryGalleryGlazing(T,root,link){
 const p=planMemoryGalleryGlazing(link);
 if(!p)return {count:0,dispose(){}};
 const box=new T.BoxGeometry(1,1,1),plane=new T.PlaneGeometry(1,1);
 const mats={
  frame:new T.MeshStandardMaterial({color:0x27323b,roughness:.43,metalness:.73}),
  sill:new T.MeshStandardMaterial({color:0x394751,roughness:.43,metalness:.68}),
  gasket:new T.MeshStandardMaterial({color:0x14202a,roughness:.85}),
  mark:new T.MeshStandardMaterial({color:0x97b1b8,roughness:.7,transparent:true,opacity:.46,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}),
  glass:new T.MeshPhysicalMaterial({color:0x8db3c7,roughness:.15,metalness:.13,transparent:true,opacity:.20,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}),
 };
 const rim=new T.Group();rim.name='N20 • Galerie des mémoires / vitrages latéraux';
 rim.position.set(link.x,link.height,link.z);root.add(rim);
 const tmp=new T.Object3D();
 function combine(items,m,g,side=null){
  const out=new T.InstancedMesh(g,mats[m],items.length);
  for(const [i,v] of items.entries()){
   tmp.position.set(v.x,v.y,v.z+(side&&m==='mark'?.016*side:0));tmp.scale.set(v.w,v.h,side?1:v.d);tmp.updateMatrix();out.setMatrixAt(i,tmp.matrix);
  }
  out.instanceMatrix.needsUpdate=true;out.computeBoundingSphere();out.receiveShadow=!side;out.castShadow=false;out.userData.noWorldShadow=true;out.name=m+(side?' '+side:'');rim.add(out);
 }
 for(const m of ['frame','sill','gasket'])combine(p.frames.filter(v=>v.m===m),m,box);
 for(const side of [-1,1]){
  combine(p.panes.filter(v=>v.side===side),'glass',plane,side);
  combine(p.frit.filter(v=>v.side===side),'mark',plane,side);
 }
 return {count:p.panes.length,dispose(){rim.removeFromParent();for(const o of rim.children)o.dispose();box.dispose();plane.dispose();for(const m of Object.values(mats))m.dispose();}};
}
