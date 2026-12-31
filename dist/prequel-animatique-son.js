// Son de l'animatique : musique du salon en flux, ambiances en boucle et sons ponctuels déjà présents dans le jeu.
// Tout passe par le réglage « Son » et « Musique » du menu.
const CC0='./audio/cc0-m00/',SFX='./assets/sfx/';
const BOUCLES={rue:[[CC0+'street.mp3',.30]],piece:[[CC0+'air-room.mp3',.30]],maison:[[CC0+'air-room.mp3',.20],[SFX+'city-hum-loop.mp3',.05]],labo:[[SFX+'server-fans-loop.mp3',.14],[CC0+'power-hum.mp3',.10]],nuit:[[CC0+'air-room.mp3',.16],[CC0+'wind-night.mp3',.10]],vent:[[CC0+'wind-night.mp3',.34]],moteur:[[CC0+'street.mp3',.16],[CC0+'power-hum.mp3',.14]],grave:[[SFX+'reactor-drone-loop.mp3',.34]],vide:[[CC0+'wind-night.mp3',.14]]};
const PONCTUELS={schoolyard:[CC0+'schoolyard.mp3'],'lift-open':[CC0+'lift-open.mp3'],cutlery:[CC0+'cutlery.mp3'],click:[CC0+'click.mp3'],beep:[CC0+'beep.mp3'],'power-on':[CC0+'power-on.mp3'],siren:[SFX+'siren-distant.mp3'],arc:[SFX+'electric-arc.mp3'],coupure:[SFX+'pw-doors-095-blackout.mp3',0,1.6],radio:[SFX+'server-blip.mp3'],
 trois:[SFX+'pw-veille-whistle.mp3',0,2.25],quatrieme:[SFX+'pw-veille-whistle.mp3',2.68,.8],quatre:[SFX+'pw-veille-whistle.mp3']};
const MUSIQUE='./assets/music/salon/where-the-children-slept.m4a';
// niveau de la musique par ambiance : elle s'efface pendant la Chute et laisse les silences
const NIVEAU={rue:.34,piece:.24,maison:.36,labo:.22,nuit:.30,vent:.26,moteur:.34,grave:.07,vide:.30};
export function creerSon(){
 let r={};try{r=JSON.parse(localStorage.getItem('rosee-settings')||'{}')||{};}catch{}
 const effets=r.sound!==false,melodie=r.music!==false;const AC=globalThis.AudioContext??globalThis.webkitAudioContext;
 let ctx=null,sortie,ferme=false,amb=null,boucles=[];const banque=new Map();
 // la musique passe par le mélangeur : iOS ignore le volume d'une balise audio
 const mus=melodie?new Audio(MUSIQUE):null;if(mus){mus.loop=true;mus.preload='auto';}let cible=.3,gm=null;
 const prend=u=>{if(!banque.has(u))banque.set(u,fetch(u).then(x=>x.ok?x.arrayBuffer():Promise.reject(Error(u))).then(b=>new Promise((o,n)=>ctx.decodeAudioData(b,o,n))).catch(()=>null));return banque.get(u);};
 function monte(){gm?.gain.setTargetAtTime(cible,ctx.currentTime,1.1);}
 function coupe(L,d=1.2){for(const b of L){try{b.g.gain.cancelScheduledValues(ctx.currentTime);b.g.gain.setTargetAtTime(0,ctx.currentTime,d/3);b.s.stop(ctx.currentTime+d*1.6);}catch{}}}
 async function ambiance(k){if(k===amb||!ctx||!effets)return;amb=k;coupe(boucles);const L=boucles=[];for(const [u,g] of BOUCLES[k]??[]){const b=await prend(u);if(!b||ferme||boucles!==L)continue;const s=ctx.createBufferSource(),v=ctx.createGain();s.buffer=b;s.loop=true;v.gain.value=0;v.gain.setTargetAtTime(g,ctx.currentTime,.6);s.connect(v).connect(sortie);s.start();L.push({s,g:v});}}
 async function joue(n,g=.5){if(!ctx||!effets||ferme)return;const [u,o=0,d]=PONCTUELS[n]??[];if(!u)return;const b=await prend(u);if(!b||ferme||ctx.state!=='running')return;const s=ctx.createBufferSource(),v=ctx.createGain();s.buffer=b;v.gain.value=g;s.connect(v).connect(sortie);d?s.start(0,o,d):s.start(0,o);}
 return {
  async ouvre(){if(!AC||(!effets&&!melodie))return true;try{ctx??=new AC();if(!sortie){sortie=ctx.createGain();sortie.gain.value=.9;sortie.connect(ctx.destination);if(mus){gm=ctx.createGain();gm.gain.value=0;ctx.createMediaElementSource(mus).connect(gm).connect(sortie);}}
    await Promise.race([ctx.resume(),new Promise(o=>setTimeout(o,350))]);if(ctx.state!=='running')return false;for(const [u] of Object.values(PONCTUELS))prend(u);if(mus)await mus.play();return true;}catch{return false;}},
  plan(p){cible=(NIVEAU[p.amb]??.25);if(p.fin)cible=.45;monte();ambiance(p.amb);},
  temps(p,a,b){for(const [q,n,g] of p.son??[])if(q>=a&&q<b)joue(n,g);},
  saute(){},
  pause(){mus?.pause();ctx?.suspend?.().catch?.(()=>{});},
  reprend(){ctx?.resume?.().catch?.(()=>{});mus?.play().catch(()=>{});},
  fermer(){ferme=true;mus?.pause();try{ctx?.close();}catch{}}
 };}
