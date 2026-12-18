// Les vies sous contrôle · littoral de Vesper. Unités en mètres, y positif vers le haut.
import {sampleWaterField} from './neritic-surface.js?v=pw-water-2';
import {laboratoryRoofProfile} from './m13-room-envelopes.js';
import {CIVIC_BLOCK} from './m13-civic-block.js';
export const SEA=-10.8;
export const duskSky='./assets/m13/archipel/vesper.webp';
const TAU=Math.PI*2;
const clamp=t=>Math.min(1,Math.max(0,t));
export function coastalPlan(L){
 let s=13873;
 const rng=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
 const rocks=[],spans=[...L.DECKS,...L.ANNEXES,...L.RAMPS,CIVIC_BLOCK];
 function outcrop(x,z,w,d,top,cliff=false){
  for(const f of spans){
   if(x+w*1.75<f.x1||x-w*1.75>f.x2||z+d*1.75<f.z1||z-d*1.75>f.z2)continue;
   top=Math.min(top,(f.height??f.y??Math.min(f.y0,f.y1))-1.4);
  }
  rocks.push({x,z,w,d,top,cliff,seed:rng()*100});
 }
 const civic={id:'civic',x:-35.5,z:86.5,w:81,d:47,height:7.8};
 const decks=[...L.FLOORS,...L.ANNEXES,civic];
 for(const f of decks){
  const n=f===civic?12:8;
  for(let i=0;i<n;i++){
   const a=i*TAU/n+.2*rng(),t=.37+rng()*.09;
   outcrop(f.x+f.w*t*Math.cos(a),f.z+f.d*t*Math.sin(a),6+6*rng(),5+7*rng(),f.height-2-rng()*8);
  }
 }
 for(const [x,z,r,h] of [[-180,-50,13,16],[-121,-93,12,17],[-53,-84,10,11],[-29,-104,7,9],[18,-98,11,18],[95,-80,7,14],[157,-95,17,19],[174,-27,11,12],[146,22,12,22],[128,79,16,10],[64,84,11,16],[50,104,8,7],[20,107,9,13],[-112,109,9,11],[-174,83,14,9],[-159,7,10,9],[-90,24,7,9],[105,-5,9,5],[-44,-18,6,6]]){
  outcrop(x,z,r,r*.81,h);
  for(let j=0;j<4;j++)outcrop(x+(rng()-.5)*r*2,z+(rng()-.5)*r*1.6,r*(.28+rng()*.41),r*(.3+rng()*.4),SEA+(h-SEA)*(.25+.55*rng()));
 }
 for(let i=0;i<24;i++)outcrop(-378+i*32,-272,49,61,86+33*Math.sin(i*.54)+rng()*28,true);
 for(let i=0;i<36;i++){
  const x=-330+i*19,z=-195+Math.sin(i*.32)*15,h=47+34*Math.cos(x*.026)+rng()*31;
  outcrop(x,z,36+rng()*26,40+rng()*22,h,true);
  outcrop(x+4,z+28,17+rng()*20,17+rng()*12,h*.61,true);
 }
 for(const side of [-1,1])for(let i=0;i<17;i++)outcrop(side*(245+rng()*41),-170+i*21,28+rng()*24,36+rng()*17,12+rng()*43,true);
 return {rocks,decks};
}
export function attachArchipelago(T,root,L,{compact,scene,sun,mats,skyTask,sky,basin,stoneScan}){
 const group=new T.Group();group.name='M13 / archipel de Vesper';root.add(group);
 const owned=new Set(),pending=[],own=o=>(owned.add(o),o);
 let disposed=false;
 const load=(file,color=true)=>{
  let ok;
  pending.push(new Promise(y=>{ok=y;}));
  const map=own(new T.TextureLoader().load(new URL('./assets/m13/archipel/'+file+'.webp',import.meta.url).href,ok,undefined,e=>{console.warn('Vesper',file,e);ok(null);}));
  map.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=compact?2:4;return map;
 };
 function mount(g,m,name){
  const o=new T.Mesh(own(g),own(m));o.name='Vesper / '+name;o.userData.noWorldShadow=true;group.add(o);return o;
 }
 const {rocks,decks}=coastalPlan(L);
 const {sin,cos,abs,pow}=Math;
 // Continuous radial meshes, each with a slanted fracture plane and a tidal skirt.
 const buffers=()=>({p:[],uv:[],c:[],idx:[]});
 function geometry({p,uv,c,idx}){
  const g=new T.BufferGeometry();
  for(const [key,a,n] of [['position',p,3],['uv',uv,2],['color',c,3]])if(a.length)g.setAttribute(key,new T.Float32BufferAttribute(a,n));
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;
 }
 const face=(b,i,k)=>b.idx.push(i,i+k,i+1,i+1,i+k,i+k+1);
 const stone=buffers(),surf=buffers(),shadows=buffers();
 for(const r of rocks){
  const {x,z,w,d,top,cliff,seed:a}=r,n=cliff?(compact?27:42):(compact?13:21),h=top-SEA;
  const levels=cliff?(compact?15:24):(compact?7:10);
  const base=stone.p.length/3,start=surf.p.length/3;
  for(let j=-1;j<=levels;j++){
   const t=Math.max(0,j/levels);
   for(let i=0;i<=n;i++){
    const u=i*TAU/n,f=u+a,bed=sin(f*3+.6*t)+.47*sin(f*7+2*t)+.29*cos(13*f-1.6*t);
    const crown=cliff?.41:.39+.19*sin(a);
    const scale=(1-.14*t-(.86-crown)*pow(t,13))*(.92+.19*bed+.092*sin(17*f+6*t+a)+.057*sin(31*t+a+4*f));
    const dx=w*(cos(u)*scale+t*.35*sin(a)),dz=d*(sin(u)*scale+t*.26*cos(a));
    const y=SEA+(j<0?-5:t*h*(.91+.063*cos(f*3+t*4)+.026*sin(f*11+j))+.02);
    const v=j===levels?[x+w*.35*sin(a),top,z+d*.26*cos(a)]:[x+dx,y,z+dz];
    stone.p.push(...v);stone.uv.push((v[0]*.78+v[2]*.59)/12,(v[1]+.38*v[2]-.23*v[0])/12);
    const shade=(.47+.53*t)*(.83+.26*cos(f*7+t)+.21*bed+.11*sin(j*4+u*5));
    stone.c.push(shade*.95,shade*.99,shade*1.09);
    if(i<n&&j<levels)face(stone,base+(j+1)*(n+1)+i,n+1);
    if(j===0)for(let k=0;k<2;k++){
     const e=k?3.9+1.01*sin(f*7)+.73*cos(f*11):-.20;
     surf.p.push(v[0]+cos(u)*e,SEA+.096,v[2]+sin(u)*e);surf.uv.push(i* Math.ceil(w/4)/n,k);
     if(k===0&&i<n)face(surf,start+2*i,2);
    }
   }
  }
 }
 const rock=own(new T.MeshStandardMaterial({map:stoneScan.map,normalMap:stoneScan.normalMap||mats.concrete.normalMap,normalScale:new T.Vector2(1.48,1.48),vertexColors:true,roughness:.71,metalness:.07,color:0x859fbf,flatShading:false,side:T.DoubleSide}));
 const relief=geometry(stone);
 // Blend ridge normals and face normals to retain the grain along the seams.
 const pos=relief.attributes.position,norm=relief.attributes.normal,indices=relief.index.array;
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),N=new T.Vector3();
 for(let i=0;i<indices.length;i+=3){
  A.fromBufferAttribute(pos,indices[i]);B.fromBufferAttribute(pos,indices[i+1]);C.fromBufferAttribute(pos,indices[i+2]);
  const normal=B.sub(A).cross(C.sub(A)).normalize();if(normal.lengthSq()<.5)continue;
  const j=indices[i];N.fromBufferAttribute(norm,j).lerp(normal,.30).normalize();norm.setXYZ(j,N.x,N.y,N.z);
 }
 mount(relief,rock,'basalte fracturé');
 const whitecaps=load('embruns');
 const breakwater=mount(geometry(surf),new T.MeshBasicMaterial({map:whitecaps,transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide,toneMapped:false}),'ressac');
 const waves=load('houle'),normal=load('rides',false);
 waves.repeat.set(28,28);normal.repeat.set(45,45);
 const seaMat=own(new T.MeshStandardMaterial({map:waves,emissiveMap:waves,emissive:0x7794ad,emissiveIntensity:.42,normalMap:normal,normalScale:new T.Vector2(.44,.44),metalness:.18,roughness:.49,envMapIntensity:.31}));
 basin.material=seaMat;
 const originalEnv=scene.environment,originalIntensity=scene.environmentIntensity;
 const haze=()=>{scene.fog.color.setHex(0x465573);scene.fog.density=.00103;};
 haze();sun.color.setHex(0xffdfca);sun.intensity=2.16;sun.position.set(-102,112,48);
 const fill=new T.HemisphereLight(0xc9dcff,0x686584,1.20);group.add(fill);
 const back=new T.DirectionalLight(0x83aeff,1.14);back.position.set(45,52,-90);group.add(back);
 pending.push(skyTask.then(()=>{
  if(disposed||!sky())return;
  haze();const env=own(sky().clone());env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;
  scene.environment=env;scene.environmentIntensity=.45;
 }));
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
 const ctx=canvas.getContext('2d'),grad=ctx.createRadialGradient(48,48,0,48,48,48);
 for(const [t,o] of [[0,1],[.14,.77],[.36,.4],[.68,.105],[1,0]])grad.addColorStop(t,'rgba(255,255,255,'+o+')');
 ctx.fillStyle=grad;ctx.fillRect(0,0,96,96);
 const halo=own(new T.CanvasTexture(canvas)),glows=buffers();
 function pool(b,x,y,z,w,d,hex,power=1){
  const col=new T.Color(hex).multiplyScalar(power),k=b.p.length/3;
  for(const [u,v] of [[0,0],[0,1],[1,1],[1,0]]){b.p.push(x+w*(u-.5),y,z+d*(v-.5));b.c.push(col.r,col.g,col.b);b.uv.push(u,v);}
  b.idx.push(k,k+1,k+2,k,k+2,k+3);
 }
 for(const r of rocks)pool(shadows,r.x,SEA+.044,r.z,r.w*3.86,r.d*3.86,0x010714);
 for(const f of decks)pool(shadows,f.x,SEA+.044,f.z,f.w*1.72,f.d*1.72,0x010514);
 for(const f of L.BRIDGES)pool(shadows,f.x,SEA+.041,f.z,f.w*1.8,f.d*1.8,0x010514);
 const shade=mount(geometry(shadows),new T.MeshBasicMaterial({map:halo,transparent:true,opacity:.81,depthWrite:false,vertexColors:true}),'ombres sur le bassin');shade.renderOrder=-5;
 breakwater.renderOrder=-4;
 // Batch structural steel, grating and self-lit lenses by material.
 const batches=new Map(),tmp=new T.Object3D(),axis=new T.Vector3(0,1,0);
 const metal=(c,metalness=.5,roughness=.57)=>own(new T.MeshStandardMaterial({color:c,metalness,roughness,normalMap:mats.steel.normalMap,normalScale:new T.Vector2(.22,.22)}));
 const steel=metal(0x697688),graphite=metal(0x303b50),black=metal(0x141d2a,.32),zinc=metal(0xa6b1bc),brass=metal(0xcc8737,.31);
 const lit=color=>own(new T.MeshBasicMaterial({color,toneMapped:false}));
 const litRoof=lit(0xc58b57),pink=lit(0xff298e),white=lit(0xffedcc),amber=lit(0xffb66a),ice=lit(0x76ceff);
 const unit=own(new T.BoxGeometry()),cylinder=own(new T.CylinderGeometry(1,1,1,48)),torus=own(new T.TorusGeometry(1,.052,6,24));
 function emit(g,m){
  const key=g.id+'-'+m.id;
  if(!batches.has(key))batches.set(key,{g,m,list:[]});
  tmp.updateMatrix();batches.get(key).list.push(tmp.matrix.clone());
 }
 function part(m,x,y,z,w,h,d,ry=0,rz=0,g=unit){
  tmp.position.set(x,y,z);tmp.rotation.set(0,ry,rz,'YXZ');tmp.scale.set(w,h,d);emit(g,m);
 }
 function strut(m,a,b,r){
  const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p);
  tmp.position.copy(p.addScaledVector(v,.5));tmp.scale.set(r,v.length(),r);tmp.quaternion.setFromUnitVectors(axis,v.normalize());emit(unit,m);
 }
 for(const f of decks){
  const {x,z,w,d,height:y}=f;
  if(f.id==='access'||f.id==='evacuation'){
   // Joints de dilatation et liserés du quai. Les repères restent sous les seuils.
   for(let i=1;i<w/3.8;i++)part(graphite,x-w/2+3.8*i,y+.012,z,.042,.007,d-.5);
   for(let i=1;i<d/3.8;i++)part(graphite,x,y+.012,z-d/2+3.8*i,w-.5,.007,.042);
   for(const s of [-1,1]){
    part(brass,x+s*5.1,y+.022,z,.105,.01,d-5);
    for(let i=-5;i<=5;i++)part(zinc,x+s*4.68,y+.022,z+i*2.7,.1,.01,1.3);
   }
  }
  if(f.id!=='civic'&&!L.ROOMS.some(r=>r.id===f.id)){
   // Flush deck service lanes, scuppers and emergency chevrons.
   for(const side of [-1,1]){
    const X=x+side*(w*.5-4.1);
    part(graphite,X,y+.038,z,.76,.024,d-8);
    for(let i=-1;i<=1;i++)part(steel,X+i*.22,y+.058,z,.115,.025,d-8);
    for(let i=-1;i<=1;i++){
     const Z=z+i*(d*.5-6);
     part(black,X,y+.074,Z,1.42,.022,2.1);
     for(let j=-4;j<=4;j++)part(steel,X,y+.092,Z+j*.2,1.21,.021,.088);
    }
    const Z=z+side*(d/2-5.3);
    for(let i=-4;i<=4;i++)part(brass,x+i*.59,y+.055,Z,.27,.018,1.03,-.57);
    part(zinc,x,y+.05,Z+side*.61,6.1,.013,.087);
   }
  }
  for(const s of [-1,1])for(const q of [-1,1]){
   const X=x+s*(w/2-2.1),Z=z+q*(d/2-2.1);
   // Flush deck lamps and buried conduits.
   part(black,X,y+.042,Z,1.4,.065,.63);
   part(white,X,y+.089,Z,1.05,.038,.34);
   part(steel,X+s*.70,y+.072,Z,.11,.08,.72);
   part(steel,X,(y+SEA)/2-1,Z,2.5,y-SEA+1,2.5);
   for(const drop of [1.9,4.9,8.2])part(graphite,X,y-drop,Z,3.04,.66,3.04);
   strut(steel,[X,y-7,Z],[X-s*6,y-1,Z],.67);
   strut(steel,[X,y-7,Z],[X,y-1,Z-q*6],.67);
   pool(glows,X,y+.083,Z,10,10,0xffac57,.64);
   if(f.id!=='civic'){
    part(graphite,X,y-.48,Z,2.5,.51,2.5);
    for(let k=0;k<4;k++)part(brass,X+s*(1.2+k*.54),y+.036,Z,.28,.026,1.8,.46);
   }
  }
  for(const side of [-1,1])for(const wide of [true,false]){
   const len=wide?w:d,edge=side*((wide?d:w)*.5);
   const item=(m,u,v,out,l,h,b)=>part(m,x+(wide?u:edge+side*out),y+v,z+(wide?edge+side*out:u),wide?l:b,h,wide?b:l);
   item(graphite,0,-1.02,0,len+.42,1.9,.61);
   item(steel,0,-1.96,.14,len,.23,.48);
   const n=Math.max(2,Math.round(len/6.5)),pitch=len/n;
   for(let j=0;j<n;j++){
    const u=(j+.5-n/2)*pitch;
    item(black,u,-.52,.38,pitch-.22,.68,.39);
    item(steel,u,-.86,.48,pitch-.27,.11,.39);
    item(steel,u,-.15,.42,pitch-.21,.10,.27);
    item(steel,u+pitch*.45,-1,.37,.31,1.94,.56);
    const beacon=j===0||j===n-1||j%3===1;
    item(beacon?pink:amber,u,-.45,.62,pitch*(beacon?.76:.27),beacon?.32:.19,.19);
    if(beacon){
     item(pink,u,-.10,.59,pitch*.68,.12,.27);
     pool(glows,x+(wide?u:edge),y+.079,z+(wide?edge:u),wide?pitch*1.65:3.1,wide?3.1:pitch*1.65,0xff1276,.42);
     pool(glows,x+(wide?u:edge),SEA+.14,z+(wide?edge:u),wide?8:4,wide?4:8,0xff177e,.18);
    }
    if(f.id!=='civic'&&!L.ROOMS.some(r=>r.id===f.id)){
     item(brass,u,.028,-2.36,pitch-.32,.012,.12);
     item(steel,u,.025,-2.62,pitch-.24,.015,.055);
    }
   }
  }
 }
 for(const [x,z,a,b] of L.RAILS){
  const long=abs(x-a)>abs(z-b),len=Math.hypot(x-a,z-b),n=Math.ceil(len/7);
  for(let i=0;i<n;i++){
   const k=(i+.5)/n,X=x+(a-x)*k,Z=z+(b-z)*k;
   if(decks.some(f=>abs(X-f.x)<f.w/2+.1&&abs(Z-f.z)<f.d/2+.1))continue;
   part(steel,X,6.65,Z,long?len/n+.1:.28,.45,long?.28:len/n+.1);
   part(graphite,X,7.83,Z,.53,.49,.53);
   part(white,X,8.04,Z,long?.94:.25,.18,long?.25:.94);
   pool(glows,X,8.08,Z,7,7,0xffbd72,.78);
   const offset=(len/n)*.47;
   for(const s of [-1,1])strut(steel,[X,6.53,Z],[X+(long?s*offset:0),7.6,Z+(long?0:s*offset)],.17);
  }
 }
 // Double-skin clerestories above existing rooms. Keep the technical hatches clear.
 for(const room of L.ROOMS){
  const {profile,z1,z2}=laboratoryRoofProfile(room,L.Y);
  const {x,z,w,d,h,id}=room,level=L.Y+h+.7;
  const [a,A]=profile[2],[b,B]=profile[3],angle=Math.atan2(B-A,b-a),span=Math.hypot(b-a,B-A);
  for(let i=0;i<12;i++){
   const Z=z1+(i+.5)*(z2-z1)/12;
   for(let j=0;j<4;j++){
    const k=(j+.5)/4;
    part(graphite,a+k*(b-a),A+k*(B-A)+.14,Z,span/4-.045,.19,(z2-z1)/12-.1,0,angle);
    part((i+2*j)%5===0?steel:litRoof,a+k*(b-a),A+k*(B-A)+.25,Z,span/4-.23,.035,(z2-z1)/12-.34,0,angle);
   }
   for(let j=1;j<profile.length;j++){
    const [u,v]=profile[j-1],[U,V]=profile[j];
    strut(id==='bio'?zinc:steel,[u,v+.1,Z],[U,V+.1,Z],.14);
   }
  }
  for(const s of [-1,1]){
   const X=x+s*w*.398;
   for(let k=-4;k<=4;k++){
    const Z=z+d*k*.101;
    part(black,X,level+.095,Z,w*.141,.186,d*.092);
    for(let j=-1;j<=1;j++)part(steel,X,level+.22,Z+j*d*.022,w*.133,.14,.19);
   }
   part(zinc,x+s*w*.478,level+.17,z,.18,.28,d-.32);
   for(let i=-2;i<=2;i++){
    part(black,x+i*w*.19,level-.37,z+s*(d/2+.52),w*.18,.73,.6);
    part(i===0?pink:amber,x+i*w*.19,level-.33,z+s*(d/2+.86),w*.138,.20,.11);
   }
  }
 }
 // Vérité: keep both memory columns visible through the original chamber.
 const core=L.MACHINES.find(v=>v.id==='truth'),cx=core.x,cz=core.z;
 for(const [height,radius,thick,mat] of [[.45,9.98,.86,graphite],[1.04,9.97,.31,pink],[1.43,9.94,.4,steel],[18.00,9.93,.44,steel],[18.55,9.98,.45,pink],[19.1,9.99,.53,black],[19.8,9.99,.4,steel],[20.06,8.67,.11,black],[20.16,7.93,.18,steel],[20.29,5.86,.11,graphite],[20.4,4.2,.14,black]]){
  part(mat,cx,L.Y+height,cz,radius,thick,radius,0,0,cylinder);
 }
 for(let i=0;i<24;i++){
  const a=i/24*TAU;
  const around=(m,r,h,w,H,d)=>part(m,cx+sin(a)*r,L.Y+h,cz+cos(a)*r,w,H,d,a);
  around(steel,7.42,20.31,1.61,.14,1.44);
  around(i%3===0?pink:zinc,9.26,20.13,1.94,.13,.22);
  if(i%3===0){
   around(graphite,9.56,9.8,.78,16.3,.76);
   around(steel,9.97,10.2,.22,14.4,.15);
   around(ice,9.99,13.3,.23,1.41,.2);
   for(const y of [2.4,16.8])around(steel,9.47,y,1.37,1.55,1.12);
   pool(glows,cx+10*sin(a),L.Y+.087,cz+10*cos(a),10,10,0xff1989,.86);
  }
  if(i%3===1)for(const [r,m] of [[2.28,steel],[2.03,black],[1.81,ice],[1.62,graphite]]){
   part(m,cx+sin(a)*9.48,L.Y+10,cz+cos(a)*9.48,r,r,r,a,0,torus);
  }
 }
 // Residential and process towers follow the cliff line. Windows are recessed luminous service slots.
 for(let i=0;i<34;i++){
  const x=-252+i*15.3+4*sin(27*i),z=-155-13*cos(i*2.7)-(x>36&&x<104?24:0);
  const top=29+17*sin(i*.78)+12*cos(i*9.1),w=8+2*sin(i*7.7),d=8+2*cos(i*1.76);
  part(graphite,x,(SEA+top)/2,z,w,top-SEA+1,d);
  part(steel,x-w*.26,(top+SEA)/2,z+d*.52,w*.16,top-SEA+3,1.05);
  part(black,x+.6,top-1,z,w+1,2.6,d+.9);
  part(steel,x+.4,top+1,z,w*.65,2.4,d*.69);
  if(i%2===0)part(pink,x+.7,top-.62,z+d/2+.55,w*.73,.52,.24);
  for(let k=0;k<2;k++){
   const xx=x+w*(k*.22+.02);
   part(black,xx,(top+SEA)*.5,z+d*.5,w*.18,top-SEA,.38);
   for(let y=top-4;y>SEA+1;y-=2.38)if(sin(y*3+i*8+k)>.03)part(k?amber:white,xx,y,z+d*.5+.22,w*.135,.72,.16);
  }
  if(i%4===0){
   part(steel,x,top+4,z,.25,7,.25);part(pink,x,top+7.61,z,.43,.55,.43);
  }
 }
 // The brightest lenses have a soft optical fringe. No extra point lights per instance.
 const glow=mount(geometry(glows),new T.MeshBasicMaterial({map:halo,transparent:true,vertexColors:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}),'lumière rasante');
 glow.renderOrder=2;
 let parts=0;
 for(const {g,m,list} of batches.values()){
  const mesh=new T.InstancedMesh(g,m,list.length);
  list.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.computeBoundingSphere();mesh.userData.noWorldShadow=true;
  mesh.name='Vesper / modules '+m.color.getHexString();group.add(mesh);owned.add(mesh);parts+=list.length;
 }
 return {ready:Promise.all(pending),stats:{rocks:rocks.length,decks:decks.length,parts,draws:group.children.filter(c=>c.isMesh).length},
  update(t,camera){
   const f=clamp(((camera?.position.y??9)-25)/115);
   scene.fog.density=.00215-.00139*f;
   waves.offset.set(.0038*t,-.0021*t);normal.offset.set(-.006*t,.004*t);
   const tide=sampleWaterField(0,0,t,{flow:.71,low:compact});
   whitecaps.offset.x=t*.024;breakwater.material.opacity=.89+.34*tide.h;
   breakwater.position.y=.12*tide.h;
  },
  dispose(){
   disposed=true;group.removeFromParent();scene.environment=originalEnv;scene.environmentIntensity=originalIntensity;
   for(const o of owned)o.dispose();owned.clear();
  }};
}
