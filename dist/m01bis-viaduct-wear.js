export function makeViaductWear(T,root){
 const x0=54.62,z0=-97.85,w=30.8,d=23.55;
 const b=document.createElement('canvas');b.width=512;b.height=384;
 const c=b.getContext('2d'),U=x=>(x-x0)*b.width/w,V=z=>(z-z0)*b.height/d;
 let s=1953;const rand=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
 function streak(x,z,rx,rz,rgb,a){
  c.save();c.translate(U(x),V(z));c.scale(rx*b.width/w,rz*b.height/d);
  const g=c.createRadialGradient(0,0,.03,0,0,1);
  g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(.42,'rgba('+rgb+','+(a*.69)+')');g.addColorStop(1,'rgba('+rgb+',0)');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 for(let i=0;i<165;i++){
   let x=55+rand()*30,z=-95.7+rand()*19.7;
   streak(x,z,.15+rand()*2.2,.09+rand()*.75,i%3?'17,17,25':'133,121,147',.13+rand()*.20);
 }
 for(const [x,z,rgb,len,width] of [[73.8,-86.05,'239,63,151',8.4,.70],[70.2,-85.7,'217,64,142',5.8,1.22],[60.1,-89.21,'236,80,155',4.2,.41],[67.15,-93.8,'173,177,200',4.2,.62],[79.5,-93.7,'145,155,183',4.21,.68],[82.4,-77.6,'221,63,144',4.4,.55]]){
  for(let i=0;i<110;i++){
   const k=rand();
   streak(x-len*k,z+(rand()-.5)*width*(.69+k),.052+rand()*.225,.036+rand()*.195,rgb,(1-k)*(.07+rand()*.48));
  }
 }
 for(const [x,z,rx,rz] of [[74.4,-86.12,4.0,3.8],[60.3,-92,2.1,1.30],[68.5,-89.74,2.1,1.31],[76.7,-88.17,2.1,1.31],[66.5,-94.5,2.45,1.25],[76.7,-80.71,2.1,1.31]]){
  streak(x,z,rx,rz,'6,7,9',.61);
 }
 const t=new T.CanvasTexture(b);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;
 const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:t,transparent:true,opacity:.93,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
 mesh.name='Carrefour / nappes de chaussée et ombres ancrées';mesh.rotation.x=-Math.PI*.5;mesh.position.set(x0+w*.5,.0295,z0+d*.5);root.add(mesh);
}
