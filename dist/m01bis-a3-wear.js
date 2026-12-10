export function makeTerraceWear(T,root){
 const x0=106.51,z0=-98.71,w=19.17,d=12.54;
 const b=document.createElement('canvas');b.width=448;b.height=320;const ctx=b.getContext('2d');
 const U=x=>(x-x0)/w*b.width,V=z=>(z-z0)/d*b.height;
 let seed=1058;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function cloud(x,z,rx,rz,rgb,a){
  ctx.save();ctx.translate(U(x),V(z));ctx.scale(rx*b.width/w,rz*b.height/d);
  const g=ctx.createRadialGradient(0,0,.03,0,0,1);
  g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(.52,'rgba('+rgb+','+(a*.62)+')');g.addColorStop(1,'rgba('+rgb+',0)');
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
 }
 for(let i=0;i<118;i++){
  const x=106.7+rand()*18.7,z=-95.05+rand()*9;
  cloud(x,z,.24+rand()*.63,.07+rand()*.37,i%3?'16,19,24':'141,141,157',.15+rand()*.27);
 }
 for(const [x,z,rgb] of [[110.70,-94.86,'247,96,164'],[115.50,-95.0,'172,174,157'],[118.13,-86.34,'239,77,162'],[123.58,-86.34,'251,96,159']]){
  for(let i=0;i<114;i++){
   const k=rand();
   cloud(x+(rand()-.5)*(.35+k*.88),z+k*2.83,.032+rand()*.17,.025+rand()*.086,rgb,(1-k)*(.045+rand()*.39));
  }
 }
 const tex=new T.CanvasTexture(b);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
 const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.93,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
 mesh.name='Terrasse A3 / pluie au sol et reflets';mesh.rotation.x=-Math.PI*.5;mesh.position.set(x0+w*.5,4.819,z0+d*.5);root.add(mesh);
}
