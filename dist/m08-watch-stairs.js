import {slabCollision} from './world-collision.js';

// A hollow tower with a single real shaft through the cabin floor.
export function watchAccess(p,i){
 const {x,z,base,top}=p,Y=base+.044,id='quai-guet-'+i;
 const door={id:id+'-porte',x:x-1.54,z:z-.76,w:1.55,h:2.24,travel:1.62};
 const hole={x1:x-1.28,x2:x+.28,z1:z-1.51,z2:z+.25};
 const ladder={x:x-.50,z:z-.82,rungs:z-1.28,step:z+.87,top:Y};
 const x1=x-2.30,x2=x+2.30,z1=z-2.25,z2=z+2.25;
 const floor=[
  [x1,hole.x1,z1,z2],[hole.x2,x2,z1,z2],
  [hole.x1,hole.x2,z1,hole.z1],[hole.x1,hole.x2,hole.z2,z2]
 ].map(([x1,x2,z1,z2],j)=>({id:id+'-plancher-'+j,x1,x2,z1,z2,height:Y,surface:'metal'}));
 const screen={x:x+.418,z:z-.31,y:Y,w:.127,d:1.28,h:1.49};
 return {id,p,door,hole,ladder,floor,Y,screen};
}
const bounds=(id,kind,x1,x2,z1,z2,y,h,surface='metal')=>({id,kind,x:(x1+x2)/2,z:(z1+z2)/2,hx:(x2-x1)/2,hz:(z2-z1)/2,y,height:h,surface});
function shaftWalls(a){
 const {id,p:{x,z,base},door:d}=a;
 const P=(kind,xa,xb,za,zb,y,h)=>bounds(id,kind,xa,xb,za,zb,y,h,'concrete');
 const z1=z-1.72,z2=z+1.72,A=d.z-d.w/2,B=d.z+d.w/2;
 return [
  P('quay-watch-base',x+1.36,x+1.73,z1,z2,0,base),
  P('quay-watch-shaft',x-1.36,x+1.36,z1,z1+.28,0,base),
  P('quay-watch-shaft',x-1.36,x+1.36,z2-.28,z2,0,base),
  P('quay-watch-shaft',x-1.73,x-1.36,z1,A,0,base),
  P('quay-watch-shaft',x-1.73,x-1.36,B,z2,0,base),
  P('quay-watch-shaft',x-1.73,x-1.36,A,B,d.h,base-d.h),
 ];
}
function guard(a) {
 const {hole:h,id,Y}=a;
 return [[h.x1-.047,h.x1+.047,h.z1,h.z2],[h.x2-.047,h.x2+.047,h.z1,h.z2],
  [h.x1,h.x2,h.z1-.047,h.z1+.047]].map(([x1,x2,z1,z2])=>bounds(id,'quay-watch-hatch-rail',x1,x2,z1,z2,Y,1.10));
}
export function watchAccessColliders(a){
 const {id,floor,door:d,p:{x,z,top},Y}=a;
 const cabin=(x1,x2,z1,z2)=>bounds(id,'quay-watch-cabin-wall',x1,x2,z1,z2,Y,top-Y,'glass');
 return [
  ...shaftWalls(a),
  {id:d.id,kind:'quay-watch-door',surface:'metal',x:d.x,z:d.z,hx:.073,hz:d.w/2,y:0,height:d.h},
  ...floor.map(f=>slabCollision((f.x1+f.x2)/2,(f.z1+f.z2)/2,f.height,(f.x2-f.x1)/2,(f.z2-f.z1)/2,.242,{kind:'quay-watch-deck',surface:'metal',id:f.id})),
  ...guard(a),
  {id:id+'-ecran-plein',kind:'quay-watch-cover',surface:'metal',x:a.screen.x,z:a.screen.z,hx:a.screen.w*.5,hz:a.screen.d*.5,y:Y,height:a.screen.h},
  slabCollision(x,z,top+.123,2.38,2.35,.312,{id:id+'-roof',kind:'quay-watch-roof',surface:'metal'}),
  ...[-1,1].map(s=>cabin(x+s*2.055-.096,x+s*2.055+.096,z-2.15,z+2.15)),
  ...[-1,1].map(s=>cabin(x-1.96,x+1.96,z+s*2.055-.096,z+s*2.055+.096)),
  bounds(id,'quay-watch-desk',x+1.13,x+2.025,z-.25,z+1.25,Y,1.33),
 ];
}

