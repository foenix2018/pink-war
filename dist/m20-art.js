import {dressScientific} from './scientific-props.js';
import {dressMechanical} from './mechanical-props.js';
import {dressServiceEquipment,dressServerRack} from './late-service-equipment.js';
import {coverGeometry,coverDetail,facadeTrim} from './late-chapter-architecture.js';
import {createObjectiveStation} from './physical-objectives.js';
import {createScenicDrone} from './functional-props.js';
import {createHeroPartnerActor} from './hero-partner-actor.js';
import * as L from './m20-layout.js?v=m20-v3';
// AEGIS nocturnal siege — authored mobile art kit, instanced solids and texture atlases.
export function createM20Art(T,scene,{quality='normal',webgpu=false,characterId='ghju',mobile=false}={}){
 const low=quality==='low',compact=low||(mobile&&quality!=='high'),root=new T.Group();root.name='M20 — La dernière veille';scene.add(root);
 scene.background=new T.Color(0x20283e);scene.fog=new T.FogExp2(0x354052,.0030);
 const sun=new T.DirectionalLight(0x99b9e7,1.4);sun.position.set(-80,110,-75);scene.add(sun,new T.HemisphereLight(0x9bbde5,0x51443d,1.05));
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
   // Keep fractures in the final physical maps (not the preliminary values overwritten above).
   if(kind==='concrete'){const vein=Math.abs(Math.sin(pi*(2*u+2*v+(med-.5)*.35))),fracture=Math.max(0,1-vein/.028)*Math.max(0,Math.min(1,(macro-.48)*4));const spall=Math.max(0,(fine-.82)*3)*Math.max(0,(med-.54)*2);h-=fracture*.28+spall*.16;c-=fracture*43+spall*36;rough+=fracture*.08;}
   H[i]=h;R[i]=Math.max(.12,Math.min(.98,rough));base[i]=Math.max(22,Math.min(225,kind==='grate'?c:(c*.76+({road:85,concrete:124,steel:145,rock:99}[kind]||130)*.24)));
  }
  function map(mode){const c=document.createElement('canvas');c.width=c.height=N;const ctx=c.getContext('2d'),im=ctx.createImageData(N,N);
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,k=i*4;let red,green,blue;if(mode==='normal'){const dx=(sample(x+1,y)-sample(x-1,y))*.9,dy=(sample(x,y+1)-sample(x,y-1))*.9,len=Math.hypot(dx,dy,1);red=128-dx/len*127;green=128+dy/len*127;blue=128+127/len;}else if(mode==='rough'){red=green=blue=R[i]*255;}else{red=base[i];green=base[i]*(kind==='rock'?.99:1);blue=base[i]*(kind==='steel'?1.055:1.02);}im.data[k]=red;im.data[k+1]=green;im.data[k+2]=blue;im.data[k+3]=255;}ctx.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=compact?2:4;if(mode==='color')t.colorSpace=T.SRGBColorSpace;textures.push(t);return t;}
  return surfaceSets[kind]={map:map('color'),normalMap:map('normal'),roughnessMap:map('rough')};
 }
 const concrete=surface('concrete'),steel=surface('steel'),asphalt=surface('road'),rock=surface('rock'),grate=surface('grate');
 function mat(n,c,r=.75,m=.1,t=null){return mats[n]=new T.MeshStandardMaterial({color:c,roughness:t?1:r,metalness:m,...(t||{}),normalScale:new T.Vector2(m>.45?.42:n==='rock'?.72:.58,m>.45?.42:n==='rock'?.72:.58)});}
 mat('concrete',0xb1b8c4,.83,.04,concrete);mat('rock',0x66717e,.98,.02,rock);mat('steel',0xaab9ca,.42,.67,steel);mat('dark',0x536272,.66,.3,steel);mat('road',0xadb3be,.58,.13,asphalt);mat('grate',0x99a9ba,.65,.65,grate);mat('rust',0x835542,.84,.2,steel);mat('gold',0xc49a4e,.49,.45);mat('white',0xd2d9e1,.64);mat('paint',0xb1c6d2,.62,.05);mat('fabric',0xaaa99c,.9);mat('leaf',0x2c493e,.94);mat('leaf2',0x203e34,.95);mat('rubber',0x191c23,.9);mat('glass',0x33687e,.18,.3);mat('water',0x265575,.22,.32);mat('ceramic',0xd4e3e7,.32,.05);mat('redPaint',0x7d2539,.54,.48,steel);mat('yellowPaint',0xd7a23e,.52,.30,steel);mat('copper',0x89694a,.38,.78,steel);mat('polymer',0x293d4b,.75,.07);mat('snow',0xd8e3ec,.93,0);mat('ice',0x8fb6d0,.24,.12);mat('puddle',0x435365,.18,.35);mat('bunker',0x777f86,.89,.06,concrete);mat('ivory',0xc5c9c4,.7,.11,steel);mat('aegis',0x586b60,.74,.22,steel);mat('pinkPanel',0x6e435d,.65,.38,steel);mat('bluePanel',0x426175,.6,.40,steel);mat('scorch',0x302d2d,.94,.03,concrete);mat('cable',0x23272d,.83,.05);mat('wood',0x6b503e,.88,.04);mat('blanket',0x566578,.97,0);mat('paper',0xcac2a8,.92,0);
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
 // All exterior walking surfaces are the mountain heightfield itself. No platform meshes.
 // Thin, flush interior floors only, with physical walls, equipment and overhead architecture.
 for(const r of L.ROOMS){const g=new T.PlaneGeometry(r.w,r.d),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r.w/3,uv.getY(i)*r.d/3);const o=mesh(g,mats.concrete,r.x,r.height+.018,r.z);o.rotation.x=-Math.PI/2;o.name=r.id+' / dalle intérieure affleurante';}
 // Individual architectural envelopes: opaque steel/concrete, medical glass only where appropriate.
 const palettes={1:['bunker','aegis','warm'],2:['dark','steel','blue'],3:['ivory','pinkPanel','pink'],4:['dark','bluePanel','blue'],5:['bunker','aegis','warm'],7:['dark','pinkPanel','pink']};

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
 const wallDecor=[];
 for(const r of L.ROOMS){const i=Number(r.id.split('-')[1]),y=r.height,p=palettes[i];const roof=i===3||i===7?'steel':'dark';
  shapedRoof(r,i===3||i===7?'vault':i===2?'saw':i===5?'gable':'bunker',roof,p[2]);
  for(let k=-14;k<=14;k+=7){box(r.x+k,y+r.h-.24,r.z,.24,.42,r.d-.4,'steel');for(const q of [-1,1]){box(r.x+k,y+r.h-.67,r.z+q*12.4,2.9,.21,.34,'dark');tube([r.x+k-1.18,y+r.h-.84,r.z+q*12.4],[r.x+k+1.18,y+r.h-.84,r.z+q*12.4],p[2]);}}
  sign(r.label.toUpperCase(),r.x,y+r.h+.95,r.z+r.d/2+.28,Math.min(13,r.w-3),1.12,'#d9e9f4',{faction:i===3||i===7?'ordre':'aegis',sub:['','LIAISON TECHNIQUE','ÉNERGIE / SECOURS','PINK / TRANSFERT','ARCHIVES / MÉMOIRES','AEGIS / ZONE CALME','','DERNIER PROTOCOLE'][i]});
 }
 // Keep all decorative geometry inside authoritative wall footprint. Leave doorway openings untouched.
 for(const w of L.WALLS){const {x,z,y,h}=w,wide=w.w>w.d,len=wide?w.w:w.d,sector=Number(w.id.split('-')[1]),p=palettes[sector]||palettes[1],n=Math.ceil(len/3.25),step=len/n,angle=wide?0:Math.PI/2;
  const B=(u,v,depth,ww,hh,dd,m)=>box(x+(wide?u:depth),y+v,z+(wide?depth:u),wide?ww:dd,hh,wide?dd:ww,m);
  B(0,.19,0,len,.38,.60,'concrete');B(0,h-.16,0,len,.32,.60,'steel');
  for(let j=0;j<n;j++){const u=-len/2+(j+.5)*step,window=(sector===3||sector===4||sector===7)&&j%3!==0;
    if(!window)B(u,h/2,0,step-.08,h-.7,.34,p[0]);
    if(window){const pane=mesh(new T.BoxGeometry(wide?step-.30:.16,h-2.7,wide?.16:step-.30),glass,x+(wide?u:0),y+(h+.4)/2,z+(wide?0:u));pane.name='Vitrage blindé / '+w.id;B(u,1.15,0,step-.12,1.8,.56,p[1]);B(u,h-.63,0,step-.12,.64,.56,p[1]);}
    else for(const q of [-1,1]){B(u,2.1,q*.22,step-.24,3.45,.11,p[0]);B(u,4.84,q*.22,step-.24,1.78,.11,p[1]);B(u,.79,q*.22,step-.18,.55,.12,'dark');B(u,3.93,q*.25,step-.18,.09,.07,'steel');
     if(j%3===0){B(u,2.3,q*.28,step*.65,1.1,.04,'dark');for(let k=0;k<7;k++)B(u,1.88+k*.14,q*.30,step*.59,.045,.025,'steel');}
     if(j%3===1){B(u,4.7,q*.28,step*.68,.83,.04,'dark');B(u,4.7,q*.30,step*.56,.63,.025,p[1]);B(u+step*.22,4.7,q*.31,.09,.42,.025,'steel');}
     if(j%3===2&&sector!==5){B(u,1.25,q*.28,step*.70,.72,.035,'scorch');}
    }
    B(u-step/2+.10,h/2,0,.20,h-.32,.60,'steel');for(const q of [-1,1])for(const v of [1.03,3.73,h-.43])B(u-step/2+.12,v,q*.287,.065,.065,.022,'dark');
    if(j===1){for(const q of [-1,1]){const xx=x+(wide?u:q*.308),zz=z+(wide?q*.308:u);const txt=sector===1?'NE PAS ISOLER':sector===2?'RELAIS / 48 V':sector===3?'PINK / ACCÈS RESTREINT':sector===4?'MÉMOIRES / COPIE LOCALE':sector===5?'SILENCE / ZONE DE VEILLE':'SÉPARATION / AUTORISATION';wallDecor.push({txt,x:xx,y:y+5.9,z:zz,yaw:wide?(q===1?0:Math.PI):(q===1?Math.PI/2:-Math.PI/2)});}}
  }
  B(len/2-.1,h/2,0,.20,h-.3,.60,'steel');
 }
 // Compact painted wall plates (no thick sign brackets protruding into the lane).
 for(const p of wallDecor){const c=document.createElement('canvas');c.width=384;c.height=80;const ctx=c.getContext('2d');ctx.fillStyle='#26353d';ctx.fillRect(0,0,384,80);ctx.strokeStyle='#b4b9b2';ctx.strokeRect(3,3,378,74);ctx.font='bold 22px Arial';ctx.fillStyle='#d7ded8';ctx.fillText(p.txt,12,48,360);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;textures.push(tx);const m=mesh(new T.PlaneGeometry(1.95,.41),new T.MeshBasicMaterial({map:tx}),p.x,p.y,p.z);m.rotation.y=p.yaw;}
 // Functional equipment, no random objects in the path.
 geo.profiledCover=coverGeometry(T);
 for(const wall of L.WALLS)facadeTrim(box,wall,{compact});
 for(const p of L.PROPS){const {x,y,z,w,d,h,material:k}=p;if(dressMechanical(p,{box,cyl,beam,compact}))continue;if(dressScientific(p,{box,cyl,beam,compact}))continue;
  if(k==='medbed'){box(x,y+.22,z,3.0,.3,2.2,'dark');box(x,y+.56,z,2.1,.42,1.25,'steel');box(x,y+.87,z,3.35,.18,1.62,'steel');box(x,y+1.02,z,3.18,.18,1.52,'ceramic');box(x-1.15,y+1.17,z,.62,.18,1.42,'ceramic');for(const q of [-1,1]){beam([x-1.05,y+1.28,z+q*.81],[x+1.05,y+1.28,z+q*.81],.055,'steel','cyl');}box(x+1.35,y+1.4,z-.5,.40,.6,.35,'dark');box(x+1.35,y+1.4,z-.30,.31,.43,.035,'blue');}else if(k==='pod'){cyl(x,y+.25,z,1.35,.5,'dark');cyl(x,y+3.02,z,1.25,.45,'steel');mesh(new T.CylinderGeometry(1.12,1.12,2.5,24,1,true),glass,x,y+1.62,z);inst('sphere','blue',x,y+2.15,z,.30,.34,.30);cyl(x,y+1.2,z,.32,1.4,'blue');for(const q of [-1,1]){box(x+q*1.13,y+1.6,z,.14,2.8,.14,'steel');tube([x+q*1.0,y+.6,z+.28],[x+q*1.0,y+2.6,z+.28],'blue');}light(x,y+2,z,0x4accff,16,8);}
  else if(k==='rack'){dressServerRack(p,{box,cyl,beam,compact});}
  else if(k==='gate'){box(x,y+1.65,z,w,3.3,d,'dark');for(const q of [-1,1]){box(x+q*1.6,y+1.7,z+.8,.25,3.2,.3,'steel');tube([x+q*1.6,y+.3,z+1],[x+q*1.6,y+3,z+1],'pink');}}
  else if(k==='cover'){const height=Math.min(h,1.56);inst('profiledCover','concrete',x,y,z,w,height,d);coverDetail(box,x,y,z,w,height,d,{compact});}
  else{for(const q of [-1,1])box(x+q*1.45,y+.48,z,.65,.95,d*.78,'dark');box(x,y+1.02,z,w,.16,d,'steel');box(x,y+1.65,z-.65,w*.63,1.05,.18,'dark');box(x,y+1.65,z-.53,w*.57,.88,.035,'blue');for(let j=0;j<9;j++)box(x-w*.34+j*w*.085,y+1.13,z+.35,.12,.03,.28,'rubber');sign(k==='terminal'?'TERMINAL / ORDRE':'CONTRÔLE INTERNE',x,y+1.68,z-.49,w*.57,.76,'#7cdbff');}
 }

 // Detailed industrial families with bounded dimensions and physical subcomponents.
 geo.chamfer=new T.BoxGeometry(1,1,1,4,4,4);{const p=geo.chamfer.attributes.position;for(let i=0;i<p.count;i++){const v=new T.Vector3(p.getX(i),p.getY(i),p.getZ(i)),c=v.clone().clampScalar(-.42,.42),a=v.sub(c).normalize().multiplyScalar(.08).add(c);p.setXYZ(i,a.x,a.y,a.z);}geo.chamfer.computeVertexNormals();}
 const rounded=(x,y,z,w,h,d,m)=>inst('chamfer',m,x,y,z,w,h,d);
 for(const p of [...L.EQUIPMENT,...L.FIXTURES]){const {x,y,z,w,d,h,material:k}=p;if(dressServiceEquipment(p,{box:rounded,cyl,beam,compact}))continue;if(dressMechanical(p,{box:rounded,cyl,beam,compact}))continue;if(dressScientific(p,{box:rounded,cyl,beam,compact}))continue;const B=(a,b,c,ww,hh,dd,m='steel')=>rounded(x+a,y+b,z+c,ww,hh,dd,m);
  const C=(a,b,c,r,hh,m='steel')=>cyl(x+a,y+b,z+c,r,hh,m);for(const q of [-1,1])for(const v of [-1,1])B(q*w*.36,.12,v*d*.34,.30,.24,.34,'rubber');
  if(k==='medbed'){B(0,.25,0,2.9,.35,2,'dark');B(0,.68,0,2.2,.56,1.15,'steel');B(0,1.04,0,3.08,.20,1.45,'ceramic');B(-.95,1.24,0,.72,.20,1.37,'ceramic');for(const q of [-1,1])B(0,1.27,q*.78,2.5,.10,.10,'steel');B(1.27,1.48,-.44,.36,.66,.35,'dark');B(1.27,1.52,-.24,.28,.40,.035,'blue');}else if(k==='coolant'){C(0,1.1,0,.95,1.9,'steel');C(0,.24,0,1.03,.25,'dark');C(0,2.06,0,1.03,.18,'dark');C(0,2.3,0,.27,.30,'steel');for(const q of [-1,1]){C(q*1.28,1.0,0,.19,1.65,'copper');B(q*1.28,1.95,0,.44,.16,.38,'steel');}B(0,1.1,1.0,.85,.43,.10,'dark');B(0,1.1,1.07,.71,.32,.035,'blue');}
  else if(k==='generator'||k==='transformer'){B(0,.82,0,3.05,1.35,2.4,'dark');B(0,1.6,0,2.8,.30,2.2,'steel');for(let i=0;i<9;i++){B(-1.2+i*.30,.85,1.23,.12,1.12,.11,'steel');}for(const q of [-1,1]){C(q*.82,1.97,0,.20,.60,'ceramic');for(let i=0;i<5;i++)C(q*.82,1.74+i*.11,0,.28,.06,'ceramic');C(q*.82,2.27,0,.08,.16,'copper');}B(0,.72,1.29,.61,.34,.07,'yellowPaint');}
  else if(k==='antenna'){C(0,.26,0,1.0,.36,'dark');C(0,1.0,0,.20,1.65,'steel');const dish=mesh(new T.SphereGeometry(1.05,24,12,0,Math.PI*2,0,Math.PI*.36),mats.steel,x,y+1.65,z);dish.rotation.x=Math.PI*.26;dish.scale.set(1, .50,1);for(const q of [-1,1])beam([x+q*.71,y+1.82,z],[x,y+2.28,z+.32],.07,'steel','cyl');B(0,2.27,.32,.24,.24,.29,'dark');}
  else if(k==='barrier'){B(0,.18,0,3.1,.3,1.9,'concrete');for(const q of [-1,1]){B(q*1.22,.81,0,.44,1.22,.46,'steel');B(q*1.22,1.48,0,.31,.12,.31,'warm');}for(let i=0;i<5;i++)B(-1.1+i*.55,.76,0,.50,.24,.16,i%2?'dark':'yellowPaint');}
  else if(k==='utility'){B(0,1.05,0,2.7,1.85,1.65,'dark');B(0,1.06,.84,2.45,1.63,.08,'steel');B(0,1.1,.90,.035,1.60,.04,'dark');for(const q of [-1,1]){B(q*.18,1.05,.95,.06,.25,.05,'rubber');for(let i=0;i<6;i++)B(q*.68,.54+i*.085,.91,.68,.035,.035,'dark');}}
  else{B(0,.83,0,3.05,1.4,2.35,'dark');for(const q of [-1,1]){B(q*1.30,.82,0,.17,1.5,2.4,'steel');B(0,1.29,q*1.19,2.95,.13,.055,'yellowPaint');for(let j=0;j<6;j++)B(-1.1+j*.44,.80,q*1.20,.075,.86,.065,'steel');}B(0,1.53,0,3.05,.16,2.35,'steel');}
 }
 // The existing consoles and pods now have visible housings, cable connectors, fasteners and panel seams.
 for(const p of L.PROPS){const {x,y,z,w,d,material:k}=p;
  if(k==='pod'){for(const q of [-1,1]){pipe([x+q*1.32,y+.24,z-.55],[x+q*1.32,y+2.84,z-.55],.085);box(x+q*1.22,y+.48,z+.7,.27,.26,.20,'dark');}for(let i=0;i<8;i++){const a=i*Math.PI/4;box(x+Math.cos(a)*1.06,y+.51,z+Math.sin(a)*1.06,.16,.09,.16,'steel');}}
  else if(k==='rack'){for(const q of [-1,1]){box(x+q*.95,y+3.19,z,1.52,.13,2.35,'steel');for(let i=0;i<4;i++)box(x+q*.95,y+3.28,z-.65+i*.42,1.15,.04,.085,'rubber');for(let i=0;i<6;i++)box(x+q*.95+.48,y+.40+i*.42,z+1.38,.055,.10,.035,'rubber');}}
  else if(k==='desk'||k==='terminal'){rounded(x,y+1.18,z-.57,w*.67,.18,.28,'dark');for(const q of [-1,1]){box(x+q*w*.30,y+1.16,z+.40,.19,.08,.20,'dark');box(x+q*w*.30,y+1.22,z+.40,.12,.045,.13,'green');}pipe([x+w*.32,y+.14,z-.9],[x+w*.32,y+1.0,z-.9],.045);}
 }




