import {alpineActualHeight} from './m15-alpine-station.js';
import {ROOMS} from './m15-layout.js';
const LAB=ROOMS.find(r=>r.id==='archives');
const roof=(x,z)=>alpineActualHeight(LAB,x,z);
const TAU=Math.PI*2;
const ring=[[-1,-.62],[-.65,-1],[.67,-1],[1,-.62],[1,.62],[.67,1],[-.65,1],[-1,.62]];
export function m15GlacierDome(compact=false){
 const n=compact?16:24,base=Math.max(...[-6.3,0,6.3].flatMap(x=>[-4.1,-2,0,2,4.1].map(z=>roof(LAB.x+x,LAB.z+z)))),p=(u,h,v)=>[LAB.x+u,base+h,LAB.z+v];
 const point=(r,s,h,offset=0)=>Array.from({length:n},(_,i)=>{const a=i*TAU/n+offset;return p(r*Math.cos(a),h,s*Math.sin(a));});
 const sockets=[ring.map(([a,b])=>{const W=LAB.x+a*6.28,Z=LAB.z+b*4.07;return[W,roof(W,Z)-.035,Z];}),ring.map(([a,b])=>p(a*6.56,.42,b*4.22)),
  ring.map(([a,b])=>p(a*6.33,1.14,b*3.94))];
 const shell=[point(6.11,4.0,1.13),point(5.58,3.54,2.52,TAU/n*.46),point(4.41,2.80,3.85),point(2.81,1.86,5.08,TAU/n*.43),point(1.09,.75,5.71)];
 return {n,sockets,shell,roofRoom:LAB,finial:p(0,5.98,0)};
}
export function attachM15GlacierDome(T,root,mats,{compact=false}={}){
 const D=m15GlacierDome(compact),positions=new Map(),parts=[],owned=[];
 const tri=(k,...p)=>{if(!positions.has(k))positions.set(k,[]);positions.get(k).push(...p.flat());};
 const quad=(k,a,b,c,d)=>{tri(k,a,b,c);tri(k,a,c,d);};
 const mid=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const off=(a,d)=>[a[0],a[1]+d,a[2]];
 for(let j=1;j<D.sockets.length;j++)for(let i=0;i<8;i++){
  const n=(i+1)%8,a=D.sockets[j-1][i],b=D.sockets[j-1][n],c=D.sockets[j][n],d=D.sockets[j][i];
  quad(j===1?'gasket':'feet',a,d,c,b);
  if(j===2){quad('pink',off(mid(a,d,.42),.016),off(mid(a,d,.54),.016),off(mid(b,c,.54),.016),off(mid(b,c,.42),.016));}
 }
 // Triangulated glazing is inset into framed openings. Rings are stepped
 // so neither the cold steel nor the panes reduce to a smooth bubble.
 let panes=0;
 function cell(a,b,c,token){
  const center=a.map((v,i)=>(v+b[i]+c[i])/3);const inner=[a,b,c].map(p=>mid(p,center,.066));
  for(let i=0;i<3;i++){const j=(i+1)%3;quad('frame',[a,b,c][i],[a,b,c][j],inner[j],inner[i]);}
  tri(token,...inner.map(p=>off(p,-.016)));panes++;
 }
 for(let r=1;r<D.shell.length;r++)for(let i=0;i<D.n;i++){
  const j=(i+1)%D.n,a=D.shell[r-1][i],b=D.shell[r-1][j],c=D.shell[r][j],d=D.shell[r][i];
  cell(a,d,b,(r+i)%9===0?'frost':'glass');
  cell(b,d,c,(r+i)%7===0?'frost':'glass');
 }
 const top=D.shell.at(-1);
 for(let i=0;i<D.n;i++)tri('feet',top[i],D.finial,top[(i+1)%D.n]);
 const mat=(p)=>{const m=new T.MeshStandardMaterial({roughness:.7,metalness:.13,side:T.DoubleSide,...p});owned.push(m);return m;};
 const pool={frame:mat({color:0x9ca4b9,metalness:.39,emissive:0x304056,emissiveIntensity:.23}),
  feet:mats.steel,gasket:mats.dark,pink:mats.pink,
  frost:mat({color:0xb6b9cf,emissive:0x6a5877,emissiveIntensity:.20}),
  glass:mat({color:0xad789e,transparent:true,opacity:.35,depthWrite:false,forceSinglePass:true,emissive:0xbd376c,emissiveIntensity:.42,roughness:.27})};
 let triangles=0;
 for(const [key,p] of positions){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[(p[i]+p[i+2])*.27,p[i+1]*.29]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,pool[key]);o.name='N15 / dôme thermique sur laboratoire / '+key;
  o.userData.noWorldShadow=true;o.receiveShadow=true;root.add(o);parts.push(o);triangles+=p.length/9;
 }
 return {stats:{panes,triangles,batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}for(const m of owned)m.dispose();}};
}
