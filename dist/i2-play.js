import {showMissionInterruption,showMissionResult} from './mission-outcome.js';
import {requireMissionCycleEntry} from './refuge-mission-entry.js';
await requireMissionCycleEntry(12,'signature');
import {missionReturnURL,readRefugeCycle,cycleEnforced} from './refuge-mission-cycle.js';
import {createMissionFootfallAudio} from './mission-footfall-audio.js';
import {createSurfaceSteps} from './surface-steps.js';
import {i2FootfallMaterial,i2AcousticRoom} from './rebuilt-footfall-materials.js';
import {resetShoulderBoom,smoothShoulderBoom,shoulderClearance} from './shoulder-camera-boom.js';
import {frameDelta} from './frame-timing.js';
import {applyFPSCameraMotion} from './fps-motion.js';
import {visualStance} from './posture-visual.js';
import {updateCampaignOptics} from './campaign-optics.js?v=1';
import {TOUCH_LOOK_YAW, TOUCH_LOOK_PITCH, TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
// INTERLUDE II — La signature, sur le moteur commun (héros GHJU / LYLU réel, caméra FPS / 3P, HUD et pause communs).
// La logique d'infiltration, les dialogues et les dossiers viennent de signature-story.js ; le monde de i2-world.js.
import {playSignatureFilm,isSignatureFilmOpen} from './i2-signature-film.js?v=i2-memoire-long-2';
import {zones,topics,evidence,needsWeaponLowering,lowerWeapon} from './signature-story.js?v=gold-v4-mara-2';
import {signatureChapter13URL} from './m21-campaign-route.js?v=interludes-123-1';
import {createWorld} from './i2-world.js?v=i2-postal-final-1-optique-2';
import * as T from './vendor/three.webgpu.min.js';
import {installCelRenderer} from './cel-renderer.js?v=1';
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
import {i2OpticState,I2_OPTIC} from './i2-optic-feedback.js?v=surveillance-2';
import {stepI2Surveillance,I2_SURVEILLANCE,i2MovementNoise,i2NoiseRadius,i2FootfallMix} from './i2-surveillance.js?v=motion-noise-2';
import {playEnemyShot,loadCombatSamples} from './laser-sound.js';

const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
const hero=params.get('character')==='lylu'?'lylu':'ghju',ally=hero==='lylu'?'CAR-14':'GAB-1',key='pw-signature-1-'+hero;
const fresh=()=>({zone:0,step:0,proof:[],questions:[],tone:[],attitude:'',weaponLowered:false,down:[],off:false,alerts:0,time:0,done:false,silent:0});
let s=fresh(),has=false,stored=true;
try{const old=JSON.parse(localStorage.getItem(key));if(old&&zones[old.zone]&&Array.isArray(old.questions)){s={...s,...old};has=true}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(s));has=true}catch{stored=false}}
const footfalls=createMissionFootfallAudio({surfaces:['concrete','metal'],makeBank:(ctx,opts)=>{
 const bank=createSurfaceSteps(ctx,opts);return {...bank,play:(surface,event)=>bank.play(surface,{...event,...i2FootfallMix(event)})};
}});
const footfallSurface=()=>i2FootfallMaterial(s.zone),footfallRoom=()=>i2AcousticRoom(s.zone);
let soundEnabled=true;try{soundEnabled=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
let grid,drones,items,clock=0,trainZ=100,playing=false,paused=false,alertness=0,until=0,cool=0,audio,wind,lastTime=0,engaged=false;
let movementNoise={x:0,z:0,speed:0,jerk:0,landingImpact:0};
let game,world,rig=null,viewReady=null,view=readPreferredView(),yaw=0,pitch=.04,jumpPressed=false,crouch=false,touchSprint=false,mouseDrag=null,renderer,camera,hud,touch,pause,companion,playerCover;
const keys=new Set(),scene=new T.Scene();
// Position du héros dans le repère historique du niveau (cap inversé) : le reste de la logique d'infiltration n'a pas changé.
const p=new Proxy({},{get:(_,k)=>k==='low'?!!game.player.crouched:k==='height'?game.player.elevation+1.6:k==='yaw'?-yaw:game.player[k]});

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),ang=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const home='./index.html?screen=chapters&interlude=2';
function sound(freq=420,d=.12,vol=.04,type='sine'){
 if(!soundEnabled||!audio||audio.state!=='running')return;
 const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;o.connect(g).connect(audio.destination);g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+d);o.start();o.stop(audio.currentTime+d);
}
function audioOn(){
 const Context=window.AudioContext||window.webkitAudioContext;if(!soundEnabled||!Context)return;
 if(!audio){
  audio=new Context();void loadCombatSamples(audio).catch(()=>{});const b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),a=b.getChannelData(0);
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
function clear(){keys.clear();touch?.reset();touchSprint=false;clearMouseLook()}
function canLook(){return playing&&!paused&&!hud?.isOpen&&!document.hidden}
function rotateLook(dx,dy){yaw-=dx;pitch=clamp(pitch-dy,-1.30,1.30)}
function setHud(on){document.body.classList.toggle('i2-look-active',on);hud?.setVisible(on);pause?.setVisible(on);for(const id of ['i2-gauge','i2-radar','i2-bait'])$(id).hidden=!on}

function modal(pic,tag,title,body,options){
 footfalls.reset();playing=false;clear();setHud(false);$('overlay').hidden=false;
 $('art').style.backgroundPosition=(pic%3*50)+'% '+(Math.floor(pic/3)*50)+'%';
 $('title').textContent=title;$('tag').textContent=tag;$('copy').textContent=body;
 $('choices').replaceChildren();$('back').href=home;
 for(const [text,fn] of options){const b=document.createElement('button');b.textContent=text;b.onclick=()=>{sound();fn()};$('choices').append(b)}
 $('body').scrollTop=0;$('overlay').scrollTop=0;$('choices').firstChild?.focus({preventScroll:true})
}
function start(){
 const buttons=[[has&&!s.done?'Reprendre':'Entrer dans le centre',()=>{audioOn();if(s.done)s=fresh();load()}]];
 if(has&&!s.done)buttons.push(['Nouvelle infiltration',()=>modal(0,'SAUVEGARDE I2','Recommencer ?','Seule la progression de cet interlude pour '+hero.toUpperCase()+' sera remplacée.',[['Conserver ma partie',start],['Recommencer',()=>{s=fresh();audioOn();load()}]])]);
 if(s.done)buttons.unshift(['Voir le bilan',end]);
 modal(0,'PINK WARS　 /　 I2　 ·　 '+hero.toUpperCase(),'La signature','À Vesper, qui a autorisé les transferts ? Infiltre le tri postal de Vesper sans donner l’alerte.\n\nEnviron 20 min · Casque conseillé',buttons)
}
const guide='ZQSD ou le joystick pour te déplacer, Clique dans le jeu puis bouge la souris, ou glisse à droite de l’écran pour regarder. F : agir. C : te baisser. G : leurre de '+ally+'. Échap : pause.\n\nRadar · Or = objectif, blanc = preuve, turquoise = lumière, rouge = patrouille. La marche calme reste discrète. Course, gestes brusques et réceptions lourdes font du bruit. Une sonde qui confirme ta position peut te blesser gravement et appeler une seconde sonde proche.';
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
 const list=[],h=s.zone===2?3.1:3.6;
 grid.forEach((row,j)=>[...row].forEach((k,i)=>{
  const x=i*3,z=j*3;
  if(k==='#')list.push({x,z,y:0,hx:1.5,hz:1.5,height:h,kind:'mur',surface:'concrete'});
  else if(k==='T')list.push({x,z,y:1.12,hx:1.5,hz:1.5,height:h-1.12,kind:'tapis',surface:'metal'});
  else if('ABXPL'.includes(k))list.push({x,z,y:0,hx:.42,hz:.38,height:1.04,kind:'pupitre',surface:'metal'});
 }));
 return list;
}

