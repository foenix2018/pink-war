import {requireMissionCycleEntry} from './refuge-mission-entry.js';
await requireMissionCycleEntry(12,'signature');
import {missionReturnURL,readRefugeCycle,cycleEnforced} from './refuge-mission-cycle.js';
import {createMissionFootfallAudio} from './mission-footfall-audio.js';
import {i2FootfallMaterial,i2AcousticRoom} from './rebuilt-footfall-materials.js';
import {resetShoulderBoom,smoothShoulderBoom,shoulderClearance} from './shoulder-camera-boom.js';
import {frameDelta} from './frame-timing.js';
import {applyFPSCameraMotion} from './fps-motion.js';
import {visualStance} from './posture-visual.js';
import {updateCampaignOptics} from './campaign-optics.js?v=1';
import {TOUCH_LOOK_YAW, TOUCH_LOOK_PITCH, TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
// INTERLUDE II — La signature, sur le moteur commun (héros GHJU / LYLU réel, caméra FPS / 3P, HUD et pause communs).
// La logique d'infiltration, les dialogues et les dossiers viennent de signature-story.js ; le monde de i2-world.js.
import {zones,topics,evidence,needsWeaponLowering,lowerWeapon} from './signature-story.js?v=gold-v4-vesper-1';
import {signatureChapter13URL} from './m21-campaign-route.js?v=interludes-123-1';
import {createWorld} from './i2-world.js?v=i2-postal-final-1-optique-1-vesper-1';
import * as T from './vendor/three.webgpu.min.js';
import {createLevelFluidity,writeText,writeHidden} from './level-fluidity.js';
import {graphicsProfile,renderPixelRatio} from './renderer-policy.js';
import {createCabin} from './i2-cabine.js?v=1';
import {heights} from './i2-vesper.js?v=1';
import {mountRebuiltViewmodel} from './rebuilt-fps-viewmodel.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {ArenaGame,clamp,segmentBox} from './game-logic.js';
import {createPinkWarsInput,createPinkWarsTouch} from './level2-input.js?v=i2-right-3';
import {installPinkWarsSoldier} from './level2-player.js';
import {createPlayerCover} from './player-cover.js?v=aim-3';
import {createPauseMenu} from './fracture-menu.js?v=pause-restart-1';
import {mountCombatHud} from './combat-hud.js?v=viseur214-charge-3';
import {readPreferredView,savePreferredView} from './view-options.js';
import {tpsAimFrame} from './third-person-aim.js?v=1';
import {heroFlightFlags} from './hero-capabilities.js';
import {campaignHeroMotion,resetCampaignHeroMotion} from './campaign-hero-motion.js';
import {arrowGuidance} from './objective-arrow.js';
import {createCampaignPlayerCompanion} from './campaign-player-companion.js?v=hero-escort-1';
import {i2OpticState,I2_OPTIC} from './i2-optic-feedback.js';

const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
const hero=params.get('character')==='lylu'?'lylu':'ghju',ally=hero==='lylu'?'CAR-14':'GAB-1',key='pw-signature-1-'+hero;
const fresh=()=>({zone:0,step:0,inTalk:false,proof:[],questions:[],tone:[],attitude:'',weaponLowered:false,down:[],off:false,alerts:0,time:0,done:false,silent:0});
let s=fresh(),has=false,stored=true;
try{const old=JSON.parse(localStorage.getItem(key));if(old&&zones[old.zone]&&Array.isArray(old.questions)){s={...s,...old};has=true}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(s));has=true}catch{stored=false}}
const footfalls=createMissionFootfallAudio({surfaces:['concrete','metal']});
const footfallSurface=()=>i2FootfallMaterial(s.zone),footfallRoom=()=>i2AcousticRoom(s.zone);
let soundEnabled=true;try{soundEnabled=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
let grid,drones,items,clock=0,trainZ=100,playing=false,paused=false,alertness=0,until=0,cool=0,audio,wind,lastTime=0;
let game,world,rig=null,viewReady=null,view=readPreferredView(),yaw=0,pitch=.04,jumpPressed=false,crouch=false,touchSprint=false,mouseDrag=null,renderer,camera,hud,touch,pause,companion,playerCover;
const keys=new Set(),scene=new T.Scene();
// Position du héros dans le repère historique du niveau (cap inversé) : le reste de la logique d'infiltration n'a pas changé.
const p=new Proxy({},{get:(_,k)=>k==='low'?!!game.player.crouched:k==='height'?game.player.elevation+1.6:k==='yaw'?-yaw:game.player[k]});

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),ang=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
let fluid,cabin,fps,aiming=false,lowering=0,readyScene=false,rightAim=false;
const home='./index.html?screen=chapters&interlude=2';
function sound(freq=420,d=.12,vol=.04,type='sine'){
 if(!soundEnabled||!audio||audio.state!=='running')return;
 const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;o.connect(g).connect(audio.destination);g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+d);o.start();o.stop(audio.currentTime+d);
}
function audioOn(){
 const Context=window.AudioContext||window.webkitAudioContext;if(!soundEnabled||!Context)return;
 if(!audio){
  audio=new Context();const b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),a=b.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=Math.random()-.5;
  let n=audio.createBufferSource(),l=audio.createBiquadFilter();l.frequency.value=560;wind=audio.createGain();wind.gain.value=.066;n.buffer=b;n.loop=true;n.connect(l).connect(wind).connect(audio.destination);n.start();
 }
 footfalls.unlock(audio);audio.resume().catch(()=>{});
}
function clearMouseLook(){
 const drag=mouseDrag;mouseDrag=null;
 const canvas=$('world');
 if(drag&&canvas.hasPointerCapture?.(drag.id))canvas.releasePointerCapture(drag.id);
 if(document.pointerLockElement===canvas)document.exitPointerLock?.();
}
function clear(){keys.clear();touch?.reset();touchSprint=rightAim=false;clearMouseLook()}
function canLook(){return playing&&!paused&&!hud?.isOpen&&!document.hidden}
function rotateLook(dx,dy){yaw-=dx;pitch=clamp(pitch-dy,-1.30,1.30)}
function setHud(on){document.body.classList.toggle('i2-look-active',on);hud?.setVisible(on);pause?.setVisible(on);for(const id of ['i2-gauge','i2-radar','i2-bait'])$(id).hidden=!on}

