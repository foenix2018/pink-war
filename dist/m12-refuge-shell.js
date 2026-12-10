import {replacedRefugeFurnishing} from './m12-room-objects.js';
import {Assembly} from './geo.js';
import {drawCivilBuilding} from './rigid-civil-buildings.js';
import {SOUTH_PORTAL,REFUGE_GALLERY,REFUGE_CAMP,ENTRY_CONTROL_ROOM,ENTRY_CONTROL_SUPERSTRUCTURE,m12ShellPoint} from './m12-refuge-shell-plan.js';

const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function sheet(T,vertices,reverse=false){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));
 g.setAttribute('uv',new T.Float32BufferAttribute(vertices.flatMap(([x,y,z])=>[(x+z*.65)/2.3,y/2.3]),2));
 g.setIndex(reverse?[0,2,1,0,3,2]:[0,1,2,0,2,3]);g.computeVertexNormals();return g;
}
// A short, non-luminous wayfinding strip continues the AEGIS quay palette.
export function southRefugeGuide(){
 const p=SOUTH_PORTAL;
 return [-1,1].flatMap(side=>[.42,1.52,2.62,3.72].map(v=>m12ShellPoint(p,side*2.37,.016,v)));
}
export function buildRefugeShell(T,root,{box,beam,mesh,light,fixed,mats},{compact=false}={}){
 const group=new T.Group();group.name='AEGIS / Portail, galerie et locaux civils';root.add(group);
 const batches=new Assembly();
 const owned=[],geometries=[];
 const metal=mats.steel.clone();
 metal.color.set(0xa6a7b3);metal.emissive.set(0x696c85);metal.emissiveIntensity=.20;metal.roughness=.69;
 const pale=mats.concrete.clone();
 pale.color.set(0x8c919d);pale.emissive.set(0x4c5265);pale.emissiveIntensity=.32;
 owned.push(metal,pale);
 const add=(g,m)=>{batches.add(g,m,null,false);g.dispose();};
 const quad=(p,m,reverse=false)=>add(sheet(T,p,reverse),m);
 function arch(p,body,emergency=false){
  const shape=new T.Shape(),outline=[...p.outside,...p.inside.slice().reverse()];
  outline.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:p.depth-.105,steps:1,bevelEnabled:true,bevelThickness:.052,bevelSize:.054,bevelSegments:1,curveSegments:2});
  g.translate(0,0,-(p.depth-.105)/2);g.rotateY(p.yaw);g.translate(p.x,p.y,p.z);add(g,body);
  for(const s of [-1,1]){
   const v=s*(p.depth/2+.065);
   for(let i=1;i<p.inside.length;i++){
    const [a,b]=[p.inside[i-1],p.inside[i]];
    const A=m12ShellPoint(p,a[0]*1.029,a[1]+.065,v),B=m12ShellPoint(p,b[0]*1.029,b[1]+.065,v);
    beam(A,B,emergency?.21:.12,'steel');
    if(emergency||i%2===0){
     const u=mix(p.outside[i-1],p.inside[i-1],.18),w=mix(p.outside[i],p.inside[i],.18);
     const U=m12ShellPoint(p,u[0],u[1],v+.018*s),W=m12ShellPoint(p,w[0],w[1],v+.018*s);
     beam(U,W,emergency?.205:.12,'dark');
     const X=mix(U,A,.61),Y=mix(W,B,.61);
     beam(X,Y,emergency?.101:.081,'steel');
     for(const q of [.14,.27,.68,.85]){
      const root=mix(U,W,q),stop=mix(X,Y,q);beam(root,stop,emergency?.112:.066,'steel');
     }
    }
    if(i===2||i===6||i===4){
     const u=mix(A,B,.12),w=mix(A,B,.88);
     u[1]+=.14;w[1]+=.14;
     const Q=m12ShellPoint({...p,x:0,y:0,z:0},0,0,s*.138);
     beam(u.map((x,j)=>x+Q[j]),w.map((x,j)=>x+Q[j]),emergency?.086:.065,!emergency&&i===4?'pink':'warm');
    }
   }
  }
 }
 arch(SOUTH_PORTAL,pale,true);
 for(const side of [-1,1]){
  const p=SOUTH_PORTAL;
  // Recessed open shutters park against the inner side of the great doorway.
  const x=p.x+side*6.37;
  box(x,p.y+2.22,p.z,.47,4.45,1.58,'dark');
  for(const s of [-1,1]){
   box(x,p.y+2.28,p.z+s*.81,.60,4.34,.075,'steel');
   for(let j=0;j<7;j++)box(x,p.y+.54+j*.58,p.z+s*.861,.52,.057,.044,j%3===0?'gold':'dark');
  }
  box(p.x+side*8.15,p.y+2.56,p.z+1.156,1.11,4.79,.16,'dark');
  // Segmented emergency markers in the existing shutter housing.
  for(const h of [1.01,2.1,3.19,4.28])box(p.x+side*8.15,p.y+h,p.z+1.259,.118,.63,.055,'warm');
  light(p.x+side*4.85,p.y+4.9,p.z+1.85,0xffbb79,83,16);
 }
 for(const at of southRefugeGuide())box(...at,.092,.008,.69,'gold');
 box(SOUTH_PORTAL.x,12,SOUTH_PORTAL.z,6.04,1.05,2.22,'steel');
 for(const p of REFUGE_GALLERY){
  arch(p,metal);
  for(const s of [-1,1]){
   const at=m12ShellPoint(p,s*4.48,-.10);
   box(...at,.95,.27,p.depth+.40,'dark',p.yaw);
   for(const v of [-.42,.42]){
    const a=m12ShellPoint(p,s*4.58,-.16,v),b=m12ShellPoint(p,s*2.88,-2.62,v);
    beam(a,b,.31,'steel');
   }
  }
 }
 let panels=0;
 for(let j=1;j<REFUGE_GALLERY.length;j++){
  const a=REFUGE_GALLERY[j-1],b=REFUGE_GALLERY[j];
  for(const s of [-1,1]){
   // Bent plates connect the angular vault bays above the open passage.
   const q=[m12ShellPoint(a,s*3.23,4.64),m12ShellPoint(b,s*3.23,4.64),m12ShellPoint(b,s*4.79,4.08),m12ShellPoint(a,s*4.79,4.08)];
   quad(q,metal,s>0);quad(q,metal,s<0);panels++;
   const A=m12ShellPoint(a,s*3.13,4.44),B=m12ShellPoint(b,s*3.13,4.44);
   beam(A,B,.12,'dark');beam(mix(A,B,.13).map((v,i)=>v-(i===1?.08:0)),mix(A,B,.87).map((v,i)=>v-(i===1?.08:0)),.059,s>0?'pink':'warm');
   const P=mix(A,B,.48);light(...P,0xffb978,52,10);
  }
  const q=[m12ShellPoint(a,-3.23,4.64),m12ShellPoint(a,3.23,4.64),m12ShellPoint(b,3.23,4.64),m12ShellPoint(b,-3.23,4.64)];
  quad(q,pale);quad(q,pale,true);
  for(let i=1;i<=3;i++)beam(mix(q[0],q[3],i/4),mix(q[1],q[2],i/4),.065,'steel');
  panels++;
 }
 const heading=REFUGE_GALLERY[0],at=m12ShellPoint(heading,0,4.93,heading.depth/2+.067);
 fixed({title:'GALERIE D’EMBARQUEMENT',sub:'AEGIS · ABRI / QUAI',x:at[0],y:at[1],z:at[2],w:2.85,h:.31,yaw:heading.yaw,faction:'aegis',back:true});
 const retiredTriageProps=new Set(['medical-oxygen','valve-cap','monitor-base','monitor-screen']);
 const material={floor:'civicFloor',wall:'concrete',plinth:'dark',frame:'steel',metal:'paint',
  roof:'steel',glass:mats.m12RoomGlass?'m12RoomGlass':'glass',dark:'dark',linen:'white',edge:'gold',lamp:'warm'};
 for(const p of [ENTRY_CONTROL_ROOM,...REFUGE_CAMP]){
  drawCivilBuilding(p,{
   box:(b,m,id)=>{if(p===ENTRY_CONTROL_ROOM||!replacedRefugeFurnishing(id)&&!(p.id==='m12-triage'&&retiredTriageProps.has(id)))box(b.x,b.y,b.z,b.w,b.h,b.d,material[m]);},
   sign:(title,sub,[x,y,z],yaw)=>fixed({title,sub,x,y,z,yaw,w:1.88,h:.26,faction:'medical'}),
  });
  light(p.x,p.y+2.55,p.z,0xffd5a5,p.profile==='medical'?58:45,8.5);
  if(p===ENTRY_CONTROL_ROOM){
   const b=ENTRY_CONTROL_SUPERSTRUCTURE,S=b.z+b.d/2;
   box(b.x,b.y+b.h/2,b.z,b.w,b.h,b.d,'concrete');
   box(b.x,b.y+b.h-.13,b.z,b.w+.14,.26,b.d+.16,'steel');
   for(const side of [-1,1])box(b.x+side*(b.w/2-.16),b.y+b.h/2,S+.058,.13,b.h-.29,.096,'steel');
   box(b.x,b.y+1.41,S+.059,2.38,.88,.12,'dark');
   for(let j=0;j<5;j++)box(b.x,b.y+1.12+j*.145,S+.125,2.17,.036,.042,'steel');

   for(const z of [p.z-4.9,p.z+4.9]){box(p.x,p.y+3.09,z,.78,.083,.32,'steel');box(p.x,p.y+3.033,z,.62,.027,.22,'warm');}
   for(const side of [-1,1])box(p.x+side*1.12,p.y+.020,p.z,.08,.008,12.95,'gold');
  }
 }
 for(const m of batches.build(group)){m.userData.noWorldShadow=true;m.receiveShadow=false;geometries.push(m.geometry);}
 for(const i of batches.items)i.geometry.dispose();
 return {arches:1+REFUGE_GALLERY.length,bays:REFUGE_GALLERY.length-1,panels,abris:REFUGE_CAMP.length,entryRoom:ENTRY_CONTROL_ROOM.id,batches:geometries.length,
 dispose(){group.removeFromParent();geometries.forEach(g=>g.dispose());owned.forEach(m=>m.dispose());}};
}

