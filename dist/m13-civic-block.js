import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export const CIVIC_BLOCK=Object.freeze({x1:-76,x2:5,z1:63,z2:110,y:7.8});
const STORES=Object.freeze([
 {id:'alimentation',title:'ALIMENTATION',sub:'Distribution · 07 h / 20 h',x:-61.5,w:9.1,color:'#cfb080',mat:'ochre'},
 {id:'laverie',title:'LAVERIE',sub:'Quartier résidentiel 13',x:-48.2,w:8.4,color:'#a0c9bd',mat:'verde'},
 {id:'reparation',title:'ATELIER',sub:'Réparations et objets usuels',x:-33.2,w:10.4,color:'#c8c0aa',mat:'ochre'}
]);
const HOMES=Object.freeze([
 {x:-60.1,w:16.5,z:94.9,d:19.2,f:6,shift:0},
 {x:-34.5,w:19.2,z:94.1,d:19.4,f:5,shift:1},
 {x:-9.0,w:14.8,z:95.7,d:18.1,f:4,shift:2}
]);
export const CIVIC_POSES=Object.freeze([
 {src:'M12_NEVE',x:-22.9,z:72.4,dx:.65,dz:0,yaw:1.55,task:'queue',color:0xb28466},
 {src:'M12_MILO',x:-24.85,z:72.6,dx:.40,dz:0,yaw:1.48,task:'queue',color:0x5e8784},
 {src:'M12_SANA',x:-27.1,z:72.65,dx:.26,dz:0,yaw:1.57,task:'queue',color:0x7d6a80},
 {src:'M12_NEVE',x:-25.55,z:72.13,dx:.34,dz:0,yaw:1.52,task:'queue',color:0x836b96,scale:.75},
 {src:'M12_MILO',x:-56.4,z:70.25,dx:-3.7,dz:2.33,yaw:1.4,task:'shop',color:0x58729b},
 {src:'M12_SANA',x:-49.1,z:75.7,dx:1.8,dz:-2.0,yaw:3.0,task:'shop',color:0xad8a4d},
 {src:'M12_NEVE',x:-38.1,z:67.9,dx:3.44,dz:.55,yaw:2.1,task:'street',color:0x5e9986},
 {src:'M12_MILO',x:-14.8,z:74.6,dx:4.22,dz:1.16,yaw:0.6,task:'street',color:0x8e6959}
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

export function createCivicBlock(T,parent,{low=false}={}){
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
 };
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
 p(M.walk,midX,y-.02,midZ,w-.16,.052,d-.18);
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
 for(const shop of STORES){
  const x=shop.x,w=shop.w,z=79.25,front=z-2.90,surface=M[shop.mat];
  p(surface,x,y+1.63,z,w,3.26,5.4);
  p(M.dark,x,y+1.25,front-.05,w-.35,2.38,.21);
  p(M.rail,x,y+.126,front-.17,w-.52,.11,.15);
  p(M.cream,x,y+3.06,front-.65,w+.57,.35,1.86,chamfer,undefined);
  p(M.slate,x,y+2.90,front-1.42,w+.34,.096,.16);
  p(M.strip,x,y+2.76,front-1.25,w-.56,.026,.13);
  for(const side of [-1,1]){
   const px=x+side*(w*.5-.24);
   p(M.slate,px,y+1.27,front,.23,2.52,.23);
   q(M.rail,[px,y+1.97,front],[px,y+2.86,front-1.31],.076);
  }
  for(const xx of [x-w*.25,x+w*.25]){
   p(M.ochre,xx,y+.55,front-.22,w*.383,.66,.11);
   p(M.silk,xx,y+1.56,front-.12,w*.37,1.68,.041);
   p(M.rail,xx,y+1.03,front-.16,w*.38,.10,.08);
   if(shop.id==='laverie')for(let k=0;k<3;k++){
    const px=xx+(k-1)*.84;p(M.slate,px,y+.85,front-.40,.66,.82,.45);
    p(M.dark,px,y+.82,front-.642,.219,.12,.204,roundFace(),new T.Quaternion().setFromAxisAngle(unit.set(1,0,0),Math.PI/2));
   }else for(let k=0;k<(low?4:6);k++){
    const px=xx+(k-2)*.50;p(k%2?M.verde:M.ochre,px,y+.81,front-.42,.32,.28,.41,chamfer);
   }
  }
  p(M.rail,x,y+1.2,front-.20,.102,2.29,.138);p(M.dimWin,x,y+2.41,front-.20,w-.46,.08,.134);
  p(M.dark,x,y+3.45,front-1.46,w*.77,.79,.24);
  plaque(shop.id,shop.title,shop.sub,shop.color,x,y+3.45,front-1.588,w*.74,.68,Math.PI);
  p(M.strip,x,y+2.32,front-.32,w*.82,.05,.058);
 }
 function roundFace(){return cyl;}
 for(const home of HOMES){
  const {x,w,z,d,f,shift}=home,h=3.0+f*2.97,face=z-d*.5;
  p(M.cream,x,y+h*.5,z,w,h,d);
  p(M.slate,x,y+1.48,face-.31,w+.62,.74,.91);
  p(M.slate,x,y+h-.23,z,w+.47,.52,d+.52);
  p(M.cement,x,y+h+.42,z,w*.54,.90,d*.45);
  for(const side of [-1,1])for(let n=0;n<f;n++){
   const Y=y+3.15+n*2.97;
   const zs=side<0?face-.11:z+d*.5+.11;
   p(M.slate,x,Y+.06,zs,w+.47,.37,.45);
   p(M.cream,x,Y+.37,zs,w+.34,.14,.43);
   const count=low?5:7;
   for(let b=0;b<count;b++){
    const px=x-w*.46+(b+.5)*w*.92/count,bay=w*.88/count;
    p(M.dark,px,Y+1.53,zs,.88*bay,2.0,.151);
    p((b+n+shift)%4===0?M.dimWin:M.warmWin,px,Y+1.54,zs+side*.086,.78*bay,1.83,.023);
    p(M.rail,px,Y+1.55,zs+side*.11,.081,1.85,.047);
    p(M.cream,px,Y+2.44,zs+side*.042,.94*bay,.15,.224);
    if((n+b+shift)%3===1&&side<0){
     p(M.slate,px,Y+.45,zs-.54,.88*bay,.25,1.23);
     p(M.rail,px,Y+1.13,zs-1.083,.83*bay,.08,.088);
     for(const u of [-.40,.38])p(M.dark,px+u*bay,Y+.82,zs-.97,.060,.63,.081);
     p(b%2?M.greenCloth:M.redCloth,px+.14,Y+.94,zs-1.103,.61,.47,.025);
    }
   }
  }
  for(const s of [-1,1]){
   p(M.slate,x+s*(w*.49),y+h*.55,face-.14,.46,h*.90,.44);
   p(M.rail,x+s*(w*.42),y+h*.49,face-.20,.13,h*.87,.17,cyl);
  }
 }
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
 for(const x of [-67.8,-42.8,-6.76]){
  for(const z of [65.3,70.6]){
   p(M.slate,x,y+1.62,z,.146,3.24,.146,chamfer);
   p(M.rail,x,y+.17,z,.35,.34,.35,chamfer);
   p(M.dark,x,y+3.22,z,.51,.28,.48,chamfer);
   p(M.strip,x,y+3.068,z,.34,.045,.29);
  }
  p(M.slate,x,y+3.3,67.95,2.1,.24,5.9);
  p(M.ochre,x,y+3.16,67.95,1.90,.08,5.78);
  p(M.strip,x,y+3.115,67.95,.056,.036,4.87);
  for(const z of [65.35,70.55]){
   q(M.rail,[x,y+2.50,z],[x+.86,y+3.19,z],.081);
   q(M.rail,[x,y+2.50,z],[x-.86,y+3.19,z],.081);
  }
 }
 // Small domestic details: public seats, clothes lines, and planters with trimmed tops.
 for(const x of [-67,-65,-43,-31,-12,-11]){
  p(M.cement,x,y+.30,67.26,1.48,.61,1.36,chamfer);
  p(M.leaf,x,y+.66,67.26,1.11,.48,.95,chamfer);
  p(M.dark,x,y+.13,66.59,1.32,.052,.059);
 }
 for(const x of [-55,-40,-27])for(const s of [-1,1])p(M.slate,x+s*.47,y+.24,69,.15,.46,.58);
 for(const x of [-55,-40,-27])p(M.ochre,x,y+.52,69,1.43,.14,.48);
 for(const [m,meshes] of batch){const g=mergeGeometries(meshes);meshes.forEach(o=>o.dispose());if(g){assets.add(g);world.add(new T.Mesh(g,m));}}
 box.dispose();cyl.dispose();chamfer.dispose();
 const residents=[];
 let call=null,disposed=false,cue=civicCue();
 const ready=import('./vendor/s19-gltf-loader.js').then(({GLTFLoader})=>new GLTFLoader().loadAsync(new URL('./assets/m12-resonance/civils-aegis.glb',import.meta.url).href))
 .then(glb=>{
  if(disposed){glb.scene.traverse(o=>{if(o.isMesh){o.geometry?.dispose();o.material?.dispose?.();}});return;}
  glb.scene.traverse(o=>{if(o.isMesh){assets.add(o.geometry);mats.add(o.material);}});
  const keys=['Pelvis','Chest','Head','UpperL','UpperR','ElbowL','ElbowR','ThighL','ThighR','KneeL','KneeR','FootL','FootR'];
  for(const [i,spec] of CIVIC_POSES.entries()){
   const rig=glb.scene.getObjectByName(spec.src)?.clone(true);
   if(!rig)continue;rig.name='Secteur 13 / '+spec.task;
   const b=Object.fromEntries(keys.map(k=>[k,rig.getObjectByName(spec.src+'_'+k)]));
   if(Object.values(b).some(v=>!v))continue;
   const coat=create(spec.color,.9,.03);
   const strap=new T.BoxGeometry(.245,.14,.11);assets.add(strap);
   const patch=new T.Mesh(strap,coat);patch.position.set(0,.15,.18);b.Chest.add(patch);
   rig.scale.setScalar(spec.scale||1);world.add(rig);residents.push({i,rig,b,hip:b.Pelvis.position.y});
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
  for(const {i,rig,b,hip} of residents){
   const pose=residentPose(i,t,cue,reduced),stride=reduced?0:Math.sin(t*5.2+i*.9)*pose.walk;
   rig.position.set(pose.x,y+.04,pose.z);rig.rotation.y=pose.yaw;
   b.Pelvis.position.y=hip+.025*Math.abs(stride);b.Head.rotation.y=(reduced?0:Math.sin(t*.83+i*.67)*.1)+(pose.talk?.16:0);
   b.Chest.rotation.x=.06+pose.walk*.095;
   for(const [side,k] of [[-1,'L'],[1,'R']]){
    b['Upper'+k].rotation.x=-stride*.18*side+(pose.talk&&side===1?-.53:-.12);
    b['Elbow'+k].rotation.x=pose.talk&&side===1?-.70:-.23;
    b['Thigh'+k].rotation.x=stride*.42*side;
    b['Knee'+k].rotation.x=Math.max(0,-stride*side)*.56;b['Foot'+k].rotation.x=-stride*.12*side;
   }
  }
 }
 return{ready,update,stats:()=>({homes:HOMES.length,stores:STORES.length,residents:residents.length,visible:world.visible,control:cue.state,controlChanged:cue.changed}),
   dispose(){disposed=true;group.removeFromParent();for(const a of assets)a.dispose();for(const m of mats)m?.dispose?.();}};
}
