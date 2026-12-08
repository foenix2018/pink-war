// Boules d'énergie électrique du petit canon du bras gauche : charge à la bouche, projectile, ondes de tir et impact.
// Même langage que la brèche électrique validée (electric-portal.js) : arcs 3D en segments instanciés (cœur blanc + halo),
// matières non éclairées additives, AUCUNE lumière dynamique. Textures générées une fois (DataTexture), pools fixes :
// aucune géométrie ni matière n'est créée pendant le jeu. Rose pour GHJU, bleu pour LYLU.
export const ENERGY_BALL=Object.freeze({radius:.09,speed:26,range:36,chargeSeconds:.75,bolts:7,segments:6,trail:12,trailSpacing:.055});

function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
const textures=new WeakMap();
// Shared textures per three.js namespace: soft glow, lightning veins (sphere UV) and broken electric ring.
function texturesOf(T){
 if(textures.has(T))return textures.get(T);
 const make=(w,h,fill,mips=true)=>{const d=new Uint8Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=Math.max(0,Math.min(1,fill(x,y)))*255;const i=(y*w+x)*4;d[i]=d[i+1]=d[i+2]=d[i+3]=v;}
  const t=new T.DataTexture(d,w,h);t.magFilter=T.LinearFilter;t.minFilter=mips?T.LinearMipmapLinearFilter:T.LinearFilter;t.generateMipmaps=mips;t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;t.needsUpdate=true;return t;};
 const glow=make(64,64,(x,y)=>{const r=Math.hypot(x-31.5,y-31.5)/31.5;return Math.pow(Math.max(0,1-r),2.2)+.5*Math.pow(Math.max(0,1-r*2.4),3);});
 // Veins: random walks with forks, wrapped in u, accumulated as small gaussian splats.
 const W=256,H=128,veins=new Float32Array(W*H),r=rng(9157);
 const splat=(x,y,a)=>{for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const yy=Math.round(y)+dy;if(yy<0||yy>=H)continue;const xx=((Math.round(x)+dx)%W+W)%W,k=Math.exp(-(dx*dx+dy*dy)/1.3);veins[yy*W+xx]+=a*k;}};
 const walk=(x,y,dir,steps,a)=>{for(let s=0;s<steps;s++){dir+=(r()-.5)*1.25;x+=Math.cos(dir)*2.2;y+=Math.sin(dir)*1.4;if(y<4||y>H-4)dir=-dir;splat(x,y,a);if(r()<.05&&steps-s>8)walk(x,y,dir+(r()<.5?.9:-.9),Math.floor((steps-s)*.5),a*.7);}};
 for(let k=0;k<22;k++)walk(r()*W,12+r()*(H-24),r()*Math.PI*2,30+Math.floor(r()*40),.85);
 const veinsTex=make(W,H,(x,y)=>Math.pow(veins[y*W+x],.8));
 // Ring: thin bright band with breaks and sparks, transparent centre (a shockwave seen face-on).
 const ring=make(128,128,(x,y)=>{const dx=x-63.5,dy=y-63.5,d=Math.hypot(dx,dy)/63.5,a=Math.atan2(dy,dx),n=.5+.5*Math.sin(a*7+Math.sin(a*3)*2)*Math.sin(a*13+1.7),band=Math.exp(-(((d-.8)/.03)**2)),wide=Math.exp(-(((d-.78)/.11)**2));return d>1?0:band*(.35+.65*Math.max(0,n))+wide*.22;},false);
 // Bolt cross-section, along v: white core and soft falloff (used by the instanced segments' halo).
 const out={glow,veins:veinsTex,ring};textures.set(T,out);return out;
}