export function refugeSpur(T,[x,z,y,w,d],index,{compact=false}={}){
 const N=compact?10:17,xyz=[],uv=[],ix=[];
 const rings=[[-51,1.05,0],[-28,.98,0],[y-14,.87,.10],[y-4,.59,-.13],[y,.28,-.175]];
 for(const [j,[h,r,t]] of rings.entries())for(let i=0;i<N;i++){
  const a=(i+.52)*Math.PI*2/N,vr=1+.22*Math.sin(i*12.7+index*2)+.18*Math.cos(i*8.13+index*.8);
  const X=x+Math.cos(a)*w*.51*r*vr+t*w,Z=z+Math.sin(a)*d*.50*r*vr+t*d*.18,
   Y=h+(j>0?Math.cos(1.7*a+index)*Math.min(3.8+w*.02,Math.abs(y-h)+4.2):0);
  xyz.push(X,Y,Z);uv.push((X+Z*.73)/5,Y/5);
  if(j){const k=j*N+i,n=j*N+(i+1)%N;ix.push(k-N,n,n-N,k-N,k,n);}
 }
 const center=xyz.length/3;xyz.push(x-w*.16,y+.6,z);uv.push(0,0);
 for(let i=0;i<N;i++){const a=(rings.length-1)*N+i,b=(rings.length-1)*N+(i+1)%N;ix.push(a,center,b);}
 const o=new T.BufferGeometry();
 o.setAttribute('position',new T.Float32BufferAttribute(xyz,3));o.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 o.setIndex(ix);o.computeVertexNormals();return o;
}

