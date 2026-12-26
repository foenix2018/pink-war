// Préquel jouable « La Veillée » : GHJU rentre de l'école. Ascenseur, cabane, bracelet, coucher, puis la fenêtre de la caserne 07.
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {graphicsProfile,renderPixelRatio} from './renderer-policy.js';
import {createLevelFluidity,writeText,writeHidden} from './level-fluidity.js';
import {createPinkWarsInput,createPinkWarsTouch} from './level2-input.js';
import {createPauseMenu} from './fracture-menu.js?v=pause-restart-1';
import {createHumanActor,loadHumanBody,loadHumanClips} from './human-actor.js';
import {TOUCH_LOOK_YAW,TOUCH_LOOK_PITCH,TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
import {normalizeMissionQuality} from './mission-quality.js';
import {BERCEUSE,YEUX,REPLIQUES,OBJECTIFS,CACHETTES,dureeLecture,deplacer,DANS_CHAMBRE} from './veillee-script.js';

const $=id=>document.getElementById(id),params=new URLSearchParams(location.search),quality=normalizeMissionQuality(params.get('quality'))||'auto';
const settings=(()=>{try{return JSON.parse(localStorage.getItem('rosee-settings')||'{}')||{};}catch{return{};}})();
const keys=new Set(),scene=new T.Scene(),joueur={x:30,z:.55};
let renderer,camera,pause,touch,yaw=0,pitch=0,temps=0,paused=false,libre=false,etape='ascenseur',action=null,fini=false,audio=null,drag=null,pointe=null,cache=null,compte=0;
const attentes=[],animations=[],acteurs={},decor={};
const attendre=s=>new Promise(ok=>attentes.push({t:temps+s,ok}));
const animer=(s,fn)=>new Promise(ok=>animations.push({t:0,s,fn,ok}));

// ---- son : la berceuse, une voix douce de synthèse. Aucune musique : le silence fait partie de la scène.
function audioOn(){if(settings.sound===false)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;audio||=window.__PINKWAR_BOOT_AUDIO||new A();void audio.resume().catch(()=>{});}catch{}}
function note(i,qui=1){
 if(!audio||settings.sound===false)return;const t=audio.currentTime,g=audio.createGain(),f=BERCEUSE[i]*qui;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.09);g.gain.exponentialRampToValueAtTime(.0001,t+1.25);g.connect(audio.destination);
 const lfo=audio.createOscillator(),amp=audio.createGain();lfo.frequency.value=5.2;amp.gain.value=f*.008;lfo.connect(amp);
 for(const [type,h,v] of [['sine',1,1],['triangle',2,.12]]){const o=audio.createOscillator(),m=audio.createGain();o.type=type;o.frequency.value=f*h;amp.connect(o.frequency);m.gain.value=v;o.connect(m);m.connect(g);o.start(t);o.stop(t+1.3);}
 lfo.start(t);lfo.stop(t+1.3);
}

// ---- interface
function sous(qui,texte){const e=$('sous-titre');e.replaceChildren();if(!texte){e.hidden=true;return;}const b=document.createElement('b');b.textContent=qui;e.append(b,texte);e.hidden=false;}
async function dire(lignes){for(const l of lignes){sous(l.qui,l.texte);await attendre(dureeLecture(l.texte));}sous('','');}
function objectif(cle){const t=OBJECTIFS[cle]||'';writeText($('objectif'),t);writeHidden($('objectif'),!t);}
function proposer(texte,fn){if(!texte){if(action){action=null;writeHidden($('action'),true);}return;}if(action?.texte===texte)return;action={texte,fn};writeText($('action'),texte);writeHidden($('action'),false);}
function agir(){if(paused||!action)return;audioOn();const a=action;action=null;writeHidden($('action'),true);a.fn?.();}
const demander=texte=>new Promise(ok=>proposer(texte,ok));
const voile=noir=>{$('voile').classList.toggle('noir',noir);return attendre(1.3);};
function regarder(x,y,z,s=1.1){
 const dx=x-joueur.x,dy=y-camera.position.y,dz=z-joueur.z,y1=Math.atan2(-dx,-dz),p1=Math.atan2(dy,Math.hypot(dx,dz)),y0=yaw,p0=pitch,d=Math.atan2(Math.sin(y1-y0),Math.cos(y1-y0));
 return animer(s,u=>{const k=u*u*(3-2*u);yaw=y0+d*k;pitch=p0+(p1-p0)*k;});
}
function placer(a,x,z,cap=null){a.root.position.set(x,0,z);if(cap!==null)a.root.rotation.y=cap;}
const vers=(a,x,z)=>{a.root.rotation.y=Math.atan2(-(x-a.root.position.x),-(z-a.root.position.z));};

