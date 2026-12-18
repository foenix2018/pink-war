// Local texture set for the viaduct. The broad stains use world coordinates
// on the mesh while the wrapping map contains only millimetric surface grain.
export function viaductFinishKey(name=''){
 if(/ciment (froid|de joints)/.test(name))return 'concrete';
 if(/alliage de capotage/.test(name))return 'steel';
 return null;
}
export function viaductGrain(x,y,n=192,steel=false){
 const wrap=i=>(i%n+n)%n,a=wrap(x),b=wrap(y);
 let h=Math.imul(a+293,1664525)^Math.imul(b+773,1103515245);
 h=Math.imul(h^(h>>>16),73244475);
 const noise=((h^(h>>>13))>>>0)/4294967295-.50;
 const u=a*Math.PI*2/n,v=b*Math.PI*2/n;
 if(steel)return .50+noise*.038+.021*Math.sin(53*v+1.6*Math.cos(3*u))+.009*Math.sin(71*v+8*u);
 return .48+noise*.16+.055*Math.sin(u*29+v*21)+.022*Math.cos(51*u-19*v);
}
export function surfaceMaps(T,kind){
 const n=192,metal=kind==='steel',set=[];
 const grain=new Float64Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)grain[y*n+x]=viaductGrain(x,y,n,metal);
 for(let k=0;k<3;k++){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=n;
  const ctx=canvas.getContext('2d'),im=ctx.createImageData(n,n);
  let i=0;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const h=grain[y*n+x];
   if(k===1){
    const dx=(grain[y*n+(x+1)%n]-grain[y*n+(x+n-1)%n])*(metal?.39:.67);
    const dy=(grain[((y+1)%n)*n+x]-grain[((y+n-1)%n)*n+x])*(metal?.55:.67);
    im.data[i++]=127.5-127.5*dx;im.data[i++]=127.5-127.5*dy;im.data[i++]=255-65*(dx*dx+dy*dy);
   }else{
    const v=k===2?(metal?173:222)+(h-.5)*(metal?160:120):(metal?184:218)+(h-.5)*(metal?163:130);
    im.data[i++]=v;im.data[i++]=v+(k===0?2:0);im.data[i++]=v+(k===0?4:0);
   }
   im.data[i++]=255;
  }
  ctx.putImageData(im,0,0);
  const t=new T.CanvasTexture(canvas);t.colorSpace=k===0?T.SRGBColorSpace:T.NoColorSpace;
  t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2);
  t.anisotropy=4;set.push(t);
 }
 return set;
}
function applyViaductFinishes(T,root){
 root.updateMatrixWorld(true);
 const sets={},p=new T.Vector3(),materials=new Map();
 root.traverse(o=>{
  if(!o.isMesh||Array.isArray(o.material))return;
  const base=o.material,kind=viaductFinishKey(base.name);if(!kind)return;
  const [map,normalMap,roughnessMap]=sets[kind]??=(surfaceMaps(T,kind));
  let m=materials.get(base);
  if(!m){
   m=base.clone();materials.set(base,m);
   const steel=kind==='steel';m.map=steel?map:(base.map??map);m.normalMap=steel?normalMap:(base.normalMap??normalMap);m.roughnessMap=roughnessMap;
   m.vertexColors=true;if(steel)m.color.setHex(0x626e74);else m.color.multiplyScalar(.92);
   m.metalness=steel?.72:0;m.roughness=steel?.62:1;m.normalScale.setScalar(steel?.27:.64);
  }
  o.material=m;
  const geom=o.geometry.clone(),attr=geom.attributes.position,arr=new Float32Array(attr.count*3);
  for(let i=0;i<attr.count;i++){
   p.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld);
   const macro=Math.sin(p.x*.62+Math.sin(p.z*.49)*1.13);
   const variation=Math.cos(p.x*.33+p.z*.69+p.y*.26);
   const drainage=Math.max(0,1-p.y*.31);
   const shade=kind==='steel'?.90+.068*macro+.026*variation:.99+.071*macro+.047*variation-drainage*(.12+.043*macro);
   arr.set([shade*.993,shade,shade+.013],i*3);
  }
  geom.setAttribute('color',new T.BufferAttribute(arr,3));o.geometry=geom;
 });
}

export function makeViaductWear(T,root,{powered=true}={}){
 applyViaductFinishes(T,root);
 const x0=54.62,z0=-97.85,w=30.8,d=23.55;
 const b=document.createElement('canvas');b.width=512;b.height=384;
 const c=b.getContext('2d'),U=x=>(x-x0)*b.width/w,V=z=>(z-z0)*b.height/d;
 function drawMap(on){
 c.clearRect(0,0,b.width,b.height);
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
   const zz=z+(rand()-.5)*width*(.69+k),rx=.052+rand()*.225,rz=.036+rand()*.195,alpha=(1-k)*(.07+rand()*.48);
   if(on||(x!==73.8&&x!==70.2))streak(x-len*k,zz,rx,rz,rgb,alpha);
  }
 }
 for(const [x,z,rx,rz] of [[74.4,-86.12,4.0,3.8],[60.3,-92,2.1,1.30],[68.5,-89.74,2.1,1.31],[76.7,-88.17,2.1,1.31],[66.5,-94.5,2.45,1.25],[76.7,-80.71,2.1,1.31]]){
  streak(x,z,rx,rz,'6,7,9',.61);
 }
 }
 drawMap(powered);
 const t=new T.CanvasTexture(b);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;
 const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:t,transparent:true,opacity:.93,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
 mesh.name='Carrefour / nappes de chaussée et ombres ancrées';mesh.rotation.x=-Math.PI*.5;mesh.position.set(x0+w*.5,.0295,z0+d*.5);root.add(mesh);
 return {setRelayPower(on){if(powered===!!on)return;powered=!!on;drawMap(powered);t.needsUpdate=true;}};
}