export function createRefugeMoon(T,root){
 const C=document.createElement('canvas');C.width=C.height=192;
 const c=C.getContext('2d'),g=c.createRadialGradient(96,96,23,96,96,94);
 g.addColorStop(0,'rgba(200,218,250,.37)');g.addColorStop(.38,'rgba(145,180,244,.10)');g.addColorStop(1,'rgba(145,180,244,0)');
 c.fillStyle=g;c.fillRect(0,0,192,192);
 c.save();c.beginPath();c.arc(96,96,38,0,Math.PI*2);c.clip();
 const disc=c.createRadialGradient(85,83,4,96,96,41);
 disc.addColorStop(0,'#f1f3f5');disc.addColorStop(.68,'#d7e5f4');disc.addColorStop(1,'#93b7d5');
 c.fillStyle=disc;c.fillRect(55,55,83,83);
 let seed=1209;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<39;i++){
  const x=59+rand()*74,y=59+rand()*74,r=2+rand()*11;
  const stain=c.createRadialGradient(x,y,0,x,y,r);stain.addColorStop(0,'rgba(78,118,151,.37)');stain.addColorStop(1,'rgba(87,120,165,0)');
  c.fillStyle=stain;c.fillRect(x-r,y-r,r*2,r*2);
 }
 c.restore();
 const map=new T.CanvasTexture(C);map.colorSpace=T.SRGBColorSpace;
 const material=new T.SpriteMaterial({map,transparent:true,depthWrite:false,toneMapped:false,fog:false});
 const sprite=new T.Sprite(material);sprite.name='AEGIS / lune au-dessus du col';sprite.position.set(-49,100,-410);sprite.scale.set(35,35,1);
 sprite.userData.noWorldShadow=true;root.add(sprite);
 return {dispose(){sprite.removeFromParent();material.dispose();map.dispose();}};
}