// ---- la berceuse à quatre : Gabrielle deux notes, Carla une, et la dernière au joueur
async function veillee(){
 for(const [i,qui] of [[0,acteurs.gabrielle],[1,acteurs.gabrielle],[2,acteurs.carla]]){vers(qui,joueur.x,joueur.z);sous(qui===acteurs.carla?'CARLA':'GABRIELLE','♪');note(i,qui===acteurs.carla?1.005:1);await attendre(1.15);}
 sous('','');await attendre(.8);await demander('♪ Chanter');note(3,.998);sous('GHJU','♪');await attendre(1.5);sous('','');
}

async function nouer(){
 const m=decor.mainGhju,b=m.getObjectByName('bracelet');b.visible=false;m.visible=true;libre=false;
 const p0=pitch;await animer(.8,u=>pitch=p0+(-.5-p0)*u);
 await animer(.9,u=>{m.position.y=-.36+.24*u;});await attendre(.8);b.visible=true;note(0,2);
}

async function ascenseur(){
 await voile(false);regarder(29.2,1.0,-.2,1.6);await attendre(1);await dire(REPLIQUES.ascenseur);
 await regarder(30,1.2,-2.4,1.4);
 await animer(1.8,u=>{decor.porteG.position.x=-.29-.55*u;decor.porteD.position.x=.29+.55*u;});
 await dire(REPLIQUES.arrivee);await veillee();await dire(REPLIQUES.soupir);
 await voile(true);salon();
}
async function salon(){
 etape='salon';decor.appartement.visible=true;decor.ascenseur.visible=false;decor.mainGhju.visible=false;scene.fog=null;
 Object.assign(joueur,{x:3.2,z:.2});yaw=1.25;pitch=-.12;
 placer(acteurs.gabrielle,-1.6,1.7);vers(acteurs.gabrielle,joueur.x,joueur.z);placer(acteurs.carla,-1.0,-1.1);vers(acteurs.carla,joueur.x,joueur.z);placer(acteurs.lylu,1.2,-1.6);vers(acteurs.lylu,-1,-1);
 await voile(false);libre=true;objectif('salon');await dire(REPLIQUES.cabane);
}
async function accepter(){
 etape='compte';libre=false;proposer(null);objectif('compte');await regarder(-1.6,1.0,1.7,.8);await dire(REPLIQUES.compte);
 await voile(true);
 for(compte=1;compte<=5;compte++){await demander('Compter · '+compte);writeText($('carton'),String(compte));writeHidden($('carton'),false);await attendre(.35);}
 writeHidden($('carton'),true);
 cache=CACHETTES[Math.floor(Math.random()*CACHETTES.length)];placer(acteurs.gabrielle,cache.gx,cache.gz,cache.id==='rideau'?0:-Math.PI/2);
 acteurs.gabrielle.setIntent({armed:false,crouch:cache.id!=='rideau'});
 await voile(false);etape='cherche';libre=true;objectif('cherche');
}
async function fouiller(c){
 if(c!==cache){libre=false;await dire(REPLIQUES.rate);libre=true;return;}
 etape='trouvee';libre=false;objectif('');const g=acteurs.gabrielle;g.setIntent({armed:false,crouch:false});
 const d=Math.hypot(joueur.x-g.root.position.x,joueur.z-g.root.position.z)||1;placer(g,joueur.x+(g.root.position.x-joueur.x)/d*.75,joueur.z+(g.root.position.z-joueur.z)/d*.75);vers(g,joueur.x,joueur.z);
 await regarder(g.root.position.x,1.05,g.root.position.z,.7);sous(REPLIQUES.trouvee[0].qui,REPLIQUES.trouvee[0].texte);await attendre(2);await nouer();await dire(REPLIQUES.trouvee.slice(1));
 decor.mainGhju.visible=false;etape='chambre';libre=true;objectif('chambre');
}
async function coucher(){
 const refuse=!cache;etape='coucher';libre=false;proposer(null);objectif('');await voile(true);
 Object.assign(joueur,{x:6.9,z:.05});placer(acteurs.gabrielle,6.3,1.05);placer(acteurs.carla,6.9,1.75);acteurs.gabrielle.setIntent({armed:false,crouch:false});vers(acteurs.gabrielle,6.9,.05);vers(acteurs.carla,6.9,.05);
 decor.hauteur=.82;yaw=Math.PI*.86;pitch=.02;await voile(false);
 if(refuse){await dire(REPLIQUES.noueAuLit);await nouer();await attendre(1.2);decor.mainGhju.visible=false;await regarder(6.3,1.0,1.05,.8);}
 await dire(REPLIQUES.coucher);await veillee();await attendre(1);await voile(true);
 for(const r of REPLIQUES.fievre){sous(r.qui,r.texte);await attendre(dureeLecture(r.texte)+.4);}sous('','');
 caserne();
}
async function caserne(){
 etape='fenetre';decor.appartement.visible=false;decor.caserne.visible=true;decor.hauteur=YEUX;for(const a of Object.values(acteurs))a.root.visible=false;
 Object.assign(joueur,{x:60,z:-1.35});yaw=0;pitch=-.05;decor.pluie.visible=true;scene.background.setHex(0x141a28);
 const amb=decor.ambulance,main=decor.mainCarla;amb.visible=main.visible=true;
 await voile(false);await regarder(60,1.0,-3.9,1.2);await attendre(1.6);
 // Carla pose sa main contre la vitre arrière. Aucune commande : GHJU boude, et le joueur ne peut rien faire.
 main.scale.setScalar(.01);await animer(.8,u=>main.scale.setScalar(.01+1.5*u));
 // le regard se serre sur la petite main, puis se relâche quand l’ambulance part
 await animer(1.6,u=>{camera.fov=66-34*u*u*(3-2*u);camera.updateProjectionMatrix();});await attendre(2);
 const z0=amb.position.z;await animer(6,u=>{amb.position.z=z0-22*u*u;amb.position.x=60+5.5*Math.max(0,u-.45)**2*3;main.position.set(amb.position.x+decor.mainOffset.x,decor.mainOffset.y,amb.position.z+decor.mainOffset.z);if(u>.75)main.visible=false;camera.fov=32+34*Math.min(1,u*2.5);camera.updateProjectionMatrix();});resize();
 amb.visible=false;await attendre(1);                      // une seconde trop tard
 await demander('Poser la main sur la vitre');
 const m=decor.mainGhju;m.getObjectByName('bracelet').visible=true;m.visible=true;m.position.set(.05,-.16,-.4);m.rotation.set(Math.PI/2,.15,0);
 await animer(1.1,u=>{m.position.y=-.42+.34*u;pitch=-.05+.03*u;});await attendre(2.6);
 $('voile').style.transitionDuration='3s';await voile(true);await attendre(2);
 writeText($('carton'),'17 novembre 2189');writeHidden($('carton'),false);await attendre(3);terminer();
}
function terminer(){if(fini)return;fini=true;try{localStorage.setItem('pw-veillee-vue','1');}catch{}location.assign('./prologue.html');}