function load(){
 footfalls.reset();resetCampaignHeroMotion(game);if(rig)rig.model.root.userData.pwPosePresented=false;
 const [name,pic,brief,rows]=zones[s.zone];grid=rows;items=[];drones=[];clock=0;until=0;cool=0;alertness=0;trainZ=68;movementNoise={x:0,z:0,speed:0,jerk:0,landingImpact:0};engaged=false;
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
 game.replaceObstacles(buildObstacles());
 const q=s.position&&!obstruct(s.position.x,s.position.z)?s.position:start,pl=game.player;
 Object.assign(pl,{x:q.x,z:q.z,elevation:0,verticalSpeed:0,grounded:true,crouched:false});
 if(game.state==='over'){game.state='playing';pl.hp=100;game.invulnerable=0;game.lastDamage=game.time;game.lastHit=null;}
 game.drainEvents();
 game.planarVelocity.x=game.planarVelocity.z=0;game.playerVelocity.x=game.playerVelocity.z=0;
 yaw=0;pitch=.04;
 world.build(grid,s.zone,drones,items);$('zone-title').textContent='I2　/　0'+(s.zone+1)+'　 '+name.toUpperCase();
 if(s.inTalk){talk();return}
 save();
 modal(pic,'SECTEUR 0'+(s.zone+1)+'　 /　 05',name,brief+(s.zone===0?'\n\n'+guide.replace('turquoise = lumière, rouge = patrouille.','bleu clair = interrupteur. Sondes : ambre = patrouille, contour turquoise = leurre, rouge = repérage.'):''),[['Continuer',resume]]);
}
function checkpoint(){s.position={x:game.player.x,z:game.player.z};save()}

