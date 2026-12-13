export const isArchiveBay=p=>p.id.startsWith('archives-n')&&p.w>p.d&&p.w>8;
export function archiveAperture(p){
 const half=p.w*.342,bottom=1.10,shoulder=3.63,rise=.44,N=10;
 const contour=[[-half,bottom],[half,bottom]];
 for(let i=0;i<=N;i++){const u=1-i*2/N;contour.push([u*half,shoulder+rise*Math.sqrt(Math.max(0,1-u*u))]);}
 return {half,bottom,shoulder,rise,contour};
}
export function archiveWindow(T,p,{mesh,box,beam,mats,windowGlass,light}){
 if(!isArchiveBay(p))return false;
 const a=archiveAperture(p),W=p.w/2,H=p.h,D=p.d;
 const shape=new T.Shape();shape.moveTo(-W,0);shape.lineTo(W,0);shape.lineTo(W,H);shape.lineTo(-W,H);shape.closePath();
 const hole=new T.Path();a.contour.slice().reverse().forEach(([x,y],i)=>i?hole.lineTo(x,y):hole.moveTo(x,y));hole.closePath();shape.holes.push(hole);
 const mortar=new T.ExtrudeGeometry(shape,{depth:D,bevelEnabled:false,steps:1});
 const uv=mortar.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.35,uv.getY(i)*.35);
 mesh(mortar,mats.concrete,p.x,p.y,p.z-D*.5).name=p.id+' / ouverture traversante';
 const glaze=new T.Shape();a.contour.forEach(([x,y],i)=>i?glaze.lineTo(x,y):glaze.moveTo(x,y));glaze.closePath();
 mesh(new T.ShapeGeometry(glaze),windowGlass,p.x,p.y,p.z+.015).name=p.id+' / verre';
 const coord=(pt,z)=>[p.x+pt[0],p.y+pt[1],p.z+z];
 for(const z of [-.08,.08])for(let i=0;i<a.contour.length;i++)beam(coord(a.contour[i],z),coord(a.contour[(i+1)%a.contour.length],z),.12,'copper');
 for(const u of [-.68,-.34,0,.34,.68]){
   const x=p.x+u*a.half,y=a.shoulder+a.rise*Math.sqrt(1-u*u);
   box(x,p.y+(y+a.bottom)*.5,p.z,.075,y-a.bottom,.14,'dark');
 }
 box(p.x,p.y+2.49,p.z,a.half*2,.073,.15,'dark');
 box(p.x,p.y+a.bottom-.082,p.z,a.half*2+.32,.16,D+.20,'concrete');
 const side=p.id.startsWith('archives-n1')?-1:1;
 box(p.x,p.y+1.12,p.z+side*(D*.5+.11),a.half*2+.14,.12,.32,'walnut');
 for(const q of [-1,1]){
  const X=p.x+a.half*q*.72,z=p.z+side*(D*.5+.07);
  box(X,p.y+1.00,z,.075,.22,.21,'steel');
  box(X,p.y+4.40,z,.30,.21,.17,'dark');
  box(X,p.y+4.32,z+side*.06,.24,.066,.12,'warm');
  light(X,p.y+3.99,z+side*.43,0xffbd83,14,9);
 }
 return true;
}
export function gatePlaqueMount(g,q){
 const direction=q<0?-1:1;
 return {bodyZ:g.z+direction*.283,plateZ:g.z+direction*.349,depth:.078,y:g.y+4.53};
}
export function gateMotionEnvelope(g){
 return {minX:g.x-g.width/2,maxX:g.x+g.width/2,minZ:g.z-.22,maxZ:g.z+.22,yTop:g.y+g.height+3.14};
}
export function refugeGateShell(T,g,{mesh,box,beam,mats,compact=false,exposedCrown=true,wayfinding=true}){
 const mantle=mats.concrete.clone();mantle.color.setHex(0xa1979e);
 // Empty channel accommodates both carriage rails and the entire 3.14 m lift.
 for(const q of [-1,1]){
  box(g.x,g.y+4.81,g.z+q*.244,g.width+.67,2.38,.043,'gatePaint');
  if(wayfinding){const plaque=gatePlaqueMount(g,q);box(g.x,plaque.y,plaque.bodyZ,3.83,.54,plaque.depth,'steel');}
  box(g.x,g.y+3.57,g.z+q*.329,g.width+.81,.28,.214,'steel');
  for(const x of [-1,1]){
   const px=g.x+x*(g.width/2+.24);
   box(px,g.y+4.97,g.z+q*.335,.25,2.45,.171,'dark');
   box(px,g.y+3.63,g.z+q*.348,.34,.30,.163,'steel');
  }
 }
 if(!exposedCrown){mantle.dispose();return;}
 const N=compact?10:17,S=g.width/2+.48,B=g.y+6.20,p=[],uv=[];
 function add(a,b,c,d){for(const v of [a,b,c,a,c,d]){p.push(...v);uv.push(v[0]/3,(v[1]+v[2])/3);}}
 const at=t=>{const u=(t*2-1),k=Math.max(0,1-u*u),x=g.x+u*S;
   const a=B+(.36+1.15*k)+.17*u,d=.38+1.41*k;
   return [[x,B,g.z-.45],[x,a,g.z-.48],[x,a-.20,g.z+d],[x,B,g.z+d],[x,B,g.z+.22]];
 };
 for(let i=0;i<N;i++){const a=at(i/N),b=at((i+1)/N);
   add(a[1],a[2],b[2],b[1]);add(a[2],a[3],b[3],b[2]);add(a[3],a[4],b[4],b[3]);add(b[1],b[0],a[0],a[1]);
 }
 const a=at(0),b=at(1);
 add(a[0],a[3],a[2],a[1]);add(b[1],b[2],b[3],b[0]);
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(p,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.computeVertexNormals();
 mesh(geom,mantle,0,0,0).name='PINK / capot cintré et évidé';
 for(let i=1;i<N-1;i+=2){
  const pos=t=>{const r=at(t),v=r[2];return [v[0],v[1]-.19,v[2]+.025];};
  beam(pos((i+.12)/N),pos((i+.90)/N),.068,'pink');
 }
}