// Bespoke narrative assets. Every floor-standing model has an authoritative collision envelope.
 for(const p of L.STORY_PROPS){const {x,y,z,w,d,h,kind:k}=p;const B=(u,v,s,ww,hh,dd,m='steel')=>rounded(x+u,y+v,z+s,ww,hh,dd,m);const C=(u,v,s,r,hh,m='steel')=>cyl(x+u,y+v,z+s,r,hh,m);const P=(a,b,r=.09)=>pipe([x+a[0],y+a[1],z+a[2]],[x+b[0],y+b[1],z+b[2]],r);
 const foot=()=>{for(const q of [-1,1])for(const v of [-1,1])B(q*w*.34,.12,v*d*.34,.32,.24,.32,'rubber');};
 const plaque=(t,yy,ss)=>sign(t,x,y+yy,z+ss,Math.min(2.4,w*.64),.33,'#e3e8ec',{sub:'AEGIS / INVENTAIRE'});
 foot();
 if(k==='fielddesk'||k==='memorydesk'||k==='workbench'){for(const q of [-1,1]){B(q*w*.40,.52,0,.18,1.04,d*.76,'steel');B(q*w*.31,.63,-.3,.44,.18,d*.65,'dark');}B(0,1.11,0,w*.94,.16,d*.80,k==='workbench'?'steel':'wood');B(-.76,1.22,.18,.53,.06,.70,'paper');B(-.65,1.27,.21,.12,.035,.46,'dark');B(.55,1.26,.48,.42,.21,.34,'aegis');C(.78,1.45,.50,.095,.29,'ceramic');B(.65,1.79,-.64,1.20,.74,.14,'dark');B(.65,1.79,-.55,1.06,.61,.025,k==='memorydesk'?'blue':'glass');B(.65,1.18,-.65,.44,.18,.50,'steel');for(let j=0;j<6;j++)B(.17+j*.16,1.23,.1,.12,.035,.20,'rubber');B(-1.1,1.48,-.55,.55,.65,.48,'aegis');plaque(k==='memorydesk'?'SOUVENIRS / 04':k==='workbench'?'ATELIER / AUBE':'JOURNAL DE GARDE',2.2,-.45);}
 else if(k==='bunk'||k==='bench'){for(const q of [-1,1]){B(q*w*.37,.43,0,.22,.86,d*.78,'steel');B(q*w*.36,.84,-d*.31,.24,.18,.25,'steel');}B(0,.83,0,w*.92,.15,d*.67,'aegis');B(0,.99,0,w*.87,.19,d*.62,'blanket');B(-w*.32,1.13,0,.58,.21,d*.53,'fabric');B(w*.15,1.12,.08,w*.39,.18,d*.57,'fabric');for(let j=0;j<4;j++)B(w*.01+j*.24,1.23,.10,.025,.018,d*.49,'blanket');B(w*.34,.38,0,.73,.55,.72,'dark');}
 else if(k==='radio'){B(0,.7,0,w*.88,1.24,d*.74,'aegis');B(0,1.45,-.25,w*.75,.30,d*.58,'steel');B(0,1.71,-.23,1.35,.38,.58,'dark');B(-.38,1.73,.07,.62,.21,.035,'green');for(let j=0;j<5;j++)C(.12+j*.19,1.73,.12,.054,.08,'rubber');P([.65,1.85,-.53],[.65,2.84,-.53],.055);B(-.7,1.82,-.4,.36,.22,.42,'dark');plaque('FRÉQUENCE AEGIS',2.16,.15);}
 else if(k==='spool'){const drum=mesh(new T.CylinderGeometry(.89,.89,1.54,24),mats.cable,x,y+1.22,z);drum.rotation.z=Math.PI/2;for(const q of [-1,1]){const m=mesh(new T.CylinderGeometry(1.13,1.13,.14,24),mats.steel,x+q*.82,y+1.22,z);m.rotation.z=Math.PI/2;}for(let j=0;j<9;j++){const o=mesh(new T.TorusGeometry(.91,.042,5,24),mats.rubber,x-.66+j*.16,y+1.22,z);o.rotation.y=Math.PI/2;}B(0,.14,0,2.3,.27,2.2,'aegis');}
 else if(k==='pump'||k==='turbine'){B(0,.30,0,w*.91,.42,d*.85,'concrete');const m=mesh(new T.CylinderGeometry(k==='turbine'?1.24:.84,k==='turbine'?1.24:.84,w*.58,32),mats.steel,x,y+1.53,z);m.rotation.z=Math.PI/2;for(const q of [-1,1]){const o=mesh(new T.CylinderGeometry(k==='turbine'?1.30:.92,k==='turbine'?1.30:.92,.19,32),mats.dark,x+q*w*.31,y+1.53,z);o.rotation.z=Math.PI/2;}for(let j=0;j<10;j++){const a=j*Math.PI/5;beam([x-w*.26,y+1.53+Math.cos(a)*.79,z+Math.sin(a)*.79],[x+w*.26,y+1.53+Math.cos(a)*.79,z+Math.sin(a)*.79],.10,'dark');}P([-.6,1.7,-.60],[-.6,h-.28,-.60],.23);P([-.6,h-.28,-.60],[w*.30,h-.28,-.60],.23);B(w*.31,.83,.62,.66,.84,.68,'bluePanel');C(w*.31,1.35,.62,.17,.10,'steel');plaque(k==='turbine'?'GROUPE DE SECOURS':'CIRCUIT DE RETOUR',.62,d*.40);}
 else if(k==='breaker'||k==='battery'||k==='archive'){B(0,.17,0,w*.90,.32,d*.84,'concrete');for(const q of [-1,1]){B(q*w*.24,h*.49,0,w*.43,h*.80,d*.80,'dark');B(q*w*.24,h*.49,d*.40,w*.40,h*.73,.08,k==='archive'?'bluePanel':'aegis');for(let j=0;j<8;j++)B(q*w*.24,h*.18+j*h*.075,d*.45,w*.32,.095,.04,'steel');for(let j=0;j<3;j++)B(q*w*.24-.21,h*.81-j*.12,d*.46,.065,.055,.03,j===1?'green':k==='archive'?'blue':'warm');B(q*w*.24+.29,h*.54,d*.46,.10,.28,.06,'rubber');}B(0,h*.94,0,w*.89,.14,d*.82,'steel');plaque(k==='archive'?'ARCHIVE / PINK':k==='battery'?'RÉSERVE / ÉNERGIE':'DISTRIBUTION LOCALE',h*.86,d*.46);}
 else if(k==='cradle'||k==='separator'){C(0,.31,0,1.42,.58,'dark');C(0,.70,0,1.24,.16,'steel');C(0,h-.22,0,1.32,.40,'steel');const g=mesh(new T.CylinderGeometry(1.08,1.08,h-1.18,32,1,true),glass,x,y+h*.52,z);g.name='Chambre de synchronisation';for(let j=0;j<6;j++){const a=j*Math.PI/3,xx=Math.cos(a)*1.25,zz=Math.sin(a)*1.25;B(xx,h*.52,zz,.14,h-.72,.14,'steel');if(j%2===0)tube([x+xx,y+.82,z+zz],[x+xx,y+h-.48,z+zz],p.id.endsWith('-0')?'pink':'blue');}for(const q of [-1,1])P([q*1.1,.55,-.5],[q*1.1,h-.36,-.5],.13);ring(x,y+1.0,z,.83,.055,p.id.endsWith('-0')?'pink':'blue',32);plaque(k==='separator'?'ANCRAGE / CANAL':'PINK / SYNCHRONISATION',h-.22,1.33);}
 else if(k==='display'||k==='memorial'){B(0,.24,0,w*.89,.48,d*.79,'concrete');B(0,1.02,-.30,w*.75,1.08,.55,'dark');B(0,2.17,-.42,w*.82,1.44,.26,'steel');B(0,2.17,-.25,w*.72,1.24,.035,k==='display'?'bluePanel':'dark');for(const q of [-1,1]){B(q*.75,2.17,-.22,.64,.93,.035,q<0?'pinkPanel':'bluePanel');B(q*.75,1.70,-.18,.53,.055,.035,q<0?'pink':'blue');}for(let j=0;j<3;j++){B(-.60+j*.54,.59,.50,.35,.09,.41,'paper');}C(.95,.72,.58,.095,.27,'warm');plaque(k==='memorial'?'GABRIELLE / CARLA':'ARCHIVES FAMILIALES',3.08,-.24);}
 else if(k==='wreck'){
  // AEGIS abandoned utility truck: separate sculpted bodywork, wheel assemblies and exposed engine.
  const shell=(outline,width,offset,material)=>{
   const sh=new T.Shape();outline.forEach(([u,v],i)=>i?sh.lineTo(u*w,v*h):sh.moveTo(u*w,v*h));sh.closePath();
   const g=new T.ExtrudeGeometry(sh,{depth:width*d,steps:1,bevelEnabled:true,bevelSegments:1,bevelSize:.035,bevelThickness:.035});g.translate(0,0,-width*d/2);
   return mesh(g,mats[material],x,y,z+offset*d);
  };
  B(0,h*.15,0,w*.92,h*.10,d*.69,'dark');
  shell([[-.46,.20],[-.46,.35],[-.36,.39],[-.28,.65],[-.06,.68],[.07,.39],[.10,.23]],.65,0,'aegis');
  shell([[-.05,.22],[-.05,.38],[.11,.42],[.24,.37],[.46,.28],[.46,.21]],.64,0,'scorch');
  for(const q of [-1,1]){
   for(const u of [-.30,.30]){
    const o=mesh(new T.CylinderGeometry(h*.19,h*.19,d*.105,compact?14:22),mats.rubber,x+u*w,y+h*.19,z+q*d*.365);o.rotation.x=Math.PI/2;
    const hub=mesh(new T.CylinderGeometry(h*.095,h*.095,.055,12),mats.steel,x+u*w,y+h*.19,z+q*d*.425);hub.rotation.x=Math.PI/2;
   }
   shell([[-.32,.40],[-.25,.60],[-.09,.62],[-.02,.42]],.012,q*.337,'glass');
   B(-w*.21,h*.37,q*d*.337,w*.18,h*.022,.035,'steel');
   B(-w*.12,h*.35,q*d*.35,w*.075,.055,.045,'rubber');
   beam([x+w*.08,y+h*.28,z+q*d*.28],[x+w*.40,y+h*.37,z+q*d*.29],.085,'steel','cyl');
   B(w*.43,h*.28,q*d*.25,w*.075,h*.065,d*.07,'redPaint');
  }
  for(let i=0;i<5;i++)B(w*(.17+i*.047),h*.35,0,w*.027,h*.08,d*.42,'steel');
  B(w*.27,h*.42,0,w*.23,h*.09,d*.29,'dark');
  beam([x+w*.12,y+h*.38,z-d*.19],[x+w*.42,y+h*.28,z-d*.19],.065,'copper','cyl');
  B(-w*.45,h*.21,0,w*.07,h*.08,d*.72,'steel');
 }
 else if(k==='barricade'){B(0,.42,0,w*.92,.84,d*.65,'concrete');B(0,.95,0,w*.87,.22,d*.48,'steel');for(const q of [-1,1]){B(q*w*.36,1.20,0,.21,.50,d*.55,'dark');B(q*w*.36,1.51,0,.23,.13,.23,'warm');}for(let j=0;j<6;j++)B(-w*.36+j*w*.14,.74,d*.33,.32,.14,.04,j%2?'dark':'yellowPaint');}
 else if(k==='robotarm'){C(0,.32,0,1.08,.58,'dark');C(0,.76,0,.75,.35,'steel');const A=[x,y+.90,z],D=[x-.8,y+2.57,z-.45],E=[x+.76,y+3.53,z],F=[x+1.3,y+2.66,z+.32];for(const [a,b] of [[A,D],[D,E],[E,F]])beam(a,b,.30,'steel');for(const a of [D,E,F])inst('sphere','dark',...a,.32,.32,.32);B(1.30,2.44,.32,.22,.33,.28,'dark');for(const q of [-1,1])B(1.3+q*.19,2.22,.32,.13,.31,.12,'steel');P([-.23,.5,-.45],[-.23,1.4,-.45],.11);plaque('RECONSTRUCTION / AUBE',.61,.9);}
 }
 // Local environmental narrative: low-profile floor markings and overhead details, not extra blockers.
 const identity=['REFUGE / AEGIS','GALERIE / LIAISON','RELAIS / SECOURS','PINK / SYNCHRONISATION','MÉMOIRES / ARCHIVES','SALLE DE VEILLE','DERNIÈRE LIGNE','SÉPARATION','AUBE NOUVELLE'];
 for(const [i,f] of L.FLOORS.entries()){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='rgba(0,0,0,0)';ctx.clearRect(0,0,512,128);ctx.fillStyle=i===3||i===7?'#db80b1':'#b3c3c6';ctx.font='bold 37px Arial';ctx.textAlign='center';ctx.fillText(identity[i],256,68,500);ctx.fillRect(36,90,440,4);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;textures.push(t);const m=mesh(new T.PlaneGeometry(8,2),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),f.x,12.075,f.z+10);m.rotation.x=-Math.PI/2;
 if(i===0||i===6||i===8){for(const q of [-1,1]){const xx=f.x+q*12,zz=f.z+15;box(xx,15.5,zz,.12,.12,.12,'dark');light(xx,15.5,zz,i===8?0xa4caff:0xffc18a,20,13);}}
 }

 // Physical stations and gates share the collision geometry declared in the level layout.
 const commandStations=new Map(),gateMeshes=new Map();let pulseResonance=false;
 function localBox(g,x,y,z,w,h,d,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),typeof m==='string'?mats[m]:m);o.position.set(x,y,z);g.add(o);return o;}
 for(const p of L.DEVICES){const g=new T.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw;g.name='Commande / '+p.label;root.add(g);
 localBox(g,0,.09,0,.90,.18,.90,'concrete');localBox(g,0,.61,0,.56,.87,.54,'dark');localBox(g,0,1.12,0,.90,.24,.78,'steel');localBox(g,0,1.31,-.16,.83,.29,.34,'dark');
 const color=p.kind==='pink'?0xff64ae:p.kind==='blue'?0x64caff:0xf1bd69,lever=new T.Group();lever.position.set(0,1.255,.23);g.add(lever);
 if(p.kind==='switch'){localBox(g,0,1.252,.24,.22,.025,.22,'rubber');localBox(lever,0,.12,0,.085,.23,.085,'steel');localBox(lever,0,.24,0,.23,.09,.11,'red');}
 else{localBox(lever,0,.055,0,.20,.11,.19,p.kind==='pink'?'pink':p.kind==='blue'?'blue':'green');for(let i=0;i<4;i++)localBox(g,-.30+i*.20,1.245,.35,.11,.025,.10,'rubber');}
 for(const q of [-1,1])for(const v of [-1,1])localBox(g,q*.36,1.251,v*.31,.055,.025,.055,'steel');
 const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#14232e';ctx.fillRect(0,0,512,128);ctx.fillStyle='#e4edf1';ctx.font='bold 30px Arial';ctx.fillText(p.label,12,42,488);ctx.font='21px monospace';ctx.fillStyle='#90b9ce';ctx.fillText('AEGIS / COMMANDE LOCALE',12,93,488);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;textures.push(tx);
 const panel=new T.Mesh(new T.PlaneGeometry(.78,.195),new T.MeshBasicMaterial({map:tx}));panel.position.set(0,1.31,.018);g.add(panel);
 const lampMat=new T.MeshBasicMaterial({color:0x46535e,toneMapped:false});localBox(g,.32,1.48,-.08,.12,.065,.12,lampMat);
 commandStations.set(p.id,{g,lever,lampMat,color,done:false,active:false,engaged:false});
 }
 for(const p of L.STRUCTURE_POSTS){box(p.x,p.y+.16,p.z,.85,.32,.85,'concrete');box(p.x,p.y+p.h/2,p.z,p.w,p.h,p.d,'steel');box(p.x,p.y+p.h-.12,p.z,.85,.24,.85,'dark');}
 // Covered grounded connections; repeated beams and utility trays, not floating platforms.
 for(const f of L.BRIDGES){const along=f.w>f.d?'x':'z',len=along==='x'?f.w:f.d;for(let v=-len/2+27;v<=len/2-27;v+=9){const x=f.x+(along==='x'?v:0),z=f.z+(along==='z'?v:0);box(x,17.05,z,along==='x'?.44:12,.45,along==='z'?.44:12,'steel');tube([x+(along==='z'?-4:0),16.75,z+(along==='x'?-4:0)],[x+(along==='z'?4:0),16.75,z+(along==='x'?4:0)],'warm');}
 for(const q of [-1,1]){const a=[f.x+(along==='x'?-len/2+21:q*5.7),16.8,f.z+(along==='z'?-len/2+21:q*5.7)],b=[f.x+(along==='x'?len/2-21:q*5.7),16.8,f.z+(along==='z'?len/2-21:q*5.7)];pipe(a,b,.10);}
 box(f.x,17.42,f.z,along==='x'?len-42:11.8,.22,along==='z'?len-42:11.8,'dark');
 }
 for(const p of L.GATES){const g=new T.Group();g.position.set(p.x,12,p.z);g.rotation.y=p.axis==='x'?Math.PI/2:0;root.add(g);g.name=p.id;localBox(g,0,5.15,0,9.5,.55,.72,'dark');const leaf=new T.Group();g.add(leaf);localBox(leaf,0,2.13,0,8.35,4.26,.48,'steel');for(let i=0;i<8;i++)localBox(leaf,-3.7+i*1.06,2.15,.26,.065,4.02,.055,'dark');localBox(leaf,0,3.9,.28,8,.12,.05,'yellowPaint');const lampMat=new T.MeshBasicMaterial({color:0xe65045,toneMapped:false});localBox(g,0,4.82,.41,.45,.15,.1,lampMat);gateMeshes.set(p.id,{leaf,lampMat,open:false});}

