import {registerCampaignFixture} from './campaign-optics.js?v=1';
/** Les Sables muets — ancienne mine. Le plan du sol, les murs et les collisions
 * procèdent de la même union de rectangles, pour conserver des passages nets. */
export const MINE_CARD=Object.freeze({x:10.9,z:9.55});
export const MINE_GATE=Object.freeze({x:0,z:31.18});
const R=[
 [-2.4,2.4,-2.5,18.3], [2.4,13.2,7.15,12.05],
 [-12.9,-2.4,13.7,18.3],[-12.9,-8.25,18.3,30.75],
 [-8.25,2.32,26.39,30.75],[-2.15,2.15,30.75,32.14]
];
const inMine=(x,z)=>R.some(([a,b,c,d])=>a<x&&x<b&&c<z&&z<d);
const frac=x=>x-Math.floor(x);
const rand=(x,z=0)=>frac(Math.sin(x*127.1+z*311.7)*43758.5453);
function grain(x,z){
 const a=Math.floor(x),b=Math.floor(z);
 const smooth=t=>t*t*(3-2*t),u=smooth(x-a),v=smooth(z-b);
 return (1-v)*((1-u)*rand(a,b)+u*rand(a+1,b))+v*((1-u)*rand(a,b+1)+u*rand(a+1,b+1));
}
function fracture(x,z,k=12){
 let a=1e5,b=1e5;const i=Math.floor(x/k),j=Math.floor(z/k);
 for(let u=i-1;u<i+2;u++)for(let v=j-1;v<j+2;v++){
  const dx=x/k-u-.14-.72*rand(u,v),dz=z/k-v-.13-.71*rand(v*1.72,u*.7);
  const d=dx*dx+dz*dz;if(d<a){b=a;a=d;}else if(d<b)b=d;
 }
 return [a,b-a];
}
const field=(x,z)=>Math.sin(x*.77+z*1.25)*.41+Math.sin(x*2.7-z*.64)*.23+Math.sin(x*4.4+z*3)*.10;
function mineTexture(T,type){
 const n=128,a=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=4*(y*n+x),f=rand(x,y),u=x/n,v=y/n;
  let v0=128+10*Math.sin(x*.093+y*.23)+8*Math.sin(x*.43-y*.038)+25*(f-.5);
  if(type==='rock'){
   const [cell,edge]=fracture(x+(grain(x/12,y/13)-.5)*12,y+(grain(y/18,x/15)-.5)*9,21);
   v0=128+56*(grain(x/18,y/23)-.5)+37*(grain(x/6,y/8)-.5)+18*(grain(x/2.5,y/2.2)-.5)
      +15*(f-.5)+26*cell-(edge<.045?21*(1-edge/.045):0);
  }
  if(type==='wood')v0=156+23*Math.sin((x+4*Math.sin(y*.049))*1.07)+8*Math.sin(y*.22)+24*(f-.5)-(x%29===0?36:0);
  if(type==='iron')v0=164+17*(f-.5)+7*Math.sin(y*.65)+(f>.965?27:0);
  a[i]=v0+(type==='iron'?0:type==='wood'?13:5);a[i+1]=v0;a[i+2]=v0-(type==='iron'?0:6);a[i+3]=255;
 }
 const t=new T.DataTexture(a,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t;
}
export function buildMine(T,scene,{low=false}={}){
 const group=new T.Group();group.name='Les Sables muets · Mine abandonnée';scene.add(group);
 const map=mineTexture(T,'rock'),woodTex=mineTexture(T,'wood'),metal=mineTexture(T,'iron');
 const std=(color,roughness,map,metalness=0,more={})=>new T.MeshStandardMaterial({color,roughness,map,metalness,...more});
 const rock=std(0x8a7561,.98,map,0,{vertexColors:true,side:T.DoubleSide,bumpMap:map,bumpScale:.21});
 const floor=std(0x675342,.99,map,0,{vertexColors:true,side:T.DoubleSide,bumpMap:map,bumpScale:.075});
 const timber=std(0x665348,.92,woodTex),iron=std(0x919191,.55,metal,.61),dark=std(0x313131,.80,metal,.40),rust=std(0x585858,.78,metal,.45),cable=std(0x2a2a2a,.94,metal,.24),
 plate=std(0x797979,.63,metal,.56);
 const amber=new T.MeshStandardMaterial({color:0xb6884f,emissive:0x9a602b,emissiveIntensity:.23,roughness:.85});
 const led=new T.MeshStandardMaterial({color:0xe5e5e5,emissive:0xd6d6d6,emissiveIntensity:.20,roughness:.9});
 const boxGeo=new T.BoxGeometry(1,1,1),tubGeo=new T.CylinderGeometry(1,1,1,low?7:10),pebble=new T.IcosahedronGeometry(1,0),batches=new Map(),tmp=new T.Object3D(),scratch=new T.Matrix4(),v1=new T.Vector3(),v2=new T.Vector3(),up=new T.Vector3(0,1,0);
 function emit(m,g,x,y,z,w,h,d,yaw=0,angle=0){
  tmp.position.set(x,y,z);tmp.rotation.set(0,yaw,angle);tmp.scale.set(w,h,d);tmp.updateMatrix();
  const id=m.id+'|'+g.id;if(!batches.has(id))batches.set(id,{m,g,matrices:[]});batches.get(id).matrices.push(tmp.matrix.clone());
 }
 function beam(m,a,b,r,g=tubGeo){
  v1.set(...a);v2.set(...b).sub(v1);tmp.position.copy(v1).addScaledVector(v2,.5);tmp.scale.set(r,v2.length(),r);tmp.quaternion.setFromUnitVectors(up,v2.normalize());tmp.updateMatrix();
  const id=m.id+'|'+g.id;if(!batches.has(id))batches.set(id,{m,g,matrices:[]});batches.get(id).matrices.push(tmp.matrix.clone());
 }
 const box=(m,x,y,z,w,h,d,yaw=0,angle=0)=>emit(m,boxGeo,x,y,z,w,h,d,yaw,angle);
 const solids=[];
 const hit=(x,z,hx,hz,height=3.9,y=0)=>solids.push({x,z,hx,hz,height,y,surface:'stone',noMantle:true});
 const ys=3.64;
 // Build continuous roof/floor by rect, with no overlapping planar faces.
 function panelMesh(material,rects,roof=false){
  const pp=[],cc=[],uu=[],ix=[];let k=0;
  for(const [a,b,c,d] of rects){
   const nx=Math.max(2,Math.ceil((b-a)/1.01)),nz=Math.max(2,Math.ceil((d-c)/1.05)),s=pp.length/3;
   for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const x=a+(b-a)*i/nx,z=c+(d-c)*j/nz,f=field(x,z);
    const y=roof?ys+f*.42+.11*Math.cos(x*.85):-.014+f*.046;
    pp.push(x,y,z);uu.push(x*.43,z*.39);const tint=.85+f*.25+rand(x,z)*.20;cc.push(tint,tint,tint*.95);
    if(i&&j){const q=s+j*(nx+1)+i;ix.push(q-nx-2,q-1,q-nx-1,q-1,q,q-nx-1);}
   }
  }
  const geo=new T.BufferGeometry();for(const [n,p,sz] of [['position',pp,3],['uv',uu,2],['color',cc,3]])geo.setAttribute(n,new T.Float32BufferAttribute(p,sz));geo.setIndex(ix);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,material);group.add(mesh);return ix.length/3;
 }
 let tris=panelMesh(floor,R)+panelMesh(rock,R,true);
 const xx=[...new Set(R.flatMap(r=>r.slice(0,2)))].sort((a,b)=>a-b),zz=[...new Set(R.flatMap(r=>r.slice(2)))].sort((a,b)=>a-b),walls=[];
 for(const x of xx)for(let j=1;j<zz.length;j++){
  const a=zz[j-1],b=zz[j],mid=(a+b)*.5,p=inMine(x-.04,mid),q=inMine(x+.04,mid);if(p!==q)walls.push({x,a,b,sign:p?1:-1,zAxis:true});
 }
 for(const z of zz)for(let j=1;j<xx.length;j++){
  const a=xx[j-1],b=xx[j],mid=(a+b)*.5,p=inMine(mid,z-.04),q=inMine(mid,z+.04);
  if(p!==q&&!(z===32.14&&mid>-2.15&&mid<2.15))walls.push({z,a,b,sign:p?1:-1,zAxis:false});
 }
 const wp=[],wc=[],wu=[],wi=[];
 for(const {x,z,a,b,sign,zAxis} of walls){
  const n=Math.max(2,Math.ceil((b-a)/.76)),levels=low?5:7,s=wp.length/3;
  if(zAxis)hit(x+sign*.16,(a+b)*.5,.20,(b-a)*.5+.015);
  else hit((a+b)*.5,z+sign*.16,(b-a)*.5+.015,.20);
  for(let i=0;i<=n;i++)for(let j=0;j<=levels;j++){
   const k=a+(b-a)*i/n,y=-.16+(ys+.48)*j/levels+(j>0&&j<levels?(rand(k,j)-.5)*.19:0),norm=Math.sin(Pi*(k-a)/Math.max(.001,b-a));
   const protrude=norm*(field(k,y)*.58+(rand(k,y)-.5)*.22-.10);
   const wx=zAxis?x+sign*protrude:k,wz=zAxis?k:z+sign*protrude;
   wp.push(wx,y,wz);wu.push(k*.43,y*.52);const tint=.74+.25*rand(k,y)+.12*Math.sin(y*2.1+k*.82);
   wc.push(tint*.98,tint,tint*1.03);
   if(i&&j){const t=s+i*(levels+1)+j,prev=t-levels-1;wi.push(prev-1,t-1,prev,t-1,t,prev);}
  }
 }
 const wg=new T.BufferGeometry();for(const [n,p,sz] of [['position',wp,3],['uv',wu,2],['color',wc,3]])wg.setAttribute(n,new T.Float32BufferAttribute(p,sz));wg.setIndex(wi);wg.computeVertexNormals();group.add(new T.Mesh(wg,rock));tris+=wi.length/3;
 // Frames are old mine supports, not bulky technological arches. Nails and splice plates are visible close up.
 function frame(x,z,w,alongX,i){
  const yaw=alongX?Pi*.5:0,c=Math.cos(yaw),s=Math.sin(yaw);
  const local=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v];
  for(const side of [-1,1]){
   const [px,py,pz]=local(side*w*.5,1.63,0);box(timber,px,py,pz,.205,3.35,.245,yaw,side*.017);
   box(dark,...local(side*w*.5,.13,-.126),.25,.25,.034,yaw);
   box(iron,...local(side*w*.5,2.91,-.129),.28,.15,.040,yaw);
   for(const a of [-1,1])box(rust,...local(side*w*.5+a*.072,2.91,-.155),.023,.025,.025,yaw);
   beam(timber,local(side*w*.48,2.48,0),local(side*w*.34,3.33,0),.15,boxGeo);
  }
  box(timber,...local(0,3.30,0),w+.42,.24,.31,yaw);
  box(dark,...local(0,3.43,0),w+.48,.028,.44,yaw);
 }
 const rows=[[0,1.3,4.0,0],[0,4.4,4.0,0],[0,13.4,4.0,0],[0,16.9,4.0,0],[5.3,9.6,4.24,1],[9.15,9.6,4.24,1],[-5.65,16.0,3.93,1],[-8.75,16.0,3.93,1],[-10.6,21.5,4.12,0],[-10.6,25.3,4.12,0],[-5.8,28.55,3.78,1],[-2.8,28.55,3.78,1]];
 rows.forEach(([x,z,w,a],i)=>frame(x,z,w,a,i));
 function rails(path){
  for(const [i,[a,b]] of path.entries()){
   const len=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
   for(const side of [-1,1]){
    const p=[a[0]+dz*.43*side,.066,a[1]-dx*.43*side],q=[b[0]+dz*.43*side,.066,b[1]-dx*.43*side];
    beam(iron,p,q,.065,boxGeo);
   }
   for(let t=.52;t<len-.14;t+=.61){
    const x=a[0]+dx*t,z=a[1]+dz*t;box(timber,x,.024,z,1.23,.085,.20,Math.atan2(dx,dz));for(const sign of [-1,1])
     box(dark,x+sign*dz*.43,.077,z-sign*dx*.43,.125,.035,.15,Math.atan2(dx,dz));
   }
  }
 }
 rails([[[0,-1],[0,14.4]],[[0,14.4],[-1.4,16.45]],[[-1.4,16.45],[-9.65,16.45]],[[.3,9.58],[11.3,9.58]]]);
 // Lateral services become increasingly recent: old cable trunking at the portal only.
 function wallFeed(x,z,y,len,alongX=false,dir=1,full=true){
  const delta=[alongX?dir:0,alongX?0:dir],mat=[dark,rust,cable,iron,cable],radii=[.045,.055,.036,.089,.031];
  for(let j=0;j<(full?5:2);j++){
   const sx=x+(alongX?0:(j%2)*.10),sz=z+(alongX?(j%2)*.10:0),yy=y-j*.164;
   beam(mat[j],[sx,yy,sz],[sx+len*delta[0],yy,sz+len*delta[1]],radii[j]);
   for(let t=.55;t<len;t+=1.38){
    box(iron,sx+delta[0]*t,yy,sz+delta[1]*t,alongX?.080:.198,.091,alongX?.20:.080);
   }
  }
 }
 wallFeed(-2.27,-1,2.69,13.7,false,1,false);wallFeed(-12.72,18.6,2.4,7.9);
 wallFeed(-8.1,26.54,2.8,9.38,true);wallFeed(-7.8,30.55,2.72,5.25,true);
 for(const x of [-1.6,-.9,.85,1.44]){
  beam(cable,[x,2.86,30.35],[x,2.96,31.2],.058);beam(dark,[x,2.86,30.35],[x-.4,2.77,29.8],.06);
 }
 for(let i=0;i<(low?58:87);i++){
  const q=R[i%4],x=q[0]+.18+(q[1]-q[0]-.36)*rand(i,193),z=q[2]+.16+(q[3]-q[2]-.32)*rand(i,71);
  const a=.023+Math.pow(rand(i,5),2)*.18;emit(i%3?floor:rust,pebble,x,.014,z,a,a*.40,a*.73,rand(i,31)*6.28,rand(i,9));
 }
 function crate(x,z,n=.88){
  box(timber,x,n*.36,z,n,n*.72,n*.68);for(const q of [-1,1]){box(dark,x+q*n*.38,n*.72+.028,z,n*.10,.075,n*.71);
   box(rust,x+q*n*.34,n*.40,z-n*.35,n*.12,.08,.04);}
 }
 crate(12.38,11.3,.77);crate(11.9,11.26,.68);crate(-12.38,19.1,1.07);
 // Counterweight winch remnants and labelled issue desk in right gallery.
 box(timber,11.75,.91,9.50,.95,.16,1.00);
 for(const z of [9.07,9.90])box(rust,11.69,.45,z,.73,.91,.10);
 box(dark,11.59,1.04,9.48,.21,.21,.30);
 // Rail cart, reconstructed as a tub over an axle cradle, pushed against the north side.
 const cartX=6.74,cartZ=10.69;
 box(dark,cartX,.31,cartZ,1.33,.16,.79);box(rust,cartX,.48,cartZ,1.23,.20,.71);
 for(const a of [-1,1]){
  const o=[cartX+a*.67,.76,cartZ];box(rust,...o,.095,.64,.98,0,-a*.15);
  box(iron,cartX+a*.70,1.05,cartZ,.085,.081,.98);
  box(rust,cartX,.77,cartZ+a*.444,1.36,.62,.086);
  for(const x of [-.40,.41]){
   beam(dark,[cartX+x,.152,cartZ+a*.35],[cartX+x,.152,cartZ+a*.52],.195);
   beam(iron,[cartX+x,.152,cartZ+a*.496],[cartX+x,.152,cartZ+a*.56],.061);
  }
 }
 for(let i=0;i<15;i++){
  const x=cartX+(rand(i,22)-.5)*1.10,z=cartZ+(rand(i,44)-.5)*.73;emit(floor,pebble,x,.69+rand(i,2)*.14,z,.11+rand(i,18)*.14,.12,.17,i*2.36);
 }
 hit(cartX,cartZ,.75,.49,1.05);
 // Rubble accumulates below fractures and along the timber feet, not in the access lane.
 for(const [ox,oz] of [[-2.19,3.55],[2.12,12.41],[11.3,11.73],[-11.87,18.42],[-12.56,24.71],[-8.1,30.50],[1.60,30.4]]){
  for(let i=0;i<(low?9:15);i++){
   const k=i+ox*31+oz*17,x=ox+(rand(k,23)-.5)*.84,z=oz+(rand(k,12)-.5)*1.11;
   const a=.063+rand(k,13)*.22;emit(i%4===0?rust:floor,pebble,x,a*.28,z,a,a*(.35+rand(k,21)*.2),a*.77,rand(k,28)*6.28,rand(k,7)*.78);
  }
 }

 const badge=new T.Mesh(boxGeo,led);badge.scale.set(.122,.017,.19);badge.position.set(11.49,1.072,9.40);badge.rotation.y=-.19;group.add(badge);
 function text(lines,x,y,z,w,h,yaw=0,color='#c4b8a0'){
  const c=document.createElement('canvas');c.width=512;c.height=192;const p=c.getContext('2d');p.fillStyle='#242627';p.fillRect(0,0,512,192);
  p.strokeStyle='#716c62';p.lineWidth=7;p.strokeRect(4,4,504,184);p.fillStyle=color;
  p.font='bold 46px monospace';p.fillText(lines[0],31,79,453);p.font='22px monospace';p.fillText(lines[1],31,139,453);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(new T.PlaneGeometry(w,h),std(0xc9c5be,.92,tex,0,{side:T.DoubleSide}));o.rotation.y=yaw;o.position.set(x,y,z);group.add(o);
 }
 text(['OUVRAGE NORD','EXTRACTION / ACCÈS TECHNIQUE'],1.15,1.78,13.69,1.25,.46,Pi);
 text(['REGISTRE','CHEF DE POSTE / REMISE DES BADGES'],11.72,1.82,10.36,1.42,.51,-Pi*.5);
 text(['ORDRE · ZÉRO','ACCÈS TECHNIQUE / DISSIMULÉ'],0,3.48,31.01,2.04,.42,Pi,'#d1d1d1');
 // Minimal sealed incandescent fixtures. They orient the player without lighting the entire quarry.
 for(const [x,z] of [[-.85,4.4],[2.67,9.58],[-8.85,16.9],[-8.8,24.4],[-2.8,28.4]]){
  box(dark,x,3.05,z,.31,.16,.29);box(amber,x,2.965,z,.23,.047,.18);registerCampaignFixture(group,{position:[x,2.965,z],color:0xffbc82,size:[.23,.047,.18],kind:'bulb',power:.62,local:true});
 }
 for(const [x,z,p,c] of [[-1.10,3.55,18,0xffac69],[2.83,9.65,14,0xffb46e],[-9.26,22.5,17,0xeeb876],[1.01,30.15,11,0xefefef]]){
  const light=new T.PointLight(c,p,8,2);light.position.set(x,2.23,z);group.add(light);
 }
 // Main door at the blind elbow. A real clearance opens across the through-route.
 const leaf=new T.Group();leaf.position.set(0,0,31.37);group.add(leaf);
 for(const a of [-1,1]){
  box(iron,a*1.27,1.45,31.37,.29,2.90,.6);box(dark,a*1.257,1.45,31.015,.25,2.91,.12);
  box(plate,a*1.90,1.59,31.47,.66,3.19,.47);hit(a*1.76,31.52,.38,.29,3.2);
 }
 box(iron,0,3.13,31.39,2.75,.43,.68);box(rust,0,2.94,31.03,2.44,.075,.09);
 for(const a of [-1,1]){
  box(iron,a*1.08,2.90,30.99,.64,.20,.15,0,-a*.68);
  box(dark,a*1.44,2.84,31.01,.26,.41,.19,0,-a*.15);
 }
 const magenta=new T.MeshStandardMaterial({color:0xe9e9e9,emissive:0xe9e9e9,emissiveIntensity:.43,roughness:.7});
 box(magenta,0,3.085,30.998,.57,.031,.048);
 const gateFill=new T.PointLight(0xe5e5e5,6,6,2);gateFill.position.set(0,2.74,30.15);group.add(gateFill);
 for(const a of [-1,1]){
  const o=new T.Group();o.position.x=a*.535;leaf.add(o);
  function p(m,x,y,z,w,h,d,rot=0){const t=new T.Mesh(boxGeo,m);t.position.set(x,y,z);t.scale.set(w,h,d);t.rotation.z=rot;o.add(t);}
  p(dark,0,1.46,0,1.069,2.87,.31);p(plate,0,1.44,-.177,.94,2.71,.067);
  p(iron,a*.40,1.42,-.22,.065,2.66,.08);
  for(let j=0;j<7;j++)p(rust,0,.37+j*.083,-.219,.78,.024,.021);
  for(const q of [-1,1])p(iron,a*.18,1.44+q*.49,-.254,.13,1.03,.095,a*q*.63);
  p(dark,a*.39,1.44,-.273,.22,.52,.11);
  const lock=new T.Mesh(new T.CylinderGeometry(.31,.31,.095,14,1,false,Math.PI*.5+(a>0?Math.PI:0),Math.PI),iron);
  lock.rotation.x=-Math.PI*.5;lock.position.set(-a*.535,1.44,-.263);o.add(lock);
  p(magenta,a*.29,2.35,-.223,.022,.24,.025);
 }
 const gateCollider={x:0,z:31.37,hx:1.074,hz:.23,height:2.91,y:0,surface:'metal',noMantle:true};
 box(dark,1.43,1.25,30.99,.22,.38,.17);box(led,1.43,1.30,30.885,.09,.07,.055);
 for(const {m,g,matrices} of batches.values()){
  const mesh=new T.InstancedMesh(g,m,matrices.length);for(let i=0;i<matrices.length;i++)mesh.setMatrixAt(i,matrices[i]);
  mesh.computeBoundingSphere();group.add(mesh);tris+=matrices.length*(g.index?.count??g.attributes.position.count)/3;
 }
 let want=false,opening=0;
 const setGate=(on,instant=false)=>{want=!!on;if(instant){opening=Number(want);slide();}};
 const slide=()=>{const t=opening*opening*(3-2*opening);leaf.children[0].position.x=-.535-1.10*t;leaf.children[1].position.x=.535+1.10*t;};
 return {group,solids,gateCollider,setGate,animate(dt){
  const d=Number(want)-opening;if(Math.abs(d)<1e-4)return;
  opening+=Math.sign(d)*Math.min(Math.abs(d),dt*.68);slide();
 },get clear(){return opening>.94;},takeBadge(taken){badge.visible=!taken;led.emissiveIntensity=taken?.40:.10;},stats:{triangles:tris,batches:batches.size+7,colliders:solids.length}};
}
const Pi=Math.PI;
