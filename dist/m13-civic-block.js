import {createM13CivicStreet} from './m13-civic-street.js';
import {createHumanActor,loadHumanBody,loadHumanClips,HUMAN_CIVIL} from './human-actor.js?v=melee-1';
import {m13WalkwayCanopies,attachM13WalkwayCanopy} from './m13-walkway-canopies.js';
import {buildCivicShop} from './m13-civic-shops.js';
import {RESIDENCES,buildResidentialDistrict} from './m13-residential-profiles.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export const CIVIC_BLOCK=Object.freeze({x1:-76,x2:5,z1:63,z2:110,y:7.8});
const STORES=Object.freeze([
 {id:'alimentation',title:'ALIMENTATION',sub:'Distribution · 07 h / 20 h',x:-61.5,w:9.1,color:'#cfb080',mat:'ochre'},
 {id:'laverie',title:'LAVERIE',sub:'Quartier résidentiel 13',x:-48.2,w:8.4,color:'#a0c9bd',mat:'verde'},
 {id:'reparation',title:'ATELIER',sub:'Réparations et objets usuels',x:-33.2,w:10.4,color:'#c8c0aa',mat:'ochre'}
]);
export const CIVIC_POSES=Object.freeze([
 {src:'C13_01',x:-22.9,z:72.4,dx:.65,dz:0,yaw:1.55,task:'queue',color:0xb28466},
 {src:'C13_02',x:-24.85,z:72.6,dx:.40,dz:0,yaw:1.48,task:'queue',color:0x5e8784},
 {src:'C13_03',x:-27.1,z:72.65,dx:.26,dz:0,yaw:1.57,task:'queue',color:0x7d6a80},
 {src:'C13_04',x:-25.55,z:72.13,dx:.34,dz:0,yaw:1.52,task:'queue',color:0x836b96},
 {src:'C13_05',x:-56.4,z:70.25,dx:-3.7,dz:2.33,yaw:1.4,task:'shop',color:0x58729b},
 {src:'C13_06',x:-49.1,z:75.7,dx:1.8,dz:-2.0,yaw:3.0,task:'shop',color:0xad8a4d},
 {src:'C13_07',x:-38.1,z:67.9,dx:3.44,dz:.55,yaw:2.1,task:'street',color:0x5e9986},
 {src:'C13_08',x:-14.8,z:74.6,dx:4.22,dz:1.16,yaw:0.6,task:'street',color:0x8e6959}
].map(Object.freeze));
export function civicCue(done=[],t=0,reduced=false){
 const changed=done.includes('security-data');
 const slot=reduced?(changed?1:0):Math.floor(Math.max(0,t)/4.2)%3;
 return {changed,slot,state:changed?'exception':slot===1?'pending':'regular'};
}
export function residentPose(index,t,cue,reduced=false){
 const p=CIVIC_POSES[index],period=p.task==='queue'?10.5:15+index*.47,angle=((t+index*.89)%period)/period*Math.PI*2;
 const u=reduced?0:p.task==='queue'?Math.max(0,Math.sin(angle))*.45:.5-.5*Math.cos(angle);
 const walk=reduced?0:p.task==='queue'?.12*Math.max(0,Math.cos(angle)):Math.abs(Math.sin(angle))*.8;
 const yaw=p.task==='queue'?p.yaw:Math.atan2(p.dx,p.dz)+(Math.sin(angle)<0?Math.PI:0);
 return {x:p.x+p.dx*u,z:p.z+p.dz*u,yaw,walk,talk:cue.slot===1&&index===0};
}