const memoryOrbs=[],alarmLamps=[];let focal=null;const feature=L.MACHINES[0],lastFeature=L.MACHINES[1];
 for(const p of L.MACHINES){const {x,y,z,w,d}=p;const r=Math.min(w,d)*.43;
  const pad=mesh(new T.CylinderGeometry(r*1.03,r*1.13,.42,8),mats.dark,x,y+.21,z);pad.name=p.id+' / socle octogonal';
  const shell=mesh(new T.CylinderGeometry(r*.76,r,1.22,12,1,true),mats.steel,x,y+.94,z);shell.name=p.id+' / carénage tronconique';
  cyl(x,y+1.62,z,r*.77,.23,'dark');cyl(x,y+1.77,z,r*.62,.13,'steel');
  for(let k=0;k<8;k++){const a=k*Math.PI/4,xx=x+Math.cos(a)*r*.84,zz=z+Math.sin(a)*r*.84;beam([xx,y+.43,zz],[x+Math.cos(a)*r*.68,y+1.55,z+Math.sin(a)*r*.68],.16,'steel');
   if(k%2===0){const t=a+.16;beam([x+Math.cos(t)*r*.92,y+.62,z+Math.sin(t)*r*.92],[x+Math.cos(t)*r*.74,y+1.42,z+Math.sin(t)*r*.74],.075,'pink','cyl');}}
  for(const q of [-1,1]){pipe([x+q*r*.76,y+.44,z-r*.32],[x+q*r*.76,y+2.55,z-r*.32],.15);cyl(x+q*r*.76,y+2.53,z-r*.32,.22,.15,'steel');}
 }
 const fx=feature.x,fy=feature.y,fz=feature.z;
 // Two companion memory orbs, paired cradle and epilogue laser frame.
 for(const q of [-1,1]){const g=new T.Group();g.position.set(105+q*1.35,14.5,-45);root.add(g);const o=new T.Mesh(new T.IcosahedronGeometry(.83,2),new T.MeshBasicMaterial({color:q<0?0xff67b1:0x61caff,wireframe:true}));g.add(o);g.add(new T.Mesh(new T.SphereGeometry(.38,16,12),mats[q<0?'pink':'blue']));memoryOrbs.push({g,y:14.5});}sign('DERNIÈRE VEILLE',105,17.4,-45,5,.75,'#f3dbe8',{sub:'GAB-1 / CAR-14'});
 const ex=lastFeature.x,ez=lastFeature.z,ey=lastFeature.y;for(const q of [-1,1]){box(ex+q*2.4,ey+2.7,ez,.24,4.2,.24,'steel');tube([ex+q*2.4,ey+4.6,ez],[ex,ey+2,ez],q<0?'pink':'blue');}box(ex,ey+4.8,ez,5,.2,.5,'steel');const halo=mesh(new T.TorusGeometry(.8,.05,8,40),mats.pink,ex,ey+2.1,ez);halo.rotation.x=Math.PI/2;
 const epilogueGroup=new T.Group();epilogueGroup.position.set(ex,ey+1.25,ez);root.add(epilogueGroup);epilogueGroup.visible=false;let epiTime=0;
 const parts=[],humanMat=new T.MeshBasicMaterial({color:0xb6d7f8,wireframe:true,transparent:true,opacity:.72});
 function memoryPart(x,y,z,sx,sy,sz){const m=new T.Mesh(new T.SphereGeometry(1,16,12),humanMat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.visible=false;epilogueGroup.add(m);parts.push(m);}
 memoryPart(-.18,.40,0,.15,.40,.15);memoryPart(.18,.40,0,.15,.40,.15);memoryPart(0,1.02,0,.35,.48,.22);memoryPart(-.43,1.0,0,.10,.37,.12);memoryPart(.43,1.0,0,.10,.37,.12);memoryPart(0,1.67,0,.27,.32,.25);
 const laser=new T.Mesh(new T.TorusGeometry(.62,.018,6,40),mats.blue);laser.rotation.x=Math.PI/2;epilogueGroup.add(laser);
 const pinkLamp=new T.Mesh(new T.SphereGeometry(.09,12,8),mats.pink),blueLamp=new T.Mesh(new T.SphereGeometry(.09,12,8),mats.blue);pinkLamp.position.set(-1.1,.25,.9);blueLamp.position.set(1.1,.25,.9);epilogueGroup.add(pinkLamp,blueLamp);

 
 light(fx,fy+4,fz,0x66bfff,24,12);
 for(const r of L.ROOMS){const o=mesh(new T.SphereGeometry(.15,10,8),new T.MeshBasicMaterial({color:0x382122}),r.x,r.height+4.5,r.z+r.d/2+.1);alarmLamps.push(o);}
 sign("AUBE NOUVELLE",lastFeature.x,lastFeature.y+4.2,lastFeature.z+2.2,5,.7,'#e6e8ec',{sub:'AEGIS / ACCÈS'});
  // Mountain silhouettes and atmospheric sunset: soft haze rather than overtexturing.
 const skyCanvas=document.createElement('canvas');skyCanvas.width=1024;skyCanvas.height=512;const sc=skyCanvas.getContext('2d'),grad=sc.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#11192f');grad.addColorStop(.42,'#29334d');grad.addColorStop(.62,'#76506c');grad.addColorStop(.75,'#ce805e');grad.addColorStop(1,'#343348');sc.fillStyle=grad;sc.fillRect(0,0,1024,512);const skyTex=new T.CanvasTexture(skyCanvas);skyTex.colorSpace=T.SRGBColorSpace;textures.push(skyTex);const sky=mesh(new T.SphereGeometry(800,32,16),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false,depthWrite:false}),0,30,0);

 // Ground is a contiguous sculpted mesh with mesa plateaux directly beneath registered walking surfaces.
 // Nonuniform mesh: exact 2 m gameplay grid, coarse distant mountains. Same triangle order as groundSample.
 const coords=(m)=>{const out=[];for(let v=-m;v< -190;v+=10)out.push(v);for(let v=-190;v<=190;v+=2)out.push(v);for(let v=200;v<=m;v+=10)out.push(v);return out;},xs=coords(340),zs=coords(330),verts=[],uvs=[],colors=[],indices=[];
 const rockTone=new T.Color(0x808b99),snowTone=new T.Color(0xe1ebf3),pathTone=new T.Color(0x8b9299);
 for(const z of zs)for(const x of xs){const y=L.groundSample(x,z),outside=Math.max(0,Math.hypot(x/1.15,z)-235),mount=(Math.abs(x)>190||Math.abs(z)>190?Math.min(110,outside*.7):0)*(.62+.38*Math.sin(x*.027+Math.cos(z*.04)));verts.push(x,y+mount,z);uvs.push(x/8,z/8);const snowy=!L.inside(x,z)&&y>-25&&Math.sin(x*.12+Math.cos(z*.10)*2)+Math.cos(z*.13)>.0;const color=(snowy?snowTone:L.inside(x,z)?pathTone:rockTone);colors.push(color.r,color.g,color.b);}
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){const a=j*xs.length+i,b=a+xs.length,c=b+1,d=a+1;indices.push(a,b,d,b,c,d);}
 const terrain=new T.BufferGeometry();terrain.setAttribute('position',new T.Float32BufferAttribute(verts,3));terrain.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.setIndex(indices);terrain.computeVertexNormals();const groundMat=mats.rock.clone();groundMat.color.setHex(0xffffff);groundMat.vertexColors=true;groundMat.normalScale.set(.42,.42);const ground=mesh(terrain,groundMat,0,0,0);ground.name='Massif / terrain continu';
 // Winding road markings and compacted gravel follow the actual terrain triangles.
 function trail(points,width,mat){const p=[],u=[],ix=[];let count=0,dist=0;for(let k=1;k<points.length;k++){const a=points[k-1],b=points[k],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),n=Math.ceil(len/.75);for(let j=0;j<=n;j++){const t=j/n,x=a[0]+dx*t,z=a[1]+dz*t;for(const q of [-1,1]){const xx=x+q*width*.5*dz/len,zz=z-q*width*.5*dx/len;p.push(xx,L.groundSample(xx,zz)+.045,zz);u.push((q+1)/2,(dist+t*len)/5);}if(j>0){const v=count*2;ix.push(v-2,v-1,v,v-1,v+1,v);}count++;}dist+=len;}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const m=mat.clone();m.side=T.DoubleSide;m.polygonOffset=true;m.polygonOffsetFactor=-1;const o=mesh(g,m,0,0,0);o.name='Chemin / sol compacté';}
 const routeMat=mats.road.clone();routeMat.color.setHex(0xb4bdc4);routeMat.roughness=.92;routeMat.normalScale.set(.36,.36);
 for(const r of L.EXPLORATION)trail(r.points,2.7,routeMat);