// ---- ce que l'on peut faire là où l'on est
function contexte(){
 if(!libre)return;
 if(etape==='salon'){
  if(DANS_CHAMBRE(joueur)){etape='chambre';objectif('chambre');return;}          // refusé : elle ne dit rien
  if(Math.hypot(joueur.x+2.4,joueur.z-2.0)<1.5)return proposer('Regarder la cabane',accepter);
 }else if(etape==='cherche'){
  const c=CACHETTES.find(c=>Math.hypot(joueur.x-c.x,joueur.z-c.z)<1.05);if(c)return proposer(c.nom+' ?',()=>fouiller(c));
 }else if(etape==='chambre'){
  if(Math.hypot(joueur.x-7.0,joueur.z-.75)<1.15)return proposer('Se coucher',coucher);
 }else return;
 proposer(null);
}

async function monterDecor(){
 const [{GLTFLoader},{MeshoptDecoder}]=await Promise.all([import('./vendor/s19-gltf-loader.js'),import('./vendor/addons/libs/meshopt_decoder.module.js')]),loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),charger=u=>loader.loadAsync(new URL(u,import.meta.url).href);
 const [g,amb]=await Promise.all([charger('./assets/veillee/veillee.glb'),charger('./assets/m03-reconstruction/ambulance.glb')]);
 const n=k=>{const o=g.scene.getObjectByName(k);if(!o)throw Error('Décor incomplet : '+k);return o;};
 g.scene.traverse(o=>{if(!o.isMesh)return;const verre=o.material.transparent;o.castShadow=!verre&&!/^(tour|fen|ville|passerelle)/.test(o.name);o.receiveShadow=!verre;if(verre)o.material.depthWrite=false;});
 Object.assign(decor,{appartement:n('appartement'),ascenseur:n('ascenseur'),caserne:n('caserne'),porteG:n('porte_g'),porteD:n('porte_d'),mainGhju:n('main_ghju'),mainCarla:n('main_carla'),hauteur:YEUX});
 scene.add(decor.appartement,decor.ascenseur,decor.caserne);decor.appartement.visible=decor.caserne.visible=false;
 decor.mainGhju.visible=false;camera.add(decor.mainGhju);decor.mainGhju.position.set(.07,-.12,-.34);decor.mainGhju.rotation.set(0,.42,-.25);
 // l'ambulance, arrière vers la fenêtre
 const a=new T.Group(),m=amb.scene;a.add(m);let box=new T.Box3().setFromObject(m),s=box.getSize(new T.Vector3());
 if(s.x>s.z){m.rotation.y=Math.PI/2;m.updateMatrixWorld(true);box=new T.Box3().setFromObject(m);s=box.getSize(new T.Vector3());}
 const k=2.35/s.y;m.rotation.y+=Math.PI;m.scale.multiplyScalar(k);m.updateMatrixWorld(true);box=new T.Box3().setFromObject(m);const c=box.getCenter(new T.Vector3());
 m.position.x-=c.x;m.position.z-=c.z;m.position.y-=box.min.y+.57;const demi=(box.max.z-box.min.z)/2;a.position.set(60,0,-3.9-demi);
 scene.add(a);a.visible=false;decor.ambulance=a;
 const main=decor.mainCarla;main.rotation.set(Math.PI/2+.2,0,Math.PI);decor.mainOffset={x:-.2,y:1.17,z:demi-.01};
 renderer.localClippingEnabled=true;main.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),-1.04)];}});   // le bras reste derrière la portière
 const veilleuse=new T.PointLight(0xffd0a8,1.6,2.6,1.5);veilleuse.position.set(-.2,1.3,demi+.45);a.add(veilleuse);main.position.set(60+decor.mainOffset.x,decor.mainOffset.y,a.position.z+decor.mainOffset.z);main.visible=false;scene.add(main);
 const n2=520,pos=new Float32Array(n2*6);for(let i=0;i<n2;i++){const x=60+(Math.random()-.5)*14,y=Math.random()*6,z=-2.4-Math.random()*9;pos.set([x,y,z,x-.012,y-.22,z],i*6);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));const pluie=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xaac8ee,transparent:true,opacity:.34}));pluie.visible=false;scene.add(pluie);decor.pluie=pluie;
 // lumières : le soir doré par la baie, les lampes de la maison, puis la nuit froide de la caserne
 const lampe=(x,y,z,c,i,d,p)=>{const l=new T.PointLight(c,i,d,1.6);l.position.set(x,y,z);p.add(l);return l;};
 const soir=new T.DirectionalLight(0xffc48a,2.4);soir.position.set(-3,6,-9);soir.target.position.set(0,0,0);soir.castShadow=true;soir.shadow.mapSize.setScalar(1024);Object.assign(soir.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:1,far:28});soir.shadow.bias=-.0006;soir.shadow.normalBias=.03;decor.appartement.add(soir,soir.target);
 lampe(-2.9,1.6,-2.4,0xffcf8f,5,7,decor.appartement);lampe(2.4,1.6,1.0,0xffcf8f,6,7,decor.appartement);lampe(7.5,1.0,1.4,0xffb9a0,2.4,5,decor.appartement);
 lampe(0,2.3,0,0xf2f6ff,4,5,decor.ascenseur);lampe(0,2.0,-3.0,0xffd9a8,4,5,decor.ascenseur);
 lampe(0,2.2,.6,0xffd9a8,5,7,decor.caserne);lampe(-1.5,2.6,-5,0x9fc0ff,22,14,decor.caserne);lampe(4,3,-9,0xffd9a8,30,16,decor.caserne);
}
async function monterActeurs(){
 const ids={gabrielle:['civ_c01',.93],carla:['civ_c01',.8],lylu:['civ_c02',1.02]};
 const clips=await loadHumanClips();
 await Promise.all(Object.entries(ids).map(async([nom,[id,t]])=>{const a=createHumanActor(id,await loadHumanBody(id),clips,{seed:nom.length*7});a.setIntent({armed:false});a.root.scale.setScalar(t);a.root.name=nom;scene.add(a.root);acteurs[nom]=a;}));
 // Carla porte du bleu : on reteinte sa tenue, sa peau reste la sienne.
 acteurs.carla.root.traverse(o=>{if(!o.isMesh)return;const teinte=m=>{if(/head|face|tete|opacity|hair/i.test(m.name+o.name))return m;const c=m.clone();c.color.setRGB(.62,.74,1);return c;};o.material=Array.isArray(o.material)?o.material.map(teinte):teinte(o.material);});
 placer(acteurs.gabrielle,29.6,-2.5,Math.PI);placer(acteurs.carla,30.45,-2.6,Math.PI);placer(acteurs.lylu,29.2,-.2,0);
}

