export function finishArchives(T,root){
 const x0=110.93,z0=-65.07,w=16.48,d=23.18;
 const b=document.createElement('canvas');b.width=384;b.height=512;const c=b.getContext('2d');
 const U=x=>(x-x0)/w*b.width,V=z=>(z-z0)/d*b.height;
 let seed=1708;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function patch(x,z,rx,rz,rgb,a){
  c.save();c.translate(U(x),V(z));c.scale(rx*b.width/w,rz*b.height/d);
  const g=c.createRadialGradient(0,0,.03,0,0,1);
  g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(.40,'rgba('+rgb+','+(a*.65)+')');g.addColorStop(1,'rgba('+rgb+',0)');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 for(let i=0;i<236;i++){
  const x=111+rand()*16,z=-64.97+rand()*23;
  patch(x,z,.09+rand()*.65,.06+rand()*.55,i%3?'31,35,19':'110,107,76',.09+rand()*.34);
 }
 for(const [x,z,rgb,len,width] of [[115.0,-59.6,'234,170,93',2.03,.86],[120.96,-45.42,'194,145,82',2.7,.75],[118.82,-43.1,'154,71,144',2.46,.65],[120.25,-51.66,'200,213,181',4.6,1.52],[119.54,-57.93,'185,191,166',4.7,1.53]]){
  for(let i=0;i<150;i++){
   const k=rand();
   patch(238.30-x+(rand()-.5)*width,z-k*len,.043+rand()*.26,.023+rand()*.08,rgb,(1-k)*(.07+rand()*.26));
  }
 }
 for(const [x,z,rx,rz] of [[115.36,-59.70,1.6,.89],[122.49,-44.67,1.65,.85],[113.08,-57.44,.63,.74],[125.17,-51.41,.63,.74],[111.64,-56.5,.57,7.4],[125.99,-53.8,.66,9.0]])
  patch(238.30-x,z,rx,rz,'6,8,7',.63);
 const tex=new T.CanvasTexture(b);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
 const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.91,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
 mesh.name='Archives / joints, flaques et ombres ancrées';mesh.rotation.x=-Math.PI*.5;mesh.position.set(x0+w*.5,.045,z0+d*.5);root.add(mesh);
}
