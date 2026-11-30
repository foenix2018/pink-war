import {coverGeometry,coverDetail} from './late-chapter-architecture.js';
import {createObjectiveStation} from './physical-objectives.js';
import {createHeroPartnerActor} from './hero-partner-actor.js';
import * as L from './m12-layout.js';
// AEGIS nocturnal siege — authored mobile art kit, instanced solids and texture atlases.
export function createM12Art(T,scene,{quality='normal',webgpu=false,characterId='ghju',mobile=false}={}){
 const low=quality==='low',compact=low||mobile,root=new T.Group();root.name='M12 — Refuge AEGIS';scene.add(root);
 scene.background=new T.Color(0x151c33);scene.fog=new T.FogExp2(0x202940,.0035);
 const sun=new T.DirectionalLight(0x8caef8,1.65);sun.position.set(-80,110,-75);scene.add(sun,new T.HemisphereLight(0xa3c7ff,0x4f3b3c,1.15));
 let seed=212;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mats={},geo={},batch=new Map(),textures=[],markers=new Map(),gens=new Map(),falls=[],fires=[],beacons=[],civil=[];let shieldDome=null,orbA=null,orbB=null,radio=null;
 // Tileable authored surface maps: independent albedo, roughness and tangent-space normal.
 const surfaceSets={};
 function surface(kind){const N=compact?256:512,H=new Float32Array(N*N),R=new Float32Array(N*N),base=new Float32Array(N*N),pi=Math.PI*2;
  const sample=(x,y)=>H[((y+N)%N)*N+(x+N)%N];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,u=x/N,v=y/N,grain=rnd()-.5,stain=Math.sin(pi*(u*3+v))*Math.cos(pi*(v*2-u)),mottle=Math.sin(pi*(u*9+v*5))*Math.sin(pi*(v*7-u*2)),wet=Math.max(0,stain*.7+mottle*.3-.12);
   let h=grain*.18+mottle*.13+stain*.1,c=150+grain*26+mottle*17+stain*21,rough=.8;
   if(kind==='road'){h=grain*.34+mottle*.13;c=92+grain*38+mottle*10-stain*12;rough=.78-wet*.44;}
   if(kind==='steel'){h=grain*.08+Math.sin(pi*u*55)*.037;c=174+grain*14+Math.sin(pi*u*55)*7+stain*15;rough=.55-wet*.2;}
   if(kind==='concrete'){const seam=Math.min(u,1-u,v,1-v)<.007?1:0;const crack=Math.abs(Math.sin(pi*(u*2+v*.98))+.16*Math.sin(pi*v*13))<.017&&stain>.12?1:0;h-=seam*.3+crack*.15;c-=seam*24+crack*24;rough=.86-wet*.22;}
   if(kind==='grate'){const gx=Math.min((u*8)%1,1-(u*8)%1),gy=Math.min((v*8)%1,1-(v*8)%1),rib=(gx<.095||gy<.095);h=rib?.34:-.28;c=rib?178:53;rough=rib?.54:.85;}
   if(kind==='rock'){h=grain*.25+mottle*.35+stain*.28;c=115+grain*25+mottle*26+stain*24;rough=.92-wet*.22;}
   H[i]=h;R[i]=rough;H[i]=h; base[i]=Math.max(18,Math.min(235,c));
  }
  function map(mode){const c=document.createElement('canvas');c.width=c.height=N;const ctx=c.getContext('2d'),im=ctx.createImageData(N,N);
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,k=i*4;let red,green,blue;if(mode==='normal'){const dx=(sample(x+1,y)-sample(x-1,y))*.9,dy=(sample(x,y+1)-sample(x,y-1))*.9,len=Math.hypot(dx,dy,1);red=128-dx/len*127;green=128+dy/len*127;blue=128+127/len;}else if(mode==='rough'){red=green=blue=R[i]*255;}else{red=base[i];green=base[i]*(kind==='rock'?.99:1);blue=base[i]*(kind==='steel'?1.055:1.02);}im.data[k]=red;im.data[k+1]=green;im.data[k+2]=blue;im.data[k+3]=255;}ctx.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=compact?2:4;if(mode==='color')t.colorSpace=T.SRGBColorSpace;textures.push(t);return t;}
  return surfaceSets[kind]={map:map('color'),normalMap:map('normal'),roughnessMap:map('rough')};
 }
 const concrete=surface('concrete'),steel=surface('steel'),asphalt=surface('road'),rock=surface('rock'),grate=surface('grate');
 function mat(n,c,r=.75,m=.1,t=null){return mats[n]=new T.MeshStandardMaterial({color:c,roughness:t?1:r,metalness:m,...(t||{})});}
 mat('concrete',0xb1b8c4,.83,.04,concrete);mat('rock',0x66717e,.98,.02,rock);mat('steel',0xaab9ca,.42,.67,steel);mat('dark',0x536272,.66,.3,steel);mat('road',0xadb3be,.58,.13,asphalt);mat('grate',0x99a9ba,.65,.65,grate);mat('rust',0x835542,.84,.2,steel);mat('gold',0xc49a4e,.49,.45);mat('white',0xd2d9e1,.64);mat('paint',0xb1c6d2,.62,.05);mat('fabric',0xaaa99c,.9);mat('leaf',0x2c493e,.94);mat('leaf2',0x203e34,.95);mat('rubber',0x191c23,.9);mat('glass',0x33687e,.18,.3);mat('water',0x265575,.22,.32);mat('puddle',0x435365,.18,.35);
 for(const [n,c] of [['pink',0xff278c],['blue',0x50cfff],['red',0xff423e],['warm',0xffb56a],['green',0x74ffb7],['violet',0xb880ff]])mats[n]=new T.MeshBasicMaterial({color:c,toneMapped:false});
 geo.box=new T.BoxGeometry(1,1,1);geo.cyl=new T.CylinderGeometry(1,1,1,12);geo.rock=new T.IcosahedronGeometry(1,compact?1:2);{const p=geo.rock.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.17*Math.sin(x*12.7+y*8.9+z*5.4)+.09*Math.cos(x*23.2-y*17.1+z*13.7);p.setXYZ(i,x*f,y*f,z*f);}geo.rock.computeVertexNormals();}geo.leaf=new T.IcosahedronGeometry(1,0);geo.needles=new T.ConeGeometry(1,1,7);geo.sphere=new T.SphereGeometry(1,12,8);
 const tmp=new T.Object3D();function push(g,m){const key=g+'|'+m+'|'+Math.floor(tmp.position.x/48)+'|'+Math.floor(tmp.position.z/48);if(!batch.has(key))batch.set(key,[]);tmp.updateMatrix();batch.get(key).push(tmp.matrix.clone());}
 function inst(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);push(g,m);}
 const box=(x,y,z,w,h,d,m='steel',ry=0)=>inst('box',m,x,y,z,w,h,d,0,ry,0);
 const cyl=(x,y,z,r,h,m='steel')=>inst('cyl',m,x,y,z,r,h,r);
 function beam(a,b,w=.12,m='steel',g='box'){let av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av);if(d.length()<.001)return;tmp.position.copy(av.add(bv).multiplyScalar(.5));tmp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());tmp.scale.set(w,d.length(),w);push(g,m);}
 function mesh(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o;}
 // Diegetic signs: distinct faction emblems, condensed readable labels, small technical metadata.
 function sign(text,x,y,z,w=4,h=1,color='#a7e8ff',opts={}){const isOrdre=opts.faction==='ordre'||/ORDRE|BRÈCHE|DANGER/.test(text),ink=isOrdre?'#ff347f':color,c=document.createElement('canvas');c.width=compact?512:1024;c.height=compact?128:256;const p=c.getContext('2d');p.scale(c.width/512,c.height/128);
  p.fillStyle='#0b111b';p.fillRect(0,0,512,128);p.fillStyle=isOrdre?'#29111d':'#102831';p.fillRect(7,7,498,114);p.strokeStyle=ink;p.lineWidth=2;p.strokeRect(6,6,500,116);p.fillStyle=ink;p.fillRect(8,8,5,112);p.fillRect(499,8,5,112);
  p.beginPath();p.moveTo(29,78);p.lineTo(56,23);p.lineTo(83,78);p.lineTo(56,63);p.closePath();p.strokeStyle=ink;p.lineWidth=3;p.stroke();if(!isOrdre){p.beginPath();p.moveTo(36,84);p.lineTo(56,99);p.lineTo(76,84);p.stroke();}else{p.beginPath();p.moveTo(56,24);p.lineTo(56,63);p.stroke();}
  p.fillStyle=ink;p.textAlign='left';p.textBaseline='middle';p.font='bold 12px sans-serif';p.fillText(isOrdre?'ORDRE // DIRECTOIRE':'AEGIS // REFUGE VESPER',99,23);p.font='bold '+(text.length>25?26:text.length>19?32:41)+'px Arial, sans-serif';p.fillText(text,99,60,385);p.font='12px monospace';p.fillText(opts.sub|| (isOrdre?'SECTEUR SOUS CONTRÔLE':'CORRIDOR DE SECOURS // M12'),100,100,380);p.fillStyle=ink;for(let k=0;k<8;k++)p.fillRect(29+k*6,112,3,3);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;textures.push(t);const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,side:T.DoubleSide,toneMapped:false}),x,y,z);o.rotation.y=opts.yaw||0;return o;
 }
 const lightSources=[],lightPool=Array.from({length:compact?3:5},()=>{const l=new T.PointLight(0xffffff,0,20,2);root.add(l);return l;});function light(x,y,z,color,energy=18,range=18){const l={position:new T.Vector3(x,y,z),color,intensity:energy,distance:range};lightSources.push(l);return l;}let lastLight=-10;function updateLights(t,p){if(t-lastLight>.18||t<lastLight){lastLight=t;const x=p?.x??-103,y=(p?.elevation??4)+1.5,z=p?.z??76;const selected=lightSources.map(l=>({l,d:Math.hypot(l.position.x-x,l.position.y-y,l.position.z-z)})).filter(a=>a.d<a.l.distance+12).sort((a,b)=>a.d-b.d).slice(0,lightPool.length);lightPool.forEach((l,i)=>{const a=selected[i]?.l;l.userData.source=a||null;if(a){l.position.copy(a.position);l.color.setHex(a.color);l.distance=a.distance;}});}lightPool.forEach(l=>{l.intensity=l.userData.source?.intensity||0;});}
 function rail(a,b){const count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/2.6));for(let i=0;i<=count;i++){const p=a.map((v,j)=>v+(b[j]-v)*i/count);box(p[0],p[1]+.035,p[2],.23,.07,.23,'steel');beam(p,[p[0],p[1]+1.13,p[2]],.095,'steel');box(p[0],p[1]+1.15,p[2],.13,.07,.13,'gold');}for(const h of [.14,.58,1.11])beam([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],h===.14?.10:.075,h===1.11?'gold':'steel');}
 function lamp(x,z,y,bright=false){cyl(x,y+2.35,z,.085,4.7,'steel');box(x,y+4.75,z+.5,.22,.19,1.2,'steel');box(x,y+4.63,z+.9,.30,.07,.48,'warm');if(bright)light(x,y+4.5,z+.9,0xffae61,28,13);}
 function equipment(x,z,y){
  // Separate cabinet body, feet, hinged ventilated door and electrical conduit.
  for(const q of [-1,1])box(x+q*.53,y+.07,z,.20,.14,.72,'dark');
  for(const q of [-1,1])box(x+q*.73,y+.73,z,.12,1.18,.73,'steel');
  box(x,y+.73,z-.35,1.35,1.18,.10,'dark');box(x,y+1.35,z,1.57,.12,.87,'steel');
  box(x,y+.76,z+.36,1.33,1.12,.08,'paint');box(x,y+.48,z+.413,1.16,.52,.025,'rubber');
  for(let j=0;j<7;j++)box(x,y+.27+j*.067,z+.44,1.12,.025,.045,'steel');
  for(const v of [.34,1.08])cyl(x-.66,y+v,z+.43,.042,.12,'steel');
  box(x+.58,y+.83,z+.46,.055,.20,.055,'rubber');box(x-.10,y+1.08,z+.435,.55,.20,.035,'dark');box(x-.10,y+1.08,z+.46,.47,.14,.015,'blue');
  for(const q of [-1,1])cyl(x+.36+q*.10,y+1.02,z+.47,.036,.035,q===1?'green':'warm');
  beam([x+.55,y+.15,z-.35],[x+.55,y+.10,z-.57],.045,'rubber','cyl');
 }
 function building(x,z,y,w,d,h){const distant=z<-130, hostile=x>78&&z<0;const accent=hostile?'pink':'blue';
  // Skyline LOD: no player reaches this facade, preserve silhouette and lit windows with fewer primitives.
  if(distant){box(x,y+h/2,z,w,h,d,'concrete');box(x,y+h+.28,z,w*.84,.56,d*.84,'steel');for(let xx=x-w/2+1;xx<x+w/2-.6;xx+=compact?3.2:2.8)for(let yy=y+2.8;yy<y+h-.7;yy+=compact?4.8:3.5){box(xx,yy,z+d/2+.025,1.3,.9,.05,rnd()>.5?'warm':'glass');}for(let yy=y+5;yy<y+h;yy+=7)box(x,yy,z+d/2+.07,w-.1,.13,.12,'dark');return;}
  box(x,y+.36,z,w,.72,d,'dark');box(x,y+h/2+.15,z,w-.14,h-.30,d-.14,'concrete');box(x,y+h-.23,z,w,.46,d,'steel');
  for(const sx of [-1,1])for(const sz of [-1,1]){box(x+sx*(w/2-.18),y+h/2,z+sz*(d/2-.18),.34,h,.34,'steel');}
  for(const side of [-1,1]){const f=z+side*(d/2-.035);for(let xx=x-w/2+.7;xx<x+w/2-.45;xx+=2.4){box(xx,y+h/2,f,.11,h-.58,.11,'steel');for(let yy=y+2.35;yy<y+h-.6;yy+=2.65){box(xx,yy,f+side*.045,1.65,1.15,.14,'dark');box(xx,yy,f+side*.12,1.43,.91,.06,'glass');if(rnd()>.57)box(xx,yy,f+side*.15,1.31,.79,.025,'warm');box(xx,yy,f+side*.18,.075,.94,.03,'steel');box(xx,yy-.57,f+side*.10,1.67,.09,.14,'steel');}}
   for(let yy=y+1.05;yy<y+h-.5;yy+=2.65)box(x,yy,f,w-.18,.095,.12,'dark');
  }
  for(const side of [-1,1])for(let zz=z-d/2+1;zz<z+d/2-.6;zz+=2.65){const xx=x+side*(w/2-.02);box(xx,y+h/2,zz,.13,h-.5,.12,'steel');for(let yy=y+2.35;yy<y+h-.6;yy+=2.65){box(xx+side*.06,yy,zz,.13,1.1,1.54,'dark');box(xx+side*.13,yy,zz,.055,.88,1.30,'glass');}}
  const f=z+d/2-.04;box(x,y+1.48,f,2.25,2.96,.12,'dark');for(const side of [-1,1]){box(x+side*1.18,y+1.48,f+.07,.13,2.95,.08,'steel');box(x+side*.055,y+1.45,f+.073,.045,2.7,.03,'steel');}
  box(x,y+3.02,f,2.6,.18,.15,'steel');box(x,y+2.88,f+.09,1.1,.065,.035,accent);box(x+1.36,y+1.25,f+.07,.26,.43,.12,'dark');box(x+1.36,y+1.34,f+.14,.16,.13,.03,accent);
  if(!distant){for(let k=0;k<8;k++)box(x+w*.32,y+.75+k*.12,f+.08,Math.min(1.18,w*.23),.055,.10,'rubber');for(const side of [-1,1]){const xx=x+side*w*.39;beam([xx,y+.25,f+.03],[xx,y+h-.4,f+.03],.10,'rust','cyl');for(let yy=y+.65;yy<y+h-.5;yy+=1.8)box(xx,yy,f+.08,.18,.085,.15,'steel');}
   box(x,y+h+.20,z,w*.84,.4,d*.83,'dark');for(const side of [-1,1]){box(x+side*w*.25,y+h+.65,z,Math.min(1.7,w*.28),.7,Math.min(1.65,d*.26),'steel');for(let k=0;k<5;k++)box(x+side*w*.25,y+h+1.02,z-.6+k*.27,Math.min(1.5,w*.25),.045,.09,'dark');}
   cyl(x-w*.29,y+h+1.65,z-d*.27,.065,2.6,'steel');box(x-w*.29,y+h+2.96,z-d*.27,.12,.13,.12,accent);
   for(const side of [-1,1]){box(x+side*(w/2-.16),y+h+.36,z,.16,.75,d-.2,'dark');box(x,y+h+.36,z+side*(d/2-.16),w-.2,.75,.16,'dark');}
  }
 }
 function tower(x,z,y,h){box(x,y+h/2,z,2.6,h,2.6,'dark');box(x,y+h,z,3.5,.6,3.5,'steel');box(x,y+h+.95,z,2.5,1.5,2.5,'glass');box(x,y+h+1.8,z,3.5,.2,3.5,'dark');for(const dx of [-1.5,1.5])for(const dz of [-1.5,1.5]){const lamp=mesh(new T.SphereGeometry(.16,8,6),mats.red.clone(),x+dx,y+h+2,z+dz);beacons.push(lamp);}box(x,y+h*.45,z+1.34,.17,h*.6,.06,'blue');}
 function tree(x,z,y){const h=6+rnd()*8,lean=(rnd()-.5)*.55;beam([x,y,z],[x+lean,y+h*.94,z],.19,'rust','cyl');const tiers=compact?4:6;for(let i=0;i<tiers;i++){const frac=i/tiers,yy=y+h*(.32+frac*.63),r=h*(.205-frac*.16),n=compact?4:6,phase=rnd()*6.283;for(let j=0;j<n;j++){const a=phase+j*Math.PI*2/n,dx=Math.cos(a)*r,dz=Math.sin(a)*r;beam([x+lean*frac,yy,z],[x+dx,yy-.35,z+dz],.055,'rust','cyl');inst('needles',(i+j)%3?'leaf':'leaf2',x+dx*.64+lean*frac,yy+.06,z+dz*.64,r*.58,h*.16,r*.55,.17*Math.sin(a),a,.22*Math.cos(a));if(!compact)inst('leaf','leaf2',x+dx*.9,yy-.22,z+dz*.9,r*.44,h*.072,r*.38,0,a);}}inst('needles','leaf',x+lean,y+h*.94,z,h*.09,h*.23,h*.09);}
 // Construct disjoint decks from the union of the plan rectangles. One surface per cell.
 const xs=[...new Set(L.FLOORS.flatMap(f=>[f.x1,f.x2]))].sort((a,b)=>a-b),zs=[...new Set(L.FLOORS.flatMap(f=>[f.z1,f.z2]))].sort((a,b)=>a-b);
 const pos=[],uv=[],idx=[],cells=[];
 function quad(p){const k=pos.length/3;for(const v of p){pos.push(...v);uv.push(v[0]/2.8,v[2]/2.8);}idx.push(k,k+1,k+2,k,k+2,k+3);}
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){const x1=xs[i],x2=xs[i+1],z1=zs[j],z2=zs[j+1],x=(x1+x2)/2,z=(z1+z2)/2;const f=L.FLOORS.filter(f=>x>f.x1&&x<f.x2&&z>f.z1&&z<f.z2).sort((a,b)=>b.height-a.height)[0];if(!f)continue;const y=f.height;cells.push({x1,x2,z1,z2,y});box(x,y-.62,z,x2-x1,1.24,z2-z1,'concrete');box(x,y-12.8,z,x2-x1,24.36,z2-z1,'rock');quad([[x1,y+.008,z1],[x1,y+.008,z2],[x2,y+.008,z2],[x2,y+.008,z1]]);}
 const deck=new T.BufferGeometry();deck.setAttribute('position',new T.Float32BufferAttribute(pos,3));deck.setAttribute('uv',new T.Float32BufferAttribute(uv,2));deck.setIndex(idx);deck.computeVertexNormals();mesh(deck,mats.road,0,0,0);
 const floorAt=(x,z)=>L.FLOORS.filter(f=>x>=f.x1-.001&&x<=f.x2+.001&&z>=f.z1-.001&&z<=f.z2+.001).reduce((m,f)=>Math.max(m,f.height),-100);
 const nearRoute=(x,z,y,pad=4)=>L.ROUTE.some((a,i)=>{const b=L.ROUTE[i+1];if(!b)return false;const dx=b[0]-a[0],dz=b[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz)));return Math.abs(a[1]+(b[1]-a[1])*t-y)<2.2&&Math.hypot(x-a[0]-dx*t,z-a[2]-dz*t)<pad;});
 // Vertical concrete retaining walls, buttresses, maintenance girders and exposed-edge rails.
 for(const f of L.FLOORS){const y=f.height;for(const [a,b,nx,nz] of [[[f.x1,y,f.z1],[f.x2,y,f.z1],0,-1],[[f.x1,y,f.z2],[f.x2,y,f.z2],0,1],[[f.x1,y,f.z1],[f.x1,y,f.z2],-1,0],[[f.x2,y,f.z1],[f.x2,y,f.z2],1,0]]){const len=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.ceil(len/3.5);for(let i=0;i<n;i++){let p=a.map((v,j)=>v+(b[j]-v)*i/n),q=a.map((v,j)=>v+(b[j]-v)*(i+1)/n),x=(p[0]+q[0])/2,z=(p[2]+q[2])/2;if(floorAt(x+nx*.3,z+nz*.3)>=y-.1)continue;const span=len/n;box(x+nx*.08,y-4.6,z+nz*.08,nx?.25:span-.03,9.2,nz?.25:span-.03,'concrete');box(x+nx*.23,y-4.8,z+nz*.23,nx?.46:.42,9.6,nz?.46:.42,'steel');box(x+nx*.32,y-1.5,z+nz*.32,.32,.28,.32,'warm');if(!nearRoute(x,z,y,4.5))rail(p,q);if(i%2===0)inst('rock','rock',x+nx*1.1,y-13,z+nz*1.1,2.2+rnd(),6+rnd()*4,2.5+rnd(),0,rnd()*6);}}}
 // Jointed road ribbon; a shared miter at each bend prevents overlapping ramp polygons.
 const rp=[],ru=[],ri=[];let distance=0;function edge(i){const a=L.ROUTE[Math.max(0,i-1)],p=L.ROUTE[i],b=L.ROUTE[Math.min(L.ROUTE.length-1,i+1)];function normal(a,b){const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;return[dz/l,-dx/l];}let n1=normal(a,p),n2=normal(p,b);if(i===0)n1=n2;if(i===L.ROUTE.length-1)n2=n1;let mx=n1[0]+n2[0],mz=n1[1]+n2[1],m=Math.hypot(mx,mz)||1;mx/=m;mz/=m;const k=Math.min(4.4,3.2/Math.max(.55,mx*n2[0]+mz*n2[1]));return[mx*k,mz*k];}
 for(let i=0;i<L.ROUTE.length;i++){const p=L.ROUTE[i],e=edge(i);if(i)distance+=Math.hypot(p[0]-L.ROUTE[i-1][0],p[2]-L.ROUTE[i-1][2]);for(const side of [1,-1]){rp.push(p[0]+e[0]*side,p[1]+.055,p[2]+e[1]*side);ru.push(side===1?0:2.25,distance/2.8);}if(i){const k=(i-1)*2;ri.push(k,k+2,k+1,k+1,k+2,k+3);}}
 const ribbon=new T.BufferGeometry();ribbon.setAttribute('position',new T.Float32BufferAttribute(rp,3));ribbon.setAttribute('uv',new T.Float32BufferAttribute(ru,2));ribbon.setIndex(ri);ribbon.computeVertexNormals();const rm=mats.road.clone();rm.side=T.DoubleSide;mesh(ribbon,rm,0,0,0);
 for(let i=0;i<L.ROUTE.length-1;i++){const a=L.ROUTE[i],b=L.ROUTE[i+1],dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz),ea=edge(i),eb=edge(i+1);for(let k=0;k<Math.ceil(len/1.8);k++){const t=k*1.8/len,x=a[0]+dx*t,z=a[2]+dz*t,y=a[1]+(b[1]-a[1])*t;for(const side of [-1,1]){const ex=(ea[0]+(eb[0]-ea[0])*t)*side*.75,ez=(ea[1]+(eb[1]-ea[1])*t)*side*.75;box(x+ex,Math.max(y,floorAt(x+ex,z+ez))+.09,z+ez,.14,.055,.2,'pink');}}for(const side of [-1,1]){const p=[a[0]+ea[0]*side,a[1],a[2]+ea[1]*side],q=[b[0]+eb[0]*side,b[1],b[2]+eb[1]*side];const x=(p[0]+q[0])/2,z=(p[2]+q[2])/2,y=(p[1]+q[1])/2;if(floorAt(x,z)<y-.16){beam(p,q,.27,'steel');rail(p,q);if(Math.abs(a[1]-b[1])>.1)box(x,y-5,z,.8,10,.8,'steel');}}}
 // Route finish: separate lane paint, wet patches, bridge anti-slip plates, drainage and edge strips.
 function flatPatch(x,y,z,w,d,m,ang=0){const p=mesh(new T.PlaneGeometry(w,d),mats[m],x,y,z);p.rotation.x=-Math.PI/2;p.rotation.z=ang;return p;}
 for(let i=0;i<L.ROUTE.length-1;i++){const a=L.ROUTE[i],b=L.ROUTE[i+1],dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz),nx=dz/len,nz=-dx/len,slope=(b[1]-a[1])/len,ang=Math.atan2(dx,dz);
  for(let k=1.2;k<len-1.2;k+=4){const t=k/len,x=a[0]+dx*t,z=a[2]+dz*t,y=a[1]+(b[1]-a[1])*t;if(Math.abs(slope)<.04&&floorAt(x,z)>=y-.1){box(x,y+.068,z,.085,.018,1.9,'paint',ang);for(const side of [-1,1]){const xx=x+nx*2.65*side,zz=z+nz*2.65*side;if(floorAt(xx,zz)>=y-.1){box(xx,y+.064,zz,.14,.018,2.8,'gold',ang);if(Math.floor(k/4)%3===0)box(xx,y+.071,zz,.40,.018,.60,'grate',ang);}}if(Math.floor(k/4)%4===0){const off=(rnd()-.5)*2.6;box(x+nx*off,y+.059,z+nz*off,.65+rnd()*.65,.006,1.3+rnd()*1.2,'puddle',ang);}}}
  if(Math.abs(slope)>.04){for(let k=1;k<len-1;k+=1.7){const t=k/len,x=a[0]+dx*t,z=a[2]+dz*t,y=a[1]+(b[1]-a[1])*t;if(floorAt(x,z)<y-.1){inst('box','grate',x,y+.075,z,5.1,.018,.38,-Math.atan(slope)*Math.cos(ang),ang,Math.atan(slope)*Math.sin(ang));}}}
 }
 // Canyon forest, falls, and ORDRE's distant citadel.
 box(0,-25.2,0,340,.5,320,'water');
 for(const [x,z,y,w,d] of [[-143,35,-1,28,100],[-125,-72,9,45,48],[-65,-100,15,62,38],[2,-115,22,65,36],[84,-99,12,49,45],[142,-42,1,32,75],[151,42,0,30,65]]){box(x,y-24,z,w,48,d,'rock');for(let i=0;i<(compact?24:42);i++){let a=rnd()*Math.PI*2,xx=x+Math.cos(a)*w*.48,zz=z+Math.sin(a)*d*.48;inst('rock','rock',xx,y-10,zz,2+rnd()*4,11+rnd()*10,2+rnd()*4,0,rnd()*6);tree(xx,zz,y-.2);if(i%3===0)tree(x+(rnd()-.5)*w*.78,z+(rnd()-.5)*d*.78,y-.2);}}
 for(let i=0;i<18;i++){let x=-88+rnd()*175,z=-155+rnd()*16,h=14+rnd()*35;building(x,z,17,6+rnd()*9,9,h);}
 box(68,46,-169,16,57,14,'dark');box(68,77,-169,4,22,5,'pink');sign('ORDRE',68,46,-161.85,15,5,'#ff389c');for(const r of [13,22,31]){let ring=mesh(new T.TorusGeometry(r,.13,6,72),mats.pink,68,77,-169);ring.rotation.x=Math.PI/2;}
 for(const b of L.BUILDINGS)building(...b);for(const t of L.TOWERS)tower(...t);
 geo.profiledCover=coverGeometry(T);
 for(const [i,[x,z,y]] of L.COVER.entries()){const hostile=x>75&&z<0;inst('profiledCover','concrete',x,y,z,2.4,1.1,.65);coverDetail(box,x,y,z,2.4,1.1,.65,{compact,accent:hostile?'pink':'gold'});}

 // Perimeter entrance, emergency gate.
 for(const x of [-111,-95]){box(x,8,72,4,8,2.2,'dark');box(x,8,73.15,.15,6,.08,'pink');}box(-103,12,72,17,1.1,2.1,'steel');sign('AEGIS · ACCÈS D’URGENCE',-103,11.3,73.1,14,1.6);light(-103,9,69,0xff318f,95,21);
 // Civilian encampment / infirmary: fabric shelters, cots, equipment and emergency vehicles off the route.
 for(const [x,z] of [[-87,39],[-67,49],[-57,20]]){for(const dx of [-2.8,2.8])for(const dz of [-3.5,3.5])beam([x+dx,4,z+dz],[x+dx,6.65,z+dz],.085,'steel');for(const s of [-1,1]){const roof=mesh(new T.BoxGeometry(3.15,.09,7.3),mats.fabric,x+s*1.4,7.0,z);roof.rotation.z=s*-.31;box(x+s*1.8,5.9,z+3.55,1.4,1.7,.08,'fabric');}box(x,6.4,z+3.59,1.15,.22,.05,'red');box(x,6.4,z+3.62,.22,.9,.05,'red');for(const dx of [-1.4,1.4]){box(x+dx,4.65,z,1.8,.13,.68,'white');for(const dz of [-.25,.25])for(const sx of [-.7,.7])beam([x+dx+sx,4,z+dz],[x+dx+sx,4.58,z+dz],.055,'steel');}equipment(x-2.8,z+2.7,4);}
 function truck(x,z,y){
  // Ambulance: sloped cab, separate equipment body, working wheel silhouettes and rear doors.
  const side=new T.Shape();for(const [i,p] of [[-2.90,.8],[-2.90,1.62],[-2.47,1.78],[-1.87,2.70],[-.72,2.70],[-.58,.82]].entries()){if(i)side.lineTo(...p);else side.moveTo(...p);}side.closePath();
  const cab=mesh(new T.ExtrudeGeometry(side,{depth:2.35,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelSegments:1}),mats.white,x+1.175,y,z);cab.rotation.y=-Math.PI/2;
  box(x,y+.75,z,2.55,.32,6.35,'steel');
  box(x,y+2.02,z+.83,2.55,2.25,3.28,'white');
  box(x,y+3.16,z+.83,2.62,.14,3.34,'steel');
  const wind=mesh(new T.PlaneGeometry(2.05,.91),mats.glass,x,y+2.20,z-2.20);wind.rotation.set(-.58,Math.PI,0);
  for(const q of [-1,1]){
    box(x+q*1.22,y+2.24,z-1.26,.035,.57,.88,'glass');
    box(x+q*1.25,y+1.57,z-1.32,.045,.06,.32,'rubber');
    box(x+q*1.30,y+1.17,z+.83,.045,.18,3.2,'red');
    box(x+q*1.28,y+1.91,z+1.04,.045,1.45,1.15,'steel');
    box(x+q*1.31,y+1.77,z+.78,.05,.10,.28,'rubber');
    for(const dz of [-2,2]){
      const wheel=mesh(new T.CylinderGeometry(.49,.49,.37,compact?12:20),mats.rubber,x+q*1.37,y+.49,z+dz);wheel.rotation.z=Math.PI/2;
      const hub=mesh(new T.CylinderGeometry(.25,.25,.035,12),mats.steel,x+q*1.58,y+.49,z+dz);hub.rotation.z=Math.PI/2;
    }
    box(x+q*.60,y+2.05,z+2.49,1.14,1.92,.055,'white');
    box(x+q*.53,y+2.49,z+2.525,.68,.44,.02,'glass');
    box(x+q*.13,y+1.83,z+2.54,.08,.25,.08,'steel');
    box(x+q*1.10,y+1.02,z+2.52,.17,.25,.04,'red');
    box(x+q*.80,y+1.43,z-2.94,.42,.17,.055,'warm');
    // Access step, mirror arm and rear equipment latch.
    box(x+q*1.35,y+.73,z-1.42,.24,.085,.72,'rubber');
    beam([x+q*1.23,y+2.03,z-1.95],[x+q*1.53,y+2.03,z-1.95],.045,'steel','cyl');
    box(x+q*1.54,y+2.06,z-1.95,.11,.26,.23,'dark');
    box(x+q*.60,y+1.80,z+2.56,.09,.07,.24,'steel');
    box(x+q*1.04,y+2.72,z+2.55,.15,.15,.045,'blue');
    for(const dz of [-2,2])for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5;
      const lug=mesh(new T.CylinderGeometry(.022,.022,.035,6),mats.steel,x+q*1.605,y+.49+Math.cos(a)*.12,z+dz+Math.sin(a)*.12);lug.rotation.z=Math.PI/2;
    }
  }
  box(x,y+3.26,z+.83,1.36,.09,.31,'steel');
  for(const q of [-1,1])box(x+q*.53,y+3.38,z+.83,.30,.15,.25,'blue');
  box(x,y+.66,z+2.69,1.92,.11,.29,'rubber');
  box(x,y+1.16,z-2.95,1.20,.19,.06,'dark');
  for(let i=0;i<6;i++)box(x-.48+i*.19,y+1.16,z-2.99,.07,.16,.03,'steel');
  box(x,y+2.20,z+2.55,.78,.14,.03,'red');box(x,y+2.20,z+2.56,.14,.78,.03,'red');
 }
 truck(-88,22,4);truck(-57,43,4);
 sign('REFUGE · INFIRMERIE',-87,8.2,42.8,7,1.1);lamp(-96,44,4,true);lamp(-66,37,4,true);lamp(-58,23,4,true);
 // Three generators, conduits, control displays and defensive gun silhouettes.
 for(const [i,[x,z]] of [...L.GENERATORS].reverse().entries()){
  const id='gen-'+'abc'[i];
  // Open generator skid with alternator, cooling radiator and insulated piping.
  for(const q of [-1,1]){box(x+q*1.45,4.20,z,.36,.40,3.42,'steel');for(const a of [-1,1])box(x+q*1.45,4.44,z+a*1.25,.48,.12,.47,'rubber');}
  beam([x-1.10,5.66,z],[x+1.05,5.66,z],1.02,'dark','cyl');
  for(const q of [-1,1])beam([x+q*1.05,5.66,z],[x+q*1.34,5.66,z],1.12,'steel','cyl');
  for(let j=0;j<(compact?6:10);j++){const u=-.95+j*1.9/((compact?6:10)-1);beam([x+u-.028,5.66,z],[x+u+.028,5.66,z],1.07,'steel','cyl');}
  for(const q of [-1,1])for(const a of [-1,1]){box(x+q*1.35,5.0,z+a*.74,.19,1.0,.22,'steel');beam([x+q*1.45,4.44,z+a*.74],[x+q*.87,5.11,z+a*.74],.12,'steel','cyl');}
  // Radiator at the rear; open front guard and separate illuminated control screen.
  box(x,5.85,z-1.42,2.95,2.45,.38,'dark');
  for(let j=0;j<(compact?8:13);j++)box(x-1.24+j*2.48/((compact?8:13)-1),5.86,z-1.65,.085,2.21,.14,'steel');
  for(const q of [-1,1]){beam([x+q*1.08,6.42,z-.35],[x+q*1.08,7.10,z-.35],.105,'rust','cyl');beam([x+q*1.08,7.10,z-.35],[x+q*.54,7.10,z-1.30],.105,'rust','cyl');}
  box(x,6.33,z+1.49,1.55,.80,.36,'dark');box(x,6.34,z+1.69,1.41,.67,.06,'steel');
  let core=mesh(new T.PlaneGeometry(1.13,.37),mats.blue.clone(),x,6.42,z+1.735);core.material.color.setHex(0x214b60);gens.set(id,core);
  for(const q of [-1,1])box(x+q*.45,6.08,z+1.75,.12,.09,.04,q===1?'green':'warm');
  sign('GÉNÉRATEUR '+'ABC'[i],x,7.67,z+1.6,2.95,.58);
  equipment(x,z+3.7,4);beam([x,4.25,z-2],[x,4.25,z-7],.18,'rust','cyl');
 }
 for(const [x,z,y] of [[-109,-30,10],[-76,-16,10],[31,-55,16],[57,-48,16]]){cyl(x,y+.3,z,.95,.6);box(x,y+1,z,1.45,.75,1.3,'dark');beam([x,y+1.1,z],[x,y+1.25,z+2],.22,'steel','cyl');box(x,y+1.1,z+.68,.6,.12,.07,'blue');}
 // Fires at breach: animated emissive tongues and smoke sprites, restricted number for mobile.
 const smokeCanvas=document.createElement('canvas');smokeCanvas.width=smokeCanvas.height=128;const sp=smokeCanvas.getContext('2d'),grad=sp.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'rgba(140,135,145,.48)');grad.addColorStop(.4,'rgba(75,72,82,.25)');grad.addColorStop(1,'rgba(30,30,40,0)');sp.fillStyle=grad;sp.fillRect(0,0,128,128);const smokeTex=new T.CanvasTexture(smokeCanvas);textures.push(smokeTex);
 for(const [x,z,y] of [[-108,-31,10],[-84,-33,10],[-110,-20,10],[63,-21,8],[-130,-25,2]]){const group=new T.Group();group.position.set(x,y,z);root.add(group);for(let k=0;k<(low?4:8);k++){let o=new T.Mesh(new T.ConeGeometry(.38+rnd()*.4,1.5+rnd()*1.6,7),mats[k%2?'warm':'red']);o.position.set((rnd()-.5)*2,.7,(rnd()-.5)*1.8);group.add(o);}let smoke=[];for(let i=0;i<(low?4:8);i++){let o=new T.Sprite(new T.SpriteMaterial({map:smokeTex,transparent:true,depthWrite:false,color:0x9893a0,opacity:.7}));o.position.set(x,y+2+i*.8,z);o.scale.set(4,4,1);root.add(o);smoke.push(o);}fires.push({group,smoke,x,z,y,l:light(x,y+2,z,0xff692d,48,15)});}
 sign('BRÈCHE EST · DANGER',-93,14,-31.1,7,1.3,'#ff7b47');lamp(-96,-18,10,true);
 // Subterranean control core: service tunnel, cable trays, server racks and ceiling, open ingress/egress.
 for(const x of [-53,-46,-39,-32,-26]){box(x,2.3,-46,.18,4.6,3,'steel');box(x,4.6,-36,.22,.23,18,'steel');box(x,4.5,-36,.12,.08,14,'warm');}
 for(const z of [-45.5,-26.5])box(-40,2.4,z,30,4.8,.25,'concrete');box(-40,4.85,-36,27,.5,18,'dark');
 for(let x=-50;x<-28;x+=3){box(x,1.2,-42.8,1.7,2.4,.9,'dark');box(x,1.3,-42.3,1.4,2,.05,'glass');for(let i=0;i<7;i++)box(x,0.5+i*.24,-42.23,1.1,.035,.04,i%2?'blue':'green');}
 sign('NOYAU · CONTRÔLE AEGIS',-38,3.9,-44.8,8,1);light(-40,3.5,-36,0x5dbcfb,28,18);
 // Iconic geodesic AEGIS dome. Lower ring remains open for access; glass is non-opaque.
 const cx=5,cz=-44,y0=16,R=17,segments=compact?32:48,rings=compact?8:12;
 let dome=new T.SphereGeometry(R,segments,rings,0,Math.PI*2,0,Math.PI*.435);let glass=new T.MeshStandardMaterial({color:0x65b8e6,transparent:true,opacity:.20,roughness:.26,metalness:.28,side:T.DoubleSide,depthWrite:false});mesh(dome,glass,cx,y0,cz);
 const dp=(i,j)=>{let a=i/segments*Math.PI*2,b=j/rings*Math.PI*.435;return[cx+R*Math.sin(b)*Math.cos(a),y0+R*Math.cos(b),cz+R*Math.sin(b)*Math.sin(a)];};
 for(let j=1;j<=rings;j++)for(let i=0;i<segments;i++){beam(dp(i,j),dp(i+1,j),.07,'steel');beam(dp(i,j),dp(i,j-1),.07,'steel');if((i+j)%2===0)beam(dp(i,j),dp(i+1,j-1),.055,'steel');}
 for(let i=0;i<segments;i++){let p=dp(i,rings);if(!nearRoute(p[0],p[2],y0,4.5))beam([p[0],p[1],p[2]],[p[0],y0+.05,p[2]],.12,'steel');if(i%4===0&&!nearRoute(p[0],p[2],y0,4.5))box(p[0],y0+.4,p[2],.35,.8,.35,'blue');}
 for(let j=0;j<segments;j++){const a=j/segments*2*Math.PI,b=(j+1)/segments*2*Math.PI;if(!nearRoute(cx+16.7*Math.cos((a+b)/2),cz+16.7*Math.sin((a+b)/2),y0,4.8))beam([cx+16.7*Math.cos(a),y0+.22,cz+16.7*Math.sin(a)],[cx+16.7*Math.cos(b),y0+.22,cz+16.7*Math.sin(b)],.28,'steel');if(j%4===0){const x=cx+15.9*Math.cos(a),z=cz+15.9*Math.sin(a);if(!nearRoute(x,z,y0,4.5)){box(x,y0+.35,z,.65,.7,.65,'dark');box(x,y0+.73,z,.28,.08,.28,'blue');}}}sign('AEGIS · RÉSONANCE',5,23,-27,12,2.1);cyl(5,16.015,-44,6,.03,'dark');
 // AEGIS resonance installation: physical emitters on opposite sides of the chamber,
 // outside the central walkable synchronization area. No luminous targets on the floor.
 for(const q of [-1,1]){
  const x=5+q*4.6,z=-44,y=16;
  box(x,y+.08,z,1.25,.16,.92,'steel');
  for(const a of [-1,1])beam([x+a*.42,y+.16,z-.29],[x+a*.24,y+1.65,z],.12,'steel','cyl');
  cyl(x,y+.28,z,.37,.24,'dark');cyl(x,y+.92,z,.23,1.08,'steel');
  for(const v of [.53,.87,1.21])cyl(x,y+v,z,.29,.075,'dark');
  const head=mesh(new T.SphereGeometry(.27,compact?12:20,10),mats[q<0?'pink':'blue'],x,y+1.75,z);
  head.name=q<0?'AEGIS / émetteur CAR-14':'AEGIS / émetteur GAB-1';
  box(x,y+1.17,z+.36,.39,.25,.13,'dark');box(x,y+1.19,z+.44,.27,.15,.035,q<0?'pink':'blue');
  sign(q<0?'CAR-14':'GAB-1',x,y+1.43,z+.43,.63,.17,'#e1e9ef');
  for(const a of [-1,1])box(x+a*.40,y+.075,z+.58,.10,.15,.20,'dark');
 }

 for(const x of [-5,15]){equipment(x,-49,16);light(x,19,-49,0x4cb8ff,22,13);}
 orbA=mesh(new T.SphereGeometry(.43,20,12),mats.pink.clone(),3.8,18.4,-44);orbB=mesh(new T.SphereGeometry(.43,20,12),mats.blue.clone(),6.2,18.4,-44);orbA.visible=orbB.visible=false;
 shieldDome=mesh(new T.SphereGeometry(6,28,14,0,Math.PI*2,0,Math.PI/2),new T.MeshBasicMaterial({color:0x88bfff,transparent:true,opacity:.17,side:T.DoubleSide,depthWrite:false,toneMapped:false}),5,16,-44);shieldDome.visible=false;
 // Three civilians are visible during the resonance/evacuation. Stylised models, not combat agents.
 function person(x,y,z){const g=new T.Group();g.position.set(x,y,z);root.add(g);function part(geom,mat,x,y,z){let o=new T.Mesh(geom,mat);o.position.set(x,y,z);g.add(o);}const cloth=new T.MeshStandardMaterial({color:0x73746f,roughness:.95});const skin=new T.MeshStandardMaterial({color:0xa38372,roughness:.8});part(new T.CapsuleGeometry(.23,.48,3,8),cloth,0,1.1,0);part(new T.SphereGeometry(.15,10,8),skin,0,1.67,0);for(const s of [-1,1]){part(new T.CapsuleGeometry(.09,.58,3,6),cloth,s*.13,.45,0);part(new T.CapsuleGeometry(.065,.43,3,6),cloth,s*.31,1.12,0);}return g;}
 for(let i=0;i<3;i++)civil.push(person(1.5+i*1.2,16,-47.3));
 // Relay dish, articulated receiver and support cages.
 box(87,12.3,-35,5.4,.6,4.4,'steel');cyl(87,15,-35,1.15,5.6,'dark');for(const x of [85.3,88.7])beam([x,12.5,-35],[87,17.5,-35],.16,'steel','cyl');
 const dish=mesh(new T.SphereGeometry(3.2,24,10,0,Math.PI*2,0,Math.PI*.28),new T.MeshStandardMaterial({color:0xd8e3e7,metalness:.65,roughness:.35,side:T.DoubleSide}),87,18.4,-35);dish.rotation.x=-.72;dish.scale.y=.56;beam([87,18,-35],[87,21,-33],.13,'steel','cyl');radio=mesh(new T.SphereGeometry(.29,12,8),mats.pink.clone(),87,21,-33);sign('RELAIS ORDRE',87,15,-32.9,5,1.1,'#ff4092');light(87,18,-33,0xff3e9a,34,18);
 // Extraction pad and dropship, taxi lights and edge markings.
 // Physical landing lights and existing H markings; no circular waypoint.
 for(const q of [-1,1])for(const u of [-8,-4,0,4,8]){
  box(111+u,4.065,35+q*9,.32,.13,.24,'dark');box(111+u,4.147,35+q*9,.17,.035,.13,'warm');
  box(111+q*9,4.065,35+u,.24,.13,.32,'dark');box(111+q*9,4.147,35+u,.13,.035,.17,'warm');
 }
 for(const s of [-1,1])box(111+s*1.8,4.12,35,.42,.04,5,'white');box(111,4.12,35,3.6,.04,.42,'white');inst('rock','steel',111,6.1,35,1.5,1,4.4);inst('rock','glass',111,6.5,37,1.2,.68,1.6);box(111,6,34,11,.28,2.3,'dark');for(const s of [-1,1]){box(111+s*4.9,6.1,34,1.6,.8,3.1,'steel');cyl(111+s*4.9,6.65,34,1.25,.25,'dark');cyl(111+s*4.9,6.82,34,.8,.1,'blue');beam([111+s*1.15,4.4,33],[111+s*1.15,4.4,37],.18,'steel');}sign('AEGIS · EMBARQUEMENT',91,6.7,42.5,8,1.1);lamp(78,28,4,true);lamp(120,49,4,true);
 // Waterfalls below platforms, actual curved mesh and animated water texture.
 const wc=document.createElement('canvas');wc.width=128;wc.height=256;const wctx=wc.getContext('2d');wctx.fillStyle='#507e99';wctx.fillRect(0,0,128,256);for(let i=0;i<180;i++){wctx.fillStyle='rgba(225,247,255,'+(.12+rnd()*.45)+')';wctx.fillRect(rnd()*128,rnd()*256,1+rnd()*4,12+rnd()*65);}const wt=new T.CanvasTexture(wc);wt.wrapS=wt.wrapT=T.RepeatWrapping;wt.repeat.set(2,2);wt.colorSpace=T.SRGBColorSpace;textures.push(wt);
 for(const [x,z,y,w] of [[-55,45,4,6],[29,-23,16,4],[67,-16,12,5],[94,62,4,7],[128,59,4,5]]){const h=y+25,g=new T.PlaneGeometry(w,h,3,12),p=g.attributes.position;for(let j=0;j<p.count;j++){let t=(h/2-p.getY(j))/h;p.setZ(j,4.5*t*t);}g.computeVertexNormals();falls.push(mesh(g,new T.MeshStandardMaterial({map:wt,color:0xb8dfed,roughness:.36,side:T.DoubleSide}),x,y-h/2,z));}
 // Physical mission stations use shared mission state.
 for(const it of L.INTERACTIONS){const station=createObjectiveStation(T,root,it,{chapter:12,low:low});markers.set(it.id,{r:station.lamp,done:false,active:false});}
 // Architectural identity, facade paneling and external service walkways (outside the navigation centreline).
 sign('REFUGE AEGIS',-76,1.1,48.04,12,3.2,'#f0dcf5');sign('AEGIS',118,.4,62.0,10,2.8,'#c7eaff');
 for(const f of L.FLOORS){for(let x=f.x1+1.8;x<f.x2-1.8;x+=4.5){if(floorAt(x,f.z2+.45)>=f.height-.1)continue;box(x,f.height-3.2,f.z2+.38,2.8,.25,.32,'steel');box(x,f.height-3.55,f.z2+.4,.13,1.1,.25,'steel');} }
 for(const [x,z,y,w,d,h] of L.BUILDINGS){for(let j=0;j<Math.ceil(w/2.5);j++){const xx=x-w/2+.7+j*2.5;if(xx>=x+w/2-.35)continue;box(xx,y+.32,z+d/2+.13,.07,.45,.09,'steel');box(xx,y+h-.24,z+d/2+.14,.14,.18,.13,'steel');}for(let j=0;j<Math.floor(h/2.5);j++){box(x,y+1.9+j*2.5,z+d/2+.08,w-.1,.065,.1,'dark');}for(let j=0;j<4;j++)box(x+w*.28,y+h+.9+j*.08,z,1.3,.035,1.7,'dark');}
 const wayfinding=[['01 · ACCÈS REFUGE',-112,4,60.17,4.6,'ACCÈS D’URGENCE'],['02 · INFIRMERIE',-87,4,32.67,6,'SOINS // SURVIVANTS'],['03 · ÉNERGIE',-98,4,7.67,5,'GÉNÉRATEURS A / B / C'],['04 · BRÈCHE EST',-104,10,-27.83,6,'DANGER // DÉFENSE'],['05 · CONTRÔLE',-35,0,-41.83,6,'NOYAU TECHNIQUE'],['07 · COUR DE DÉFENSE',33,16,-47.33,8,'TENIR LE CORRIDOR'],['08 · RELAIS ORDRE',95,12,-32.33,5.3,'ACCÈS RÉSERVÉ'],['09 · EMBARQUEMENT',70,4,34.17,5.6,'RASSEMBLEMENT CIVIL'],['10 · ÉVACUATION',121,4,44.17,7,'QUAI FINAL // AEGIS']];
 for(const [name,x,y,z,w,sub] of wayfinding)sign(name,x,y+3.5,z,w,.95,/#/.test(name)?'#ff347f':'#bceaff',{sub});
 const foam=[];for(const [x,z,y,w] of [[-55,45,4,6],[29,-23,16,4],[67,-16,12,5],[94,62,4,7],[128,59,4,5]]){for(let j=0;j<(compact?3:6);j++){const o=new T.Sprite(new T.SpriteMaterial({map:smokeTex,color:0xc0e0e8,transparent:true,opacity:.55,depthWrite:false}));o.position.set(x+(rnd()-.5)*w,-24,z+4+rnd()*2);o.scale.set(w*.8,3,1);root.add(o);foam.push({o,x,z,w,phase:rnd()*6});}}
 let batchCount=0,total=0;for(const [key,list] of batch){const [g,m]=key.split('|'),o=new T.InstancedMesh(geo[g],mats[m],list.length);list.forEach((matrix,i)=>o.setMatrixAt(i,matrix));o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.castShadow=!low&&g!=='leaf'&&g!=='needles';o.receiveShadow=true;root.add(o);batchCount++;total+=list.length;}
 // Rain uses one instanced batch, can be omitted on low quality.
 let rain=null;if(!low){const count=compact?180:360,geom=new T.BoxGeometry(.013, .48,.013),mat=new T.MeshBasicMaterial({color:0xb0cfff,transparent:true,opacity:.20,depthWrite:false});rain=new T.InstancedMesh(geom,mat,count);rain.frustumCulled=false;root.add(rain);}
 const partner=createHeroPartnerActor(T,scene,{characterId,low:compact,showcase:{x:-100,y:4,z:75}});
 const ready=partner.ready.then(()=>({batchCount,total}));
 let resonance=false;function markDone(id,val=true){const p=markers.get(id);if(p){p.done=val;p.r.material.color.setHex(val?0x74ffb7:p.active?0x50cfff:0x384c62);}if(gens.has(id))gens.get(id).material.color.setHex(val?0x50cfff:0x214b60);if(id==='relais'&&radio)radio.material.color.setHex(val?0x252b38:0xff278c);}
 function setResonance(active){resonance=!!active;shieldDome.visible=orbA.visible=orbB.visible=resonance;}
 return {root,sun,ready,partner,build(){},setDoor(){},setLine(){},openPortal(){},adapt(){},markDone,setResonance,setAvailable(ids){for(const [id,p] of markers){p.active=ids.includes(id);markDone(id,p.done);}},update(t,dt,camera,player){wt.offset.y=-t*.55;updateLights(t,player);for(const f of foam){let q=(Math.sin(t*1.4+f.phase)+1)*.5;f.o.position.y=-24+q*1.8;f.o.material.opacity=.25+q*.23;f.o.scale.set(f.w*(.7+q*.3),2.3+q*1.6,1);}for(let i=0;i<beacons.length;i++)beacons[i].visible=Math.sin(t*4+i*.5)>.05;for(let i=0;i<fires.length;i++){const f=fires[i];f.l.intensity=42+Math.sin(t*13+i)*16;f.group.children.forEach((o,j)=>{o.scale.y=.8+.3*Math.sin(t*9+j*1.9);o.rotation.z=.12*Math.sin(t*6+j);});f.smoke.forEach((o,j)=>{let q=(t*.8+j*.8)%7;o.position.set(f.x+q*.22,f.y+2+q,f.z+q*.14);o.scale.set(3+q*.7,3+q*.7,1);o.material.opacity=.5*(1-q/7);});}
 if(resonance){let active=L.INTERACTIONS.find(i=>markers.get(i.id)?.active),x=active?.id==='assaut'&&player?player.x:5,z=active?.id==='assaut'&&player?player.z:-44,y=active?.id==='assaut'&&player?player.elevation:16;shieldDome.position.set(x,y,z);shieldDome.material.opacity=.12+.05*Math.sin(t*3);orbA.position.set(x+Math.cos(t*1.8)*1.6,y+2.25,z+Math.sin(t*1.8)*1.6);orbB.position.set(x-Math.cos(t*1.8)*1.6,y+2.25,z-Math.sin(t*1.8)*1.6);civil.forEach((o,i)=>o.position.set(x-1.8+i*1.5,y,z-2.5));}
 if(rain&&player){for(let i=0;i<rain.count;i++){const x=player.x+((i*7.919)%30)-15,z=player.z+((i*4.311)%30)-15,y=player.elevation+((i*1.137-t*13)%16+16)%16;tmp.position.set(x,y,z);tmp.rotation.set(.18,0,-.12);tmp.scale.set(1,1,1);tmp.updateMatrix();rain.setMatrixAt(i,tmp.matrix);}rain.instanceMatrix.needsUpdate=true;}
 partner.update(t,dt,camera,{pulse:resonance?1:0});
 },stats:()=>({revision:'m12-art-v3',batchCount,instances:total,deckCells:cells.length,localLights:lightPool.length,generators:gens.size,waterfalls:falls.length,secondHero:partner.hero,partner:partner.stats(),resonance}),dispose(){partner.dispose();root.traverse(o=>{if(o.isMesh){o.geometry?.dispose();o.material?.dispose();}});textures.forEach(t=>t.dispose());root.removeFromParent();sun.removeFromParent();}};
}
