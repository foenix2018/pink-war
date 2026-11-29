import {buildDetailedProps} from './functional-props.js?v=physical-v2';
import {createHeroPartnerActor} from './hero-partner-actor.js';
import * as L from './m14-layout.js';
// AEGIS nocturnal siege — authored mobile art kit, instanced solids and texture atlases.
export function createM14Art(T,scene,{quality='normal',webgpu=false,characterId='ghju',mobile=false}={}){
 const low=quality==='low',compact=low||(mobile&&quality!=='high'),root=new T.Group();root.name='M14 — Tour de convergence';scene.add(root);
 scene.background=new T.Color(0x20233c);scene.fog=new T.FogExp2(0x393747,.0026);
 const sun=new T.DirectionalLight(0x99b9e7,1.4);sun.position.set(-80,110,-75);scene.add(sun,new T.HemisphereLight(0x9bbde5,0x38332d,1.28));
 let seed=213;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mats={},geo={},batch=new Map(),textures=[],markers=new Map(),gens=new Map(),falls=[],fires=[],beacons=[],civil=[];let shieldDome=null,orbA=null,orbB=null,radio=null;
 // Tileable authored surface maps: independent albedo, roughness and tangent-space normal.
 const surfaceSets={};
 function surface(kind){const N=compact?512:1024,H=new Float32Array(N*N),R=new Float32Array(N*N),base=new Float32Array(N*N),pi=Math.PI*2;
  const sample=(x,y)=>H[((y+N)%N)*N+(x+N)%N];const hash=(x,y,k)=>{let n=Math.imul(x+37*k,374761393)+Math.imul(y+71*k,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};const noise=(u,v,f,k)=>{const x=u*f,y=v*f,a=Math.floor(x),b=Math.floor(y),dx=x-a,dy=y-b,tx=dx*dx*(3-2*dx),ty=dy*dy*(3-2*dy),h=(i,j)=>hash((i%f+f)%f,(j%f+f)%f,k);return (h(a,b)*(1-tx)+h(a+1,b)*tx)*(1-ty)+(h(a,b+1)*(1-tx)+h(a+1,b+1)*tx)*ty;};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,u=x/N,v=y/N,grain=rnd()-.5,stain=Math.sin(pi*(u*3+v))*Math.cos(pi*(v*2-u)),mottle=Math.sin(pi*(u*9+v*5))*Math.sin(pi*(v*7-u*2)),wet=Math.max(0,stain*.7+mottle*.3-.12);
   let h=grain*.18+mottle*.13+stain*.1,c=150+grain*26+mottle*17+stain*21,rough=.8;
   if(kind==='road'){h=grain*.34+mottle*.13;c=92+grain*38+mottle*10-stain*12;rough=.78-wet*.44;}
   if(kind==='steel'){h=grain*.08+Math.sin(pi*u*55)*.037;c=174+grain*14+Math.sin(pi*u*55)*7+stain*15;rough=.55-wet*.2;}
   if(kind==='concrete'){const seam=Math.min(u,1-u,v,1-v)<.007?1:0;const crack=Math.abs(Math.sin(pi*(u*2+v*.98))+.16*Math.sin(pi*v*13))<.017&&stain>.12?1:0;h-=seam*.3+crack*.15;c-=seam*24+crack*24;rough=.86-wet*.22;}
   if(kind==='grate'){const gx=Math.min((u*8)%1,1-(u*8)%1),gy=Math.min((v*8)%1,1-(v*8)%1),rib=(gx<.095||gy<.095);h=rib?.34:-.28;c=rib?178:53;rough=rib?.54:.85;}
   if(kind==='rock'){h=grain*.25+mottle*.35+stain*.28;c=115+grain*25+mottle*26+stain*24;rough=.92-wet*.22;}
   const macro=noise(u,v,4,5),med=noise(u,v,16,7),fine=noise(u,v,64,9),micro=noise(u,v,128,11),run=noise(u,(v*.25)%1,32,13);
   if(kind==='concrete'){const pits=fine>.78?.24:0,streak=Math.max(0,run-.55)*2;c=122+(macro-.5)*66+(med-.5)*40+(fine-.5)*28-streak*43-pits*70;h=(med-.5)*.33+(micro-.5)*.24-pits;rough=.87-streak*.22;const seam=Math.min(u,1-u,v,1-v)<.006;if(seam){c*=.48;h-=.27;}}
   if(kind==='steel'){const panel=Math.min(u,1-u,v,1-v)<.012,brushing=Math.sin(u*N*.63)*.023,oxidation=Math.max(0,macro+med*.35-.82);c=145+(macro-.5)*45+(med-.5)*19+brushing*180-oxidation*130;h=(fine-.5)*.08+brushing-(panel?.13:0);rough=.38+oxidation*.64+(fine-.5)*.08;if(panel)c*=.45;}
   if(kind==='road'){const aggregate=Math.pow(fine,2),puddle=macro>.65&&med>.4;c=66+aggregate*68+(micro-.5)*26+(med-.5)*36-(puddle?20:0);h=(fine-.5)*.42+(micro-.5)*.26;rough=puddle?.19:.83;}
   if(kind==='rock'){const layers=Math.sin((v+med*.13)*Math.PI*18),cleft=Math.max(0,.25-med)*1.6;c=83+(macro-.5)*90+(fine-.5)*50+layers*18-cleft*55;h=(macro-.5)*.7+(med-.5)*.5+layers*.20+(micro-.5)*.17;rough=.9-cleft*.25;}
   H[i]=h;R[i]=Math.max(.12,Math.min(.98,rough));base[i]=Math.max(22,Math.min(225,kind==='grate'?c:(c*.76+({road:85,concrete:124,steel:145,rock:99}[kind]||130)*.24)));
  }
  function map(mode){const c=document.createElement('canvas');c.width=c.height=N;const ctx=c.getContext('2d'),im=ctx.createImageData(N,N);
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,k=i*4;let red,green,blue;if(mode==='normal'){const dx=(sample(x+1,y)-sample(x-1,y))*.9,dy=(sample(x,y+1)-sample(x,y-1))*.9,len=Math.hypot(dx,dy,1);red=128-dx/len*127;green=128+dy/len*127;blue=128+127/len;}else if(mode==='rough'){red=green=blue=R[i]*255;}else{red=base[i];green=base[i]*(kind==='rock'?.99:1);blue=base[i]*(kind==='steel'?1.055:1.02);}im.data[k]=red;im.data[k+1]=green;im.data[k+2]=blue;im.data[k+3]=255;}ctx.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=compact?2:4;if(mode==='color')t.colorSpace=T.SRGBColorSpace;textures.push(t);return t;}
  return surfaceSets[kind]={map:map('color'),normalMap:map('normal'),roughnessMap:map('rough')};
 }
 const concrete=surface('concrete'),steel=surface('steel'),asphalt=surface('road'),rock=surface('rock'),grate=surface('grate');
 function mat(n,c,r=.75,m=.1,t=null){return mats[n]=new T.MeshStandardMaterial({color:c,roughness:t?1:r,metalness:m,...(t||{}),normalScale:new T.Vector2(m>.45?.42:n==='rock'?.72:.58,m>.45?.42:n==='rock'?.72:.58)});}
 mat('concrete',0xb1b8c4,.83,.04,concrete);mat('rock',0x66717e,.98,.02,rock);mat('steel',0xaab9ca,.42,.67,steel);mat('dark',0x536272,.66,.3,steel);mat('road',0xadb3be,.58,.13,asphalt);mat('grate',0x99a9ba,.65,.65,grate);mat('rust',0x835542,.84,.2,steel);mat('gold',0xc49a4e,.49,.45);mat('white',0xd2d9e1,.64);mat('paint',0xb1c6d2,.62,.05);mat('fabric',0xaaa99c,.9);mat('leaf',0x2c493e,.94);mat('leaf2',0x203e34,.95);mat('rubber',0x191c23,.9);mat('glass',0x33687e,.18,.3);mat('water',0x265575,.22,.32);mat('ceramic',0xd4e3e7,.32,.05);mat('redPaint',0x7d2539,.54,.48,steel);mat('yellowPaint',0xd7a23e,.52,.30,steel);mat('copper',0x89694a,.38,.78,steel);mat('polymer',0x293d4b,.75,.07);mat('puddle',0x435365,.18,.35);
 for(const [n,c] of [['pink',0xff278c],['blue',0x50cfff],['red',0xff423e],['warm',0xffb56a],['green',0x74ffb7],['violet',0xb880ff]])mats[n]=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.65,roughness:.24,metalness:0,toneMapped:false});
 geo.box=new T.BoxGeometry(1,1,1);geo.cyl=new T.CylinderGeometry(1,1,1,12);geo.rock=new T.IcosahedronGeometry(1,compact?1:2);{const p=geo.rock.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.17*Math.sin(x*12.7+y*8.9+z*5.4)+.09*Math.cos(x*23.2-y*17.1+z*13.7);p.setXYZ(i,x*f,y*f,z*f);}geo.rock.computeVertexNormals();}geo.leaf=new T.IcosahedronGeometry(1,0);geo.needles=new T.ConeGeometry(1,1,7);geo.sphere=new T.SphereGeometry(1,12,8);
 const tmp=new T.Object3D();function push(g,m){const key=g+'|'+m+'|'+Math.floor(tmp.position.x/64)+'|'+Math.floor(tmp.position.z/64)+'|'+Math.floor(tmp.position.y/32);if(!batch.has(key))batch.set(key,[]);tmp.updateMatrix();batch.get(key).push(tmp.matrix.clone());}
 function inst(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);push(g,m);}
 const box=(x,y,z,w,h,d,m='steel',ry=0)=>{let g='box';if(['concrete','rock','road','grate','steel','dark'].includes(m)&&Math.max(w,h,d)>5){const bucket=n=>{const k=Math.max(1,Math.round(n/2.5));return k<=4?k:Math.round(k/3)*3;};const W=bucket(w),H=bucket(h),D=bucket(d);g='boxUV-'+W+'-'+H+'-'+D;if(!geo[g]){const b=new T.BoxGeometry(1,1,1),uv=b.attributes.uv;for(let i=0;i<uv.count;i++){const f=Math.floor(i/4),u=f<2?D:W,v=f<2?H:f<4?D:H;uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v);}geo[g]=b;}}inst(g,m,x,y,z,w,h,d,0,ry,0);};
 const cyl=(x,y,z,r,h,m='steel')=>inst('cyl',m,x,y,z,r,h,r);
 function beam(a,b,w=.12,m='steel',g='box'){let av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av);if(d.length()<.001)return;tmp.position.copy(av.add(bv).multiplyScalar(.5));tmp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());tmp.scale.set(w,d.length(),w);push(g,m);}
 function mesh(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o;}
 // Diegetic signs: distinct faction emblems, condensed readable labels, small technical metadata.

 // Actual signage: painted aluminium face, gasket, housing, fasteners and wall brackets.
 function sign(text,x,y,z,w=4,h=1,color='#a7e8ff',opts={}){const angle=opts.yaw||0,ord=opts.faction==='ordre'||/ORDRE/.test(text),a=Math.cos(angle),b=Math.sin(angle),place=(u,v,d)=>[x+u*a+d*b,y+v,z-u*b+d*a];
 const part=(u,v,d,ww,hh,dd,m)=>{const p=place(u,v,d);box(...p,ww,hh,dd,m,angle);};
 part(0,0,-.09,w+.12,h+.12,.16,'dark');part(0,0,-.015,w,h,.07,'steel');for(const q of [-1,1]){part(q*(w/2-.14),0,-.25,.13,h*.70,.35,'steel');for(const k of [-1,1]){const p=place(q*(w/2-.12),k*(h/2-.09),.045);beam(p,place(q*(w/2-.12),k*(h/2-.09),.08),.037,'steel','cyl');}}
 const c=document.createElement('canvas');c.width=compact?512:1024;c.height=Math.max(64,Math.round(c.width*h/w));const ctx=c.getContext('2d'),W=c.width,H=c.height;
 ctx.fillStyle=ord?'#232b32':'#d9e0e2';ctx.fillRect(0,0,W,H);ctx.strokeStyle=ord?'#9fa8ae':'#435a65';ctx.lineWidth=Math.max(2,H*.025);ctx.strokeRect(4,4,W-8,H-8);
 ctx.fillStyle=ord?'#e1e5e7':'#19364a';const cx=H*.48;ctx.beginPath();ctx.moveTo(cx,H*.18);ctx.lineTo(cx-H*.22,H*.70);ctx.lineTo(cx,H*.55);ctx.lineTo(cx+H*.22,H*.70);ctx.closePath();ctx.fill();
 const label=text.replace(/^\d+\s*·\s*/,'').toUpperCase(), left=H*.95;ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='600 '+Math.round(H*.38)+'px Arial';ctx.fillText(label,left,H*.42,W-left-H*.15);
 ctx.fillStyle=ord?'#aeb7bc':'#344f5e';ctx.font=Math.round(H*.15)+'px monospace';ctx.fillText(opts.sub||(ord?'ORDRE / ACCÈS RÉGLEMENTÉ':'AEGIS / SERVICE TECHNIQUE'),left,H*.77,W-left-H*.15);
 ctx.fillStyle='rgba(25,30,34,.12)';for(let j=0;j<35;j++){const xx=rnd()*W,yy=rnd()*H;ctx.fillRect(xx,yy,1+rnd()*4,1+rnd()*2);}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textures.push(t);const o=mesh(new T.PlaneGeometry(w-.06,h-.06),new T.MeshStandardMaterial({map:t,roughness:.72,metalness:.08,emissive:0xadb5bd,emissiveMap:t,emissiveIntensity:.16}),...place(0,0,.025));o.rotation.y=angle;o.name='Signalétique / '+label;return o;
 }

 const lightSources=[],lightPool=Array.from({length:compact?3:5},()=>{const l=new T.PointLight(0xffffff,0,20,2);root.add(l);return l;});function light(x,y,z,color,energy=18,range=18){const l={position:new T.Vector3(x,y,z),color,intensity:energy,distance:range};lightSources.push(l);return l;}let lastLight=-10;function updateLights(t,p){if(t-lastLight>.18||t<lastLight){lastLight=t;const x=p?.x??-103,y=(p?.elevation??4)+1.5,z=p?.z??76;const selected=lightSources.map(l=>({l,d:Math.hypot(l.position.x-x,l.position.y-y,l.position.z-z)})).filter(a=>a.d<a.l.distance+12).sort((a,b)=>a.d-b.d).slice(0,lightPool.length);lightPool.forEach((l,i)=>{const a=selected[i]?.l;l.userData.source=a||null;if(a){l.position.copy(a.position);l.color.setHex(a.color);l.distance=a.distance;}});}lightPool.forEach(l=>{l.intensity=l.userData.source?.intensity||0;});}
 function rail(a,b){const count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/2.6));for(let i=0;i<=count;i++){const p=a.map((v,j)=>v+(b[j]-v)*i/count);box(p[0],p[1]+.035,p[2],.23,.07,.23,'steel');beam(p,[p[0],p[1]+1.13,p[2]],.095,'steel');box(p[0],p[1]+1.15,p[2],.13,.07,.13,'gold');}for(const h of [.14,.58,1.11])beam([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],h===.14?.10:.075,h===1.11?'gold':'steel');}

 const Y=L.Y,pods=[],water=[],coreParts=[];
 // Physical neon tube, support profile, electrical endcaps and metal clips.
 function tube(a,b,col='pink'){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A).normalize();if(A.distanceTo(B)<.35)return;
 beam([a[0],a[1]-.15,a[2]],[b[0],b[1]-.15,b[2]],.13,'dark','cyl');beam(A.clone().addScaledVector(v,.12).toArray(),B.clone().addScaledVector(v,-.12).toArray(),.055,col,'cyl');
 for(const t of [0,.5,1]){const x=A.clone().lerp(B,t);beam(x.clone().addScaledVector(v,-.075).toArray(),x.clone().addScaledVector(v,.075).toArray(),.10,'steel','cyl');}const m=A.clone().lerp(B,.5);light(m.x,m.y,m.z,col==='blue'?0x49cfff:col==='warm'?0xffb56a:0xff278c,22,12);}
 function pipe(a,b,r=.3){beam(a,b,r,'steel','cyl');const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A).normalize();for(let k=0;k<A.distanceTo(B);k+=3){const p=A.clone().addScaledVector(v,k);beam(p.clone().addScaledVector(v,-.1).toArray(),p.clone().addScaledVector(v,.1).toArray(),r*1.2,'dark','cyl');}}

 // Vertical complex: every playable deck and ramp is built from authoritative layout.
 const glass=new T.MeshPhysicalMaterial({color:0x6eb9db,roughness:.19,metalness:.10,transparent:true,opacity:.30,depthWrite:false,side:T.DoubleSide});
 const ring=(x,y,z,r,t,m='steel',n=64)=>{const o=mesh(new T.TorusGeometry(r,t,6,n),mats[m],x,y,z);o.rotation.x=Math.PI/2;return o;};
 function deck(f){const {x,z,w,d,height:y}=f;const grounded=L.GROUNDED.includes(f.id)||L.TERRACES.some(t=>t.id===f.id);box(x,y-.42,z,w,.84,d,L.TERRACES.some(t=>t.id===f.id)?'rock':'road');
  // Chamfered understructure creates the rounded architectural silhouette without phantom floor.
  const radius=Math.min(w,d)*.49;if(!grounded&&w>25&&d>25){const skirt=mesh(new T.CylinderGeometry(radius,radius*.83,7,24),mats.dark,x,y-4.1,z);skirt.scale.x=w/(2*radius);skirt.scale.z=d/(2*radius);for(let i=0;i<20;i++){const a=i*Math.PI/10,xx=x+Math.cos(a)*w*.46,zz=z+Math.sin(a)*d*.46;box(xx,y-2.4,zz,.7,3.3,.7,'steel');box(xx,y-1.4,zz,.48,.3,.48,'warm');}}
  for(const q of [-1,1]){box(x+q*(w/2-.2),y-.65,z,.38,.40,d,'steel');box(x,y-.65,z+q*(d/2-.2),w,.40,.38,'steel');if(!grounded&&f.id!=='core'){for(const k of [-1,1]){const xx=x+q*w*.34,zz=z+k*d*.34;const base=-55;box(xx,(base+y-7)/2,zz,2.6,y-7-base,2.6,'dark');box(xx,y-8,zz,4.2,1.1,4.2,'steel');}}}
  if(!grounded&&w>25&&d>25)sign(f.label.toUpperCase(),x,y-2.4,z+d/2+.10,Math.min(w*.55,14),1.45,'#fbb7df',{faction:'ordre',sub:'CONVERGENCE // SECTEUR '+f.id.toUpperCase()});
 }
 for(const f of L.DECKS)deck(f);
 for(const r of L.RAMPS){const w=r.x2-r.x1,d=r.z2-r.z1,x=(r.x1+r.x2)/2,z=(r.z1+r.z2)/2,mid=(r.y0+r.y1)/2,g=new T.BoxGeometry(w,.8,d,1,1,Math.ceil(d/3)),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+L.rampHeight(r,x+p.getX(i),z+p.getZ(i))-mid);g.computeVertexNormals();mesh(g,mats.grate,x,mid-.4,z);for(let j=0;j<d;j+=5){const zz=r.z1+j,yy=L.rampHeight(r,x,zz),base=L.terrainHeight(x,zz);if(yy-base>2){box(x,(yy+base)/2-.5,zz,1.4,yy-base-1,1.4,'dark');box(x,yy-1.0,zz,w,.4,.65,'steel');}}}
 for(const r of [...L.UPPER_RAILS,...L.SLOPE_RAILS]){rail([r.x,r.y0,r.z],[r.b,r.y1,r.d]);if(r.y0>=55&&r.y1>=55)beam([r.x,r.y0-.48,r.z],[r.b,r.y1-.48,r.d],.055,'pink','cyl');}
 // Glass-walled offices, labs and data galleries. Doorways remain open.

 // Roof geometry uses continuous cross-sections, never stacked rectangular slabs.
 // Envelope begins at the existing wall head. Ground routes and wall openings stay unchanged.
 function shapedRoof(r,style,finish='dark',accent='blue'){
  const W=r.w/2+.23,D=r.d/2+.23,y=r.height+r.h+.06;
  const rise=Math.min(4.5,Math.max(1.25,r.w*.10));
  const profiles={
   saw:[[-1,0],[-.70,.62],[-.64,.08],[-.34,.68],[-.28,.08],[.02,.68],[.08,.08],[.38,.68],[.44,.08],[.74,.68],[.80,.08],[1,0]],
   vault:[[-1,0],[-.92,.38],[-.72,.70],[-.44,.90],[0,1],[.44,.90],[.72,.70],[.92,.38],[1,0]],
   bunker:[[-1,0],[-.76,.55],[-.55,.70],[.55,.70],[.76,.55],[1,0]],
   gable:[[-1,0],[0,1],[1,0]],
   facet:[[-1,0],[-.83,.38],[-.5,.78],[0,1],[.5,.78],[.83,.38],[1,0]],
   shed:[[-1,0],[-.80,.28],[.68,.68],[1,0]]
  };
  const P=profiles[style]||profiles.gable;
  // Two-sided finite skin, with a distinct underside and actual end caps.
  function panel(a,b,c,d,material,name){
   const g=new T.BufferGeometry(),v=[...a,...b,...c,...d];g.setAttribute('position',new T.Float32BufferAttribute(v,3));
   const u=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/3, vv=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2])/3;
   g.setAttribute('uv',new T.Float32BufferAttribute([0,0,u,0,u,vv,0,vv],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
   const o=mesh(g,material,0,0,0);o.name=name;return o;
  }
  const top=P.map(([u,v])=>[r.x+u*W,y+v*rise]);
  const roofMat=mats[finish].clone(),insideMat=mats.steel.clone();roofMat.side=T.DoubleSide;insideMat.side=T.DoubleSide;
  for(let i=0;i<top.length-1;i++){
   const [x1,y1]=top[i],[x2,y2]=top[i+1],glazed=style==='saw'&&i%2===1&&i<top.length-2;
   const A=[x1,y1,r.z-D],B=[x1,y1,r.z+D],C=[x2,y2,r.z+D],E=[x2,y2,r.z-D];
   panel(A,B,C,E,glazed?glass:roofMat,r.id+' / toiture '+style);
   if(!glazed)panel([x2,y2-.16,r.z-D],[x2,y2-.16,r.z+D],[x1,y1-.16,r.z+D],[x1,y1-.16,r.z-D],insideMat,r.id+' / sous-face');
   for(const q of [-1,1])panel([x1,y-.04,r.z+q*D],[x2,y-.04,r.z+q*D],[x2,y2,r.z+q*D],[x1,y1,r.z+q*D],q<0?roofMat:roofMat,r.id+' / pignon');
   // Longitudinal seams and transverse ribs follow the actual curved/sloped profile.
   beam([x1,y1+.045,r.z-D],[x1,y1+.045,r.z+D],.14,'steel');
   for(let z=r.z-D;z<=r.z+D+.01;z+=Math.max(3.0,2*D/8)){
    beam([x1,y1+.035,z],[x2,y2+.035,z],.13,'steel');
   }
  }
  // Gutter tubes, fascia, and protected physical lights at the eaves.
  for(const q of [-1,1]){
   beam([r.x+q*W,y-.08,r.z-D],[r.x+q*W,y-.08,r.z+D],.18,'steel','cyl');
   for(let z=r.z-D+2;z<r.z+D;z+=8){box(r.x+q*(W-.12),y-.30,z,.26,.16,.44,'dark');tube([r.x+q*(W-.24),y-.48,z-.72],[r.x+q*(W-.24),y-.48,z+.72],accent);}
  }
 }

 for(const r of L.ROOMS){const y=r.height;shapedRoof(r,["facet","bunker","vault"][L.ROOMS.indexOf(r)%3],'dark','pink');for(let k=-r.w/2+2;k<r.w/2;k+=5)box(r.x+k,y+r.h-.24,r.z,.23,.35,r.d,'steel');for(const q of [-1,1]){tube([r.x-r.w/2+1,y+r.h-.65,r.z+q*(r.d/2-1)],[r.x+r.w/2-1,y+r.h-.65,r.z+q*(r.d/2-1)],r.id==='lab'?'blue':'warm');}sign(r.label.toUpperCase(),r.x,y+r.h+.9,r.z+r.d/2+.30,Math.min(r.w-3,20),1.6,'#9ee9ff',{faction:'ordre'});}
 // Purpose-built wall bays: load-bearing lower sections, panel seams, vents and framed windows.
 // All fittings are within original wall footprints; no doorway has been resized.
 for(const p of L.WALLS){const {x,z,y,w,d,h}=p,wide=w>d,len=wide?w:d,thick=Math.min(w,d),n=Math.max(1,Math.ceil(len/3.4)),step=len/n;
 const palette=["dark","steel","pink"],span=(u,v,t,ww,hh,dd,m)=>box(x+(wide?u:t),y+v,z+(wide?t:u),wide?ww:dd,hh,wide?dd:ww,m);
 const room=L.ROOMS.find(r=>p.id.startsWith(r.id+'-')||p.id.startsWith('wall-'+r.id.replace('sector-','')+'-'));
 const label=(room?.label||'').toLowerCase(),lab=/recherche|pink|médic|mémoire|janus|neuron|laboratoire/.test(label),opaque=/sécurité|fret|ancrage|noyau|effacement|insurg|relai|maintenance/.test(label);
 const foot=Math.min(1.25,h*.23),top=Math.min(.65,h*.13);
 span(0,foot/2,0,len,foot,thick,palette[0]);span(0,h-top/2,0,len,top,thick,'steel');
 for(let i=0;i<n;i++){const u=-len/2+(i+.5)*step,window=lab&&!opaque&&i%3!==0,bodyH=h-foot-top;
 if(window){const o=mesh(new T.BoxGeometry(wide?step-.18:thick*.22,bodyH,wide?thick*.22:step-.18),glass,x+(wide?u:0),y+foot+bodyH/2,z+(wide?0:u));o.name=p.id+' / vitrage blindé';span(u,foot+bodyH*.45,0,step-.12,.09,thick,'steel');}
 else{span(u,foot+bodyH/2,0,step-.08,bodyH,thick*.58,palette[0]);
 for(const q of [-1,1]){span(u,foot+bodyH*.49,q*thick*.39,step-.25,bodyH*.92,thick*.15,palette[0]);span(u,foot+bodyH*.78,q*thick*.46,step-.30,.20,thick*.08,palette[1]);
 if(i%3===0){span(u,foot+bodyH*.62,q*thick*.46,step*.59,.65,thick*.08,'dark');for(let k=0;k<5;k++)span(u,foot+bodyH*.62-.24+k*.12,q*thick*.49,step*.51,.035,thick*.02,'steel');}
 else if(i%3===1){span(u,foot+bodyH*.45,q*thick*.46,step*.59,bodyH*.38,thick*.08,palette[1]);span(u+step*.20,foot+bodyH*.45,q*thick*.49,.05,.23,thick*.02,'steel');}
 else{span(u,foot+.14,q*thick*.46,step*.70,.13,thick*.08,'rust');}}
 }
 span(u-step/2+.09,h/2,0,.18,h,thick,'steel');if(i%3===1){for(const q of [-1,1]){span(u-step*.31,h*.67,q*thick*.42,.20,.88,thick*.16,'dark');span(u-step*.31,h*.67,q*thick*.49,.085,.68,thick*.02,palette[2]);}}
 if(!compact)for(const q of [-1,1])for(const v of [foot+.08,h-top-.08])span(u-step*.34,v,q*thick*.49,.065,.065,thick*.02,'steel');
 }span(len/2-.09,h/2,0,.18,h,thick,'steel');
 }
 // Recognisable geometric models fitted to the original collision boxes, instanced by shape and material.
 const physicalProps=buildDetailedProps(T,root,L.PROPS,{M:{...mats,glass},low,compact,chapter:14});
 // Detailed industrial families with bounded dimensions and physical subcomponents.
 geo.chamfer=new T.BoxGeometry(1,1,1,4,4,4);{const p=geo.chamfer.attributes.position;for(let i=0;i<p.count;i++){const v=new T.Vector3(p.getX(i),p.getY(i),p.getZ(i)),c=v.clone().clampScalar(-.42,.42),a=v.sub(c).normalize().multiplyScalar(.08).add(c);p.setXYZ(i,a.x,a.y,a.z);}geo.chamfer.computeVertexNormals();}
 const rounded=(x,y,z,w,h,d,m)=>inst('chamfer',m,x,y,z,w,h,d);
 for(const p of L.EQUIPMENT){const {x,y,z,w,d,h,material:k}=p;const B=(a,b,c,ww,hh,dd,m='steel')=>rounded(x+a,y+b,z+c,ww,hh,dd,m);
  const C=(a,b,c,r,hh,m='steel')=>cyl(x+a,y+b,z+c,r,hh,m);for(const q of [-1,1])for(const v of [-1,1])B(q*w*.36,.12,v*d*.34,.30,.24,.34,'rubber');
  if(k==='coolant'){C(0,1.1,0,.95,1.9,'steel');C(0,.24,0,1.03,.25,'dark');C(0,2.06,0,1.03,.18,'dark');C(0,2.3,0,.27,.30,'steel');for(const q of [-1,1]){C(q*1.28,1.0,0,.19,1.65,'copper');B(q*1.28,1.95,0,.44,.16,.38,'steel');}B(0,1.1,1.0,.85,.43,.10,'dark');B(0,1.1,1.07,.71,.32,.035,'blue');}
  else if(k==='generator'||k==='transformer'){B(0,.82,0,3.05,1.35,2.4,'dark');B(0,1.6,0,2.8,.30,2.2,'steel');for(let i=0;i<9;i++){B(-1.2+i*.30,.85,1.23,.12,1.12,.11,'steel');}for(const q of [-1,1]){C(q*.82,1.97,0,.20,.60,'ceramic');for(let i=0;i<5;i++)C(q*.82,1.74+i*.11,0,.28,.06,'ceramic');C(q*.82,2.27,0,.08,.16,'copper');}B(0,.72,1.29,.61,.34,.07,'yellowPaint');}
  else if(k==='antenna'){C(0,.26,0,1.0,.36,'dark');C(0,1.0,0,.20,1.65,'steel');const dish=mesh(new T.SphereGeometry(1.05,24,12,0,Math.PI*2,0,Math.PI*.36),mats.steel,x,y+1.65,z);dish.rotation.x=Math.PI*.26;dish.scale.set(1, .50,1);for(const q of [-1,1])beam([x+q*.71,y+1.82,z],[x,y+2.28,z+.32],.07,'steel','cyl');B(0,2.27,.32,.24,.24,.29,'dark');}
  else if(k==='barrier'){B(0,.18,0,3.1,.3,1.9,'concrete');for(const q of [-1,1]){B(q*1.22,.81,0,.44,1.22,.46,'steel');B(q*1.22,1.48,0,.31,.12,.31,'warm');}for(let i=0;i<5;i++)B(-1.1+i*.55,.76,0,.50,.24,.16,i%2?'dark':'yellowPaint');}
  else if(k==='utility'){B(0,1.05,0,2.7,1.85,1.65,'dark');B(0,1.06,.84,2.45,1.63,.08,'steel');B(0,1.1,.90,.035,1.60,.04,'dark');for(const q of [-1,1]){B(q*.18,1.05,.95,.06,.25,.05,'rubber');for(let i=0;i<6;i++)B(q*.68,.54+i*.085,.91,.68,.035,.035,'dark');}}
  else{B(0,.83,0,3.05,1.4,2.35,'dark');for(const q of [-1,1]){B(q*1.30,.82,0,.17,1.5,2.4,'steel');B(0,1.29,q*1.19,2.95,.13,.055,'yellowPaint');for(let j=0;j<6;j++)B(-1.1+j*.44,.80,q*1.20,.075,.86,.065,'steel');}B(0,1.53,0,3.05,.16,2.35,'steel');}
 }

 // Central monumental tower. The huge central core, ribs, technical panels and illuminated rings are modelled, not painted.
 const sx=35,sz=-83;
 const spire=mesh(new T.CylinderGeometry(9.5,13,192,24),mats.dark,sx,66,sz);spire.name='Tour centrale ORDRE';spire.scale.z=.92;
 for(let i=0;i<16;i++){const a=i*Math.PI/8,dx=Math.cos(a),dz=Math.sin(a);beam([sx+dx*12,-29,sz+dz*11],[sx+dx*9.5,161,sz+dz*8.8],.72,'steel');for(let y=-10;y<155;y+=9){const rr=12-(y+30)/192*2.5;box(sx+dx*rr,y,sz+dz*rr*.92,.65,1.5,.65,'warm');}if(i%2===0)beam([sx+dx*12.2,-27,sz+dz*11.1],[sx+dx*9.8,159,sz+dz*9],.19,'pink','cyl');}
 const rings=[];for(const [yy,rr] of [[28,17],[73,22],[117,29],[151,41],[160,62]]){ring(sx,yy,sz,rr,.32,'steel');const g=ring(sx,yy+.42,sz,rr,.14,'pink');rings.push(g);for(let j=0;j<24;j++){const a=j*Math.PI/12;box(sx+rr*Math.cos(a),yy,sz+rr*Math.sin(a),.45,.55,.45,'steel');}}
 sign('ORDRE',sx,64,sz+13.3,18,7,'#ff347f',{faction:'ordre',sub:'TOUR DE CONVERGENCE'});
 // Central lift cabin: two open landings and an animated cage between them.
 const lift=new T.Group();lift.name='Ascenseur central / cage';lift.position.set(35,44,-125);root.add(lift);
 for(const q of [-1,1])for(const k of [-1,1]){box(35+q*12,56,-125+k*10,.7,31,.7,'steel');const o=new T.Mesh(geo.box,mats.steel);o.position.set(q*4,2.5,k*4);o.scale.set(.12,5,.12);lift.add(o);}
 const lp=new T.Mesh(new T.BoxGeometry(8,.3,8),mats.grate);lp.position.y=-.15;lift.add(lp);const lc=new T.Mesh(new T.BoxGeometry(8,.22,8),mats.dark);lc.position.y=5;lift.add(lc);sign('ASCENSEUR CENTRAL',35,49,-135,9,1.3,'#90deff',{faction:'ordre'});sign('PALIER 05',35,73,-135,9,1.3,'#90deff',{faction:'ordre'});
 // Brain chamber / holographic core, segmented gantry and cooling circuits.
 const bx=105,bz=-134,by=68;box(bx,by+.4,bz,11,.8,8,'dark');ring(bx,by+1.1,bz,3.3,.25,'steel');
 const brain=new T.Group();brain.position.set(bx,by+4.8,bz);root.add(brain);const bm=new T.MeshBasicMaterial({color:0xff49a9,wireframe:true,toneMapped:false});for(const q of [-1,1]){let o=new T.Mesh(new T.IcosahedronGeometry(2.0,2),bm);o.position.x=q*1.05;o.scale.set(.82,1,1.18);brain.add(o);}for(let j=0;j<4;j++){const a=j*Math.PI/4,o=new T.Mesh(new T.TorusGeometry(3.1,.05,6,48),mats.pink);o.rotation.set(a,a*.6,0);brain.add(o);}
 for(let j=0;j<=12;j++){const a=j*Math.PI/12;for(const q of [-1,1]){const b=(j+1)*Math.PI/12;if(j<12)beam([bx+5*Math.cos(a),by+1+8*Math.sin(a),bz+q*3.8],[bx+5*Math.cos(b),by+1+8*Math.sin(b),bz+q*3.8],.23,'steel');if(j%3===0)beam([bx+5*Math.cos(a),by+1+8*Math.sin(a),bz-3.8],[bx+5*Math.cos(a),by+1+8*Math.sin(a),bz+3.8],.16,'steel');}}
 light(bx,by+5,bz,0xff288f,35,15);
 // AEGIS landing pad and engineered VTOL with distinct fuselage, wings, rotors and skid assemblies.
 ring(105,8.065,120,15,.12,'warm');ring(105,8.07,120,12,.065,'white');for(const q of [-1,1])box(105+q*2,8.03,120,.35,.05,4,'white');box(105,8.03,120,4,.05,.35,'white');
 const ax=117,az=132;const hull=(pts,y,depth,m)=>{const sh=new T.Shape();pts.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));sh.closePath();const o=mesh(new T.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:.09,bevelSize:.12,bevelSegments:2}),mats[m],ax,y,az);o.rotation.x=-Math.PI/2;};
 hull([[-1.5,-4],[-2,1],[-1,4],[1,4],[2,1],[1.5,-4]],8.8,1.2,'dark');inst('sphere','glass',ax,10.1,az+1.9,1.25,.55,1.55);
 for(const q of [-1,1]){hull([[q*1,-2],[q*6,-2.5],[q*6,0],[q*2,2]],9.1,.30,'steel');cyl(ax+q*4.8,9.55,az-.5,1.22,.65,'dark');cyl(ax+q*4.8,9.91,az-.5,.96,.12,'steel');for(let j=0;j<6;j++){const a=j*Math.PI/3;box(ax+q*4.8+Math.cos(a)*.48,10.01,az-.5+Math.sin(a)*.48,.15,.06,.64,'dark',a);}beam([ax+q*1.1,9,az-2],[ax+q*1.45,8.15,az-2],.18);box(ax+q*1.45,8.10,az,.28,.2,4.8,'rubber');}
 sign('AEGIS / EXTRACTION',105,5.5,145.2,22,3,'#9edcff');
 // Mountain silhouettes and atmospheric sunset: soft haze rather than overtexturing.
 const skyCanvas=document.createElement('canvas');skyCanvas.width=1024;skyCanvas.height=512;const sc=skyCanvas.getContext('2d'),grad=sc.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#11192f');grad.addColorStop(.42,'#29334d');grad.addColorStop(.62,'#76506c');grad.addColorStop(.75,'#ce805e');grad.addColorStop(1,'#343348');sc.fillStyle=grad;sc.fillRect(0,0,1024,512);const skyTex=new T.CanvasTexture(skyCanvas);skyTex.colorSpace=T.SRGBColorSpace;textures.push(skyTex);const sky=mesh(new T.SphereGeometry(800,32,16),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false,depthWrite:false}),0,30,0);

 // Ground is a contiguous sculpted mesh with mesa plateaux directly beneath registered walking surfaces.
 const terrain=new T.PlaneGeometry(680,650,compact?160:220,compact?155:210);terrain.rotateX(-Math.PI/2);const pp=terrain.attributes.position,uv=terrain.attributes.uv;
 for(let i=0;i<pp.count;i++){const x=pp.getX(i),z=pp.getZ(i),dist=Math.hypot(x/1.15,z),edge=Math.max(0,dist-210),mount=Math.min(115,edge*.72)*(.66+.34*Math.sin(x*.027+Math.cos(z*.04)));pp.setY(i,L.terrainHeight(x,z)+mount);uv.setXY(i,(x+340)/8,(z+325)/8);}
 terrain.computeVertexNormals();const ground=mesh(terrain,mats.rock,0,0,0);ground.name='Massif / terrasses géologiques';
 // Retaining walls prevent apparent floating slab edges even with the coarse mobile terrain.
 for(const f of [...L.FLOORS.filter(v=>L.GROUNDED.includes(v.id)),...L.TERRACES]){const {x,z,w,d,height:y}=f;box(x,y-2.4,z,w-.12,3.5,d-.12,'concrete');for(const q of [-1,1]){for(let k=-w/2+3;k<w/2-2;k+=5){box(x+k,y-2.8,z+q*(d/2-.15),.38,3.0,.36,'concrete');}for(let k=-d/2+3;k<d/2-2;k+=5){box(x+q*(w/2-.15),y-2.8,z+k,.36,3,.38,'concrete');}}}
 // Planted rock cuts away from the navigable deck; grounded yards use real gravel paving.
 for(const f of L.TERRACES){for(let i=0;i<8;i++){const x=f.x+(rnd()-.5)*f.w,z=f.z+(rnd()-.5)*f.d;if(Math.abs(x-f.x)<4||Math.abs(z-f.z)<4)continue;box(x,f.height+.008,z,.38,.012,.28,'dark');}}

 const mistC=document.createElement('canvas');mistC.width=mistC.height=128;const mc=mistC.getContext('2d'),mg=mc.createRadialGradient(64,64,2,64,64,64);mg.addColorStop(0,'rgba(195,202,224,.58)');mg.addColorStop(1,'rgba(195,202,224,0)');mc.fillStyle=mg;mc.fillRect(0,0,128,128);const mt=new T.CanvasTexture(mistC);textures.push(mt);const mm=new T.SpriteMaterial({map:mt,transparent:true,opacity:.38,depthWrite:false});const mist=[];for(let j=0;j<(compact?18:32);j++){const o=new T.Sprite(mm),x=(rnd()-.5)*430,z=(rnd()-.5)*400,y=-22+rnd()*15;o.position.set(x,y,z);o.scale.set(80+rnd()*45,19+rnd()*10,1);root.add(o);mist.push({o,x,y,z});}
 // Distant surveillance drones; no collision with player path.
 const drones=[];for(let i=0;i<6;i++){const g=new T.Group(),o=new T.Mesh(new T.SphereGeometry(.7,12,8),mats.dark);o.scale.y=.45;g.add(o);for(const q of [-1,1]){const a=new T.Mesh(geo.box,mats.steel);a.scale.set(1.3,.1,.32);a.position.x=q;g.add(a);const b=new T.Mesh(geo.sphere,mats.red);b.scale.setScalar(.13);b.position.x=q*1.6;g.add(b);}root.add(g);drones.push(g);}
 for(const it of L.INTERACTIONS){const o=mesh(new T.TorusGeometry(.65,.055,6,24),new T.MeshBasicMaterial({color:0x3d586b,toneMapped:false}),it.x,it.y+.07,it.z);o.rotation.x=Math.PI/2;markers.set(it.id,{r:o,done:false,active:false});}
 let total=0;for(const [key,matrices] of batch){const [g,m]=key.split('|'),o=new T.InstancedMesh(geo[g],mats[m],matrices.length);matrices.forEach((v,i)=>o.setMatrixAt(i,v));o.instanceMatrix.needsUpdate=true;o.receiveShadow=true;o.castShadow=!compact;o.computeBoundingSphere();o.updateMatrix();o.matrixAutoUpdate=false;o.name=key;root.add(o);total+=matrices.length;}
 const partner=createHeroPartnerActor(T,scene,{characterId,low:compact,showcase:{x:-100,y:8,z:107}});let liftTarget=44;
 function markDone(id,val=true){const p=markers.get(id);if(p){p.done=val;p.r.material.color.setHex(val?0x74ffb7:p.active?0x50cfff:0x384c62);}if(id==='lift')liftTarget=val?68:44;}
 return {root,sun,partner,ready:partner.ready,build(){},setDoor(){},setLine(){},openPortal(){},adapt(){},markDone,setResonance(){},setAvailable(ids){for(const [id,p] of markers){p.active=ids.includes(id);markDone(id,p.done);}},update(t,dt,camera,player){updateLights(t,player);brain.rotation.y=t*.28;lift.position.y+=(liftTarget-lift.position.y)*Math.min(1,dt*.7);for(let i=0;i<drones.length;i++){const a=t*.14+i*Math.PI/3;drones[i].position.set(35+Math.cos(a)*72,80+i*3,-83+Math.sin(a)*63);drones[i].rotation.y=-a;}mist.forEach((m,i)=>m.o.position.set(m.x+Math.sin(t*.08+i)*9,m.y,m.z));for(const p of markers.values())p.r.scale.setScalar(p.active?1+.1*Math.sin(t*4):1);partner.update(t,dt,camera,{pulse:0});},stats:()=>({revision:'m14-art-v2',instances:total,batchCount:batch.size,physicalProps:physicalProps.objects,physicalPropDraws:physicalProps.drawCalls,colliders:L.buildCollisions().length,platforms:L.FLOORS.length,ramps:L.RAMPS.length,props:L.PROPS.length+L.EQUIPMENT.length,grounded:L.GROUNDED.length,terraces:L.TERRACES.length}),dispose(){partner.dispose();root.removeFromParent();sun.removeFromParent();}};
}