function modal(pic,tag,title,body,options){
 footfalls.reset();playing=false;clear();setHud(false);$('overlay').hidden=false;
 const portrait=s.inTalk&&s.weaponLowered;
 $('overlay').classList.toggle('intro',!readyScene||s.done);
 $('overlay').classList.toggle('cabine',!!portrait);
 $('overlay').classList.toggle('dossier',s.zone===3&&pic===4&&!portrait&&s.step>0&&tag==='POINT DE CONTRÔLE');
 $('overlay').classList.toggle('portrait',!!portrait&&!cabin.ready);
 writeText($('i2-msg'),'');
 $('title').textContent=title;$('tag').textContent=tag;$('copy').textContent=body;
 $('choices').replaceChildren();$('back').href=home;
 for(const [text,fn] of options){const b=document.createElement('button');b.textContent=text;b.onclick=()=>{sound();fn()};$('choices').append(b)}
 $('body').scrollTop=0;$('overlay').scrollTop=0;$('choices').firstChild?.focus({preventScroll:true})
}
function start(){
 const buttons=[[has&&!s.done?'Reprendre':'Entrer dans le centre',()=>{audioOn();if(s.done)s=fresh();load()}]];
 if(has&&!s.done)buttons.push(['Nouvelle infiltration',()=>modal(0,'SAUVEGARDE I2','Recommencer ?','Seule la progression de cet interlude pour '+hero.toUpperCase()+' sera remplacée.',[['Conserver ma partie',start],['Recommencer',()=>{s=fresh();audioOn();load()}]])]);
 if(s.done)buttons.unshift(['Voir le bilan',end]);
 modal(0,'PINK WARS　 /　 I2　 ·　 '+hero.toUpperCase(),'La signature','Le dernier train postal entre en gare. Dans ses caisses, une trace du transfert de Gabrielle et Carla. Remonte la piste jusqu’au registre de nuit.',buttons)
}
const guide='ZQSD ou le joystick pour te déplacer, Clique dans le jeu puis bouge la souris, ou glisse à droite de l’écran pour regarder. F : agir. C : te baisser. G : leurre de '+ally+'. Échap : pause.\n\nRadar · Or = objectif, blanc = preuve, turquoise = lumière, rouge = patrouille. Dans l’ombre, immobile et accroupi, tu es presque invisible.';
function resume(){
 $('overlay').hidden=true;clear();playing=true;paused=false;setHud(true);lastTime=0;audio?.resume().catch(()=>{});
}
function togglePause(){if(!playing)return;if(pause.isOpen)pause.hide();else pause.show()}

function tile(x,z){return grid[Math.round(z/3)]?.[Math.round(x/3)]||'#'}
function obstruct(x,z){return tile(x,z)==='#'||(s.zone===0&&Math.abs(x-21)<1.33&&z>trainZ-2.55&&z<trainZ+12.95)}
function ray(d,a,max){
 const x=Math.sin(a),z=Math.cos(a);
 for(let l=.18;l<max;l+=.18)if(obstruct(d.x+l*x,d.z+l*z))return l;return max;
}
function buildObstacles(){
 const list=[],h=heights[s.zone];
 grid.forEach((row,j)=>[...row].forEach((k,i)=>{
  const x=i*3,z=j*3;
  if(k==='#')list.push({x,z,y:0,hx:1.5,hz:1.5,height:i===0||j===0||i===14||j===grid.length-1?7:h,kind:'mur',surface:'concrete'});
  else if(k==='T')list.push({x,z,y:1.12,hx:1.5,hz:1.5,height:h-1.12,kind:'tapis',surface:'metal'});
  else if('ABXPL'.includes(k)&&!(s.zone===3&&k==='X'&&world.stats().blender))list.push({x,z,y:0,hx:.42,hz:.38,height:1.4,kind:'pupitre',surface:'metal'});
 }));
 return list;
}

