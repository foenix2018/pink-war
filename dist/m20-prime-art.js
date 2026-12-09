import {PRIME_POSITION as C,PRIME_FEEDS,PRIME_RINGS,PRIME_GANTRIES,primePartPhase} from './m20-prime-rules.js';

export function makePrimeArt(T,scene,{low=false}={}){
 const root=new T.Group();root.name='CONVERGENCE PRIME / enveloppe physique';root.visible=false;scene.add(root);
 const plate=new T.MeshStandardMaterial({color:0x9caab5,roughness:.43,metalness:.65});
 const ceramic=new T.MeshStandardMaterial({color:0xc2c5bd,roughness:.67,metalness:.26});
 const dark=new T.MeshStandardMaterial({color:0x202530,roughness:.71,metalness:.51});
 const rail=new T.MeshStandardMaterial({color:0x625766,roughness:.54,metalness:.68});
 const red=new T.MeshBasicMaterial({color:0xff385f,toneMapped:false});
 const gold=new T.MeshBasicMaterial({color:0xffc173,toneMapped:false});
 const cyan=new T.MeshBasicMaterial({color:0x85eaff,toneMapped:false});
 const dead=new T.MeshStandardMaterial({color:0x3c353b,roughness:.85,metalness:.26});
 function glow(color,alpha){return new T.MeshBasicMaterial({color,transparent:true,opacity:alpha,depthWrite:false,side:T.DoubleSide,toneMapped:false});}
 const fx=[glow(0xff3d60,.34),glow(0xffc27e,.66),glow(0x71d9ff,.25)];
 const model=new T.Group();model.position.set(C.x,C.y,C.z);root.add(model);
 const p=(x,y,z)=>new T.Vector3(x,y,z),up=p(0,1,0);
 const parts=[];
 function add(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);parts.push([m,g]);return g;
 }
 function pipe(a,b,r,m,n=8){
  const A=p(...a),B=p(...b),dir=B.clone().sub(A),g=new T.CylinderGeometry(r*.89,r,dir.length(),n);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,dir.normalize()));const c=A.lerp(B,.5);return add(g,m,c.x,c.y,c.z);
 }
 function flush(out){
  const batches=new Map();
  for(const [m,g] of parts.splice(0)){
   // All merged buffers are non-indexed, with the same attribute layout.
   const v=g.index?g.toNonIndexed():g;
   if(v!==g)g.dispose();
   if(!batches.has(m))batches.set(m,[]);batches.get(m).push(v);
  }
  for(const [m,gs] of batches){
   const count=gs.reduce((n,g)=>n+g.attributes.position.count,0),pos=new Float32Array(count*3),nor=new Float32Array(count*3);
   let k=0;
   for(const a of gs){pos.set(a.attributes.position.array,k);nor.set(a.attributes.normal.array,k);k+=a.attributes.position.count*3;a.dispose();}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));
   g.computeBoundingSphere();const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;out.add(mesh);
  }
 }
 const core=new T.Group();model.add(core);
 add(new T.IcosahedronGeometry(.66,2),red);
 add(new T.IcosahedronGeometry(.96,1),dark);
 // Vented ribbed cage around the power crystal. Lighting slots are geometric, not baked rectangles.
 for(let i=0;i<8;i++){
  const a=i/8*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
  add(new T.BoxGeometry(.185,1.08,.115),ceramic,c*.925,0,s*.925,0,-a,0);
  pipe([c*.52,-.72,s*.52],[c*.91,-.44,s*.91],.084,plate,7);
  pipe([c*.52,.72,s*.52],[c*.91,.44,s*.91],.084,plate,7);
  add(new T.BoxGeometry(.087,.64,.087),red,c*.992,.035,s*.992,0,-a,0);
 }
 for(const y of [-.70,.70])add(new T.TorusGeometry(.68,.083,6,24),rail,0,y,0,Math.PI/2);
 flush(core);
 const shells=[];
 for(let i=0;i<6;i++){
  const g=new T.Group(),a=i/6*Math.PI*2;g.rotation.y=a;
  // Formed bracket and faceted armor arc, curved on the outside and cut away at the ends.
  const contour=new T.Shape();
  contour.moveTo(.74,-.45);contour.lineTo(1.16,-.71);contour.lineTo(1.66,-.41);contour.lineTo(1.76,.29);contour.lineTo(1.48,.67);contour.lineTo(1.00,.68);contour.lineTo(.77,.45);
  const c=new T.ExtrudeGeometry(contour,{depth:.46,steps:1,bevelEnabled:true,bevelThickness:.062,bevelSize:.081,bevelSegments:1,curveSegments:2});
  add(c,i%2?plate:ceramic,0,0,-.23);
  pipe([.79,-.56,-.30],[1.44,-.68,-.30],.062,dark,7);
  pipe([.79,-.56,.30],[1.44,-.68,.30],.062,dark,7);
  pipe([1.66,-.41,-.35],[1.73,.27,-.35],.042,red,6);
  pipe([1.66,-.41,.35],[1.73,.27,.35],.042,red,6);
  for(const y of [-.23,0,.24])add(new T.BoxGeometry(.38,.057,.032),dark,1.27,y,.326,0,0,-.087);
  flush(g);model.add(g);shells.push(g);
 }
 const rings=[],nodes=[];
 for(const [i,t] of PRIME_RINGS.entries()){
  const r=Math.hypot(C.x-t.x,C.z-t.z),g=new T.Group();
  add(new T.TorusGeometry(r,.077,6,low?40:56),rail,0,t.y-C.y,0,Math.PI/2);
  // Segmented structural plates have bolted end collars, cable bridges, and a continuous energized tube.
  add(new T.TorusGeometry(r,.032,5,low?40:56),red,0,t.y-C.y+.095,0,Math.PI/2);
  for(let j=0;j<12;j++){
   const a=j/12*Math.PI*2,cs=Math.cos(a),sn=Math.sin(a);
   add(new T.BoxGeometry(.31,.17,.48),j%3===0?ceramic:dark,r*cs,t.y-C.y,r*sn,0,-a);
   add(new T.BoxGeometry(.27,.055,.34),rail,r*cs,t.y-C.y+.106,r*sn,0,-a);
  }
  flush(g);g.visible=true;model.add(g);rings.push(g);
 }
 for(const t of [...PRIME_FEEDS,...PRIME_RINGS]){
  const m=new T.Group();m.position.set(t.x,t.y,t.z);root.add(m);
  const isFeed=primePartPhase(t.id)===1;
  if(isFeed){
   add(new T.CylinderGeometry(.27,.41,.38,8),dark,0,-1.24,0);
   add(new T.CylinderGeometry(.20,.24,.8,8),rail,0,-.69,0);
   for(let j=0;j<5;j++)add(new T.CylinderGeometry(.35,.34,.044,8),plate,0,-.95+j*.129,0);
   pipe([0,-1.06,0],[.5,-1.28,0],.07,dark);
   for(const s of [-1,1])pipe([s*.25,-.53,0],[s*.33,.28,0],.051,plate,7);
  }
  add(new T.IcosahedronGeometry(.36,1),rail);
  add(new T.TorusGeometry(.42,.062,6,18),plate,0,0,0,Math.PI/2);
  for(const s of [-1,1])add(new T.BoxGeometry(.18,.28,.5),ceramic,s*.32,0,0);
  flush(m);
  const lens=new T.Mesh(new T.IcosahedronGeometry(.272,1),red);lens.position.z=.325;m.add(lens);
  const backLens=new T.Mesh(lens.geometry,red);backLens.position.z=-.325;m.add(backLens);
  const sideLens=new T.Mesh(lens.geometry,red);sideLens.position.x=-.312;m.add(sideLens);
  const mirrorLens=new T.Mesh(lens.geometry,red);mirrorLens.position.x=.312;m.add(mirrorLens);
  nodes.push({t,m,lenses:[lens,backLens,sideLens,mirrorLens]});
 }
 const gantries=new T.Group();root.add(gantries);
 for(const {a,b,end} of PRIME_GANTRIES){
  const il=Math.hypot(b[1]-a[1],b[2]-a[2]),x=a[0],span=Math.abs(end-b[2]);
  const deck=new T.BoxGeometry(2.08,.18,il),pitch=Math.atan2(b[1]-a[1],b[2]-a[2]);
  add(deck,dark,x,(a[1]+b[1])*.5-.09,(a[2]+b[2])*.5,-pitch);
  add(new T.BoxGeometry(2.08,.18,span),rail,x,b[1]-.09,(b[2]+end)*.5);
  for(const s of [-1,1]){
   const X=x+s*1.13;
   for(const h of [.46,.91]){
    pipe([X,a[1]+h,a[2]],[X,b[1]+h,b[2]],.036,plate);
    pipe([X,b[1]+h,b[2]],[X,b[1]+h,end],.036,plate);
   }
   for(let j=0;j<=5;j++){
    const t=j/5,y=a[1]+(b[1]-a[1])*t,z=a[2]+(b[2]-a[2])*t;
    pipe([X,y,z],[X,y+.90,z],.037,dark);
   }
   pipe([X,b[1],end],[X,b[1]+.90,end],.037,dark);
   for(const q of [.37,.76]){
    const y=a[1]+(b[1]-a[1])*q,z=a[2]+(b[2]-a[2])*q;
    add(new T.BoxGeometry(.14,y-12,.15),dark,x+s*.84,12+(y-12)/2,z);
   }
  }
  for(let j=1;j<11;j++){
   const q=j/11,y=a[1]+(b[1]-a[1])*q,z=a[2]+(b[2]-a[2])*q;
   add(new T.BoxGeometry(1.99,.022,.069),rail,x,y+.012,z,-pitch);
  }
  flush(gantries);
 }
 const screen=new T.Mesh(new T.IcosahedronGeometry(1.66,1),glow(0xff3f69,.11));model.add(screen);
 const decoys=Array.from({length:2},(_,i)=>{
  const o=new T.Group();
  const mesh=new T.Mesh(new T.IcosahedronGeometry(1.52,1),fx[2]);o.add(mesh);
  const band=new T.Mesh(new T.TorusGeometry(1.78,.061,5,24),fx[2]);band.rotation.x=Math.PI/2;o.add(band);
  o.position.set(C.x+(i?4.7:-4.7),C.y+.26,C.z-.93);
  root.add(o);return o;
 });
 const pulse=new T.Mesh(new T.RingGeometry(.90,1,low?32:56),fx[0]);pulse.rotation.x=-Math.PI/2;root.add(pulse);
 const warning=new T.Mesh(new T.RingGeometry(.81,1,28),fx[1]);warning.rotation.x=-Math.PI/2;root.add(warning);
 const ray=new T.Mesh(new T.CylinderGeometry(.051,.051,1,6),fx[1]);root.add(ray);
 function beam(from,to){
  const a=p(...from),b=p(...to),d=b.clone().sub(a);
  ray.position.copy(a.lerp(b,.5));ray.scale.y=d.length();ray.quaternion.setFromUnitVectors(up,d.normalize());
 }
 function update(s,t){
  root.visible=!!s&&s.phase!==4;if(!root.visible)return;
  // The actual shot contacts remain fixed. Only the broken/inert outer parts move.
  model.rotation.y=0;screen.visible=s.phase<3;screen.rotation.y=t*.19;
  core.rotation.y=t*.55;core.scale.setScalar(1+.045*Math.sin(t*7));
  for(let i=0;i<shells.length;i++){
   const a=i/6*Math.PI*2,shell=shells[i],off=s.phase===3?.9:.035*Math.sin(t*2+i);
   shell.position.set(Math.cos(a)*off,-(s.phase===3?.18:0),-Math.sin(a)*off);
   shell.rotation.y=a+(s.phase===3?.23:0);shell.rotation.z=s.phase===3?.32:0;
  }
  rings.forEach((g,i)=>{g.visible=s.parts[PRIME_RINGS[i].id]>0;});
  for(const {t:k,m,lenses} of nodes){
   const alive=s.parts[k.id]>0,pn=primePartPhase(k.id);
   m.visible=pn===1||alive;
   for(const lens of lenses)lens.material=!alive?dead:s.phase===pn?gold:cyan;
  }
  const a=s.attack;ray.visible=warning.visible=pulse.visible=false;
  for(let i=0;i<decoys.length;i++)decoys[i].visible=a?.type==='decoy-ray'&&Math.sin(t*24+i*3)>-.48;
  if(a){
   const fire=t>=a.fireAt,dt=a.fireAt-a.start,q=Math.max(0,Math.min(1,(t-a.start)/dt));
   if(a.type==='pulse'){
    const r=fire?Math.min(14.5,(t-a.fireAt)*8.5):1.6+q*.5;
    pulse.visible=true;pulse.position.set(C.x,12.075,C.z);pulse.scale.setScalar(Math.max(.03,r));
    fx[0].opacity=fire?.68:.27+.22*Math.sin(q*15)**2;
   }else{
    warning.visible=true;warning.position.set(a.x,a.y+.077,a.z);warning.scale.setScalar(a.type==='charge'?1.9:1.45);
    ray.visible=true;beam([C.x,C.y,C.z],[a.x,a.y+1.05,a.z]);
    fx[1].opacity=.26+q*.56;
   }
  }
 }
 return {root,update};
}