export function createWatchControls(accesses){
 const doors=accesses.map(a=>({a,want:false,f:0}));
 let climb=null;
 const smooth=t=>t*t*(3-2*t);
 function near(player){
  if(climb||!player.grounded)return null;
  const y=player.elevation||0;
  for(const a of accesses){
   const {x,z,step,top}=a.ladder;
   if(Math.abs(y-top)<.13&&Math.hypot(player.x-x,player.z-step)<.70)return {a,label:'Descendre l’échelle',type:'down'};
   if(y<.12&&Math.abs(player.x-x)<.73&&player.z>z-.20&&player.z<z+.95)return {a,label:'Monter à la cabine',type:'up'};
  }
  for(const s of doors){
   const {door:d}=s.a;
   if(y<.22&&Math.abs(player.x-d.x)<1.50&&Math.abs(player.z-d.z)<.87)
    return {s,label:s.want?'Fermer la porte de la tour':'Ouvrir la porte de la tour',type:'door'};
  }
  return null;
 }
 return {
  near,
  reset(){climb=null;for(const s of doors){s.want=false;s.f=0;}},
  get climbing(){return !!climb;},
  use(game){
   if(climb)return true;
   const player=game.player,t=near(player);
   if(!t)return false;
   if(t.type==='door'){t.s.want=!t.s.want;return true;}
   const l=t.a.ladder,up=t.type==='up',q=(z,y)=>[l.x,y,z];
   const start=[player.x,player.elevation||0,player.z];
   const points=up?[start,q(l.z,0),q(l.z,l.top),q(l.step,l.top)]:[start,q(l.z,l.top),q(l.z,0),q(l.z+.64,0)];
   climb={points,t:0,ends:[.36,.36+l.top/1.48,.77+l.top/1.48]};
   game.releaseGrapple?.();game.triggerHeld=false;game.charge=0;
   Object.assign(player,{crouched:false,grounded:false,verticalSpeed:0,jetpackActive:false,jetpackArmed:false,jumpImpulseX:0,jumpImpulseZ:0});
   return true;
  },
  step(dt,game){
   const p=game.player;
   for(const s of doors){
    const d=s.a.door;
    const occupied=[p,...game.enemies].some(e=>(e.elevation||0)<d.h&&Math.abs(e.x-d.x)<.77&&Math.abs(e.z-d.z)<d.w/2+.63);
    const target=s.want||(!s.want&&s.f>.01&&occupied)?1:0;
    s.f+=Math.sign(target-s.f)*Math.min(Math.abs(target-s.f),dt*2.3);
   }
   if(climb){
    const {points,ends}=climb;
    climb.t=Math.min(ends[2],climb.t+dt);
    const i=ends.findIndex(t=>climb.t<=t),start=ends[i-1]||0;
    const u=(climb.t-start)/(ends[i]-start),f=i===1?u:smooth(u);
    const [x,elevation,z]=points[i].map((v,j)=>v+(points[i+1][j]-v)*f);
    Object.assign(p,{x,z,elevation,grounded:climb.t===ends[2],verticalSpeed:0,jumpImpulseX:0,jumpImpulseZ:0});
    if(game.planarVelocity)Object.assign(game.planarVelocity,{x:0,z:0});
    if(climb.t===ends[2])climb=null;
   }
   return this.sync(game.obstacles);
  },
  sync(colliders){
   return doors.map(s=>{
    const d=s.a.door,z=d.z+smooth(s.f)*d.travel;
    const b=colliders.find(b=>b.id===d.id);if(b)b.z=z;
    return {id:d.id,z};
   });
  },
 };
}

// A neutral satin finish, without the bronze tint baked into agedSteel's map.
export function createWatchLadderMaterials(T,environment){
 const W=64,H=16,data=new Uint8Array(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const g=204+(x*43%37)+Math.round(7*Math.sin(x*2.7+y*.48));
  const k=(y*W+x)*4;data[k]=data[k+1]=data[k+2]=g;data[k+3]=255;
 }
 const grain=new T.DataTexture(data,W,H,T.RGBAFormat);
 grain.name='JANUS / grain longitudinal acier';
 grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true;
 const satin=(name,color,roughness,metalness,envMapIntensity)=>new T.MeshStandardMaterial({
  name,color,roughness,metalness,envMapIntensity,envMap:environment,roughnessMap:grain,
 });
 const rail=satin('JANUS / montants en acier brossé',0xa3aeb6,.42,.90,1.04);
 const rung=satin('JANUS / barreaux en acier satiné',0xc2c9ce,.32,.96,1.16);
 const fastener=satin('JANUS / ancrage acier',0x828d97,.49,.87,.94);
 return {rail,rung,fastener,dispose(){for(const m of [rail,rung,fastener])m.dispose();grain.dispose();}};
}