function load(){
 document.body.classList.remove('i2-face');lowering=0;aiming=false;
 if(s.zone===2||s.zone===3)void cabin.prepare();
 cabin.show(s.zone===3);
 $('i2-msg').textContent='';
 footfalls.reset();resetCampaignHeroMotion(game);if(rig)rig.model.root.userData.pwPosePresented=false;
 const [name,pic,brief,rows]=zones[s.zone];grid=rows;items=[];drones=[];clock=0;until=0;cool=0;alertness=0;trainZ=68;
 let start={x:3,z:3};
 grid.forEach((row,j)=>[...row].forEach((k,i)=>{
  const x=i*3,z=j*3;
  if(k==='S')start={x,z};
  if('ABXPL'.includes(k))items.push({x,z,k,used:k==='P'?s.proof.includes(s.zone):k==='L'?s.off:'ABX'.indexOf(k)<s.step});
  if(k==='D'){
   let axis=s.zone===0?'z':'x',lo=axis==='x'?x:z,hi=lo;
   const open=t=>axis==='x'?tile(t,z)==='.':tile(x,t)==='.';
   while(open(lo-3))lo-=3;while(open(hi+3))hi+=3;
   drones.push({x,z,axis,lo,hi,angle:0,down:s.down.includes(drones.length),lure:0})
  }
 }));
 world.build(grid,s.zone,drones,items);
 if(s.zone===3&&world.stats().blender)items.find(i=>i.k==='X').z=1.55;
 game.replaceObstacles(buildObstacles());
 const valid=a=>a&&Number.isFinite(a.x+a.z)&&!game.obstacles.some(b=>Math.abs(a.x-b.x)<b.hx+.34&&Math.abs(a.z-b.z)<b.hz+.34);
 const q=valid(s.position)?s.position:start,pl=game.player;
 Object.assign(pl,{x:q.x,z:q.z,elevation:0,verticalSpeed:0,grounded:true,crouched:false});
 game.planarVelocity.x=game.planarVelocity.z=0;game.playerVelocity.x=game.playerVelocity.z=0;
 yaw=0;pitch=.04;
 readyScene=true;updateCamera();
 world.draw(p,0,s.off,drones,items,ray,trainZ);
 void fluid.prewarm(scene,camera).catch(e=>console.warn('I2 • préchauffage',e));
 $('zone-title').textContent='I2　/　0'+(s.zone+1)+'　 '+name.toUpperCase();
 if(s.inTalk){if(!valid(s.position)||dist(pl,{x:21,z:1.55})>2.65)Object.assign(pl,{x:21,z:3.3});talk();return}
 save();
 modal(pic,'SECTEUR 0'+(s.zone+1)+'　 /　 05',name,brief+(s.zone===0?'\n\n'+guide.replace('turquoise = lumière, rouge = patrouille.','bleu clair = interrupteur. Sondes : ambre = patrouille, contour turquoise = leurre, rouge = repérage.'):''),[['Continuer',resume]]);
}
function checkpoint(){s.position={x:game.player.x,z:game.player.z};save()}

