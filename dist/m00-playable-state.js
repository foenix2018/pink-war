// Isolated playable slice of the existing AEGIS dossier. No progression, armour,
// nano resources or campaign checkpoint is written here.
export const HEROES=Object.freeze({
 ghju:Object.freeze({name:'GHJU',item:'Radio',eye:1.35,accent:'#ff8fc2'}),
 lylu:Object.freeze({name:'LYLU',item:'Lampe',eye:1.39,accent:'#7acfff'})
});
export const heroOf=id=>id==='lylu'?'lylu':'ghju';
export const KEY=id=>'pink-wars-prequel-playable-v1-'+heroOf(id);
const p=(x,z,yaw=0)=>Object.freeze({x,z,yaw,pitch:0});
const target=(x,z,r=1.6)=>Object.freeze({x,z,r});
const stages=[
 {id:'vesper',space:'city',shot:1,clock:'16 NOVEMBRE 2189 · AVANT LA GARDE',name:'Vesper avant la Chute',
  intro:'Vesper vit encore. Les navettes, les services et les hôpitaux répondent à ORDRE.',
  objective:'Rejoins la borne d’information civile.',action:'Rejoindre la garde AEGIS 07',spawn:p(.6,14),target:target(-2.2,-37.9,1.35)},
 {id:'veille',space:'caserne',clock:'NUIT DU 16 AU 17 NOVEMBRE · AEGIS 07',name:'La garde',
  intro:'GHJU et LYLU sont hébergés à la caserne. Leurs parents, chercheurs aux Tilleuls, doivent venir les reprendre à cinq heures.',
  objective:'Prépare ton équipement de secours.',action:'Prendre l’équipement',spawn:p(2.4,4.0),
  target:target(-3.95,-.43),roleTargets:{ghju:target(-3.95,-.43),lylu:target(2.4,-4.3)}},
 {id:'canal',space:'caserne',clock:'17 NOVEMBRE 2189 · 03 H 17',name:'Rien à signaler',
  intro:'17 novembre, 03 h 17. Une mise à jour est installée dans les centres de calcul. « Rien à signaler. »',
  objective:'Rejoins le poste radio et écoute le canal 07.',action:'Écouter le canal 07',spawn:p(-3.95,-.43),
  target:target(-3.95,-.43,1.25)},
 {id:'coupure',space:'caserne',clock:'17 NOVEMBRE 2189 · 03 H 40',name:'La coupure',
  intro:'03 h 31 : des véhicules changent d’itinéraire sans instruction. Neuf minutes plus tard, la Ligne 9 et le quartier perdent leur alimentation. La caserne passe sur batteries. Les Tilleuls ne répondent plus.',
  objective:'Rejoins l’accès à la remise 07.',action:'Suivre l’équipe de Varenne',spawn:p(-3.95,-.43),target:target(-4.43,-4.82,1.25),blackout:true},
 {id:'repli',space:'city',shot:3,clock:'17 NOVEMBRE 2189 · 04 H 05',name:'On sort quand même',
  intro:'Ferrand : « On sort quand même. Radios sur le 07, on ramène tout le monde. » L’équipe de Varenne part remettre en service les pompes des Halles-Basses.',
  objective:'Rejoins la halte de secours sur le boulevard.',action:'Confirmer le premier point de repli',spawn:p(.7,-40.2),target:target(10.65,-56.42,1.28),blackout:true},
 {id:'evac',space:'city',shot:3,clock:'17 NOVEMBRE 2189 · 04 H 12',name:'L’évacuation',
  intro:'L’ambulance 07 part vers les plateformes hautes. Les équipes se fient maintenant aux appels et aux plans papier.',
  objective:'Rejoins la seconde halte.',action:'Vérifier la liaison',spawn:p(10.65,-56.42),target:target(10.65,-61.37,1.25),blackout:true},
 {id:'veille4',space:'city',shot:3,clock:'17 NOVEMBRE 2189 · 04 H 47',name:'La liaison perdue',
  intro:'À 04 h 47, la radio perd le contact avec l’équipe des pompes. Aux Tilleuls, les accès sont isolés et les transmissions de la famille cessent.',
  objective:'Gagne le point d’observation du complexe médical, sans pénétrer dans le bâtiment.',action:'Écouter la dernière transmission disponible',spawn:p(10.65,-61.37),target:target(-10.0,-102.3,1.4),blackout:true},
];
export const STAGES=Object.freeze(stages.map(Object.freeze));
export const stageAt=index=>STAGES[Math.max(0,Math.min(STAGES.length-1,Number(index)|0))];
export function stageTarget(index,hero){const s=stageAt(index);return s.roleTargets?.[heroOf(hero)]??s.target;}
export function stageCopy(index,hero){const s=stageAt(index),h=heroOf(hero);if(s.id==='veille')return {...s,objective:h==='lylu'?'Prépare les lampes près des casiers VEILLE.':'Prépare la radio au poste du canal 07.',action:h==='lylu'?'Prendre les lampes':'Prendre la radio'};
 return s;
}
export function readyToAct(index,hero,player){
 const t=stageTarget(index,hero);
 return !player?.finished&&Number.isFinite(player?.x)&&Number.isFinite(player?.z)&&Math.hypot(player.x-t.x,player.z-t.z)<=t.r;
}
export function createState(hero,index=0){
 const h=heroOf(hero),stage=Math.max(0,Math.min(STAGES.length-1,Number(index)|0));
 return {hero:h,stage,player:{...stageAt(stage).spawn,hp:100,shield:0,elevation:0,grounded:true,crouched:false},equipment:stage>=2,using:false,finished:false};
}
export function advance(state){
 if(!state||state.finished||!readyToAct(state.stage,state.hero,state.player))return false;
 if(state.stage===STAGES.length-1){state.finished=true;return true;}
 const prev=stageAt(state.stage), next=stageAt(++state.stage);
 if(next.space!==prev.space)Object.assign(state.player,next.spawn);
 if(state.stage>=2)state.equipment=true;
 return true;
}
export function encodeCheckpoint(state){
 return JSON.stringify({version:1,hero:heroOf(state.hero),stage:state.stage,finished:!!state.finished});
}
export function readCheckpoint(storage,hero){
 try{const a=JSON.parse(storage?.getItem(KEY(hero))||'null');if(a?.version===1&&a.hero===heroOf(hero)&&Number.isInteger(a.stage)&&a.stage>=0&&a.stage<STAGES.length&&!a.finished)return a.stage;}catch{}
 return 0;
}
export function saveCheckpoint(storage,state){try{storage?.setItem(KEY(state.hero),encodeCheckpoint(state));}catch{}}
export function restartCheckpoint(state){
 const saved=createState(state.hero,state.stage);Object.assign(state,saved);return state;
}