export function renderWatchStairs(T,root,M,accesses,{piece,box,low}){
 const meshes=new Map(),moving=new T.Group();moving.name='Portes coulissantes des tours';root.add(moving);
 const cube=new T.BoxGeometry(1,1,1);
 for(const a of accesses){
  const {p,door:d,Y,ladder:l,floor,hole}=a;
  for(const w of shaftWalls(a))box(M.quayWallConcrete,w.x-w.hx,w.x+w.hx,w.y,w.y+w.height,w.z-w.hz,w.z+w.hz);
  // Footings stay in the individual concrete panels, never across the doorway.
  for(const w of shaftWalls(a).filter(w=>w.y===0))piece(M.quayWallSeam,w.x,0,w.z,w.hx*2+.025,.28,w.hz*2+.02);
  for(const f of floor){
   const x=(f.x1+f.x2)/2,z=(f.z1+f.z2)/2,X=f.x2-f.x1,Z=f.z2-f.z1;
   piece(M.dockRail,x,Y-.242,z,X,.217,Z);
   piece(M.agedSteel,x,Y-.025,z,X-.014,.025,Z-.014);
  }
  const leaf=new T.Group();leaf.position.set(d.x,0,d.z);moving.add(leaf);meshes.set(d.id,leaf);
  const plate=(m,x,y,z,X,H,Z)=>{const s=new T.Mesh(cube,m);s.position.set(x,y+H/2,z);s.scale.set(X,H,Z);s.receiveShadow=true;s.castShadow=!low;leaf.add(s);};
  plate(M.dockSeal,0,.027,0,.118,d.h-.049,d.w-.022);
  for(const side of [-1,1]){
   plate(M.agedSteel,side*.063,.20,0,.025,1.84,d.w-.16);
   plate(M.dockRail,side*.068,.235,0,.027,.134,d.w-.184);
   plate(M.dockRail,side*.092,.94,-d.w*.33,.064,.30,.095);
  }
  const face=p.x-1.755;
  for(const s of [-1,1])piece(M.dockRail,face,0,d.z+s*(d.w/2+.055),.184,d.h+.13,.105);
  piece(M.dockRail,face,d.h,d.z,.19,.15,d.w+.22);
  piece(M.agedSteel,face,.001,d.z,.27,.024,d.w);
  piece(M.dockSeal,face-.093,d.h+.19,d.z,.13,.135,.63);
  piece(M.warmOpal,face-.165,d.h+.21,d.z,.025,.079,.52);
  // Steel stiles, round anti-slip rungs and spacer brackets bolted to the shaft.
  const bars=[];
  for(const ox of [-.40,.40]){
   piece(M.watchLadder.rail,l.x+ox,.11,l.rungs,.060,Y+.88,.070);
   for(let y=.62;y<Y;y+=1.02){
    piece(M.watchLadder.fastener,l.x+ox,y,l.rungs-.120,.113,.124,.254);
    piece(M.watchLadder.rail,l.x+ox,y+.08,l.rungs-.169,.142,.051,.056);
   }
  }
  for(let y=.24;y<Y+.09;y+=.279)bars.push(y);
  const rungs=new T.InstancedMesh(new T.CylinderGeometry(.026,.026,.81,low?7:10),M.watchLadder.rung,bars.length),dummy=new T.Object3D();
  for(const [j,y] of bars.entries()){dummy.position.set(l.x,y,l.rungs);dummy.rotation.z=Math.PI/2;dummy.updateMatrix();rungs.setMatrixAt(j,dummy.matrix);}
  rungs.name='Barreaux / acier satiné';rungs.receiveShadow=true;root.add(rungs);
  for(const g of guard(a)){
   const wide=g.hx>g.hz;
   for(const y of [.10,.57,1.04])piece(M.dockRail,g.x,Y+y,g.z,g.hx*2,.058,g.hz*2);
   for(const t of [-1,1])piece(M.agedSteel,g.x+(wide?t*(g.hx-.036):0),Y,g.z+(wide?0:t*(g.hz-.036)),.064,1.10,.064);
  }
  // Protected shaft lights and their own conduit on the opposite wall.
  const xs=p.x+.99,zs=p.z+1.415;
  piece(M.dockSeal,xs,.14,zs,.039,Y-.29,.069);
  for(const y of [.87,Y*.49,Y-.48]){
   piece(M.dockSeal,xs,y,zs-.047,.23,.27,.129);
   piece(M.warmOpal,xs,y+.062,zs-.125,.155,.145,.045);
  }
 }
 return {
  stats:{doors:accesses.length,ladders:accesses.length},
  update(states){for(const {id,z} of states){const m=meshes.get(id);if(m)m.position.z=z;}},
  dispose(){moving.removeFromParent();cube.dispose();},
 };
}