function next(){s.zone++;s.step=0;s.position=null;s.off=false;s.down=[];s.inTalk=false;save();load()}
function tell(text,seconds=3){$('i2-msg').textContent=text;until=clock+seconds}
function caught(){
 sound(94,.8,.14,'sawtooth');s.alerts++;save();
 modal(2,'ALERTE · '+s.alerts,'Signal intercepté','Les optiques ont confirmé ta position. Les caisses coupent la ligne de vue. Reste accroupi derrière un obstacle ou utilise le leurre de '+ally+'.',[['Dernier point de contrôle',load],['Entrée du secteur',()=>{s.position=null;load()}]])
}
function end(){
 const mandatory=missionReturnURL(hero,{level:12,beat:'signature',search:params});
 let ok=params.get('source')==='campaign';try{ok=ok||Number(localStorage.getItem('pink-wars-last-cleared'))>=12||JSON.parse(localStorage.getItem('pink-wars-hideout-v1-'+hero)||'null')?.completed?.includes(12)===true}catch{}
 const actions=[['Retour à la carte',()=>location.assign(home)],['Rejouer',()=>{s=fresh();load()}]];
 if(ok)actions.unshift([mandatory?'Retour au refuge':'Niveau 13 · Les vies sous contrôle',()=>location.assign(mandatory||signatureChapter13URL(hero,params))]);
 modal(8,'INTERLUDE II　 /　 TERMINÉ','La voie des facteurs',s.outcome+'\n\nMara remet les registres à la Résistance. À la relève, Mara quitte son poste avec son registre et rejoint AEGIS. Tony garde le commandement jusqu’à la fin du chapitre 15. À partir du chapitre 16, c’est elle qui tient les échanges de fin de mission.\n\n'+Math.floor(s.time/60)+' min · '+s.alerts+' alerte(s) · '+s.proof.length+'/2 dossiers · '+(s.silent||0)+' neutralisation(s) silencieuse(s).',actions)
}
function faceMara(){
 // La position de jeu ne change pas. Le joueur peut encore marcher, viser et faire une pause.
 yaw=Math.atan2(p.x-21,p.z-.33);pitch=Math.atan2(1.48-p.height,Math.hypot(p.x-21,p.z-.33));
 resume();alertness=0;aiming=true;
 document.body.classList.add('i2-face');
 $('i2-bait').disabled=false;writeText($('i2-bait'),'Baisser l’arme');
 tell('MARA  /  Je leur ai attaché leur ceinture. La petite voulait savoir si vous seriez fâchés.',Infinity);
}
function holster(){
 if(!needsWeaponLowering(s)||lowering||paused)return;
 lowering=.42;aiming=false;rightAim=false;
}
function talk(){
 if(needsWeaponLowering(s)){faceMara();return}
 if(!s.attitude){
 modal(6,'CABINE DU TRI　 /　 MARA VOSS','Le tampon','Deux coups secs, puis un troisième. Les sphères descendent vers le tampon.\n\nGAB-1 — Je connais ce bruit.\nCAR-14 — Moi aussi.\n\nMARA — Vous avez vu mon nom.',[
 ['Écouter · Pourquoi avoir choisi ORDRE ?',()=>attitude('écoute')],['Accuser · Vous avez signé.',()=>attitude('colère')],['Négocier · Un nom contre notre silence.',()=>attitude('marché')]]);return}
 const options=[];
 topics.forEach(([name,qs],i)=>{if(!s.questions.includes(i))options.push([name,()=>ask(i)])});
 for(const n of s.proof){const j=n===0?0:1;if(!s.questions.includes(4+j))options.push(['Preuve · '+evidence[j][0],()=>ask(4+j)])}
 if(s.questions.includes(0)&&s.questions.includes(1)&&s.questions.includes(2)&&s.questions.includes(3))options.push(['Décider du sort du registre',decide]);
 modal(7,'INTERROGATOIRE　 /　 '+s.questions.filter(i=>i<4).length+' SUR 4','Mara Voss',s.questions.length?'Mara fait tourner la clé entre ses doigts. Le voyant du micro est toujours rouge.':({'écoute':'MARA — Vous voulez une raison honnête ? Il va falloir écouter jusqu’au bout.','colère':'MARA — Baissez la voix. Ce que vous avez trouvé porte mes initiales. Je ne les renie pas.','marché':'MARA — Mon nom est déjà sur le papier. Parlez-moi plutôt de ce que vous comptez en faire.'})[s.attitude],options)
}
function attitude(a){s.attitude=a;save();talk()}
function ask(i,j=0){
 if(i===2&&j===2)cabin.react(true);
 const [title,list]=i<4?topics[i]:[evidence[i-4][0],[evidence[i-4].slice(1)]],q=list[j];
 const reply=(a,b,tone)=>{s.tone.push(tone);
 modal(7,'MARA VOSS　 /　 '+title, a,b,[ [j+1<list.length?'Poursuivre':'Revenir aux questions',()=>{
 if(j+1<list.length)ask(i,j+1);else{s.questions.push(i);save();talk()}}] ])};
 modal(i>3?4:6,'DOSSIER　 /　 '+title,q[0],q[1].includes(' — ')?q[1]:'MARA — '+q[1],[[q[2],()=>reply(q[2],q[3],1)],['Laisser le silence s’installer',()=>reply('…',(i===2&&j===2?'':'Mara attend, puis reprend.\n\n')+q[3],0)]])
}
function decide(){
 const firm=s.tone.reduce((a,b)=>a+b,0)>5;
 modal(8,'LA CLÉ　 /　 DÉCISION','« Vous avez ma signature. »',(firm?'MARA — Votre enregistreur a tout ce qu’il lui faut.':'MARA — Merci de m’avoir laissé parler.')+' La consigne contient les adresses. Prévenez les familles. Après, faites ce que vous voudrez de mon nom.',[
 ['Transmettre le registre complet à AEGIS',()=>leave('AEGIS conserve les signatures. Mara devra répondre de ses décisions, devant Tony.')],
 ['Protéger les sources du dépôt',()=>leave('Les adresses sont transmises sans les noms du personnel. Le réseau de Mara reste actif, protégé par AEGIS.')],
 ...(s.questions.includes(4)&&s.questions.includes(5)?[['Joindre les preuves et demander une audience',()=>leave('Les familles reçoivent les deux pièces. Tony convoquera Mara comme témoin.')]]:[])])
}
function leave(result){s.outcome=result;next()}
function sneak(){if(playing&&!paused)crouch=true}
function lure(){
 if(!playing||paused||s.inTalk||clock<cool)return;
 const a=Math.PI-p.yaw,D=ray(p,a,9)-.3,x=p.x+Math.sin(a)*D,z=p.z+Math.cos(a)*D;
 for(const d of drones)if(dist(d,{x,z})<14){d.lure=clock+7;d.target={x,z}}
 cool=clock+16;sound(1020,.36);tell(ally+' · Diversion pendant 7 s')
}
function nearby(){
 const visible=items.filter(a=>!a.used&&dist(a,p)<2.45&&ray(p,ang(p,a),dist(a,p))>=dist(a,p));
 const item=visible.find(a=>a.k==='ABX'[s.step])??visible.sort((a,b)=>dist(a,p)-dist(b,p))[0];
 if(item)return item;
 return drones.find(d=>!d.down&&dist(d,p)<2.65&&Math.cos(ang(d,p)-d.angle)<-.12&&ray(d,ang(d,p),dist(d,p))>=dist(d,p))
}
function interact(){
 if(!playing||paused)return;
 if(needsWeaponLowering(s))return holster();
 const o=nearby();if(!o)return tell('Approche du repère doré sur le radar.');
 if(!o.k){if(!p.low)return tell('Accroupis-toi derrière l’automate');o.down=true;s.silent=(s.silent||0)+1;s.down.push(drones.indexOf(o));checkpoint();sound(140,.33);return tell('Automate en veille')}
 if(o.k==='P'){s.proof.push(s.zone);o.used=true;checkpoint();modal(4,'PIÈCE FACULTATIVE',evidence[s.zone?1:0][0],evidence[s.zone?1:0][1]+'\n\nNouvelle question disponible dans la cabine.',[['Emporter le document',resume]]);return}
 if(o.k==='L'){o.used=s.off=true;checkpoint();sound(75,.54);return tell('Éclairage coupé · Portée des optiques réduite')}
 if(o.k!=='ABX'[s.step])return tell('D’abord · '+zones[s.zone][4][s.step]);
 if(s.step===2){
  if(s.zone===3){s.inTalk=true;checkpoint();faceMara()}else if(s.zone===4){s.done=true;save();end()}else next();return
 }
 const complete=()=>{o.used=true;const j=s.step++;checkpoint();sound(740,.2);modal(s.zone===3?4:zones[s.zone][1],'POINT DE CONTRÔLE',zones[s.zone][4][j],zones[s.zone][5][j],[['Continuer',resume]])};
 // The challenge is reaching the equipment unseen, not answering a blocking quiz.
 complete();
}
const ctx=$('i2-radar').getContext('2d');
function radar(){
 const r=ctx;r.clearRect(0,0,300,300);r.save();r.translate(10,10+(15-grid.length)*10);
 const spot=(o,color,radius)=>{r.fillStyle=color;r.beginPath();r.arc(o.x*20/3,o.z*20/3,radius,0,7);r.fill()};
 r.fillStyle='#455962';
 grid.forEach((row,z)=>[...row].forEach((v,x)=>{if(v==='#')r.fillRect(x*20-10,z*20-10,20,20);if(v==='T')for(let q=-7;q<=7;q+=5)r.fillRect(x*20+q,z*20-10,2,20)}));
 if(s.zone===0){r.fillStyle='#bf522a';r.fillRect(131,trainZ*20/3-17,18,104)}
 for(const d of drones)if(!d.down){
  r.beginPath();r.moveTo(d.x*20/3,d.z*20/3);
  for(let i=0;i<(d.scanFootprint?.length??0);i+=2)r.lineTo(d.scanFootprint[i]*20/3,d.scanFootprint[i+1]*20/3)
  const mode=i2OpticState(d,clock);r.closePath();r.fillStyle=mode.radar;r.fill();
  if(mode!==I2_OPTIC.patrol){
   r.strokeStyle=mode.body;r.lineWidth=mode===I2_OPTIC.alert?2.45:1.55;r.setLineDash(mode.dash);r.stroke();r.setLineDash([]);
  }
  spot(d,mode.body,5)
 }
 for(const i of items)if(!i.used)spot(i,i.k==='ABX'[s.step]?'#ffbf57':i.k==='L'?'#60ffff':i.k==='P'?'white':'#708995',i.k==='ABX'[s.step]?8:5);
 r.translate(p.x*20/3,p.z*20/3);r.rotate(p.yaw);r.fillStyle=hero==='lylu'?'#6acbff':'#ff8bce';r.strokeStyle='#fff';r.lineWidth=2;
 r.beginPath();r.moveTo(0,-12);r.lineTo(7,7);r.lineTo(0,4);r.lineTo(-7,7);r.closePath();r.fill();r.stroke();r.restore()
}