function next(){s.zone++;s.step=0;s.position=null;s.off=false;s.down=[];s.inTalk=false;save();load()}
function tell(text,seconds=3){$('i2-msg').textContent=text;until=clock+seconds}
function caught(){
 sound(94,.8,.14,'sawtooth');save();
 playing=false;clear();setHud(false);showMissionResult({kind:'failure',mission:'signature',characterId:hero,title:'Gravement blessé',description:'Tu as été touché par les sondes S-19. Les obstacles coupent leur ligne de vue. Reste discret et utilise le leurre de '+ally+'.',actions:[{label:'Dernier point de contrôle',action:load},{label:'Entrée du secteur',action:()=>{s.position=null;load()}},{label:'Retour à la carte',href:home}]});
}
function end(){
 const mandatory=missionReturnURL(hero,{level:12,beat:'signature',search:params});
 let ok=params.get('source')==='campaign';try{ok=ok||Number(localStorage.getItem('pink-wars-last-cleared'))>=12||JSON.parse(localStorage.getItem('pink-wars-hideout-v1-'+hero)||'null')?.completed?.includes(12)===true}catch{}
 const actions=[['Retour à la carte',()=>location.assign(home)],['Rejouer',()=>{s=fresh();load()}]];
 if(ok)actions.unshift([mandatory?'Retour au refuge':'Niveau 13 · Les vies sous contrôle',()=>location.assign(mandatory||signatureChapter13URL(hero,params))]);
 playing=false;clear();setHud(false);showMissionResult({kind:'success',mission:'signature',characterId:hero,title:'La voie des facteurs',description:s.outcome+'\n\nÀ la relève, Mara quitte son poste avec son registre et rejoint AEGIS : Tony lui ouvre un canal. À partir du chapitre 16, c’est elle qui tient les échanges de fin de mission.\n\n'+Math.floor(s.time/60)+' min · '+s.alerts+' alerte(s) · '+s.proof.length+'/2 dossiers · '+(s.silent||0)+' neutralisation(s) silencieuse(s).',actions:actions.map(([label,action])=>({label,action}))})
}
function talk(){
 if(needsWeaponLowering(s)){
  modal(6,'CABINE DU TRI · INTERROGATOIRE','Mara Voss','MARA — Je leur ai attaché leur ceinture. La petite voulait savoir si vous seriez fâchés.',[['Baisser l’arme',()=>{if(lowerWeapon(s)){save();talk();}}]]);
  return;
 }
 if(!s.attitude){
 modal(6,'CABINE DU TRI　 /　 MARA VOSS','« Fermez la porte. »','MARA — Posez vos casques sur la table. Le micro du plafond se déclenche au bruit du métal. Tant que les convoyeurs tournent, nous pouvons parler.\n\nLYLU — Vous êtes humaine…\nMARA — Ça vous surprend ?',[
 ['Écouter · Pourquoi avoir choisi ORDRE ?',()=>attitude('écoute')],['Accuser · Vous avez signé.',()=>attitude('colère')],['Négocier · Un nom contre notre silence.',()=>attitude('marché')]]);return}
 const options=[];
 topics.forEach(([name,qs],i)=>{if(!s.questions.includes(i))options.push([name,()=>ask(i)])});
 for(const n of s.proof){const j=n===0?0:1;if(!s.questions.includes(4+j))options.push(['Preuve · '+evidence[j][0],()=>ask(4+j)])}
 if(s.questions.includes(0)&&s.questions.includes(1)&&s.questions.includes(2)&&s.questions.includes(3))options.push(['Décider du sort du registre',decide]);
 modal(7,'INTERROGATOIRE　 /　 '+s.questions.filter(i=>i<4).length+' SUR 4','Mara Voss',s.questions.length?'Mara fait tourner la clé entre ses doigts. Le voyant du micro est toujours rouge.':({'écoute':'MARA — Vous voulez une raison honnête ? Il va falloir écouter jusqu’au bout.','colère':'MARA — Baissez la voix. Ce que vous avez trouvé porte mes initiales. Je ne les renie pas.','marché':'MARA — Mon nom est déjà sur le papier. Parlez-moi plutôt de ce que vous comptez en faire.'})[s.attitude],options)
}
function attitude(a){s.attitude=a;save();talk()}
function ask(i,j=0){
 const [title,list]=i<4?topics[i]:[evidence[i-4][0],[evidence[i-4].slice(1)]],q=list[j];
 const reply=(a,b,tone)=>{s.tone.push(tone);
 modal(7,'MARA VOSS　 /　 '+title, a,b,[ [j+1<list.length?'Poursuivre':'Revenir aux questions',()=>{
 if(j+1<list.length)ask(i,j+1);else{
 // The answer has been completed by the player, never by the film. Do not alter tone or story flags in the film.
 s.questions.push(i);save();if(i===2){clear();playSignatureFilm({done:()=>{clear();lastTime=0;talk()}})}else talk();
 }}] ])};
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
 if(!playing||clock<cool)return;
 const a=Math.PI-p.yaw,D=ray(p,a,9)-.3,x=p.x+Math.sin(a)*D,z=p.z+Math.cos(a)*D;
 for(const d of drones)if(!d.down&&!(d.confirmedUntil>clock)&&dist(d,{x,z})<14){d.lure=clock+7;d.target={x,z}}
 cool=clock+16;sound(1020,.36);tell(ally+' · Diversion pendant 7 s')
}
function nearby(){
 const item=items.find(a=>!a.used&&dist(a,p)<2.45&&ray(p,ang(p,a),dist(a,p))>=dist(a,p));
 if(item)return item;
 return drones.find(d=>!d.down&&dist(d,p)<2.65&&Math.cos(ang(d,p)-d.angle)<-.12&&ray(d,ang(d,p),dist(d,p))>=dist(d,p))
}
function interact(){
 if(!playing)return;
 const o=nearby();if(!o)return tell('Approche du repère doré sur le radar.');
 if(!o.k){if(!p.low)return tell('Accroupis-toi derrière l’automate');o.down=true;s.silent=(s.silent||0)+1;s.down.push(drones.indexOf(o));checkpoint();sound(140,.33);return tell('Automate en veille')}
 if(o.k==='P'){s.proof.push(s.zone);o.used=true;checkpoint();modal(4,'PIÈCE FACULTATIVE',evidence[s.zone?1:0][0],evidence[s.zone?1:0][1]+'\n\nNouvelle question disponible dans la cabine.',[['Emporter le document',resume]]);return}
 if(o.k==='L'){o.used=s.off=true;checkpoint();sound(75,.54);return tell('Éclairage coupé · Portée des optiques réduite')}
 if(o.k!=='ABX'[s.step])return tell('D’abord · '+zones[s.zone][4][s.step]);
 if(s.step===2){
  if(s.zone===3){s.inTalk=true;checkpoint();talk()}else if(s.zone===4){s.done=true;save();end()}else next();return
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
 trainZ=s.zone===0?48-(clock*4.5)%76:100;
 if(s.zone===0&&Math.abs(p.x-21)<1.62&&p.z>=trainZ-2.85&&p.z<=trainZ+13.25){
  s.alerts++;save();modal(1,'QUAI POSTAL','Voie occupée','Attends le passage de la dernière voiture avant de traverser.',[['Reprendre',load]]);return
 }
 const {speed,jerk,landingImpact}=movementNoise;
 const see=(d,target)=>{
  const D=dist(d,target);if(ray(d,ang(d,target),D)+1e-4<D)return false;
  const from={x:d.x,y:1.84,z:d.z},to={x:target.x,y:target.elevation+(target.low?.72:1.35),z:target.z};
  return !game.obstacles.some(o=>segmentBox(from,to,o)!==null);
 };
 const {threat,events}=stepI2Surveillance({drones,p,dt,clock,grid,off:s.off,speed,jerk,landingImpact,trainNoise:s.zone===0&&trainZ<40&&trainZ>-11,
  walkable:(x,z)=>!obstruct(x,z)&&tile(x,z)!=='T',see,canPatrol:(d,candidate)=>s.zone!==0||Math.abs(d.x-21)>1.65||Math.abs(candidate-trainZ-5)>8.1});
 const spotted=events.some(e=>e.type==='spotted');
 if(spotted&&!engaged){s.alerts++;save();engaged=true;sound(750,.14);}
 if(!drones.some(d=>!d.down&&d.confirmedUntil>clock))engaged=false;
 if(events.some(e=>e.type==='reinforcement'))tell('ALERTE · seconde sonde en renfort',3);
 for(const e of events)if(e.type==='shot'&&game.player.hp>0){
  if(soundEnabled&&audio?.state==='running')try{if(!playEnemyShot(audio,{form:'probe',source:e.drone,listener:{...game.player,y:game.player.elevation+1.6},yaw}))sound(148,.18,.12,'sawtooth');}catch{sound(148,.18,.12,'sawtooth');}
  const resistance=Math.max(.15,(game.nanoStats?.armor??1)*(game.suitStats?.resistance??1)*(game.fitnessStats?.resistance??1));
  game.damage(I2_SURVEILLANCE.hitHP/resistance,e.drone);
  tell('IMPACT S-19 · à couvert !',2.4);
 }
 game.drainEvents();
 const old=alertness;alertness=Math.min(1,Math.max(0,alertness+dt*(threat||-.45)));
 if(old<.2&&alertness>=.2)sound(750,.14);
 if(game.player.hp<=0){hud.update(game,{calme:'infiltration sans arme'});world.draw(p,clock,s.off,drones,items,ray,trainZ);caught();return;}
 if(clock>until)$('i2-msg').textContent='';
 $('i2-bar').style.width=alertness*100+'%';
 const state=threat?(drones.some(d=>!d.down&&d.reinforcementUntil>clock)?'RENFORT EN APPROCHE':drones.some(d=>d.opticCue==='sight')?'DÉTECTION':drones.some(d=>d.opticCue==='reinforcement')?'RECHERCHE':'BRUIT REPÉRÉ'):drones.some(d=>i2OpticState(d,clock)===I2_OPTIC.lure)?'SONDE LEURRÉE':p.low?'FURTIF':'DISCRET';
 $('i2-status').textContent=state+'　·　'+s.proof.length+'/2 preuves'+(s.off?'　·　Noir':'');
 $('i2-bait').textContent=clock<cool?Math.ceil(cool-clock)+' s':'G · Leurre';$('i2-bait').disabled=clock<cool;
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
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(2100000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false)}
async function boot(){
 globalThis.__pwI2Loading?.set(.08,"Préparation du moteur…");
 renderer=new WebGLRenderer({canvas:$('world'),antialias:true,powerPreference:'high-performance'});renderer.debug.checkShaderErrors=false;installCelRenderer(renderer);renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();interruptSignature(Error('Contexte WebGL perdu'));});
 renderer.outputColorSpace=T.SRGBColorSpace;
 camera=new T.PerspectiveCamera(72,innerWidth/innerHeight,.05,140);scene.add(camera);
 addEventListener('resize',resize);resize();
 globalThis.__pwI2Loading?.set(.24,"Construction du centre de tri…");
 world=createWorld(T,scene);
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
 hud=mountCombatHud({aimView:()=>({camera,view,live:playing&&!paused&&alertness<=0,active:false}),characterId:hero,onAction:(kind,value)=>{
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
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 $('i2-bait').onclick=lure;$('i2-radar').onclick=togglePause;
 const hide=Array.from(touch.root?.querySelectorAll('[data-m02]')||[]).filter(n=>['aim','fire','next','reload'].includes(n.dataset.m02));
 if(view==='third')void loadRig();else setTimeout(()=>void loadRig(),600);
 globalThis.__pwI2Loading?.set(.88,"Premier rendu…");
 function tick(now){
  if(signatureInterrupted)return;requestAnimationFrame(tick);
  if(isSignatureFilmOpen()){lastTime=now;return;} // decoder only; do not render WebGL behind the film
  try{
   const elapsed=(now-(lastTime||now-16))/1000;lastTime=now;
   const dt=frameDelta(Math.max(.001,elapsed)); // One campaign clock; ArenaGame subdivides long physics steps.
   const c=pad.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden});
   if(c.pause)togglePause();
   for(const b of hide)b.hidden=true;
   if(playing&&!paused){
    const st=touch.state,orbit=touch.step(dt),player=game.player,mx=clamp(c.moveX+st.x,-1,1),mz=clamp(c.moveZ+st.z,-1,1);
    if(canLook())rotateLook(c.lookX*dt+(st.lookDX*TOUCH_LOOK_YAW+orbit*TOUCH_LOOK_HOLD),c.lookY*dt+st.lookDY*TOUCH_LOOK_PITCH);
    else {touch.releaseLook();if(mouseDrag||document.pointerLockElement===canvas)clearMouseLook();}
    st.lookDX=st.lookDY=0;
    const coverMove=playerCover.step(player,game.obstacles,{dt,x:mx,z:mz,yaw,allow:view==='third'&&!!rig,jump:c.jump||st.jump||jumpPressed,aim:false});
    if(coverMove?.newYaw!=null)yaw=coverMove.newYaw;
    const before={x:player.x,z:player.z,grounded:player.grounded,verticalSpeed:player.verticalSpeed};
    game.step(dt,{coverMove,x:mx,z:mz,yaw,moveYaw:c.moveYaw??yaw,sprint:!coverMove&&(c.sprint||st.sprint||touchSprint),jump:c.jump||st.jump||jumpPressed,
     jumpPressed:jumpPressed||c.jumpPressed,crouchToggle:crouch||c.crouchToggle,gamepadMoving:c.gamepadMoving,gamepadRunBlend:c.gamepadRunBlend,touchMoving:!!(st.x||st.z)});
    movementNoise=i2MovementNoise(before,player,dt,movementNoise);
    footfalls.update(dt,player,{active:canLook()&&soundEnabled,moving:movementNoise.speed>.10,
     surface:footfallSurface,room:footfallRoom});
    updateCamera();
    const model=rig?.model,visible=!!model&&view==='third',reveal=visible&&!model.root.userData.pwPosePresented;
    if(model)model.root.userData.pwPosePresented=visible;
    const travel=campaignHeroMotion(game,{dt,ground:visible,suppressed:!visible});
    if(visible){
     model.root.position.set(player.x,player.elevation,player.z);playerCover.place(model.root);model.root.rotation.y=playerCover.yaw(yaw);
     if(model.equipmentLevel!==game.suitStage)model.setLevel(game.suitStage||1);
     model.animate(game.time,travel.moving,0,0,0,dt,
      {...heroFlightFlags(player),...travel,presentationSnap:travel.presentationSnap||reveal,aim:false,...tpsAimFrame(T,{camera,enabled:true,aiming:false,game})});
    }else playerCover.show(false);
    stealth(dt);if(c.interact)interact();
    companion.update(dt,{game,camera,active:true,escort:true,assistance:false,torchEnabled:false,tracked:false,audioContext:audio,sound:soundEnabled});
    jumpPressed=crouch=false;
   }
   if(!playing||paused){footfalls.reset();movementNoise={x:0,z:0,speed:0,jerk:0,landingImpact:0};}
   if(!playing){const pp=game.player;if(rig?.model)rig.model.root.visible=false;updateCamera()}
   updateCampaignOptics(T,renderer,scene,camera,{enabled:playing&&!paused,walls:game?.obstacles||[],floor:game?.player?.elevation});renderer.render(scene,camera);
   if(!ready){ready=true;globalThis.__pwI2Loading?.finish();$('load').hidden=true}
  }catch(error){interruptSignature(error)}
 }
 let ready=false;
 window.__I2=Object.freeze({snapshot:()=>({zone:s.zone,step:s.step,playing,paused,alertness,hp:game.player.hp,alerts:s.alerts,view,yaw,pitch,rig:!!rig,x:game.player.x,z:game.player.z,crouched:game.player.crouched,drones:drones.length,items:items.length,done:s.done}),
  debug:{heroMotion:()=>{const m=rig?.model,p=game.player;return {time:game.time,player:{x:p.x,y:p.elevation,z:p.z},root:m?.root.position.toArray()||null,visible:!!m?.root.visible,motion:m?.nativeMotion||null,speed:m?.locomotion?.speed??null,distance:m?.locomotion?.gait?.distance??null,crouched:p.crouched,grounded:p.grounded};},audioState:()=>footfalls.stats(),noiseState:()=>({...movementNoise,radius:i2NoiseRadius({...movementNoise,low:p.low,trainNoise:s.zone===0&&trainZ<40&&trainZ>-11})}),items:()=>items.map(i=>({k:i.k,x:i.x,z:i.z,used:!!i.used})),drones:()=>drones.map(d=>({x:d.x,z:d.z,angle:d.angle,down:!!d.down,cue:d.opticCue,reinforcing:!!(d.reinforcementUntil>clock),shot:!!d.shot&&clock-d.shot.at<.15})),look(y,pt=0){yaw=y;pitch=pt},goto(zone){s.zone=zone;s.step=0;s.position=null;load();resume()},resume,tp(x,z){Object.assign(game.player,{x,z})},view:v=>chooseView(v),interact,lure,get game(){return game}}});
 start();requestAnimationFrame(tick);
}
let signatureInterrupted=false;function interruptSignature(error){if(signatureInterrupted)return;signatureInterrupted=true;playing=false;clear();setHud(false);renderer?.setAnimationLoop(null);console.error(error);showMissionInterruption({error:error,mission:'signature',characterId:hero,checkpoint:true,onReload:()=>{const u=new URL(location.href);u.searchParams.set('renderer','webgl');u.searchParams.set('quality','low');u.searchParams.set('resume','1');location.replace(u.href);}});}
boot().catch(interruptSignature);