const primary=[[-140,115],[-140,35],[-60,35],[-60,-45],[20,-45],[20,45],[105,45],[105,-45],[105,-130]];trail(primary,4.5,routeMat);
 const snowPos=[],pos=terrain.attributes.position,idx=terrain.index;for(let i=0;i<idx.count;i+=3){const ids=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)],v=ids.map(j=>new T.Vector3().fromBufferAttribute(pos,j)),m=v[0].clone().add(v[1]).add(v[2]).divideScalar(3),n=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize();if(n.y>.76&&m.y>-28&&!L.inside(m.x,m.z)&&Math.sin(m.x*.16+Math.cos(m.z*.12)*2)+Math.cos(m.z*.19)>.15){for(const p of v)snowPos.push(p.x,p.y+.07,p.z);}}const snowGeo=new T.BufferGeometry();snowGeo.setAttribute('position',new T.Float32BufferAttribute(snowPos,3));snowGeo.computeVertexNormals();mesh(snowGeo,mats.snow,0,0,0);
 for(const {x,z,y,h} of L.TREES){cyl(x,y+h*.29,z,.20,h*.58,'rust');for(let j=0;j<3;j++){inst('needles','leaf2',x,y+h*(.37+j*.22),z,h*(.22-j*.045),h*.48,h*(.22-j*.045));inst('needles','snow',x,y+h*(.40+j*.22),z,h*(.18-j*.037),h*.38,h*(.18-j*.037));}}
 // Archive terminals are rendered once at the authoritative collision position below.
 // Sparse gravel and snow shoulder details, no continuous retaining boxes.
 for(const f of L.TERRACES)for(let i=0;i<12;i++){const x=f.x+(rnd()-.5)*f.w,z=f.z+(rnd()-.5)*f.d;box(x,L.groundSample(x,z)+.012,z,.28,.024,.22,'dark');}
 // Small physical wayfinding plates, installed at trail junctions.
 for(const r of L.EXPLORATION){const p=r.points[1],x=p[0]+2.7,z=p[1],y=L.groundSample(x,z);box(x,y+1.1,z,.12,2.2,.12,'steel');sign(r.label,x,y+2.05,z+.12,2.9,.48,'#ddd',{sub:'MAINTENANCE / ACCÈS LOCAL'});}
 const mistC=document.createElement('canvas');mistC.width=mistC.height=128;const mc=mistC.getContext('2d'),mg=mc.createRadialGradient(64,64,2,64,64,64);mg.addColorStop(0,'rgba(195,202,224,.58)');mg.addColorStop(1,'rgba(195,202,224,0)');mc.fillStyle=mg;mc.fillRect(0,0,128,128);const mt=new T.CanvasTexture(mistC);textures.push(mt);const mm=new T.SpriteMaterial({map:mt,transparent:true,opacity:.38,depthWrite:false});const mist=[];for(let j=0;j<(compact?18:32);j++){const o=new T.Sprite(mm),x=(rnd()-.5)*430,z=(rnd()-.5)*400,y=-22+rnd()*15;o.position.set(x,y,z);o.scale.set(80+rnd()*45,19+rnd()*10,1);root.add(o);mist.push({o,x,y,z});}
 // Distant surveillance drones; no collision with player path.
 const drones=[];const templateDrone=createScenicDrone(T,{...mats,glass},compact);for(let i=0;i<6;i++){const g=templateDrone.clone(true);root.add(g);drones.push(g);}
 for(const it of L.INTERACTIONS){if(L.DEVICES.some(d=>d.id===it.id))continue;const station=createObjectiveStation(T,root,it,{chapter:20,low:compact,y:it.y??L.groundSample(it.x,it.z)});markers.set(it.id,{r:station.lamp,done:false,active:false});}
 for(const it of L.EXPLORATION_LOGS){const {x,z}=L.terminalPosition(it);const station=createObjectiveStation(T,root,{...it,x,z,log:true},{chapter:20,low:compact,y:L.groundSample(x,z),archive:true});markers.set(it.id,{r:station.lamp,done:false,active:false});}
 let total=0;for(const [key,matrices] of batch){const [g,m]=key.split('|'),o=new T.InstancedMesh(geo[g],mats[m],matrices.length);matrices.forEach((v,i)=>o.setMatrixAt(i,v));o.instanceMatrix.needsUpdate=true;o.receiveShadow=true;o.castShadow=!compact;o.computeBoundingSphere();o.updateMatrix();o.matrixAutoUpdate=false;o.name=key;root.add(o);total+=matrices.length;}
 const partner=createHeroPartnerActor(T,scene,{characterId,low:compact,showcase:{x:-140,y:12,z:125}});let alert=false;
 function markDone(id,val=true){const d=commandStations.get(id);if(d){d.done=val;d.lampMat.color.setHex(val?0x65e9a1:d.engaged?0xffc65b:d.active?d.color:0x46535e);}const p=markers.get(id);if(p){p.done=val;p.r.material.color.setHex(val?0x74ffb7:p.active?0x50cfff:0x384c62);}if(id==='arena')alert=val;if(id==='s7-2')for(const m of memoryOrbs)m.g.visible=!val;}
 return {root,sun,partner,ready:partner.ready,playEpilogue(){epiTime=0;epilogueGroup.visible=true;parts.forEach(p=>p.visible=false);pinkLamp.visible=blueLamp.visible=false;},stopEpilogue(){epilogueGroup.visible=false;},build(){},setDoor(id,open){const g=gateMeshes.get(id);if(g){g.open=open;g.leaf.scale.y=open?.05:1;g.leaf.position.y=open?4.10:0;g.lampMat.color.setHex(open?0x65e9a1:0xe65045);}},setLine(){},openPortal(){},adapt(){},markDone,setResonance(on){pulseResonance=on;},setEngaged(id){for(const [k,d] of commandStations){d.engaged=k===id;markDone(k,d.done);}},setAvailable(ids){for(const [id,d] of commandStations)d.active=ids.includes(id);for(const [id,p] of markers){p.active=ids.includes(id);markDone(id,p.done);}},update(t,dt,camera,player){for(const d of commandStations.values()){const target=d.done?-.62:d.engaged?-.38:.28;d.lever.rotation.x+=(target-d.lever.rotation.x)*Math.min(1,dt*12);}if(epilogueGroup.visible){epiTime+=dt;laser.position.y=Math.min(2,epiTime*.30);laser.visible=epiTime<7;parts.forEach((p,i)=>p.visible=epiTime>.8+i*.85);pinkLamp.visible=epiTime>7.2;blueLamp.visible=epiTime>8.4;}updateLights(t,player);if(focal)focal.rotation.y=.12*Math.sin(t*.7);for(const m of memoryOrbs){m.g.position.y=m.y+.08*Math.sin(t*1.4);m.g.rotation.y=t*.3;m.g.scale.setScalar(pulseResonance?1+.10*Math.sin(t*4):1);}for(const m of alarmLamps)m.material.color.setHex(alert&&Math.sin(t*5)>0?0xff3344:0x382122);for(let i=0;i<drones.length;i++){const a=t*.14+i*Math.PI/3;drones[i].position.set(-20+Math.cos(a)*112,40+i*3,-65+Math.sin(a)*95);drones[i].rotation.y=-a;}mist.forEach((m,i)=>m.o.position.set(m.x+Math.sin(t*.08+i)*9,m.y,m.z));partner.update(t,dt,camera,{pulse:0});},stats:()=>({revision:'m20-art-v3',instances:total,batchCount:batch.size,colliders:L.buildCollisions().length,zones:L.FLOORS.length,platforms:0,exploration:L.EXPLORATION.length,ramps:L.RAMPS.length,props:L.PROPS.length+L.FIXTURES.length+L.DEVICES.length+L.EQUIPMENT.length+L.PODS.length,devices:L.DEVICES.length,gates:L.GATES.length,fixtures:L.FIXTURES.length,storyProps:L.STORY_PROPS.length,wallSegments:L.WALLS.length,grounded:L.GROUNDED.length,terraces:L.TERRACES.length}),dispose(){partner.dispose();root.removeFromParent();sun.removeFromParent();}};
}
