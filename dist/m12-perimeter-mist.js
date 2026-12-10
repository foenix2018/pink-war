// Fixed in world space. No full-screen effect, no distant wall of billboards.
const rings=Object.freeze([
 {rx:149,rz:111},
 {rx:179,rz:139},
 {rx:220,rz:183}
]);
export const M12_RESERVOIR_HEIGHT=-24.95;
export function mistOutline(ring,a){
 const {rx,rz}=rings[ring],d=1+.025*Math.sin(a*5+.6)+.016*Math.cos(a*11);
 const f=v=>Math.sign(v)*Math.abs(v)**.65;
 return [f(Math.cos(a))*rx*d,f(Math.sin(a))*rz*d];
}
const tau=2*Math.PI;
function vaporMap(T){
 const size=128,bytes=new Uint8Array(size*size*4);
 // Tile-periodic, elongated wind advection. No high-frequency noise to sparkle in motion.
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const u=i/size*tau,v=j/size*tau;
  const w=Math.sin(u+2*v+Math.sin(v+u)*.88),b=Math.cos(u-3*v+.7*Math.sin(2*u));
  const f=.151*Math.sin(2*u+5*v+.4*Math.cos(u-2*v))+.081*Math.cos(5*u-7*v);
  const a=Math.max(0,Math.min(1,.70+w*.20+b*.13+f));
  const k=(i+j*size)*4;bytes[k]=bytes[k+1]=bytes[k+2]=a*255;bytes[k+3]=255;
 }
 const t=new T.DataTexture(bytes,size,size);t.wrapS=t.wrapT=T.RepeatWrapping;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 return t;
}
export function createM12PerimeterMist(T,root,{compact=false}={}){
 const positions=[],rgba=[],idx=[],uv=[],n=compact?42:68;
 const levels=[
  {y:-21.3,a:.87,hex:0x5d7186,start:.74,wind:0},
  {y:-14.8,a:.75,hex:0x52667f,start:.84,wind:.46},
  {y:-6.9,a:.46,hex:0x4c6077,start:1.04,wind:.78}
 ];
 // The opacity rises along the outskirts of the reservoir, then falls
 // irregularly. Each layer retains a ragged, feathered edge instead of a ring visible in profile.
 const bands=[[0,0],[.16,.09],[.39,.38],[.65,.71],[1,.93],[1.55,1],[2.55,.92]];
 for(const [k,l] of levels.entries()){
  const first=positions.length/3,colour=new T.Color(l.hex);
  for(let i=0;i<n;i++){
   const a=i/n*tau,[x,z]=mistOutline(0,a);
   for(const [j,[radius,alpha]] of bands.entries()){
    const wave=.052*Math.sin(5*a+k*.96)+.018*Math.cos(9*a-j*.6);
    const r=l.start+radius+wave*(.9+.2*Math.min(radius,1));
    const xx=x*r,zz=z*r;
    const h=l.y+(1.25+k*.72)*Math.sin(a*4+j*.48+k*.69)+.72*Math.cos(a*7+j*.49);
    positions.push(xx,h,zz);
    rgba.push(colour.r,colour.g,colour.b,alpha*l.a*(.92+.08*Math.sin(a*3+j*.32+k)));
    uv.push(xx/227+zz/340+l.wind,zz/154-xx/520+k*.38);
   }
  }
  for(let i=0;i<n;i++)for(let j=0;j<bands.length-1;j++){
   const a=first+i*bands.length+j,b=first+((i+1)%n)*bands.length+j;
   idx.push(a,a+1,b+1,a,b+1,b);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(idx);g.computeBoundingSphere();
 const alphaMap=vaporMap(T);
 const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:1,alphaMap,
  depthWrite:false,fog:false,toneMapped:false,forceSinglePass:true});
 const fog=new T.Mesh(g,m);fog.name='M12 / nappes de brume du lac';fog.userData.noWorldShadow=true;fog.renderOrder=1;root.add(fog);
 return {layers:levels.length,lowBank:true,triangles:idx.length/3,texture:alphaMap};
}