// Détection, patrouilles, train et jauge : la logique d'infiltration d'origine, sur la position du héros du moteur commun.
function stealth(dt){
 clock+=dt;s.time+=dt;
 if(s.inTalk){
  hud.setContext(lowering?'':'Baisser l’arme');
  hud.update(game,{calme:'infiltration sans arme'});
  hud.setObjective({label:'MARA VOSS',detail:'Baisse ton arme pour l’écouter.',guided:false});
  writeText($('i2-status'),'POSTE DE GARDE');$('i2-bar').style.width='0%';
  world.draw(p,clock,s.off,drones,items,ray,trainZ);radar();
  if(lowering){
   lowering=Math.max(0,lowering-dt);
   if(!lowering&&lowerWeapon(s)){
    save();cabin.react(false);
    for(const delay of [0,130,530])setTimeout(()=>sound(105,.065,.09,'triangle'),delay);
    talk();
   }
  }
  return;
 }
 trainZ=s.zone===0?48-(clock*4.5)%76:100;
 if(s.zone===0&&Math.abs(p.x-21)<1.62&&p.z>=trainZ-2.85&&p.z<=trainZ+13.25){
  s.alerts++;save();modal(1,'QUAI POSTAL','Voie occupée','Attends le passage de la dernière voiture avant de traverser.',[['Reprendre',load]]);return
 }
 const len=Math.hypot(game.planarVelocity.x,game.planarVelocity.z)>.5?1:0;
 let threat=0;
 drones.forEach((d,i)=>{
  d.opticCue=null;
  if(d.down)return;
  const attracted=d.target&&d.lure>clock;
  if(!attracted){
   let target=d.lo+(d.hi-d.lo)*(.5+.5*Math.sin(clock*.39+i));
   const diff=target-d[d.axis],candidate=d[d.axis]+Math.max(-1.6*dt,Math.min(1.6*dt,diff));
   if(s.zone!==0||Math.abs(d.x-21)>1.65||Math.abs(candidate-trainZ-5)>8.1)d[d.axis]=candidate
  }
  const a=attracted?ang(d,d.target):Math.sin(clock*.73+i)*1.75+clock*.45+i*2;
  d.angle+=wrap(a-d.angle)*Math.min(1,dt*6);
  const D=dist(d,p),bearing=ang(d,p);
  if(D>10||ray(d,bearing,D)<D)return;
  if(D<(s.off?5:10)&&Math.abs(wrap(d.angle-bearing))<.52&&!(p.low&&tile(p.x,p.z)==='T')){
   threat=Math.max(threat,p.low?.42:.81);d.opticCue='sight';
  }
  if(!attracted&&len>.15&&!p.low&&D<4.2&&!(s.zone===0&&trainZ<40&&trainZ>-11)){
   threat=Math.max(threat,.46);d.opticCue??='sound';
  }
  if(D<1.04){threat=1.6;d.opticCue='sight';}
 });
 const old=alertness;alertness=Math.min(1,Math.max(0,alertness+dt*(threat||-.45)));
 if(old<.2&&alertness>=.2)sound(750,.14);
 if(alertness>=1){caught();return}
 if(clock>until)writeText($('i2-msg'),'');
 $('i2-bar').style.width=alertness*100+'%';
 const state=threat?(drones.some(d=>d.opticCue==='sight')?'DÉTECTION':'BRUIT REPÉRÉ'):drones.some(d=>i2OpticState(d,clock)===I2_OPTIC.lure)?'SONDE LEURRÉE':p.low?'FURTIF':'DISCRET';
 writeText($('i2-status'),state+'　·　'+s.proof.length+'/2 preuves'+(s.off?'　·　Noir':''));
 writeText($('i2-bait'),clock<cool?Math.ceil(cool-clock)+' s':'G · Leurre');if($('i2-bait').disabled!==(clock<cool))$('i2-bait').disabled=clock<cool;
 const n=nearby(),goal=items.find(i=>!i.used&&i.k==='ABX'[s.step]);
 const label=n?('ABX'.includes(n.k)&&n.k?zones[s.zone][4]['ABX'.indexOf(n.k)]:({L:'Couper',P:'Lire'}[n.k]||'Mettre en veille')):'';
 hud.setContext(label);
 hud.update(game,{calme:'infiltration sans arme'});
 hud.setObjective({label:'INTERLUDE II · '+$('zone-title').textContent,detail:zones[s.zone][4][s.step],guided:!!goal,guidance:goal?arrowGuidance(game.player,{x:goal.x,z:goal.z,label:zones[s.zone][4][s.step]},yaw):null});
 world.draw(p,clock,s.off,drones,items,ray,trainZ);radar()
}


