import {M11_DAM_BOTTOM} from './m11-gorge-structure.js';

// This is the lower service gallery, read from the climb and the crest.
// It is not a second playable route. The playing deck and navigation remain above it.
export const GALLERY_NODES=Object.freeze([
 [-33,5.35,-14.5],[-10,5.65,-10.9],[14,6.12,-9.6],
 [42,6.35,-9.8],[69,6.69,-13.6],[91,7.36,-22.3],[104,7.78,-37.4]
].map(Object.freeze));
export const HYDRAULIC_HOUSES=Object.freeze([
 {x:14,z:-61.5,y:29,w:9.1,h:12.0,d:6.6},
 {x:46,z:-61.5,y:29,w:9.8,h:16.5,d:7.3},
 {x:78,z:-62.3,y:29,w:9.1,h:12.4,d:6.6}
].map(Object.freeze));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

export function galleryFrame(a,b,u,s=0,dy=0){
 const p=mix(a,b,u),dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
 return [p[0]-dz*s/len,p[1]+dy,p[2]+dx*s/len];
}
function orientPolygon(k,points,mat){
 const [a,b,c,d]=points;k.quad(a,b,c,d,mat);
}
function profileShell(k,foot,head,mat) {
 for(let i=0;i<foot.length;i++){
  const n=(i+1)%foot.length;
  orientPolygon(k,[foot[i],head[i],head[n],foot[n]],mat);
 }
}
function octagon(x,y,z,a,b){
 return [[-a*.57,-b],[a*.57,-b],[a,-b*.63],[a,b*.63],[a*.57,b],[-a*.57,b],[-a,b*.63],[-a,-b*.63]]
 .map(([u,v])=>[x+u,y,z+v]);
}
function platform(k,a,b,low){
 const {quad,rod,box}=k,span=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.ceil(span/(low?4.5:3.3));
 const u=(t,s,y)=>galleryFrame(a,b,t,s,y);
 quad(u(0,2.1,0),u(1,2.1,0),u(1,-2.1,0),u(0,-2.1,0),'rampSteel');
 quad(u(0,-2.1,-.38),u(1,-2.1,-.38),u(1,2.1,-.38),u(0,2.1,-.38),'dark');
 for(const s of [-1,1]){
  const edge=s*2.08;
  const side=[u(0,edge,0),u(1,edge,0),u(1,edge,-1.03),u(0,edge,-1.03)];
  quad(...(s>0?side.reverse():side),'paint');
  rod(u(0,s*1.95,-.84),u(1,s*1.95,-.84),.14,'edge');
  for(const height of [.41,1.10])rod(u(0,s*1.96,height),u(1,s*1.96,height),height>1?.055:.035,'edge');
  for(let i=0;i<n;i++){
   const j=i/n,t=(i+1)/n;
   rod(u(j,edge,-.88),u(t,edge,-.07),.093,'dark');
   rod(u(j,s*1.96,.00),u(j,s*1.96,1.12),.069,'steel');
   if(i%2===0){
    box(u(j,s*1.98,.31),[.26,.66,.29],'dark');
    box(u(j,s*2.14,.36),[.175,.42,.088],'pink');
    if(s>0)box(u(j,s*1.94,.681),[.26,.072,.28],'warm');
   }
  }
 }
 for(let i=1;i<n;i++)rod(u(i/n,-1.90,-.025),u(i/n,1.90,-.025),.067,'dark');
}
function chamber(k,p,i,low) {
 const {box,rod,quad}=k,{x,y,z,w,h,d}=p;
 const line=y+h;
 // Octagonal load-bearing corners, a glazed operations belt and a bevelled roof.
 profileShell(k,octagon(x,M11_DAM_BOTTOM-3,z,w*.65,d*.62),octagon(x,y,z,w*.53,d*.58),'concrete');
 profileShell(k,octagon(x,y-.05,z,w*.53,d*.58),octagon(x,line-4.05,z,w*.47,d*.51),'concrete');
 profileShell(k,octagon(x,line-4.15,z,w*.52,d*.55),octagon(x,line-.78,z,w*.52,d*.55),'dark');
 profileShell(k,octagon(x,line-.79,z,w*.56,d*.61),octagon(x,line+.29,z,w*.405,d*.43),'steel');
 const roof=octagon(x,line+.29,z,w*.405,d*.43);
 for(let j=0;j<4;j++)quad([x,line+.29,z],roof[(j*2+2)%8],roof[(j*2+1)%8],roof[j*2],'paint');
 for(const s of [-1,1]){
  const front=z+s*(d*.55+.03),bp=z+s*d*.372;
  for(let j=-2;j<=2;j++){
   const off=j*.128*w;
   box([x+off,line-2.71,front],[w*.105,1.74,.055],j%3===0?'glass':'warmglass');
   box([x+off,line-3.66,front],[w*.118,.15,.19],'dark');
   if(j===0)box([x+off,line-1.47,front],[w*.75,.14,.12],'warm');
  }
  for(const side of [-1,1]){
   const xx=x+side*w*.423;
   rod([xx,y+.28,bp],[xx,line-.38,bp],.093,'edge',.067);
   rod([xx,y+.28,bp],[x+side*w*.48,y-3.20,z+s*d*.47],.11,'steel');
  }
 }
 const mast=x+(i%2?.27:-.21)*w;
 rod([mast,line+.28,z],[mast,line+3.40,z],.086,'edge',.042);
 rod([mast-.8,line+2.35,z],[mast+.8,line+2.35,z],.037,'edge');
 box([mast,line+3.42,z],[.19,.24,.19],'red');
 if(!low)rod([mast-.56,line+.31,z],[mast,line+1.86,z],.04,'steel');
}
export function attachM11ReferenceArchitecture(k,{low=false}={}){
 const {box,rod,sector,quad}=k;
 for(let i=1;i<GALLERY_NODES.length;i++){
  const a=GALLERY_NODES[i-1],b=GALLERY_NODES[i];
  sector('Gorge / galerie des vannes '+i);
  platform(k,a,b,low);
  const x=b[0],z=b[2],y=b[1];
  profileShell(k,octagon(x,M11_DAM_BOTTOM-3.2,z,3.8,3.35),octagon(x,y-1.82,z,1.68,1.43),'wetRock');
  box([x,y-1.36,z],[5.16,.83,4.52],'concrete');
  box([x,y-.89,z],[4.58,.22,3.90],'dark');
 }
 const [x,y,z]=GALLERY_NODES[0];
 sector('Gorge / culée ouest');
 profileShell(k,octagon(x,M11_DAM_BOTTOM-3.1,z,4.85,4.2),octagon(x,y-1.5,z,2.75,2.43),'concrete');
 box([x,y-.52,z],[5.56,1.14,5.14],'wetRock');
 const [endX,endY,endZ]=GALLERY_NODES.at(-1);
 // The service gallery physically disappears into the right flank of the dam.
 quad([endX-2,endY-1,endZ],[endX+2,endY-1,endZ],[endX+3,endY,-43],[endX-3,endY,-43],'concrete');
 for(const [i,p] of HYDRAULIC_HOUSES.entries()){
  sector('Barrage / cabine de déversoir '+i);
  chamber(k,p,i,low);
  // Two inclined links below the operators' floor form a braced rear gallery.
  if(i){
   const b=HYDRAULIC_HOUSES[i-1];
   const a=[b.x+b.w*.50,b.y+1.49,b.z],c=[p.x-p.w*.50,p.y+1.49,p.z];
   for(const s of [-1,1]){
    rod([a[0],a[1],a[2]+s*.73],[c[0],c[1],c[2]+s*.73],.13,'edge');
    rod([a[0],a[1]+.99,a[2]+s*.73],[c[0],c[1]+.99,c[2]+s*.73],.05,'edge');
   }
   quad([a[0],a[1],a[2]+.83],[c[0],c[1],c[2]+.83],[c[0],c[1],c[2]-.83],[a[0],a[1],a[2]-.83],'steel');
   for(let j=1;j<=6;j++){
    const u=mix(a,c,(j-1)/6),v=mix(a,c,j/6);
    rod([u[0],u[1]-.65,u[2]+.82],[v[0],v[1]-.04,v[2]+.82],.06,'steel');
    box([v[0],v[1]-.14,v[2]+.86],[.43,.14,.074],'pink');
   }
  }
 }
 return {gallerySpans:GALLERY_NODES.length-1,anchoredPiers:GALLERY_NODES.length,hydraulicHouses:HYDRAULIC_HOUSES.length};
}

