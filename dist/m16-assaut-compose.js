import {ASSAUT_LAMPS,ASSAUT_SHRUBS} from './m16-assaut-plan.js?v=m16-assaut-3';

const rnd=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export function createAssautDressing(T,{root,mats,geo,inst,box,beam,light,mesh,compact}){
 const owned=[],keep=m=>(owned.push(m),m);
 const materials=[
  ['courBarrier','concrete',0xbdc0bb,.025,.86],
  ['courPolymer','dark',0x67807b,.105,.91],
  ['courOlive','steel',0x9b9b81,.135,.81],
  ['courFitting','steel',0x8e9ba8,.38,.72],
  ['courRubber','rubber',0x343b3c,.020,.94],
  ['courPink','redPaint',0xd17a91,.045,.90],
 ];
 for(const [name,base,hex,metalness,roughness] of materials){
  const m=keep(mats[base].clone());m.color.setHex(hex);m.metalness=metalness;m.roughness=roughness;
  if(name==='courPink'){m.emissive.setHex(0x371820);m.emissiveIntensity=.20;}
  mats[name]=m;
 }
 const rounded=keep(new T.BoxGeometry(1,1,1,3,3,3)),pos=rounded.attributes.position,a=new T.Vector3(),b=new T.Vector3();
 for(let i=0;i<pos.count;i++){
  a.fromBufferAttribute(pos,i);b.copy(a).clampScalar(-.425,.425);
  a.sub(b).normalize().multiplyScalar(.075).add(b);pos.setXYZ(i,a.x,a.y,a.z);
 }
 rounded.computeVertexNormals();geo.courBevel=rounded;
 const B=(m,x,y,z,w,h,d)=>box(x,y,z,w,h,d,m);
 const R=(m,x,y,z,w,h,d)=>inst('courBevel',m,x,y,z,w,h,d);
 const plateCan=document.createElement('canvas');plateCan.width=192;plateCan.height=96;
 const p=plateCan.getContext('2d');p.fillStyle='#827b6b';p.fillRect(0,0,192,96);
 p.fillStyle='#2d302e';p.fillRect(5,5,182,86);p.fillStyle='#d9c9a8';p.font='bold 34px monospace';p.fillText('Q-07',14,43);p.font='700 18px monospace';p.fillText('SERVICE ORDRE',14,70);
 for(let j=0;j<23;j++){p.fillStyle='#d2be9c';p.globalAlpha=.6+(j%3)*.10;p.fillRect(15+j*6.8,77,1+(j%3),7);}
 const plateMap=keep(new T.CanvasTexture(plateCan));plateMap.colorSpace=T.SRGBColorSpace;
 const plate=keep(new T.MeshStandardMaterial({map:plateMap,roughness:.89,metalness:.035}));
 const tag=keep(new T.PlaneGeometry(1,1));
 const fogCanvas=document.createElement('canvas');fogCanvas.width=128;fogCanvas.height=128;
 const fg=fogCanvas.getContext('2d'),fade=fg.createRadialGradient(64,64,5,64,64,62);
 fade.addColorStop(0,'rgba(24,28,30,.57)');fade.addColorStop(.55,'rgba(22,25,27,.31)');fade.addColorStop(1,'rgba(22,25,27,0)');fg.fillStyle=fade;fg.fillRect(0,0,128,128);
 const shadeTex=keep(new T.CanvasTexture(fogCanvas));shadeTex.colorSpace=T.SRGBColorSpace;
 const shade=keep(new T.MeshBasicMaterial({map:shadeTex,transparent:true,opacity:.83,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
 const shadePlane=keep(new T.PlaneGeometry(1,1));
 function contact(o){
  const p=mesh(shadePlane,shade,o.x,12.068,o.z+.04);p.rotation.x=-Math.PI*.5;p.scale.set(o.w*1.30,o.d*1.62,1);p.renderOrder=2;
 }
 function cargo(o){
  contact(o);
  const stack=o.id==='caisses-ouest'?3:2, layer=(o.h-.12)/stack;
  for(let i=0;i<stack;i++){
   const shift=(i===1?.06:i===2?-.12:0),x=o.x+shift,z=o.z+(i===1?.052:-.012);
   const w=o.w*(1-i*.045),d=o.d*(1-i*.052),top=o.y+.12+(i+1)*layer,y=top-layer*.52;
   const body=i===1?'courOlive':'courPolymer';
   for(const a of [-1,1]){
    R('courRubber',x+a*w*.33,y-layer*.36,z,.25,layer*.26,d*.83);
    R('courFitting',x+a*w*.455,y+.061,z,.13,layer*.70,d*.84);
   }
   R(body,x,y,z,w-.054,layer*.77,d-.028);
   R('courRubber',x,top-layer*.168,z,w+.048,.052,d+.050);
   R(body,x,top-layer*.068,z,w+.085,.089,d+.070);
   for(const a of [-1,1])for(const q of [-1,1]){
    R('courFitting',x+a*w*.445,top-layer*.17,z+q*d*.46,.22,.21,.17);
    for(const dy of [-.085,.024])R('courRubber',x+a*w*.445,top-layer*.17+dy,z+q*(d*.46+.092),.038,.033,.024);
   }
   for(const zSign of [-1,1]){
    const face=z+zSign*(d*.50+.012);
    for(const a of [-1,1]){
     const xx=x+a*w*.298;
     R('courRubber',xx,y+.071,face,.205,layer*.60,.085);
     R('courFitting',xx,y+.103,face+zSign*.053,.145,.126,.055);
     R('courRubber',xx,y+.113,face+zSign*.091,.071,.047,.021);
     B('courFitting',xx,y-.007,face+zSign*.055,.184,.023,.052);
    }
    for(const a of [-1,1])R('courFitting',x+a*.13,y-.074,face+zSign*.021,.075,.19,.075);
    B('courRubber',x,y-.128,face+zSign*.073,.29,.061,.088);
    for(let n=0;n<6;n++)R(body,x+(n-2.5)*w*.121,y-.135,face,.081,.099,.045);
   }
   if(i===stack-1){
    const tagMesh=mesh(tag,plate,x-w*.196,y+.028,z+d*.50+.028);tagMesh.scale.set(w*.205,.181,1);tagMesh.receiveShadow=true;
    for(const a of [-1,1])R('courFitting',x+a*w*.39,top-.007,z,.098,.024,d*.70);
    const ww=w*.30;
    for(let k=0;k<6;k++)R(body,x+(k-2.5)*ww*.28,top-.018,z,.077,.034,d*.46);
   }
  }
 }
 function pole(o){
  const x=o.x,z=o.z,y=o.y;
  B('courBarrier',x,y+.19,z,.67,.38,.65);R('courFitting',x,y+.405,z,.37,.11,.39);
  for(const a of [-1,1])for(const b of [-1,1])R('courFitting',x+a*.191,y+.46,z+b*.190,.083,.05,.083);
  beam([x,y+.45,z],[x+.017,y+o.h-.43,z],.135,'courFitting');
  B('courPolymer',x,y+1.23,z+.09,.23,.47,.108);
  B('courRubber',x,y+1.27,z+.155,.135,.23,.044);
  beam([x,y+o.h-.56,z],[x+.88,y+o.h-.56,z],.113,'courFitting');
  for(const [i,xx] of [x+.10,x+.64].entries()){
   const zz=z+.13-i*.06, yy=y+o.h-.48+i*.09;
   R('courPolymer',xx,yy,zz,.42,.33,.31);
   B('courFitting',xx,yy+.072,zz+.163,.442,.087,.20);
   B('ceramic',xx,yy,zz+.187,.351,.22,.031);
   B('warm',xx,yy-.005,zz+.209,.267,.119,.021);
   beam([xx-.16,yy+.11,zz-.093],[xx+.075,yy-.15,zz-.093],.049,'courFitting');
  }
  light(x+.38,y+o.h-.48,z+.73,0xeed3b1,94,15.2);
 }
 for(const v of ASSAUT_LAMPS)pole(v);
 const fill=new T.DirectionalLight(0xb6c4d2,0),fillTarget=new T.Object3D();
 fill.name='Cour ORDRE / ciel couvert';fill.position.set(97,25,-49);fillTarget.position.set(107,14,-79);root.add(fill,fillTarget);fill.target=fillTarget;
 const downLights=[];
 for(const a of ASSAUT_LAMPS){
  const s=new T.SpotLight(0xf3d9b8,0,24,.75,.83,1.96);
  s.position.set(a.x+.37,a.y+a.h-.49,a.z+.46);
  s.target.position.set(a.x+(a.x<100?4.7:-4.3),12.12,a.z-1.6);
  root.add(s,s.target);downLights.push(s);
 }
 // Blades with bend, varied leaf width and color near the edges of the principal lane.
 const patches=[
  [93.78,-62.47,1.38,.67],[95.7,-60.59,.70,.41],[97.81,-60.23,.54,.35],[98.41,-63.20,.56,.14],
  [99.69,-60.52,.46,.12],[111.76,-68.07,.75,.32],[113.71,-70.95,.94,.43],[115.81,-68.42,.51,.28],
  [89.72,-74.08,1.20,.45],[121.08,-74.08,1.69,.55],[125.68,-77.93,1.64,.58],
 ];
 const vertices=[],colors=[],inds=[],random=rnd(71903),c0=new T.Color(),c1=new T.Color();
 function push(x,y,z,color){
  vertices.push(x,y,z);colors.push(color.r,color.g,color.b);
 }
 for(const [x,z,rx,rz] of patches){
  for(let i=0,n=compact?43:91;i<n;i++){
   const ang=random()*Math.PI*2,r=Math.sqrt(random()),xx=x+rx*Math.cos(ang)*r,zz=z+rz*Math.sin(ang)*r,h=.045+random()*.31;
   const stemWidth=.009+random()*.025,y=12.064,dx=(random()-.5)*.24,dz=(random()-.5)*.18;
   c0.setHex(random()>.65?0x566446:0x324331);c1.setHex(random()>.43?0x768963:0x597549);
   const ii=vertices.length/3,ss=Math.cos(ang)*stemWidth,tt=Math.sin(ang)*stemWidth;
   push(xx-ss,y,zz-tt,c0);push(xx+ss,y,zz+tt,c0);
   push(xx+dx*.33-ss*.53,y+h*.54,zz+dz*.37-tt*.53,c1);push(xx+dx*.33+ss*.53,y+h*.54,zz+dz*.37+tt*.53,c1);
   push(xx+dx,y+h,zz+dz,c1);
   inds.push(ii,ii+1,ii+2,ii+1,ii+3,ii+2,ii+2,ii+3,ii+4);
  }
 }
 // Individual leaf facets are batched with the grasses; branches meet the real roots at the flank.
 for(const [k,o] of ASSAUT_SHRUBS.entries()){
  const scale=k?0.80:1.04,crown=k?2.36:2.99;
  for(let fan=0;fan<9;fan++){
   const angle=(fan/9)*Math.PI*2+.24,rx=Math.cos(angle),rz=Math.sin(angle);
   const length=(.45+random()*.83)*scale,dy=.88+random()*1.14;
   const a=[o.x+rx*.065,12.12,o.z+rz*.066],b=[o.x+rx*length*.57,12+dy*.57,o.z+rz*length*.57],d=[o.x+rx*length,12+dy,o.z+rz*length];
   beam(a,b,.055*scale,'courRubber');beam(b,d,.035*scale,'courRubber');
  }
  for(let n=0,count=compact?107:285;n<count;n++){
   const ang=random()*Math.PI*2,pot=Math.sqrt(random()),xx=o.x+Math.cos(ang)*pot*1.52*scale,zz=o.z+Math.sin(ang)*pot*1.24*scale,y=12.22+(.16+random()*.78)*(crown-pot*.77);
   const tilt=(random()-.5)*.24,spread=.039+random()*.069,l=.071+random()*.12,r=Math.cos(ang),t=Math.sin(ang),n0=vertices.length/3;
   c0.setHex(random()>.65?0x4c603e:0x293f31);c1.setHex(random()>.48?0x718758:0x4d6444);
   push(xx-r*l,y-tilt,zz-t*l,c0);push(xx+t*spread,y+.026,zz-r*spread,c1);
   push(xx+r*l,y+tilt,zz+t*l,c1);push(xx-t*spread,y+.008,zz+r*spread,c0);
   inds.push(n0,n0+1,n0+2,n0,n0+2,n0+3);
  }
 }
 const plant=keep(new T.BufferGeometry());
 plant.setAttribute('position',new T.Float32BufferAttribute(vertices,3));plant.setAttribute('color',new T.Float32BufferAttribute(colors,3));plant.setIndex(inds);plant.computeVertexNormals();
 const herb=keep(new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,roughness:.95,metalness:0}));
 const plantMesh=mesh(plant,herb,0,0,0);plantMesh.name='ORDRE / herbes dans les fissures';plantMesh.receiveShadow=true;plantMesh.userData.noWorldShadow=true;
 let active=false;
 return {
  cargo,contact,
  update(player){
   const on=!!(player&&player.x>80&&player.x<134&&player.z>-90&&player.z<-49);
   if(active===on)return;active=on;fill.intensity=on?(compact?.41:.52):0;
   for(const s of downLights)s.intensity=on?(compact?365:635):0;
  },
  stats:()=>({patches:patches.length,shrubs:ASSAUT_SHRUBS.length,practicals:ASSAUT_LAMPS.length,lit:active}),
  dispose(){fill.removeFromParent();fillTarget.removeFromParent();for(const s of downLights){s.target.removeFromParent();s.removeFromParent();s.dispose?.();}for(const o of owned)o.dispose();}
 };
}