const mats=(()=>{
 const mat=(c,r=.5,m=.5)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const lylu=hero==='lylu',rose=glow(lylu?0x4da8ff:0xff4fa1);
 return {dark:mat(0x121a25,.58,.62),iron:mat(0x3b4752,.45,.76),black:mat(0x071019,.69,.32),cyan:glow(0x3acddd),white:glow(0xc2e5eb),
  armor:mat(lylu?0x356fa6:0xb64472),armorLight:mat(lylu?0xb6d9e8:0xdec3cf),steel:mat(0x3b4752,.45,.76),rose,pale:glow(0xc2e5eb),violet:glow(0x4ba8ff)};
})();
function loadRig(){
 return viewReady??=installPinkWarsSoldier(T,scene,hero,mats).then(value=>{rig=value;rig.model.root.visible=view==='third'}).catch(error=>{viewReady=null;console.warn('I2 / héros',error)});
}
function chooseView(next){if(view!==next){resetCampaignHeroMotion(game);if(rig)rig.model.root.userData.pwPosePresented=false;}view=next;savePreferredView(view);if(next==='third')void loadRig();updateCamera();return true}
function updateCamera(){
 const pp=game.player,y=pp.elevation+1.67-.69*visualStance(camera,pp,game.time,{obstacles:game.obstacles,standing:1.67,drop:.69});
 camera.position.set(pp.x,y,pp.z);camera.rotation.set(pitch,yaw,0,'YXZ');
 const model=rig?.model;if(model)model.root.visible=view==='third';
 if(view==='third'&&model){
  const start={x:pp.x,y,z:pp.z},distance=3.2;
  const end={x:pp.x+Math.sin(yaw)*distance*Math.cos(pitch)+Math.cos(yaw)*.5,y:y-Math.sin(pitch)*distance+.25,z:pp.z+Math.cos(yaw)*distance*Math.cos(pitch)-Math.sin(yaw)*.5};
  playerCover.cameraEnd(end);
  const limit=smoothShoulderBoom(camera,shoulderClearance(start,end,game.obstacles,{padding:0,margin:.045}),game.time,start);
  camera.position.set(start.x,start.y,start.z).lerp(new T.Vector3(end.x,end.y,end.z),limit);
 }
 else resetShoulderBoom(camera);
 if(view==='fps')applyFPSCameraMotion(camera,game,{yaw,active:playing&&!paused});
 camera.updateMatrixWorld(true);
}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(fluid.profile,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false)}
async function boot(){
 globalThis.__pwI2Loading?.set(.08,"Préparation du moteur…");
 const profile=graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints},params.get('quality')||'auto',true);
 fluid=await createLevelFluidity({canvas:$('world'),WebGL:WebGLRenderer,profile});renderer=fluid.renderer;
 renderer.outputColorSpace=T.SRGBColorSpace;
 camera=new T.PerspectiveCamera(72,innerWidth/innerHeight,.05,140);scene.add(camera);
 addEventListener('resize',resize);resize();
 globalThis.__pwI2Loading?.set(.24,"Construction du centre de tri…");
 world=createWorld(T,scene);await world.prepare();cabin=createCabin(T,scene);
 if(params.get('drone')==='1'){
  const {inspectVesper}=await import('./i2-inspection.js');
  await inspectVesper(T,renderer,scene,camera,world,cabin,zones,hero,params);
  globalThis.__pwI2Loading?.finish();$('load').hidden=true;return;
 }
 globalThis.__pwI2Loading?.set(.68,"Décor prêt · équipements…");
 playerCover=createPlayerCover();
 game=new ArenaGame([],Math.random,{routes:[],lifts:[],bounds:{min:-6,max:50},height:()=>0,
  surfaces:(x,z)=>x>=-6&&x<=50&&z>=-6&&z<=50?[{id:'i2-sol',height:0,surface:'metal'}]:[],traceGround:()=>null,routeForSurface:()=>null,navigation:{min:-6,max:50}},hero);
 game.mode='campaign';game.reset(hero);if(cycleEnforced()&&readRefugeCycle(hero)?.phase==='deployed'&&readRefugeCycle(hero)?.beat==='signature')game.configureWeaponAccess({mode:'campaign',level:12});game.nextWave=Infinity;game.toSpawn=0;game.spawnTimer=Infinity;game.enemies=[];
 companion=createCampaignPlayerCompanion(T,scene,hero);
 const pad=createPinkWarsInput();
 touch=createPinkWarsTouch($('world'),{swipeLook:true,lookSurface:document,
  canStartLook:e=>canLook()&&!e.target?.closest?.('button,a,input,select,textarea,[role="button"],#m02-move,#overlay,#result'),
  onAimView:a=>a==='enter'?view==='third'&&!!chooseView('fps'):view==='fps'&&!!rig&&!!chooseView('third'),
  onFire:()=>{},onNext:()=>{},onReload:()=>{},onJump:()=>jumpPressed=true,onInteract:()=>interact(),onCrouch:()=>crouch=true,
  onView:()=>chooseView(view==='fps'?'third':'fps'),onPause:togglePause});
 hud=mountCombatHud({aimView:()=>({camera,view,live:playing&&!paused&&alertness<=0,active:aiming}),characterId:hero,onAction:(kind,value)=>{
  if(kind==='sprint'){touchSprint=!!value;return}
  if(!playing||paused)return;
  if(kind==='interact')interact();if(kind==='crouch')crouch=true;
 }});
 hud.setVisible(false);
 pause=createPauseMenu({title:'Interlude II — La signature',canOpen:()=>playing,
  view:{getView:()=>view,onSelect:chooseView,canChange:next=>next==='fps'||!!rig},
  onPause:()=>{paused=true;document.body.classList.remove('i2-look-active');save();clear();audio?.suspend()},onResume:()=>{paused=false;document.body.classList.add('i2-look-active');lastTime=0;audio?.resume().catch(()=>{})},
  onCheckpoint:()=>{paused=false;s.position=null;load()},onHome:()=>location.assign(home),onVR:()=>{throw Error('Le casque n’est pas pris en charge dans cet interlude.')}});
 pause.setVisible(false);
 addEventListener('keydown',e=>{
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&playing)e.preventDefault();
  keys.add(e.code);if(e.repeat)return;
  if(!playing||paused)return;
  if(e.code==='KeyF')interact();if(e.code==='KeyC')crouch=true;if(e.code==='KeyG')lure();
  if(e.code==='Space'||e.code==='KeyJ')jumpPressed=true;
 });
 addEventListener('keyup',e=>keys.delete(e.code));
 addEventListener('blur',()=>{clear();if(playing&&!paused)pause.show()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();if(playing&&!paused)pause.show();audio?.suspend()}});
 const canvas=$('world');
 canvas.addEventListener('pointerdown',e=>{
  if(e.button===2&&canLook()){rightAim=true;return}
  if(e.pointerType!=='mouse'||e.button!==0||!canLook()||document.pointerLockElement===canvas)return;
  mouseDrag={id:e.pointerId,x:e.clientX,y:e.clientY};
  try{canvas.setPointerCapture?.(e.pointerId)}catch{}
  // Free mouse look matches the campaign; drag remains available when the browser denies pointer lock.
  try{void canvas.requestPointerLock?.()?.catch?.(()=>{})}catch{}
 });
 canvas.addEventListener('pointermove',e=>{
  if(mouseDrag?.id!==e.pointerId||!canLook()||document.pointerLockElement===canvas)return;
  rotateLook((e.clientX-mouseDrag.x)*.003,(e.clientY-mouseDrag.y)*.0027);
  mouseDrag.x=e.clientX;mouseDrag.y=e.clientY;
 });
 for(const key of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(key,e=>{
  if(mouseDrag?.id===e.pointerId)mouseDrag=null;
 });
 document.addEventListener('mousemove',e=>{
  if(document.pointerLockElement===canvas&&canLook())rotateLook(e.movementX*.003,e.movementY*.0027);
 });
 document.addEventListener('pointerlockchange',()=>{
  if(document.pointerLockElement!==canvas)return;
  if(!canLook()){clearMouseLook();return}
  const drag=mouseDrag;mouseDrag=null;
  if(drag&&canvas.hasPointerCapture?.(drag.id))canvas.releasePointerCapture(drag.id);
 });
 addEventListener('pointerup',e=>{if(e.button===2)rightAim=false});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 $('i2-bait').onclick=()=>needsWeaponLowering(s)?holster():lure;$('i2-radar').onclick=togglePause;
 const hide=Array.from(touch.root?.querySelectorAll('[data-m02]')||[]).filter(n=>['aim','fire','next','reload'].includes(n.dataset.m02));
 if(view==='third')void loadRig();else setTimeout(()=>void loadRig(),600);
 globalThis.__pwI2Loading?.set(.88,"Premier rendu…");
 function tick(now){
  requestAnimationFrame(tick);
  try{
   const elapsed=(now-(lastTime||now-16))/1000;lastTime=now;
   const dt=frameDelta(Math.max(.001,elapsed)); // One campaign clock; ArenaGame subdivides long physics steps.
   const c=pad.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden});
   if(c.pause)togglePause();
   for(const b of hide)writeHidden(b,b.dataset.m02!=='aim'||!needsWeaponLowering(s));
   cabin.update(dt,s.inTalk);
   if(playing&&!paused){
    const st=touch.state,orbit=touch.step(dt),player=game.player,mx=clamp(c.moveX+st.x,-1,1),mz=clamp(c.moveZ+st.z,-1,1);
    if(canLook())rotateLook(c.lookX*dt+(st.lookDX*TOUCH_LOOK_YAW+orbit*TOUCH_LOOK_HOLD),c.lookY*dt+st.lookDY*TOUCH_LOOK_PITCH);
    else {touch.releaseLook();if(mouseDrag||document.pointerLockElement===canvas)clearMouseLook();}
    st.lookDX=st.lookDY=0;
    aiming=!!(needsWeaponLowering(s)&&!lowering&&(c.aim||rightAim||st.aim));
    const coverMove=playerCover.step(player,game.obstacles,{dt,x:mx,z:mz,yaw,allow:view==='third'&&!!rig,jump:c.jump||st.jump||jumpPressed,aim:aiming});
    if(coverMove?.newYaw!=null)yaw=coverMove.newYaw;
    game.step(dt,{coverMove,x:mx,z:mz,yaw,moveYaw:c.moveYaw??yaw,sprint:!coverMove&&(c.sprint||st.sprint||touchSprint),jump:c.jump||st.jump||jumpPressed,
     jumpPressed:jumpPressed||c.jumpPressed,crouchToggle:crouch||c.crouchToggle,gamepadMoving:c.gamepadMoving,gamepadRunBlend:c.gamepadRunBlend,touchMoving:!!(st.x||st.z)});
    footfalls.update(dt,player,{active:canLook()&&soundEnabled,moving:Math.abs(mx)+Math.abs(mz)>.01,
     surface:footfallSurface,room:footfallRoom});
    updateCamera();
    if(s.inTalk&&!fps)fps=mountRebuiltViewmodel(T,scene,camera,hero);
    if(fps){
     fps.update(game,{dt,aim:aiming,visible:!!s.inTalk&&view==='fps',movement:{x:player.x,z:player.z,yaw,pitch,camera:false,grounded:player.grounded,crouched:player.crouched}});
     if(lowering)fps.gun.rotation.x-=(1-lowering/.42)**2*1.35;
    }
    const model=rig?.model,visible=!!model&&view==='third',reveal=visible&&!model.root.userData.pwPosePresented;
    if(model)model.root.userData.pwPosePresented=visible;
    const travel=campaignHeroMotion(game,{dt,ground:visible,suppressed:!visible});
    if(visible){
     model.gun.visible=!!s.inTalk;
     model.root.position.set(player.x,player.elevation,player.z);playerCover.place(model.root);model.root.rotation.y=playerCover.yaw(yaw);
     if(model.equipmentLevel!==game.suitStage)model.setLevel(game.suitStage||1);
     model.animate(game.time,travel.moving,0,0,0,dt,
      {...heroFlightFlags(player),...travel,presentationSnap:travel.presentationSnap||reveal,aim:!!s.inTalk&&!lowering,...tpsAimFrame(T,{camera,enabled:true,aiming:!!s.inTalk&&!lowering,game})});
    }else playerCover.show(false);
    world.shadow(player,visible);
    stealth(dt);if(c.interact)interact();
    if(s.inTalk)companion.root.visible=false;else companion.update(dt,{game,camera,active:true,escort:true,assistance:false,torchEnabled:false,tracked:false,audioContext:audio,sound:soundEnabled});
    jumpPressed=crouch=false;
   }
   if(!playing||paused)footfalls.reset();
   if(!playing){
    world.shadow(game.player,false);
    if(rig?.model)rig.model.root.visible=false;
    if(fps)fps.update(game,{visible:false});
    if(s.inTalk&&s.weaponLowered){
     const portrait=camera.aspect<.86;
     camera.position.set(21.05,1.49,portrait?2.78:2.16);
     camera.lookAt(21+(portrait?0:.55*camera.aspect),portrait?.91:1.32,.35);
     camera.updateMatrixWorld(true);
    }else if(readyScene)updateCamera();
   }
   updateCampaignOptics(T,renderer,scene,camera,{enabled:playing&&!paused,walls:game?.obstacles||[],floor:game?.player?.elevation});renderer.render(scene,camera);
   if(!ready){ready=true;globalThis.__pwI2Loading?.finish();$('load').hidden=true}
  }catch(error){if(!ready)globalThis.__pwI2Loading?.fail("Échec du premier rendu : "+error.message);console.error(error)}
 }
 let ready=false;
 window.__I2=Object.freeze({snapshot:()=>({zone:s.zone,step:s.step,playing,paused,alertness,view,yaw,pitch,rig:!!rig,x:game.player.x,z:game.player.z,crouched:game.player.crouched,drones:drones?.length??0,items:items?.length??0,done:s.done,aiming,inTalk:!!s.inTalk,weaponLowered:s.weaponLowered,mara:cabin.ready,blender:world.stats().blender}),
  debug:{heroMotion:()=>{const m=rig?.model,p=game.player;return {time:game.time,player:{x:p.x,y:p.elevation,z:p.z},root:m?.root.position.toArray()||null,visible:!!m?.root.visible,motion:m?.nativeMotion||null,speed:m?.locomotion?.speed??null,distance:m?.locomotion?.gait?.distance??null,crouched:p.crouched,grounded:p.grounded};},audioState:()=>footfalls.stats(),items:()=>items.map(i=>({k:i.k,x:i.x,z:i.z,used:!!i.used})),drones:()=>drones.map(d=>({x:d.x,z:d.z,down:!!d.down})),look(y,pt=0){yaw=y;pitch=pt},goto(zone){s={...fresh(),zone};load();resume()},resume,tp(x,z){Object.assign(game.player,{x,z})},view:v=>chooseView(v),interact,lure,get game(){return game}}});
 start();requestAnimationFrame(tick);
}
boot().catch(error=>{console.error(error);const label='Le moteur de l’interlude n’a pas pu démarrer : '+error.message;if(globalThis.__pwI2Loading)globalThis.__pwI2Loading.fail(label);else document.getElementById('load').textContent=label});