let profil=null;
function resize(){camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?80:66;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(profil,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);}
async function boot(){
 profil={...graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},quality,true),preferWebGL:true};
 const fluide=await createLevelFluidity({canvas:$('world'),WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile:profil});renderer=fluide.renderer;const canvas=fluide.canvas||$('world');
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 camera=new T.PerspectiveCamera(66,innerWidth/innerHeight,.04,120);scene.add(camera);scene.background=new T.Color(0x7d6b9c);scene.add(new T.HemisphereLight(0xd8d2ff,0x6a4a3a,1.15));
 addEventListener('resize',resize);resize();
 writeText($('load-text'),'La maison…');await Promise.all([monterDecor(),monterActeurs()]);
 await fluide.prewarm(scene,camera).catch(()=>{});
 const pad=createPinkWarsInput();
 touch=createPinkWarsTouch(canvas,{swipeLook:true,lookSurface:document,canStartLook:e=>!paused&&!e.target?.closest?.('button,a,#m02-move'),onPause:()=>pause.show()});
 pause=createPauseMenu({title:'La Veillée',canOpen:()=>!fini,view:{getView:()=>'fps',onSelect:()=>true,canChange:n=>n==='fps'},
  onPause:()=>{paused=true;keys.clear();touch.reset?.();audio?.suspend?.();},onResume:()=>{paused=false;audio?.resume?.().catch(()=>{});},
  onCheckpoint:()=>location.reload(),onHome:()=>location.assign('./index.html'),onVR:()=>{throw Error('Le casque n’est pas pris en charge dans cette scène.');}});
 pause.setVisible(true);
 $('action').onclick=agir;
 addEventListener('keydown',e=>{audioOn();keys.add(e.code);if(!e.repeat&&['KeyF','KeyE','Enter','Space'].includes(e.code)){e.preventDefault();agir();}});
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());addEventListener('pointerdown',audioOn);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused&&!fini)pause.show();});
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)drag={id:e.pointerId,x:e.clientX,y:e.clientY};});
 addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId||paused)return;yaw-=(e.clientX-drag.x)*.003;pitch=Math.max(-1.1,Math.min(1.1,pitch-(e.clientY-drag.y)*.0027));drag.x=e.clientX;drag.y=e.clientY;});
 addEventListener('pointerup',()=>drag=null);
 let appui=false;
 renderer.setAnimationLoop(now=>{
  const dt=fluide.tick(now)||1/60,c=pad.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden});
  if(c.pause)pause.isOpen?pause.hide():pause.show();
  const bouton=c.jump||c.interact;if(bouton&&!appui&&!keys.has('Space')&&!keys.has('KeyF'))agir();appui=bouton;
  if(!paused&&!fini){
   temps+=dt;const st=touch.state,orbit=touch.step(Math.min(.066,dt));
   yaw-=c.lookX*dt+st.lookDX*TOUCH_LOOK_YAW+orbit*TOUCH_LOOK_HOLD;pitch=Math.max(-1.1,Math.min(1.1,pitch-(c.lookY*dt+st.lookDY*TOUCH_LOOK_PITCH)));st.lookDX=st.lookDY=0;
   if(libre){const mx=Math.max(-1,Math.min(1,c.moveX+st.x)),mz=Math.max(-1,Math.min(1,c.moveZ+st.z)),v=1.9*Math.min(.066,dt),s=Math.sin(yaw),k=Math.cos(yaw);deplacer(joueur,(mx*k+mz*s)*v,(mz*k-mx*s)*v);contexte();}
   for(let i=animations.length-1;i>=0;i--){const a=animations[i];a.t+=dt;const u=Math.min(1,a.t/a.s);a.fn(u);if(u>=1){animations.splice(i,1);a.ok();}}
   for(let i=attentes.length-1;i>=0;i--)if(temps>=attentes[i].t)attentes.splice(i,1)[0].ok();
   for(const a of Object.values(acteurs))if(a.root.visible)a.update(Math.min(.066,dt));
   if(decor.pluie?.visible){decor.pluie.position.y-=dt*7;if(decor.pluie.position.y<-1.5)decor.pluie.position.y+=1.5;}
  }
  camera.position.set(joueur.x,decor.hauteur,joueur.z);camera.rotation.set(pitch,yaw,0,'YXZ');
  renderer.render(scene,camera);
 });
 $('voile').classList.add('noir');$('load').hidden=true;document.body.classList.add('en-jeu');ascenseur();
 window.__VEILLEE=Object.freeze({etat:()=>({etape,libre,action:action?.texte||null,cache:cache?.id||null,x:joueur.x,z:joueur.z,yaw,pitch,fini}),agir,
  aller(x,z,a=yaw,p=pitch){joueur.x=x;joueur.z=z;yaw=a;pitch=p;},info:()=>({...renderer.info.render})});
}
boot().catch(e=>{console.error(e);writeText($('load-text'),'La scène n’a pas pu s’ouvrir.');});
