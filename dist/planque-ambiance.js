// Vie sonore du refuge : un murmure là où les habitants se trouvent vraiment, et de petits bruits rares, situés, jamais deux ensemble.
// Budget téléphone : aucun travail graphique, trois voix au plus, quelques Mo de sons décodés en mono 24 kHz et libérés quand on s'éloigne.
import {smoothLoop,decoderLeger,sonPartage,NATURE_FILES} from './nature-audio.js';
export const BUDGET_OCTETS=3.5*1048576,VOIX_MAX=3;
const DOSSIER='./audio/cc0-refuge/';
/** Ce que fait un habitant → les sons qu'il peut produire. [fichiers, force, portée, poids] */
export const GESTES=Object.freeze({
 repas:[['couverts-1','couverts-2','couverts-3','assiettes-1','cuillere'],.51,13,3],
 cuisine:[['vaisselle','assiettes-2','eau-bout','couverts-2'],.58,14,3],
 bar:[['assiettes-1','cuillere','chaise'],.44,11,2],
 salon:[['cuillere','page','toux','chaise'],.41,11,2],
 discute:[['toux'],.34,11,1],
 dort:[['ronfle-h','ronfle-f'],.44,9,2],
 repare:[['cliquet-1','cliquet-2','marteau','tole'],.58,18,3],
 soude:[['soudure','cliquet-1','cle-choc','cliquet-2'],.58,20,3],
 radio:[['radio-1','friture','radio-2'],.51,13,3],
 ecran:[['clavier'],.44,10,2],
 reserve:[['tole','chaise','couture'],.48,13,2],
 classe:[['enfants'],.44,15,1],
 goutte:[['goutte-1','goutte-2'],.37,9,2],
 porte:[['grince'],.27,13,1],
 guitare:[['guitare'],.37,13,1],
 etage:[['pas-etage'],.34,14,1],
 lointain:[['grondement'],.41,30,1]
});
/** Souffle grave de la montagne dans les salles : la boucle de vent déjà en mémoire, étouffée. La rue a déjà le sien. */
const SOUFFLE={'rd-grotte':.026,'rd-hall':.028,'rd-b03':.028,'rd-passerelle':.024,'rd-labo':.014,cour:.022,briefing:.016,stairs:.018,circulation:.016,'district-street':0};
export const souffle=(piece,sol=0)=>SOUFFLE[piece]??(sol<-1?.012:.004);
const ROLE={meal:'repas',bar:'bar',lounge:'salon',chat:'discute',brief:'discute',sleep:'dort',repair:'repare'};
const HAUT=0,MILIEU=-4.6,BAS=-9.2;
/** Postes tenus en permanence : la même personne, au même endroit que son modèle. */
const POSTES=Object.freeze([
 {id:'cuisine-a',geste:'cuisine',x:16.2,y:MILIEU,z:16.83,piece:'canteen'},
 {id:'cuisine-b',geste:'cuisine',x:22,y:MILIEU,z:16.83,piece:'canteen'},
 {id:'logistique',geste:'reserve',x:13.45,y:BAS,z:23.2,piece:'logistique'},
 {id:'radio',geste:'radio',x:-8.98,y:MILIEU,z:48.45,piece:'resistance-office'},
 {id:'forum',geste:'ecran',x:-20.8,y:MILIEU,z:21.4,piece:'briefing'},
 {id:'armure',geste:'soude',x:77.5,y:MILIEU,z:11.37,piece:'circulation'},
 {id:'nano',geste:'ecran',x:68.7,y:MILIEU,z:11.37,piece:'circulation'}
]);
/** Le bâtiment lui-même. */
const LIEUX=Object.freeze([
 {id:'eau',geste:'goutte',x:17.42,y:MILIEU,z:49.12,piece:'resistance-maintenance'},
 {id:'sanitaires',geste:'goutte',x:-10.5,y:MILIEU,z:7.3,piece:'resident-sanitary'},
 {id:'grotte',geste:'goutte',x:60,y:MILIEU,z:40,piece:'rd-grotte'},
 {id:'coursive',geste:'etage',x:3,y:MILIEU,z:29,dy:4,piece:'cour'},
 {id:'coursive-forum',geste:'etage',x:-14,y:MILIEU,z:23,dy:4,piece:'briefing'},
 {id:'casiers',geste:'porte',x:-10.4,y:MILIEU,z:11.5,piece:'resident-lockers'},
 {id:'vallee',geste:'lointain',x:0,y:HAUT,z:30,piece:'district-street'}
]);
const nuit=p=>p==='nuit',repas=p=>p==='petit-dejeuner'||p==='dejeuner'||p==='diner';
/** Veille de l'île (chapitre 18 terminé, 19 à faire) : on ne travaille plus, on parle bas. */
export const veilleDArmes=(faits=[])=>faits.includes(18)&&!faits.includes(19);
/** Qui fait du bruit, où, à cette heure et à ce moment de l'histoire. `habitants` vient du même plan que les personnages affichés. */
export function sourcesDeVie({habitants=[],phase='quotidien',periode='matin',faits=[],pieceDe=()=>''}={}){
 const veille=veilleDArmes(faits),out=[];
 const add=(s,force=1)=>out.push({...s,force});
 for(const h of habitants){const geste=ROLE[h.role];if(!geste)continue;const y=Math.abs(h.y-MILIEU)<2.6?MILIEU:h.y<-7?BAS:HAUT;add({id:'h-'+h.id,geste,x:h.x,y,z:h.z,piece:pieceDe({x:h.x,z:h.z,elevation:y})});}
 for(const p of POSTES){
  if(nuit(periode)&&p.geste!=='radio'&&p.geste!=='ecran')continue;
  if(veille&&(p.geste==='soude'||p.geste==='reserve'))continue;
  add(p,nuit(periode)?.6:1);
 }
 if(!nuit(periode)&&!veille&&(phase==='reparation'||!repas(periode)))add({id:'atelier',geste:'repare',x:12.15,y:MILIEU,z:50.39,piece:'resistance-maintenance'},phase==='reparation'?1.15:.9);
 if(phase!=='quotidien'&&(periode==='matin'||periode==='apres-midi'))add({id:'ecole',geste:'classe',x:-20.5,y:MILIEU,z:46.6,piece:'resistance-school'});
 // Quelqu'un apprend la guitare derrière une porte des logements, le soir ; la veille de l'île, à toute heure.
 if(periode==='soiree'||veille&&!nuit(periode))add({id:'guitare',geste:'guitare',x:-6,y:MILIEU,z:5.6,piece:'logement-ferme'});
 for(const l of LIEUX)add(l,l.geste==='etage'&&nuit(periode)?.5:1);
 return out;
}
/** Le murmure suit le nombre d'habitants éveillés réunis dans une salle ; jamais de voix dans une salle vide. */
export function foyersDeVoix(sources){
 const g=new Map();
 for(const s of sources){if(!['repas','bar','salon','discute'].includes(s.geste))continue;const e=g.get(s.piece)||{piece:s.piece,x:0,y:s.y,z:0,n:0};e.x+=s.x;e.z+=s.z;e.n++;g.set(s.piece,e);}
 return [...g.values()].filter(e=>e.n>1).map(e=>({piece:e.piece,y:e.y,x:e.x/e.n,z:e.z/e.n,n:e.n,gain:.20+.055*Math.min(7,e.n),r:19}));
}
const borne=(v,a,b)=>Math.max(a,Math.min(b,v));
/** Niveau, côté et sourdine d'une source pour l'oreille du joueur. */
export function ecoute(s,p,yaw=0,piece='',r=s.r){
 const sol=p.elevation??0;if(Math.abs(sol-s.y)>1.4)return null;
 const dx=s.x-p.x,dz=s.z-p.z,d=Math.hypot(dx,dz,s.dy||0);if(d>=r)return null;
 const ailleurs=piece!==s.piece;
 return {niveau:(1-d/r)**1.5*(ailleurs?.5:1),pan:borne(Math.sin(Math.atan2(dx,-dz)+yaw)*.8*Math.min(1,d/1.5),-.8,.8),filtre:ailleurs?1500:s.dy?1800:7500,d};
}
const taille=b=>b?b.length*b.numberOfChannels*4:0;
export function createVieSonore(ctx,{destination=ctx.destination,fetchFile=globalThis.fetch,hasard=Math.random,decode=decoderLeger}={}){
 const maitre=ctx.createGain();maitre.gain.value=0;maitre.connect(destination);
 const banque=new Map(),voix=new Set();let fini=false,actif=false,balaie=0,attente=2.5,horloge=0,lit=null,fond=null,fondSon=null,fondDemande=false,cible=-1,dernier='',joues=0,sources=[],foyers=[],pic=0;
 const doux=(param,v,tau=.25)=>param.setTargetAtTime(v,ctx.currentTime,tau);
 const memoire=()=>[...banque.values()].reduce((n,e)=>n+taille(e.son),0);
 function charge(nom){
  let e=banque.get(nom);if(e){e.vu=horloge;return e;}
  e={son:null,vu:horloge,rate:false};banque.set(nom,e);
  void (async()=>{try{const r=await fetchFile(new URL(DOSSIER+nom+'.mp3',import.meta.url));if(!r.ok)throw Error(nom);let b=await decode(ctx,await r.arrayBuffer());if(nom==='murmure')b=smoothLoop(ctx,b,1.2);if(fini)return;e.son=b;libere(nom);pic=Math.max(pic,memoire());}catch{e.rate=true;}})();
  return e;
 }
 /** Au-delà du budget, on oublie les sons entendus il y a le plus longtemps, jamais ceux qui jouent. */
 function libere(garde){
  const pris=new Set([garde,lit?'murmure':'',...[...voix].map(v=>v.nom)]);
  for(const [nom,e] of [...banque].filter(([n,e])=>e.son&&!pris.has(n)).sort((a,b)=>a[1].vu-b[1].vu)){if(memoire()<=BUDGET_OCTETS)break;banque.delete(nom);}
 }
 function chaine(son,m,boucle){
  const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),pan=ctx.createStereoPanner?.();
  src.buffer=son;src.loop=boucle;f.type='lowpass';f.frequency.value=m.filtre;g.gain.value=boucle?0:m.gain;
  src.connect(f);f.connect(g);g.connect(pan||maitre);pan?.connect(maitre);if(pan)pan.pan.value=m.pan;
  return {src,f,g,pan,coupe(){try{src.stop();}catch{}for(const n of [src,f,g,pan])n?.disconnect();}};
 }
 function montagne(piece,sol){
  if(!fondDemande){fondDemande=true;void sonPartage(ctx,NATURE_FILES.wind,fetchFile)?.then(b=>{fondSon=b;});}
  if(!fond){if(!fondSon)return;fond=chaine(fondSon,{filtre:430,pan:0,gain:0},true);fond.src.start(0,hasard()*fondSon.duration);}
  doux(fond.g.gain,souffle(piece,sol),1.1);
 }
 function murmure(p,yaw,piece,force){
  let m=null;for(const s of foyers){const e=ecoute(s,p,yaw,piece);if(e&&(!m||e.niveau*s.gain>m.gain))m={...e,gain:e.niveau*s.gain};}
  const gain=(m?.gain||0)*force;
  if(!lit){if(gain<.002)return;const e=charge('murmure');if(!e.son)return;lit=chaine(e.son,m,true);lit.src.start(0,hasard()*e.son.duration);}
  doux(lit.g.gain,gain,.7);if(m){doux(lit.f.frequency,Math.min(m.filtre,2400),.5);if(lit.pan)doux(lit.pan.pan,m.pan,.3);lit.muet=0;}
  else if((lit.muet=(lit.muet||0)+.15)>6){lit.coupe();lit=null;}
 }
 /** Un seul bruit à la fois, choisi parmi ce qui est à portée ; jamais deux fois le même auteur de suite. */
 function evenement(p,yaw,piece,force){
  const a=[];for(const s of sources){const [,,r,poids]=GESTES[s.geste],e=ecoute(s,p,yaw,piece,r);if(e&&e.niveau>.05&&s.id!==dernier)a.push({s,e,w:poids*(.35+e.niveau)});}
  if(!a.length){dernier='';attente=3+hasard()*3;return;}
  let t=hasard()*a.reduce((n,x)=>n+x.w,0),x=a[0];for(const y of a){x=y;if((t-=y.w)<=0)break;}
  const [noms,gain]=GESTES[x.s.geste],nom=noms[Math.min(noms.length-1,Math.floor(hasard()*noms.length))],b=charge(nom);
  if(!b.son){attente=b.rate?3:.4;if(b.rate)dernier=x.s.id;return;}
  const v=chaine(b.son,{...x.e,gain:gain*x.e.niveau*(x.s.force||1)*force*(.8+hasard()*.35)},false);v.nom=nom;voix.add(v);
  v.src.playbackRate&&(v.src.playbackRate.value=nom==='guitare'||nom==='enfants'||nom.startsWith('radio')?1:.95+hasard()*.1);
  v.src.onended=()=>{voix.delete(v);v.coupe();};v.src.start();dernier=x.s.id;joues++;
  // Le silence fait partie du lieu : quatre à onze secondes entre deux bruits, plus encore après un son long.
  attente=b.son.duration*.8+4+hasard()*7;
 }
 const regle=(v,tau)=>{if(cible!==v){cible=v;doux(maitre.gain,v,tau);}};
 function silence(tau=.08){regle(0,tau);actif=false;}
 return {
  planifier(etat){sources=sourcesDeVie(etat);foyers=foyersDeVoix(sources);},
  /** `retrait` : 1 = le refuge seul, .3 = quelqu'un parle, 0 = alerte ou scène. */
  update(dt,{active=false,player=null,yaw=0,piece='',retrait=1}={}){
   if(fini)return;if(!active||!player||ctx.state!=='running'||retrait<=0){if(actif)for(const v of [...voix]){voix.delete(v);v.src.onended=null;doux(v.g.gain,0,.05);try{v.src.stop(ctx.currentTime+.3);}catch{}}silence();return;}
   actif=true;regle(.8*retrait,.4);horloge+=dt;balaie-=dt;attente-=dt;if(balaie>0)return;balaie=.15;
   montagne(piece,player.elevation??0);murmure(player,yaw,piece,1);if(attente<=0&&!voix.size&&retrait>.5)evenement(player,yaw,piece,1);
  },
  mute:silence,
  /** Sortie dans la vallée : tout s'éteint et la mémoire est rendue ; les sons se rechargent au retour. */
  vider(){silence();for(const l of [lit,fond])if(l)setTimeout(()=>l.coupe(),400);lit=fond=null;for(const v of [...voix]){voix.delete(v);v.src.onended=null;v.coupe();}banque.clear();attente=2.5;},
  dispose(){if(fini)return;fini=true;lit?.coupe();fond?.coupe();lit=fond=null;fondSon=null;for(const v of voix){v.src.onended=null;v.coupe();}voix.clear();banque.clear();maitre.disconnect();},
  stats:()=>({voix:voix.size+(lit?1:0)+(fond?1:0),sons:[...banque.values()].filter(e=>e.son).length,octets:memoire(),pic,joues,sources:sources.length,foyers:foyers.length,dernier})
 };
}