export function m11DownstreamRibbons(axes,{low=false}={}){
 return axes.flatMap((x,basin)=>Array.from({length:low?7:13},(_,i)=>{
  const off=(i%7-3)*2.65,sign=off<0?-1:1,phase=(basin*2.7+i*1.41);
  return {x:x+off,centre:x,z:-29+(i%3)*1.95,run:19+((i*13)%21),width:.46+(i%5)*.24,
   drift:sign*(1.9+(i%4)*.85),phase};
 }));
}
export function attachM11Tailrace(T,root,axes,{low=false,rockWakes=[]}={}){
 const width=64,h=128,data=new Uint8Array(width*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<width;x++){
  const u=x/(width-1),v=y/(h-1),i=(y*width+x)*4;
  const edge=Math.max(0,1-Math.abs(2*u-1));
  const breakup=Math.max(0,.27+.36*Math.sin(v*Math.PI*10+u*7)+.21*Math.sin(v*Math.PI*26-u*24)+.34*Math.sin(v*Math.PI*36+u*52));
  data.set([222,236,231,Math.round(222*edge**1.36*Math.min(1,breakup))],i);
 }
 const tex=new T.DataTexture(data,width,h,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;
 tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 const pos=[],uv=[],indices=[],color=[],plan=m11DownstreamRibbons(axes,{low}),steps=low?12:19;
 for(const p of plan){
  const base=pos.length/3;
  for(let i=0;i<=steps;i++){
   const t=i/steps,x=p.x+Math.sin(t*5+p.phase)*(.40+t*.86)+p.drift*t**1.24;
   const z=p.z+t*p.run,y=M11_DAM_BOTTOM+.065;
   const w=p.width*Math.max(.015,Math.sin(t*Math.PI)**.83)*(1+.23*Math.sin(t*24+p.phase));
   const tint=.71+.22*Math.sin(t*Math.PI);
   pos.push(x-w,y,z,x+w,y,z);uv.push(0,t*2+p.phase*.128,1,t*2+p.phase*.128);
   color.push(tint,tint,tint,tint,tint,tint);
   if(i){const a=base+(i-1)*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}
  }
 }
 // The rock faces split the downstream current into two fading wakes.
 // Use the existing foam draw call and atlas. Start outside of the mesh body.
 for(const [j,[cx,cz,rx,len]] of rockWakes.entries())for(const side of [-1,1]){
  const n=low?8:13,base=pos.length/3,phase=j*1.438+side*.41;
  for(let i=0;i<=n;i++){
   const t=i/n;const x=cx+side*rx*(1.025-.51*t)+Math.sin(t*7+phase)*t*.38;
   const z=cz-.58+len*t,y=M11_DAM_BOTTOM+.072,w=.245*(.32+.67*Math.sin(t*Math.PI));
   const a=.27+.43*Math.sin(t*Math.PI)**.78;
   pos.push(x-w,y,z,x+w,y,z);uv.push(0,t*1.27+phase,1,t*1.27+phase);
   color.push(.86*a,a,a,.86*a,a,a);
   if(i){const v=base+(i-1)*2;indices.push(v,v+2,v+1,v+1,v+2,v+3);}
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
 geo.setIndex(indices);geo.computeVertexNormals();
 const mat=new T.MeshBasicMaterial({map:tex,vertexColors:true,transparent:true,opacity:.78,side:T.DoubleSide,depthWrite:false,toneMapped:false});
 const mesh=new T.Mesh(geo,mat);mesh.name='N11 · filaments du rejet';mesh.renderOrder=2;mesh.userData.noWorldShadow=true;root.add(mesh);
 return {ribbons:plan.length,wakes:rockWakes.length*2,update(t){tex.offset.y=(-t*.148)%1;},dispose(){mesh.removeFromParent();geo.dispose();mat.dispose();tex.dispose();}};
}

// Pull the lowest cloud layer towards the gorge without stretching the ground
// or moving the horizon. Both renderers use exactly the same projection.
export function m11StormSkyV(v){
 return v<=.5?v:.5+.5*((v-.5)*2)**.59;
}
