import {zones,topics,evidence} from './signature-story.js';
import {createView} from './signature-world.js';
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
const hero=params.get('character')==='lylu'?'lylu':'ghju',ally=hero==='lylu'?'CAR-14':'GAB-1',key='pw-signature-1-'+hero;
const fresh=()=>({zone:0,step:0,proof:[],questions:[],tone:[],attitude:'',down:[],off:false,alerts:0,time:0,done:false,silent:0});
let s=fresh(),has=false,stored=true;
try{const old=JSON.parse(localStorage.getItem(key));if(old&&zones[old.zone]&&Array.isArray(old.questions)){s={...s,...old};has=true}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(s));has=true}catch{stored=false}}
let view,p,grid,drones,items,clock=0,trainZ=100,playing=false,alertness=0,until=0,cool=0,keys=new Set(),sticks=[0,0],drag=null,thumb=null,audio,wind,last=0;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),ang=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const home='./index.html?screen=chapters&interlude=2';
function sound(freq=420,d=.12,vol=.04,type='sine'){
 if(!audio||audio.state!=='running')return;
 const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;o.connect(g).connect(audio.destination);g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+d);o.start();o.stop(audio.currentTime+d);
}
function audioOn(){
 if(!window.AudioContext)return;
 if(!audio){
  audio=new AudioContext();const b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),a=b.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=Math.random()-.5;
  let n=audio.createBufferSource(),l=audio.createBiquadFilter();l.frequency.value=560;wind=audio.createGain();wind.gain.value=.066;n.buffer=b;n.loop=true;n.connect(l).connect(wind).connect(audio.destination);n.start();
 }
 audio.resume().catch(()=>{});
}
function clear(){keys.clear();sticks=[0,0];thumb=drag=null;$('pad').firstChild.style.transform=''}
function modal(pic,tag,title,body,options){
 playing=false;clear();document.exitPointerLock?.();$('hud').hidden=true;$('overlay').hidden=false;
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
 modal(0,'PINK WARS　 /　 I2　 ·　 '+hero.toUpperCase(),'La signature','Après les quatre caissons du laboratoire, une question demeure. Qui a autorisé les transferts ? Infiltre le tri postal de Vesper sans donner l’alerte.\n\nEnviron 20 min · Casque conseillé',buttons)
}
function resume(){
 $('overlay').hidden=true;$('hud').hidden=false;clear();playing=true;last=performance.now();audio?.resume().catch(()=>{});view.draw(p,clock,s.off,drones,items,ray,trainZ);
}
function pause(){
 if(!playing)return;save();audio?.suspend();
 modal(zones[s.zone][1],'PAUSE · '+(stored?'PROGRESSION ENREGISTRÉE':'MÉMOIRE TEMPORAIRE'),zones[s.zone][0],guide, [['Continuer',resume],['Retour au début du secteur',()=>{s.position=null;load()}]])
}
const guide='ZQSD / WASD ou joystick gauche. Glisse sur la vue pour regarder, ou utilise les flèches. E pour agir, C pour te baisser, F pour attirer les drones devant toi. Échap pour la pause.\n\nRadar · Or = objectif, blanc = preuve, turquoise = lumière. Touche le radar pour revoir les commandes.';
function tile(x,z){return grid[Math.round(z/3)]?.[Math.round(x/3)]||'#'}
function obstruct(x,z){return tile(x,z)==='#'||(s.zone===0&&Math.abs(x-21)<1.33&&z>trainZ-2.55&&z<trainZ+12.95)}
function ray(d,a,max){
 const x=Math.sin(a),z=Math.cos(a);
 for(let l=.18;l<max;l+=.18)if(obstruct(d.x+l*x,d.z+l*z))return l;return max;
}
function free(x,z){
 for(let dx of [-.32,.32])for(let dz of [-.32,.32])if(obstruct(x+dx,z+dz)||(!p.low&&tile(x+dx,z+dz)==='T'))return false;
 return !items.some(o=>!o.used&&Math.hypot(x-o.x,z-o.z)<.84);
}
function load(){
 if(!view){try{view=createView($('scene'),params.get('quality'))}catch(err){console.error(err);modal(0,'RENDU 3D','WebGL 2 indisponible','Active l’accélération graphique dans le navigateur.',[['Réessayer',()=>location.reload()]]);return}}
 const [name,pic,brief,rows]=zones[s.zone];grid=rows;items=[];drones=[];clock=0;until=0;cool=0;alertness=0;trainZ=68;
 grid.forEach((row,j)=>[...row].forEach((k,i)=>{
  const x=i*3,z=j*3;
  if(k==='S')p={x,z,height:1.55,yaw:0,pitch:0,low:false};
  if('ABXPL'.includes(k))items.push({x,z,k,used:k==='P'?s.proof.includes(s.zone):k==='L'?s.off:'ABX'.indexOf(k)<s.step});
  if(k==='D'){
   let axis=s.zone===0?'z':'x',lo=axis==='x'?x:z,hi=lo;
   const open=t=>axis==='x'?tile(t,z)==='.':tile(x,t)==='.';
   while(open(lo-3))lo-=3;while(open(hi+3))hi+=3;
   drones.push({x,z,axis,lo,hi,angle:0,down:s.down.includes(drones.length),lure:0})
  }
 }));
 if(s.position){const old=p;p={...p,...s.position};if(!free(p.x,p.z))p=old}
 view.build(grid,s.zone,drones,items);$('zone').textContent='I2　/　0'+(s.zone+1)+'　 '+name.toUpperCase();
 if(s.inTalk){talk();return}
 save();
 modal(pic,'SECTEUR 0'+(s.zone+1)+'　 /　 05',name,brief+(s.zone===0?'\n\n'+guide:''),[['Continuer',resume]]);
}
function checkpoint(){s.position={...p};save()}
function next(){s.zone++;s.step=0;s.position=null;s.off=false;s.down=[];s.inTalk=false;save();load()}
function tell(text,seconds=3){$('msg').textContent=text;until=clock+seconds}
function caught(){
 sound(94,.8,.14,'sawtooth');s.alerts++;save();
 modal(2,'ALERTE · '+s.alerts,'Signal intercepté','Les optiques ont confirmé ta position. Les caisses coupent la ligne de vue. Reste accroupi derrière un obstacle ou utilise le leurre de '+ally+'.',[['Dernier point de contrôle',load],['Entrée du secteur',()=>{s.position=null;load()}]])
}
function end(){
 let ok=false;try{ok=Number(localStorage.getItem('pink-wars-last-cleared'))>=15}catch{}
 const actions=[['Retour à la carte',()=>location.assign(home)],['Rejouer',()=>{s=fresh();load()}]];
 if(ok)actions.unshift(['Chapitre 16 · Ce qui reste de nous',()=>location.assign('./niveau16.html?'+new URLSearchParams({source:'campaign',character:hero,quality:params.get('quality')||'auto',autostart:'1'}))]);
 modal(8,'INTERLUDE II　 /　 TERMINÉ','La voie des facteurs',s.outcome+'\n\nÀ la relève, Mara quitte son poste avec son registre et rejoint AEGIS : Antony lui ouvre un canal. À partir du chapitre 16, c’est elle qui tient les échanges de fin de mission.\n\n'+Math.floor(s.time/60)+' min · '+s.alerts+' alerte(s) · '+s.proof.length+'/2 dossiers · '+(s.silent||0)+' neutralisation(s) silencieuse(s).',actions)
}
function talk(){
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
 if(j+1<list.length)ask(i,j+1);else{s.questions.push(i);save();talk()}}] ])};
 modal(i>3?4:6,'DOSSIER　 /　 '+title,q[0],q[1].includes(' — ')?q[1]:'MARA — '+q[1],[[q[2],()=>reply(q[2],q[3],1)],['Laisser le silence s’installer',()=>reply('…',(i===2&&j===2?'':'Mara attend, puis reprend.\n\n')+q[3],0)]])
}
function decide(){
 const firm=s.tone.reduce((a,b)=>a+b,0)>5;
 modal(8,'LA CLÉ　 /　 DÉCISION','« Vous avez ma signature. »',(firm?'MARA — Votre enregistreur a tout ce qu’il lui faut.':'MARA — Merci de m’avoir laissé parler.')+' La consigne contient les adresses. Prévenez les familles. Après, faites ce que vous voudrez de mon nom.',[
 ['Transmettre le registre complet à AEGIS',()=>leave('AEGIS conserve les signatures. Mara devra répondre de ses décisions, devant Antony.')],
 ['Protéger les sources du dépôt',()=>leave('Les adresses sont transmises sans les noms du personnel. Le réseau de Mara reste actif, protégé par AEGIS.')],
 ...(s.questions.includes(4)&&s.questions.includes(5)?[['Joindre les preuves et demander une audience',()=>leave('Les familles reçoivent les deux pièces. Antony convoquera Mara comme témoin.')]]:[])])
}
function leave(result){s.outcome=result;next()}
function sneak(){
 if(!playing)return;
 if(p.low&&[-.32,.32].some(x=>[-.32,.32].some(z=>tile(p.x+x,p.z+z)==='T')))return tell('Reste baissé sous le tapis');
 p.low=!p.low;
}
function lure(){
 if(!playing||clock<cool)return;
 const a=Math.PI-p.yaw,D=ray(p,a,9)-.3,x=p.x+Math.sin(a)*D,z=p.z+Math.cos(a)*D;
 for(const d of drones)if(dist(d,{x,z})<14){d.lure=clock+7;d.target={x,z}}
 cool=clock+16;sound(1020,.36);tell(ally+' · Diversion pendant 7 s')
}
function nearby(){
 const item=items.find(a=>!a.used&&dist(a,p)<2.45&&ray(p,ang(p,a),dist(a,p))>=dist(a,p));
 if(item)return item;
 return drones.find(d=>!d.down&&dist(d,p)<2.65&&Math.cos(ang(d,p)-d.angle)<-.12&&ray(d,ang(d,p),dist(d,p))>=dist(d,p))
}
function panel(zone,done){
 const list=[
  null,
  ['Remettre les envois dans l’ordre','Les heures ont été mélangées. Sélectionne les sacs du plus ancien au plus récent. Le service débute à 22 h et finit à 5 h.',['22 h 49 · Rive','23 h 52 · Centre','00 h 03 · Est','00 h 31 · Halles','02 h 15 · Tour','04 h 02 · Quai']],
  ['Arrêter le convoyeur','Le circuit doit être coupé de la périphérie vers le moteur. Chaque contact indique la lettre du contact suivant. Commence en F.',['F → D','D → A','A → E','E → B','B → C','C → Arrêt']],
  ['Retrouver les deux fiches','Les dossiers ont été séparés. Récupère dans cet ordre les deux identifiants, les deux noms associés puis le feuillet commun. Commence par GAB-1.',['GAB-1','CAR-14','Gabrielle','Carla','Transfert commun']]
 ];
 const [title,tip,steps]=list[zone];let cursor=0;
 const order=steps.map((_,i)=>i);
 for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 function show(error=false){
  const choices=order.filter(i=>i>=cursor).map(i=>[steps[i],()=>{
   if(i!==cursor){cursor=0;sound(99,.22);show(true);return}
   if(++cursor===steps.length)done();else show();
  }]);
  choices.push(['Quitter la console',resume]);
  const progress=cursor?'Dernier choix · '+steps[cursor-1]:error?'Séquence refusée. Reprends au début.':'';
  modal(zone===3?4:zones[zone][1],'PUPITRE　 /　 '+cursor+' SUR '+steps.length,title,tip+'\n'+progress,choices);
 }
 show()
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
 if(s.step===0&&s.zone>0&&s.zone<4)return panel(s.zone,complete);
 if(s.step===0||s.zone===4)return complete();
 const sequences=[['Quai 7','Quai 2','Quai 4'],['Retours','Départs','Rebut'],['Archives','Poste de garde','Hall de tri'],['M. Voss','M. Janus','AEGIS']];
 const choices=sequences[s.zone].map((v,i)=>[v,i?()=>{alertness=.54;resume();tell('Commande refusée · Optiques en alerte')}:complete]);
 choices.splice(1+s.zone%2,0,...choices.splice(0,1));
 modal(s.zone===3?4:zones[s.zone][1],'CONTRÔLE LOCAL',zones[s.zone][4][1],['Quel quai portait le bordereau ?','Sélectionne le circuit inverse des départs.','Quelle trappe mène au registre ?','Le paraphe porte les initiales M. V.'][s.zone],choices)
}
const ctx=$('radar').getContext('2d');
function radar(){
 const r=ctx;r.clearRect(0,0,300,300);r.save();r.translate(10,10+(15-grid.length)*10);
 const spot=(o,color,radius)=>{r.fillStyle=color;r.beginPath();r.arc(o.x*20/3,o.z*20/3,radius,0,7);r.fill()};
 r.fillStyle='#455962';
 grid.forEach((row,z)=>[...row].forEach((v,x)=>{if(v==='#')r.fillRect(x*20-10,z*20-10,20,20);if(v==='T')for(let q=-7;q<=7;q+=5)r.fillRect(x*20+q,z*20-10,2,20)}));
 if(s.zone===0){r.fillStyle='#bf522a';r.fillRect(131,trainZ*20/3-17,18,104)}
 for(const d of drones)if(!d.down){
  r.beginPath();r.moveTo(d.x*20/3,d.z*20/3);
  for(let n=-10;n<=10;n++){const a=d.angle+n*.052,D=ray(d,a,s.off?5:10);r.lineTo((d.x+Math.sin(a)*D)*20/3,(d.z+Math.cos(a)*D)*20/3)}
  r.fillStyle='#ff434c66';r.fill();spot(d,'#ff6165',5)
 }
 for(const i of items)if(!i.used)spot(i,i.k==='ABX'[s.step]?'#ffbf57':i.k==='L'?'#60ffff':i.k==='P'?'white':'#708995',i.k==='ABX'[s.step]?8:5);
 r.translate(p.x*20/3,p.z*20/3);r.rotate(p.yaw);r.fillStyle=hero==='lylu'?'#6acbff':'#ff8bce';r.strokeStyle='#fff';r.lineWidth=2;
 r.beginPath();r.moveTo(0,-12);r.lineTo(7,7);r.lineTo(0,4);r.lineTo(-7,7);r.closePath();r.fill();r.stroke();r.restore()
}
let steps=0;
function update(dt){
 clock+=dt;s.time+=dt;
 trainZ=s.zone===0?48-(clock*4.5)%76:100;
 if(s.zone===0&&Math.abs(p.x-21)<1.62&&p.z>=trainZ-2.85&&p.z<=trainZ+13.25){
  s.alerts++;save();modal(1,'QUAI POSTAL','Voie occupée','Attends le passage de la dernière voiture avant de traverser.',[['Reprendre',load]]);return
 }
 const k=key=>Number(keys.has(key));p.yaw+=(k('ArrowRight')-k('ArrowLeft'))*2.18*dt;
 const side=sticks[0]+k('KeyD')-k('KeyA'),forward=-sticks[1]+k('KeyW')-k('KeyS')+k('ArrowUp')-k('ArrowDown');
 const len=Math.hypot(side,forward),speed=(p.low?1.32:2.7)*dt/Math.max(1,len),cos=Math.cos(p.yaw),sin=Math.sin(p.yaw);
 const x=p.x+(cos*side+sin*forward)*speed,z=p.z+(sin*side-cos*forward)*speed;
 if(free(x,p.z))p.x=x;if(free(p.x,z))p.z=z;
 steps+=dt*Math.min(1,len)*(p.low?6:11);
 if(steps>Math.PI){steps-=Math.PI;sound(91,.12,p.low?.018:.065,'triangle')}
 p.height+=((p.low?.88:1.6)+.026*Math.sin(steps*2)-p.height)*Math.min(1,dt*11);
 let threat=0;
 drones.forEach((d,i)=>{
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
  if(D<(s.off?5:10)&&Math.abs(wrap(d.angle-bearing))<.52&&!(p.low&&tile(p.x,p.z)==='T'))threat=Math.max(threat,p.low?.42:.81);
  if(!attracted&&len>.15&&!p.low&&D<4.2&&!(s.zone===0&&trainZ<40&&trainZ>-11))threat=Math.max(threat,.46);
  if(D<1.04)threat=1.6
 });
 const old=alertness;alertness=Math.min(1,Math.max(0,alertness+dt*(threat||-.45)));
 if(old<.2&&alertness>=.2)sound(750,.14);
 if(alertness>=1){caught();return}
 if(clock>until)$('msg').textContent='';
 $('task').textContent=zones[s.zone][4][s.step];$('bar').firstChild.style.width=alertness*100+'%';
 $('status').textContent=(threat?'DÉTECTION':p.low?'FURTIF':'DISCRET')+'　·　'+s.proof.length+'/2 preuves'+(s.off?'　·　Noir':'');
 $('bait').textContent=clock<cool?Math.ceil(cool-clock)+' s':'F · Leurre';
 $('sneak').textContent=p.low?'C · Debout':'C · Furtif';
 const n=nearby();$('act').classList.toggle('ready',!!n);$('act').textContent=n?'E · '+({L:'Couper',P:'Lire',X:'Sas',A:'Activer',B:'Activer'}[n.k]||'Veille'):'E · Agir';
 radar();view.draw(p,clock,s.off,drones,items,ray,trainZ)
}
function frame(now){if(playing)update(Math.max(0,Math.min(.08,(now-last)/1000)));last=now;requestAnimationFrame(frame)}
$('pause').onclick=$('radar').onclick=pause;$('act').onclick=interact;$('bait').onclick=lure;$('sneak').onclick=sneak;
addEventListener('keydown',e=>{
 if(!playing||e.repeat)return;keys.add(e.code);
 const fn={KeyC:sneak,KeyF:lure,KeyE:interact,Escape:pause,KeyP:pause}[e.code];if(fn){e.preventDefault();fn()}
});
addEventListener('keyup',e=>keys.delete(e.code));
function turn(dx,dy){p.yaw+=dx*.005;p.pitch=Math.max(-1.12,Math.min(.94,p.pitch-dy*.004))}
$('scene').onpointerdown=e=>{
 if(!playing)return;
 $('scene').setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 if(e.pointerType==='mouse')$('scene').requestPointerLock?.()?.catch?.(()=>{})
};
$('scene').onpointermove=e=>{
 if(!playing||document.pointerLockElement||drag?.id!==e.pointerId)return;
 turn(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY
};
document.addEventListener('mousemove',e=>{if(playing&&document.pointerLockElement)turn(e.movementX,e.movementY)});
const pad=$('pad');
function joy(e){
 if(e.pointerId!==thumb)return;const b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,D=Math.max(32,Math.hypot(x,y));
 sticks=[x/D,y/D];pad.firstChild.style.transform='translate('+x*32/D+'px,'+y*32/D+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);thumb=e.pointerId;joy(e)};pad.onpointermove=joy;
for(const name of ['pointerup','pointercancel','lostpointercapture'])addEventListener(name,e=>{if(e.pointerId===thumb){thumb=null;sticks=[0,0];pad.firstChild.style.transform=''}if(e.pointerId===drag?.id)drag=null});
addEventListener('blur',()=>{clear();pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();audio?.suspend()}});
start();requestAnimationFrame(frame);