// One electric ball (also used for the charge at the muzzle and the burst of an impact).
export function createEnergyBall(T,{accent=0xff1f8f,radius=ENERGY_BALL.radius,seed=1,bolts=ENERGY_BALL.bolts,segments=ENERGY_BALL.segments,trail=0}={}){
 const tex=texturesOf(T),random=rng(seed),root=new T.Group();root.name='Boule d’énergie électrique';
 const add=(o,name)=>{o.name=name;o.frustumCulled=false;o.renderOrder=5;root.add(o);return o;};
 const glowMat=(color,opacity,map=null)=>new T.MeshBasicMaterial({color,map,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,side:T.DoubleSide});
 const base=new T.Color(accent),white=new T.Color(0xffffff),hot=base.clone().lerp(white,.78),bright=base.clone().lerp(white,.35);
 const sphere=new T.SphereGeometry(1,24,14),plane=new T.PlaneGeometry(1,1),segment=new T.CylinderGeometry(1,1,1,5,1,true);
 const mats={core:glowMat(hot,1),plasma:glowMat(bright,.5),veinA:glowMat(bright,.95,tex.veins),veinB:glowMat(base,.7,tex.veins),ring:glowMat(bright,.9,tex.ring),
  boltCore:glowMat(hot,1),boltHalo:glowMat(base,.32),haloIn:new T.SpriteMaterial({map:tex.glow,color:bright,transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),
  haloOut:new T.SpriteMaterial({map:tex.glow,color:base,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),
  trail:new T.SpriteMaterial({map:tex.glow,color:base,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})};
 for(const k of ['veinA','veinB'])mats[k].map=mats[k].map.clone(),mats[k].map.needsUpdate=true;
 const core=add(new T.Mesh(sphere,mats.core),'cœur');core.scale.setScalar(radius*.36);
 const plasma=add(new T.Mesh(sphere,mats.plasma),'plasma');plasma.scale.setScalar(radius*.72);
 const shellA=add(new T.Mesh(sphere,mats.veinA),'arcs de surface');shellA.scale.setScalar(radius);
 const shellB=add(new T.Mesh(sphere,mats.veinB),'arcs de surface extérieurs');shellB.scale.setScalar(radius*1.16);
 const haloIn=add(new T.Sprite(mats.haloIn),'halo');haloIn.scale.setScalar(radius*3.4);
 const haloOut=add(new T.Sprite(mats.haloOut),'halo large');haloOut.scale.setScalar(radius*7.5);
 const rings=[0,1].map(i=>{const m=add(new T.Mesh(plane,mats.ring),'anneau électrique '+(i+1));m.scale.setScalar(radius*(3.1+i*.5));return m;});
 const count=bolts*segments,boltCore=add(new T.InstancedMesh(segment,mats.boltCore,count),'éclairs');const boltHalo=add(new T.InstancedMesh(segment,mats.boltHalo,count),'éclairs / halo');
 const trailSprites=[];for(let i=0;i<trail;i++){const s=new T.Sprite(mats.trail);s.name='traînée';s.visible=false;s.frustumCulled=false;s.renderOrder=4;trailSprites.push(s);}
 const a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),seg=new T.Vector3(),p=new T.Vector3(),q=new T.Vector3(),mid=new T.Vector3(),scale=new T.Vector3(),up=new T.Vector3(0,1,0),quat=new T.Quaternion(),matrix=new T.Matrix4();
 const axes=[new T.Vector3(),new T.Vector3()],spin=[random()*6,random()*6];
 let clock=0,next=0,reach=1,opacity=1;
 function bolt(i){
  // Random direction, jagged path from inside the plasma outwards, sometimes bending back towards the shell.
  d.set(random()*2-1,random()*2-1,random()*2-1);if(d.lengthSq()<1e-4)d.set(0,1,0);d.normalize();
  p.set(random()-.5,random()-.5,random()-.5).cross(d).normalize();q.crossVectors(d,p);
  const length=radius*(1.25+random()*1.55)*reach,curl=random()<.3?-.5:0;a.copy(d).multiplyScalar(radius*.4);
  for(let s=0;s<segments;s++){const t=(s+1)/segments,jag=radius*.32*Math.sin(t*Math.PI)*(1+reach*.4);
   b.copy(d).multiplyScalar(radius*.4+(length-radius*.4)*t).addScaledVector(p,(random()-.5)*jag).addScaledVector(q,(random()-.5)*jag+curl*t*t*radius);
   mid.addVectors(a,b).multiplyScalar(.5);const len=a.distanceTo(b),w=(1-t*.7)*(.5+reach*.5);
   quat.setFromUnitVectors(up,seg.subVectors(b,a).divideScalar(Math.max(len,1e-5)));
   scale.set(.0026*w,len,.0026*w);matrix.compose(mid,quat,scale);boltCore.setMatrixAt(i*segments+s,matrix);
   scale.set(.0105*w,len,.0105*w);matrix.compose(mid,quat,scale);boltHalo.setMatrixAt(i*segments+s,matrix);a.copy(b);}
 }
 function regenerate(){for(let i=0;i<bolts;i++)bolt(i);boltCore.instanceMatrix.needsUpdate=boltHalo.instanceMatrix.needsUpdate=true;
  for(const k of ['veinA','veinB'])mats[k].map.offset.set(random(),0);for(let i=0;i<2;i++)axes[i].set(random()-.5,random()-.5,random()-.5).normalize();}
 regenerate();
 const api={root,trail:trailSprites,
  // reach > 1 lengthens the arcs (impact), opacity fades the whole ball (end of burst).
  update(dt){clock+=dt;if(clock>=next){next=clock+.045+random()*.03;regenerate();}
   shellA.rotation.y+=dt*5.5;shellA.rotation.x+=dt*2.1;shellB.rotation.y-=dt*3.7;shellB.rotation.z+=dt*2.6;
   const pulse=1+.12*Math.sin(clock*41)+.06*Math.sin(clock*23.7);core.scale.setScalar(radius*.36*pulse);haloIn.scale.setScalar(radius*3.4*pulse);
   for(let i=0;i<2;i++){spin[i]+=dt*(9+i*5);rings[i].quaternion.setFromAxisAngle(axes[i],spin[i]);}},
  setReach(value){reach=value;},
  setOpacity(value){opacity=Math.max(0,Math.min(1,value));const o=opacity;mats.core.opacity=o;mats.plasma.opacity=.5*o;mats.veinA.opacity=.95*o;mats.veinB.opacity=.7*o;mats.ring.opacity=.9*o;mats.boltCore.opacity=o;mats.boltHalo.opacity=.32*o;mats.haloIn.opacity=.95*o;mats.haloOut.opacity=.55*o;},
  setAccent(hex){base.setHex(hex);hot.copy(base).lerp(white,.78);bright.copy(base).lerp(white,.35);mats.core.color.copy(hot);mats.boltCore.color.copy(hot);for(const k of ['plasma','veinA','ring','haloIn'])mats[k].color.copy(bright);for(const k of ['veinB','boltHalo','haloOut','trail'])mats[k].color.copy(base);},
  // Trail sprites sit in world space (added to the scene by the owner), evenly spaced behind the ball on its straight path.
  placeTrail(head,direction,travelled,spacing=ENERGY_BALL.trailSpacing){const n=trailSprites.length;for(let i=0;i<n;i++){const s=trailSprites[i],back=(i+1)*spacing;s.visible=root.visible&&back<travelled;if(!s.visible)continue;s.position.copy(head).addScaledVector(direction,-back);const k=1-(i+1)/(n+1);s.scale.setScalar(radius*root.scale.x*(1.5+3*k));s.material.opacity=.5*opacity*(.3+.7*k);}},
  dispose(){root.removeFromParent();for(const s of trailSprites)s.removeFromParent();sphere.dispose();plane.dispose();segment.dispose();boltCore.dispose();boltHalo.dispose();for(const m of Object.values(mats)){if(m.map&&m.map!==tex.glow&&m.map!==tex.ring&&m.map!==tex.veins)m.map.dispose();m.dispose();}}
 };
 return api;
}

// Muzzle charge, shots in flight, firing shockwaves and impacts. `scene` receives every object once.
export function createArmCannonFX(T,{scene,accent=0xff1f8f,shots=3,seed=7}={}){
 const tex=texturesOf(T),R=ENERGY_BALL;
 const charge=createEnergyBall(T,{accent,seed,bolts:5,segments:5});charge.root.name='Canon du bras / charge';charge.root.visible=false;scene.add(charge.root);
 const flying=Array.from({length:shots},(_,i)=>{const ball=createEnergyBall(T,{accent,seed:seed+11*(i+1),trail:R.trail});ball.root.visible=false;scene.add(ball.root,...ball.trail);
  return {ball,active:false,position:new T.Vector3(),direction:new T.Vector3(),travelled:0,range:R.range,speed:R.speed};});
 const bursts=Array.from({length:2},(_,i)=>{const ball=createEnergyBall(T,{accent,seed:seed+97*(i+1),bolts:10,segments:6});ball.root.visible=false;scene.add(ball.root);return {ball,age:-1};});
 const ringMat=()=>new T.MeshBasicMaterial({color:new T.Color(accent).lerp(new T.Color(0xffffff),.3),map:tex.ring,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,side:T.DoubleSide});
 const plane=new T.PlaneGeometry(1,1),waves=Array.from({length:8},()=>{const m=new T.Mesh(plane,ringMat());m.name='Canon du bras / onde';m.visible=false;m.frustumCulled=false;m.renderOrder=6;scene.add(m);return {mesh:m,age:-2,life:.3,from:.05,to:.5};});
 const flashMat=()=>new T.SpriteMaterial({map:tex.glow,color:new T.Color(accent).lerp(new T.Color(0xffffff),.5),transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 const flashes=Array.from({length:3},()=>{const s=new T.Sprite(flashMat());s.name='Canon du bras / éclair';s.visible=false;s.renderOrder=6;scene.add(s);return {sprite:s,age:-1,life:.16,size:.6};});
 const z=new T.Vector3(0,0,1),tmp=new T.Vector3(),step=new T.Vector3();let waveIndex=0,flashIndex=0,burstIndex=0;
 function wave(point,normal,{delay=0,life=.3,from=.05,to=.5}={}){const w=waves[waveIndex++%waves.length];w.mesh.position.copy(point);w.mesh.quaternion.setFromUnitVectors(z,normal);Object.assign(w,{age:-delay,life,from,to});w.mesh.visible=false;}
 function flash(point,{life=.16,size=.6}={}){const f=flashes[flashIndex++%flashes.length];f.sprite.position.copy(point);Object.assign(f,{age:0,life,size});f.sprite.visible=true;}
 const api={charge:charge,shots:flying,
  // k: 0 → 1 pendant la charge (la boule grossit à la bouche) ; 0 la masque.
  setCharge(k,origin,direction){const on=k>0;charge.root.visible=on;if(!on)return;charge.root.position.copy(origin).addScaledVector(direction,.035+.03*k);charge.root.scale.setScalar(.12+.36*k);charge.setOpacity(.35+.65*k);},
  fire(origin,direction,{speed=R.speed,range=R.range}={}){
   const shot=flying.find(s=>!s.active)||flying[0];shot.active=true;shot.followed=false;shot.position.copy(origin).addScaledVector(direction,.06);shot.direction.copy(direction).normalize();Object.assign(shot,{travelled:0,speed,range});
   shot.ball.root.visible=true;shot.ball.root.position.copy(shot.position);shot.ball.root.scale.setScalar(1);shot.ball.setOpacity(1);
   charge.root.visible=false;flash(tmp.copy(origin).addScaledVector(direction,.05),{life:.14,size:.55});
   for(let i=0;i<3;i++)wave(tmp.copy(origin).addScaledVector(direction,.1+i*.12),direction,{delay:i*.045,life:.24+i*.05,from:.05,to:.16+i*.09});
   return shot;},
  impact(point,normal){const b=bursts[burstIndex++%bursts.length];b.age=0;b.ball.root.visible=true;b.ball.root.position.copy(point).addScaledVector(normal,.04);flash(point,{life:.34,size:3.2});
   wave(tmp.copy(point).addScaledVector(normal,.02),normal,{life:.42,from:.12,to:1.4});wave(tmp.copy(point).addScaledVector(normal,.025),normal,{delay:.06,life:.52,from:.12,to:2.2});wave(tmp.copy(point).addScaledVector(normal,.03),normal,{delay:.13,life:.5,from:.1,to:1.1});},
  // En jeu, le moteur porte le projectile (game.bullets) : la boule suit sa position, puis s'éteint à l'impact du moteur.
  follow(shot,position){if(!shot?.active)return;shot.followed=true;shot.travelled+=shot.position.distanceTo(position);shot.position.copy(position);},
  retire(shot,point=null,normal=null){if(!shot?.active)return;shot.active=false;shot.followed=false;shot.ball.root.visible=false;for(const t of shot.ball.trail)t.visible=false;if(point&&normal)api.impact(point,normal);},
  // hitTest(from,to) → {point,normal} | null : arrêt du projectile sur le premier obstacle.
  update(dt,hitTest=null){
   if(charge.root.visible)charge.update(dt);
   for(const s of flying){if(!s.active)continue;s.ball.update(dt);if(s.followed){s.ball.root.position.copy(s.position);s.ball.placeTrail(s.position,s.direction,s.travelled);continue;}const move=s.speed*dt;step.copy(s.direction).multiplyScalar(move);tmp.copy(s.position).add(step);
    const hit=hitTest?.(s.position,tmp)||null;
    if(hit||s.travelled+move>=s.range){s.active=false;s.ball.root.visible=false;for(const t of s.ball.trail)t.visible=false;if(hit)api.impact(hit.point,hit.normal);continue;}
    s.travelled+=move;s.position.copy(tmp);s.ball.root.position.copy(s.position);s.ball.placeTrail(s.position,s.direction,s.travelled);}
   for(const b of bursts){if(b.age<0)continue;b.age+=dt;const k=b.age/.38;if(k>=1){b.age=-1;b.ball.root.visible=false;continue;}b.ball.update(dt);b.ball.setReach(1+k*2.6);b.ball.root.scale.setScalar(1.4+k*2.2);b.ball.setOpacity(1-k*k);}
   for(const w of waves){if(w.age<-1)continue;w.age+=dt;if(w.age<0){w.mesh.visible=false;continue;}const k=w.age/w.life;if(k>=1){w.age=-2;w.mesh.visible=false;continue;}w.mesh.visible=true;w.mesh.scale.setScalar(w.from+(w.to-w.from)*(1-(1-k)**2));w.mesh.material.opacity=.95*(1-k);}
   for(const f of flashes){if(f.age<0)continue;f.age+=dt;const k=f.age/f.life;if(k>=1){f.age=-1;f.sprite.visible=false;continue;}f.sprite.scale.setScalar(f.size*(.4+.6*k));f.sprite.material.opacity=1-k;}
  },
  setAccent(hex){charge.setAccent(hex);for(const s of flying)s.ball.setAccent(hex);for(const b of bursts)b.ball.setAccent(hex);const c=new T.Color(hex);for(const w of waves)w.mesh.material.color.copy(c).lerp(new T.Color(0xffffff),.3);for(const f of flashes)f.sprite.material.color.copy(c).lerp(new T.Color(0xffffff),.5);},
  get active(){return flying.filter(s=>s.active).length;},
  stats:()=>({shots:flying.filter(s=>s.active).length,draws:[charge,...flying.map(s=>s.ball),...bursts.map(b=>b.ball)].filter(b=>b.root.visible).length*10+waves.filter(w=>w.mesh.visible).length+flashes.filter(f=>f.sprite.visible).length}),
  dispose(){charge.dispose();for(const s of flying)s.ball.dispose();for(const b of bursts)b.ball.dispose();for(const w of waves){w.mesh.removeFromParent();w.mesh.material.dispose();}for(const f of flashes){f.sprite.removeFromParent();f.sprite.material.dispose();}plane.dispose();}
 };
 return api;
}