export function createCivicBlock(T,parent,{low=false,photoKit=null}={}){
 const group=new T.Group();group.name='M13 / secteur habité du Directoire';group.userData.keepDynamic=true;parent.add(group);
 const world=new T.Group();world.name='Podium résidentiel du Directoire';group.add(world);
 const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,low?8:14);
 const chamfer=new T.CylinderGeometry(.76,1,1,8,1,false,Math.PI/8).scale(.5,1,.5);
 const tmp=new T.Object3D(),unit=new T.Vector3(),batch=new Map(),assets=new Set(),mats=new Set();
 const create=(c,r=.68,m=.2)=>{const a=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});mats.add(a);return a;};
 const emissive=c=>{const a=new T.MeshBasicMaterial({color:c,toneMapped:false});mats.add(a);return a;};
 const M={
  cement:create(0x687074,.88,.13),cream:create(0xa6a198,.86,.07),slate:create(0x46525b,.78,.28),
  dark:create(0x262d34,.70,.40),silk:create(0x647a81,.47,.35),walk:create(0x6e6c63,.89,.06),
  rail:create(0x636c6e,.43,.66),ochre:create(0x7d6248,.64,.32),verde:create(0x45685d,.61,.29),
  strip:emissive(0xd0a47c),soft:emissive(0x91acaf),red:emissive(0xff7967),gut:create(0x4c514d,.82,.22),
  warmWin:emissive(0xb08a62),dimWin:emissive(0x465657),white:create(0xbeb9a3,.87,.09),leaf:create(0x516451,.93,.01),
  redCloth:create(0x835650,.93,0),greenCloth:create(0x57776d,.93,0),
  shopGlass:create(0x87a5a9,.33,.13),
 };
 M.shopGlass.transparent=true;M.shopGlass.opacity=.27;M.shopGlass.depthWrite=false;M.shopGlass.forceSinglePass=true;
 function shopShape(mat,points){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
  g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
  g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
  p(mat,0,0,0,1,1,1,g);g.dispose();
 }
 function p(mat,x,y,z,w,h,d,geo=box,q=null){
  if(!batch.has(mat))batch.set(mat,[]);
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.quaternion.identity();if(q)tmp.quaternion.copy(q);tmp.updateMatrix();
  batch.get(mat).push((geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(tmp.matrix));
 }
 function q(mat,a,b,w,d=w,geo=box){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A);
  p(mat,...A.lerp(B,.5).toArray(),w,dir.length(),d,geo,new T.Quaternion().setFromUnitVectors(unit.set(0,1,0),dir.normalize()));
 }
 const {x1,x2,z1,z2,y}=CIVIC_BLOCK,w=x2-x1,d=z2-z1,midX=(x1+x2)/2,midZ=(z1+z2)/2;
 p(M.slate,midX,y-.65,midZ,w,1.3,d);
 // Textured surface at world scale instead of a uniform slab. The large
 // seams below are real expansion joints; grain/roughness read at walking distance.
 const N=low?64:128,base=new Uint8Array(N*N*4),wet=new Uint8Array(base.length),twoPi=2*Math.PI;
 let grainSeed=9137;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const u=i/N*twoPi,v=j/N*twoPi,k=(j*N+i)*4;
  grainSeed=(Math.imul(grainSeed,1664525)+1013904223)>>>0;
  const grain=grainSeed/4294967296-.5;
  const patch=.39*Math.sin(2*u-v+.33*Math.sin(u+v))+.31*Math.cos(u+2*v)+.14*Math.sin(6*u-3*v);
  const a=Math.round(182+patch*25+grain*21),r=Math.round(212-patch*46+grain*9);
  base[k]=a;base[k+1]=a+1;base[k+2]=a+4;base[k+3]=255;
  wet[k]=wet[k+1]=wet[k+2]=r;wet[k+3]=255;
 }
 function pavingMap(data,srgb){
  const t=new T.DataTexture(data,N,N);if(srgb)t.colorSpace=T.SRGBColorSpace;
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(w/2.95,d/2.95);t.magFilter=T.LinearFilter;
  t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=low?2:4;t.needsUpdate=true;assets.add(t);return t;
 }
 M.walk.color.setHex(0x92969a);M.walk.map=pavingMap(base,true);M.walk.roughnessMap=pavingMap(wet,false);M.walk.roughness=1;
 // The real scan is applied to the existing paving UVs; retain the old maps on failure.
 const pavingReady=photoKit?.ready.then(()=>{if(!disposed&&photoKit.bindPaving(M.walk,w,d)){
  for(const t of pavingFallback){assets.delete(t);t.dispose();}
 }});
 const pavingFallback=[M.walk.map,M.walk.roughnessMap];
 const topwalk=new T.PlaneGeometry(1,1);topwalk.rotateX(-Math.PI/2);
 p(M.walk,midX,y+.006,midZ,w-.16,1,d-.18,topwalk);topwalk.dispose();
 for(let i=0;i<5;i++){
  const x=x1+4+i*(w-8)/4;
  for(const z of [69.8,98.5]){
   p(M.cement,x,-9,z,5.6,30,6.6,chamfer);
   for(const s of [-1,1])q(M.slate,[x+s*2.7,-8,z],[x+s*4.4,7,z],.41,.63);
  }
  p(M.dark,x,y+.095,z1+.83,9.3,.19,.68);
  p(M.rail,x,y+.121,z1+.83,8.9,.034,.45);
  for(let k=0;k<8;k++)p(M.gut,x+(k-3.5)*.98,y+.151,z1+.83,.057,.032,.47);
 }
 // Split passage finishes with long lines and a continuous outer guard, separated by the canyon.
 for(let x=x1+1;x<x2;x+=4.13)p(M.slate,x,y+.022,midZ,.045,.009,d-.15);
 for(let z=z1+.7;z<z2;z+=3.8)p(M.slate,midX,y+.021,z,w-.19,.009,.031);
 for(const z of [z1+.53,z2-.54]){
  p(M.dark,midX,y+.3,z,w-.74,.60,.27);
  p(M.rail,midX,y+.91,z,w-.76,.079,.102);
  for(let x=x1+.55;x<x2-.28;x+=2.52)p(M.rail,x,y+.70,z,.081,.49,.10);
 }
 for(const s of [-1,1]){
  const x=s<0?x1+.5:x2-.5;p(M.slate,x,y+.24,midZ,.27,.46,d-.94);
  for(let z=z1+1;z<z2;z+=3.15)p(M.rail,x,y+.58,z,.09,.63,.084);
 }
 const signAssets=new Map();
 function canvasLabel(key,title,sub,ink,dynamic=false){
  const c=document.createElement('canvas');c.width=512;c.height=192;
  const ctx=c.getContext('2d'),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;assets.add(map);
  const a=new T.MeshBasicMaterial({map,toneMapped:false});mats.add(a);
  function paint(head,foot,colour){
   ctx.fillStyle='#132629';ctx.fillRect(0,0,512,192);
   ctx.strokeStyle=colour;ctx.lineWidth=3;ctx.strokeRect(8,8,496,176);
   ctx.fillStyle=colour;ctx.font='800 44px system-ui';ctx.fillText(head,24,79,462);
   ctx.fillStyle='#e7e1d3';ctx.font='600 25px system-ui';ctx.fillText(foot,26,141,455);map.needsUpdate=true;
  }
  paint(title,sub,ink);const item={material:a,paint,key};if(dynamic)signAssets.set(key,item);return item;
 }
 function plaque(key,title,sub,ink,x,Y,z,W,H,side=0,dynamic=false,host=world){
  const a=canvasLabel(key,title,sub,ink,dynamic);
  const gg=new T.PlaneGeometry(W,H),mesh=new T.Mesh(gg,a.material);assets.add(gg);
  mesh.position.set(x,Y,z);mesh.rotation.y=side;host.add(mesh);return mesh;
 }
 const shopFronts=STORES.map(shop=>buildCivicShop(T,shop,y,{M,p,q,plaque,shape:shopShape,round:cyl,compact:low}));
 const residences=buildResidentialDistrict(T,world,M,p,q,y,{low});
 // The civil controls are only display signals; no simulated biometric processing or collection.
 const gx=-18.3,gz=72.85;
 p(M.slate,gx,y+.17,gz,3.65,.34,4.35);
 for(const z of [gz-1.54,gz+1.54]){
  p(M.dark,gx,y+1.44,z,.32,2.70,.47,chamfer);
  p(M.red,gx-.18,y+1.71,z,.04,.57,.082);
  p(M.rail,gx,y+2.53,z,.72,.24,.62);
 }
 p(M.slate,gx,y+2.85,gz,2.13,.28,3.65);
 p(M.strip,gx,y+2.68,gz,1.4,.034,2.73);
 p(M.ochre,gx+2.5,y+.66,gz+.9,1.99,1.25,1.8);
 p(M.silk,gx+1.53,y+1.79,gz+.9,.09,1.10,1.43);
 p(M.slate,gx+2.5,y+2.52,gz+.9,2.24,.26,2.17);
 for(const x of [-21.2,-26.5,-29.3]){
  p(M.rail,x,y+.54,gz-.97,.053,1.08,.053,cyl);p(M.dark,x,y+.089,gz-.97,.15,.18,.15,chamfer);
 }
 q(M.rail,[-21.2,y+.91,gz-.97],[-29.3,y+.91,gz-.97],.036);
 plaque('district','SECTEUR 13','ORDRE · STABILITÉ / LOGEMENT', '#ef7867',-12.65,y+5.4,78.95,6.45,1.61,Math.PI,true);
 p(M.dark,-12.65,y+5.4,79.18,6.7,1.81,.38);
 plaque('queue','ENREGISTREMENT','Attendre le signal du poste','#cfab9f',gx,y+3.42,gz-1.82,3.28,.82,Math.PI,true);
 p(M.dark,gx,y+3.42,gz-1.58,3.57,.96,.46);
 // Small covered interfaces and warm lighting close to pedestrian eye level.
 const passageCanopies=m13WalkwayCanopies(y);let passageTriangles=0;
 for(const c of passageCanopies){const {x}=c;
  for(const z of [65.3,70.6]){
   p(M.slate,x,y+1.62,z,.146,3.24,.146,chamfer);
   p(M.rail,x,y+.17,z,.35,.34,.35,chamfer);
   p(M.dark,x,y+3.22,z,.51,.28,.48,chamfer);
   p(M.strip,x,y+3.068,z,.34,.045,.29);
  }
  passageTriangles+=attachM13WalkwayCanopy(T,c,{M,p});
  p(M.strip,x,y+3.115,67.95,.056,.036,4.87);
  for(const z of [65.35,70.55]){
   q(M.rail,[x,y+2.50,z],[x+.86,y+3.19,z],.081);
   q(M.rail,[x,y+2.50,z],[x-.86,y+3.19,z],.081);
  }
 }
 const street=createM13CivicStreet(T,world);
 for(const [m,meshes] of batch){const g=mergeGeometries(meshes);meshes.forEach(o=>o.dispose());if(g){assets.add(g);world.add(new T.Mesh(g,m));}}
 box.dispose();cyl.dispose();chamfer.dispose();
 const residents=[];
 let call=null,disposed=false,cue=civicCue();
 // Habitants réalistes (corps Rocketbox, marche Mixamo) : file d'attente à l'enregistrement et allers-retours dans le secteur.
 const BODY_IDS=CIVIC_POSES.map((_,i)=>HUMAN_CIVIL[i%HUMAN_CIVIL.length]);
 const ready=Promise.all([loadHumanClips(),...BODY_IDS.map(loadHumanBody)])
 .then(([clips,...bodies])=>{
  if(disposed)return;
  for(const [i,spec] of CIVIC_POSES.entries()){
   const actor=createHumanActor(BODY_IDS[i],bodies[i],clips,{seed:101+i});actor.setIntent({armed:false});
   actor.root.name='Secteur 13 / '+spec.task;actor.root.scale.setScalar(spec.scale||1);world.add(actor.root);residents.push({i,actor,last:null});
  }
 }).catch(error=>console.warn('Secteur 13 / modèles civils indisponibles',error));
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true;
 function update(t,player,done=[]){
  cue=civicCue(done,t,reduced);
  world.visible=!player||Math.abs(player.x-midX)<105&&Math.abs(player.z-midZ)<120;
  if(!world.visible)return;
  if(call!==cue.state){
   call=cue.state;M.red.color.setHex(cue.changed?0xffbe83:0xff7967);
   signAssets.get('queue').paint(cue.state==='pending'?'CONTRÔLE / ATTENTE':cue.changed?'ACCÈS EN VÉRIFICATION':'ENREGISTREMENT',
    cue.changed?'Traitement manuel au poste':'Merci de rester dans la file',cue.state==='pending'?'#ff8b79':'#cfab9f');
  }
  for(const r of residents){
   const {i,actor}=r,pose=residentPose(i,t,cue,reduced);
   const dt=r.last===null||t===r.last?0.016:Math.min(.1,Math.max(.001,t-r.last));r.last=t;
   // residentPose garde le cap de l'ancien modèle (regard vers +Z à yaw 0) ; le jeu regarde −Z : on ajoute π.
   const yaw=pose.yaw+Math.PI,v=reduced?0:pose.walk*1.5;
   actor.root.position.set(pose.x,y+.04,pose.z);actor.root.rotation.y=yaw;
   actor.setIntent({vx:-Math.sin(yaw)*v,vz:-Math.cos(yaw)*v});
   actor.setActive(world.visible);actor.update(dt);
  }
 }
 return{ready:Promise.all([ready,street.ready,pavingReady]),update,stats:()=>({passageCanopies:passageCanopies.length,passageTriangles,homes:RESIDENCES.length,architecture:residences.stats,stores:STORES.length,shops:shopFronts,street:street.stats(),residents:residents.length,visible:world.visible,control:cue.state,controlChanged:cue.changed}),
   dispose(){disposed=true;for(const r of residents)r.actor.dispose();street.dispose();residences.dispose();group.removeFromParent();for(const a of assets)a.dispose();for(const m of mats)m?.dispose?.();}};
}
