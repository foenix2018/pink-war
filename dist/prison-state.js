import {makeGardenNavigationRaster as makeHeightfieldNavigationRaster} from './m09-terrain-navigation.js';
import {segmentBox} from "./world-collision.js";
import {sweepGrapplePlayer} from './grapple-logic.js';
import {findPlayerMantle} from './player-mantle.js';
/** V68 campaign beat. Routing metadata stays version 1; layoutVersion tracks checkpoints. */
export const PRISON_KEY_PREFIX='pink-wars-prix-du-choix-';
export const PRISON_LAYOUT_VERSION=3;
export const COAST_DONE=7;
export const COAST_CHECKPOINTS=[
 {x:-8,y:-28,z:224},{x:-1,y:-26.4,z:209.8},{x:7,y:-19,z:198},
 {x:-2,y:-17.2,z:190},{x:-3,y:-8,z:174.8},{x:0,y:-6.2,z:162.6},
 {x:0,y:-4.4,z:159.9},{x:0,y:0,z:151}
];
export const COAST_OBJECTIVES=[
 {label:'Atteindre le premier rebord maritime',x:-1,y:-28,z:213.1,r:1.55,kind:'ledge',name:'Ledge_Coast_01',hint:'Approche la barre scellée dans la roche et accroche-toi.',action:'S’accrocher au premier rebord'},
 {label:'Escalader la paroi au grappin',x:6,y:-26.4,z:204.5,r:2.1,kind:'grapple',name:'Grapple_Coast_01',hint:'Repère d’ancrage : le grappin du bras gauche te hisse jusqu’au balcon.',action:'Grappin · ancrage côtier 1'},
 {label:'Traverser le vide au jetpack',x:5,y:-19,z:192,r:2.4,kind:'jetpack',name:'Jetpack_Coast_01',hint:'Oriente-toi vers le palier opposé. Double saut, maintiens le second appui et avance.',action:'Aligner la visée sur le palier'},
 {label:'Atteindre la corniche haute au grappin',x:-4,y:-17.2,z:179.1,r:1.9,kind:'grapple',name:'Grapple_Coast_02',hint:'Accroche le deuxième ancrage côtier, jusqu’à la corniche.',action:'Grappin · ancrage côtier 2'},
 {label:'Se hisser sur la corniche suivante',x:0,y:-8,z:165.1,r:1.5,kind:'ledge',name:'Ledge_Coast_02',hint:'Accroche tes mains au rebord avant de tirer ton corps au-dessus.',action:'S’accrocher au second rebord'},
 {label:'Franchir le dernier surplomb',x:0,y:-6.2,z:162.3,r:1.4,kind:'ledge',name:'Ledge_Coast_03',hint:'Dernière prise, puis la rampe rocheuse rejoint l’enceinte.',action:'S’accrocher au dernier rebord'},
 {label:'Rejoindre la frontière de Vesper',x:0,y:0,z:151,r:2.2,kind:'walk',hint:'Remonte la rampe jusqu’à la route de la prison.',action:'Entrer dans l’approche de la prison'},
];
export const COAST_STORIES=[
 ['GAB-1','Elle est tout en haut. Derrière la falaise, derrière l’enceinte.'],['CAR-14','Les détenus descendaient ici, avant. L’escalier a été détruit. Il reste les prises.'],
 ['CAR-14','Prise solide. Pas comme la dernière échelle que tu as « testée ».'],['GAB-1','Il y a du vide. Ne regarde pas. Enfin si, regarde où tu sautes.'],
 ['CAR-14','Tu as fait peur à une mouette. Mission discrète, on avait dit.'],['LYLU','Je vois l’enceinte. Gaby, tu ne dis plus rien ?'],
 ['GAB-1','Je compte les fenêtres. Il y en a trop.'],['LYLU','On y est. Plus un bruit.'],
];
export const coastObjective=s=>s.coast<COAST_DONE?COAST_OBJECTIVES[s.coast]:null;
export const APPROACH=[{label:'Atteindre la frontière de Vesper',x:0,z:130.3,y:0,hint:'Repère A : équipe le grappin pour franchir la première façade.',action:'Grappin · ancrage A',r:2.4},{label:'Escalader la façade haute',x:0,z:124.2,y:3.55,hint:'Repère B : grappin vers la toiture, puis gaine de maintenance.',action:'Grappin · ancrage B',r:2.1}];
export const approachObjective=s=>s.approach<2?APPROACH[s.approach]:null;
export const currentObjective=s=>coastObjective(s)||approachObjective(s)||OBJECTIVES[s.stage];
export const CELLS=Array.from({length:4},(_,i)=>['L','R'].map(side=>`Door_${side}0${i+1}`)).flat();
export const CAPTIVE='Door_R04',RELEASED=['Door_L01','Door_R02','Door_L04'];
export const PRISONER_PLAN=[
 {id:'civ_m05',door:'Door_L01',x:-5.3,z:-16,y:0,liberated:true},
 {id:'civ_f07',door:'Door_R02',x:5.3,z:-23,y:0,liberated:true},
 {id:'civ_m09',door:'Door_L04',x:-5.3,z:-37,y:0,liberated:true},
 {id:'civ_m05',door:'Door_R01',x:4.05,z:-15.7,y:0,liberated:false},
 {id:'civ_f07',door:'Door_L02',x:-4.05,z:-23.3,y:0,liberated:false},
 {id:'civ_m09',door:'Door_L03',x:-4.05,z:-29.6,y:0,liberated:false},
 {id:'civ_f07',door:'Door_R03',x:4.05,z:-29.4,y:0,liberated:false},
 {id:'civ_m05',door:'Upper_R03_fixed',x:4.05,z:-31,y:4.76,liberated:false},
];
export const ISOLATION=['Door_Isolation_L','Door_Isolation_R'],EXIT=['Door_Exit_L','Door_Exit_R'];
export const GATE_VENT='Door_Vent',GATE_SURVEILLANCE='Door_Surveillance',GATE_SERVICE='Door_Service';
export const GUARDS={
 5:[{x:-1.6,z:-14,y:0,form:'stalker'},{x:1.55,z:-22,y:0,form:'stalker'}],
 6:[{x:1.4,z:-32,y:0,form:'stalker'},{x:-1.55,z:-41.5,y:0,form:'stalker'}],
 8:[{x:-1.7,z:-25,y:0,form:'stalker'},{x:1.4,z:-31,y:0,form:'stalker'}],
};
export const CHECKPOINTS=[
 {x:0,z:121,y:8},{x:0,z:113.25,y:8},{x:0,z:103.5,y:8},
 {x:0,z:91.9,y:7.52},{x:0,z:65,y:-3},{x:0,z:5.25,y:0},
 {x:0,z:-25,y:0},{x:2.05,z:-39.55,y:0},{x:2.63,z:-37,y:0},
 {x:0,z:-49,y:0},{x:0,z:-65,y:0}
];
const O=(label,x,z,y,hint,action,r=2.2,opts={})=>({label,x,z,y,hint,action,r,...opts});
export const OBJECTIVES=[
 O('Infiltrer la toiture',0,113.1,8,'Éviter les secteurs de surveillance. Rejoindre la trappe.','Ouvrir la trappe de maintenance',1.8),
 O('Traverser la gaine',0,104.7,8,'Avancer accroupi jusqu’au poste de surveillance.','Sortir de la gaine',1.2,{crouch:true}),
 O('Désactiver la surveillance',-2.4,98,8,'Accéder au terminal sans être repéré.','Isoler le poste de surveillance',2),
 O('Descendre vers les égouts',0,65,-3,'Suivre la pente et rejoindre le collecteur.','Franchir le collecteur',3),
 O('Rétablir l’accès technique',2.5,13,0,'Traverser les égouts et remonter aux serveurs.','Ouvrir l’accès au bloc pénitentiaire',2.2),
 O('Atteindre le quartier de détention',0,-25,0,'Neutraliser les gardiens du hall. La mezzanine reste accessible.','Entrer dans le quartier sécurisé',3,{clear:true,detainees:true}),
 O('Libérer les détenus accessibles',2.05,-39.55,0,'Neutraliser les gardiens et ouvrir uniquement les cellules raccordées au terminal.','Libérer les détenus accessibles',2.2,{clear:true}),
 O('Retrouver GHJU',2.63,-37,0,'Retrouver GHJU et l’aider à débloquer le verrou intérieur.','Débloquer la cellule de GHJU',2),
 O('Évacuer et isoler les machines',2.4,-49,0,'Passe le sas avec GHJU et les détenus, puis tourne le volant : trois tours ferment la porte blindée.','Fermer la porte blindée',2.3,{evac:true}),
 O('Rejoindre le Shaheen',0,-62,0,'Le Shaheen approche du quai. Ouvrir la porte extérieure.','Ouvrir la sortie blindée',2.5),
 O('Extraction',0,-81,0,'Rejoindre le point d’arrimage du Shaheen.','Embarquer vers le refuge',2.5,{aircraft:true}),
];
export const STORIES=[
 [['GAB-1','Elle m’a ordonné de partir avec toi. J’ai obéi. Je n’aurais pas dû.'],['LYLU','Si tu étais restée, je ne saurais pas où elle est. On entre par le toit.']],
 [['CAR-14','C’est bas. Passe accroupi, on te suit.'],['LYLU','Attends. Vous entendez ?'],['CAR-14','Des coups. Sur la conduite. Ce n’est pas une machine : le rythme change.']],
 [['GAB-1','Une caméra par cellule. Coupe-les, et on saura laquelle est la sienne.']],
 [['GAB-1','R04. Isolement. Elle est vivante, LYLU.'],['LYLU','« Parole en cellule, quinze jours. » Ils sont punis quand ils parlent.'],['CAR-14','Alors ils frappent.']],
 [['CAR-14','Les conduites montent jusqu’aux cellules. Ils nous entendraient, si on répondait.']],
 [['LYLU','Tous ces gens.'],['GAB-1','Elle est au fond. Je reconnais sa façon de frapper : elle est toujours en avance.']],
 [['CAR-14','Le terminal commande le rez-de-chaussée. Une partie seulement.'],['LYLU','Ouvre tout.'],['CAR-14','Je vais ouvrir ce qui répond.']],
 [['CAR-14','Trois portes. Les autres verrous ont été soudés.'],['LYLU','Trois.'],['GHJU','LYLU. Arrête de compter et viens.']],
 [['GHJU','Tu es venu par la falaise ? Tu détestes le vide.'],['LYLU','Je déteste plus de choses que le vide, maintenant.'],['GHJU','Regarde le mur. Un trait par personne. Ils frappent, alors je les ai comptés.'],['CAR-14','Je garde les traits. Tous. Et ORDRE envoie des machines : au sas.']],
 [['GHJU','Ils frappent encore.'],['LYLU','La porte arrête les machines. Eux, on sait où ils sont. On n’a jamais su ça avant.']],
 [['GAB-1','Le Shaheen est là. GHJU, tu marches à côté de moi. Ce n’est pas négociable.']],
];
export function newPrisonState(){return {version:1,layoutVersion:PRISON_LAYOUT_VERSION,stage:0,approach:0,coast:0,opened:[],completed:false};}
export function normalizePrisonState(data){
 if(!data||data.version!==1)return newPrisonState();
 if(data.layoutVersion!==PRISON_LAYOUT_VERSION){
   // Previous V69 checkpoints beyond the frontier retain their actual route.
   // Incomplete V69 at the initial frontier discovers the new coast from below.
   // Earlier layouts cannot safely retain their positions. Completed never replays automatically.
   if(data.layoutVersion===2){const reached=data.completed||data.stage>0||data.approach>0;data={...data,layoutVersion:PRISON_LAYOUT_VERSION,coast:reached?COAST_DONE:0};}
   else data={...data,layoutVersion:PRISON_LAYOUT_VERSION,stage:data.completed?10:0,approach:data.completed?2:0,coast:data.completed?COAST_DONE:0,opened:[]};
 }
 if(!Number.isInteger(data.stage)||data.stage<0||data.stage>=OBJECTIVES.length)data={...data,stage:data.completed?10:0};
 const opened=[...(data.stage>=1?[GATE_VENT]:[]),...(data.stage>=3?[GATE_SURVEILLANCE]:[]),...(data.stage>=5?[GATE_SERVICE]:[]),...(data.stage>=7?RELEASED:[]),...(data.stage>=8?[CAPTIVE]:[]),...(data.stage===8?ISOLATION:[]),...(data.stage>=10?EXIT:[])];
 const approach=data.stage>0||data.completed?2:Math.max(0,Math.min(2,Number.isInteger(data.approach)?data.approach:0));const coast=approach>0||data.stage>0||data.completed?COAST_DONE:Math.max(0,Math.min(COAST_DONE,Number.isInteger(data.coast)?data.coast:0));return {...data,coast,approach,opened,completed:data.completed===true&&data.stage===10};
}
export function objectiveAt(state,remaining,pos,context={}){
 if(state.completed)return null;
 const point=currentObjective(state),y=pos.elevation??pos.y;
 if(!point||!Number.isFinite(y)||Math.abs(y-point.y)>1.1||Math.hypot(pos.x-point.x,pos.z-point.z)>point.r)return null;
 if(point.clear&&remaining>0||point.detainees&&!context.detaineesReady||point.crouch&&!pos.crouched||point.evac&&!context.evacReady||point.aircraft&&!context.aircraftReady||context.doorsMoving)return null;
 return point.action;
}
export function advancePrisonState(state,remaining,pos,context={}){
 if(state.coast<COAST_DONE||state.approach<2||!objectiveAt(state,remaining,pos,context))return state;
 if(state.stage===10)return {...state,completed:true};
 return normalizePrisonState({...state,stage:state.stage+1});
}
export function readPrisonProgress(storage,hero,{resume=true}={}){
 if(!resume)return newPrisonState();
 try{return normalizePrisonState(JSON.parse(storage?.getItem(PRISON_KEY_PREFIX+hero)||'null'));}catch{return newPrisonState();}
}
export function savePrisonProgress(storage,hero,state){
 try{const key=PRISON_KEY_PREFIX+hero,prior=JSON.parse(storage?.getItem(key)||'null')||{};storage?.setItem(key,JSON.stringify({...prior,...state,version:1,layoutVersion:PRISON_LAYOUT_VERSION,started:true,returnCharacter:hero}));return true;}catch{return false;}
}
const validBox=b=>['x','z','hx','hz','y','height'].every(n=>Number.isFinite(b[n]));
export function prisonColliders(data,opened=[]){
 if(!Array.isArray(data?.static)||!Array.isArray(data?.doors)||!data.static.every(validBox)||!data.doors.every(validBox))throw Error('Collisions Blender invalides');
 if(![...CELLS,...EXIT,...ISOLATION,GATE_VENT,GATE_SURVEILLANCE,GATE_SERVICE].every(n=>data.doors.some(d=>d.name===n)))throw Error('Portes Blender incomplètes');
 return [...data.static.filter(b=>!b.walkable),...data.doors.filter(d=>!opened.includes(d.name))].map(b=>{
  // The exporter gives conservative ceiling AABBs for ramps. Preserve each
  // actual inclined underside without filling the whole descending corridor.
  const ramp=(data.surfaces||[]).find(s=>b.name===s.name+'_ceiling'&&Number.isFinite(s.y0)&&s.y0!==s.y1);
  if(ramp){const slope=(ramp.y1-ramp.y0)/(ramp.to-ramp.from),y=ramp.y0+(b.z-ramp.from)*slope+ramp.ceiling;b={...b,y,height:.18,slope};}
  return {...b,kind:b.kind||'wall',surface:b.surface||'metal',...(b.name?.startsWith('Door_')?{passageDoor:true}:{})};
 });
}
// All floors, stairs and slopes come from the Blender scene metric collision manifest.
// Explicit y cap prevents the upper gangway from becoming the floor beneath a lower actor.
export function createPrisonTraversal(data){
 const raw=data.surfaces||data.walkSurfaces;
 if(!Array.isArray(raw)||!raw.length)throw Error('Surfaces Blender manquantes');
 const floor=(s,x,z)=>{
  if(s.slope||Number.isFinite(s.y0)&&Number.isFinite(s.y1)){
   const a=s.axis==='x'?x:z,from=s.from??(s.axis==='x'?s.x1:s.z1),to=s.to??(s.axis==='x'?s.x2:s.z2),f=Math.max(0,Math.min(1,(a-from)/(to-from)));
   return s.y0+(s.y1-s.y0)*f;
  }
  return s.height??s.y;
 };
 const rect=s=>({x1:s.x1??s.x-s.hx,x2:s.x2??s.x+s.hx,z1:s.z1??s.z-s.hz,z2:s.z2??s.z+s.hz});
 const surfaces=(x,z)=>{const a=[];for(const s of raw){const r=rect(s);if(x>=r.x1-.025&&x<=r.x2+.025&&z>=r.z1-.025&&z<=r.z2+.025){const h=floor(s,x,z);if(Number.isFinite(h))a.push({id:s.name||s.id||'prison',height:h,surface:s.surface||'metal'});}}return a;};
 const height=(x,z,t=0,max=Infinity)=>surfaces(x,z).reduce((a,s)=>s.height<=max+.011?Math.max(a,s.height):a,-65);
 const canWalk=(x,z,r=0,entity)=>{const here=entity?.elevation??height(x,z);if(data.coastCheckpoints&&z>=151.9&&z<=230&&Math.abs(x)<20)return true;return surfaces(x,z).some(s=>s.height<=here+.64&&s.height>=here-6.0);};
 const navigationHeight=(x,z)=>height(x,z,0,.4);
 return {routes:[],lifts:[],bounds:{min:-86,max:231,minX:-20,maxX:20,minZ:-85,maxZ:230},navigation:{edge:-86,size:121,surface:navigationHeight,rasterizeSolid:makeHeightfieldNavigationRaster(navigationHeight)},height,surfaces,canWalk,maxMoveStep:.055,traceGround:()=>null,routeForSurface:()=>null};
}
export function rescueSuitChoice({originalHero='ghju',captureSuit,ghjuSuit,lyluSuit,lyluHasProfile=false}={}){
 const valid=n=>Number.isInteger(Number(n))&&Number(n)>=1&&Number(n)<=6?Number(n):null;
 const captured=valid(captureSuit)||valid(ghjuSuit)||4;
 const rescuer=originalHero==='lylu'&&valid(captureSuit)?valid(captureSuit):lyluHasProfile?(valid(lyluSuit)||4):Math.min(4,captured);
 return {captured,rescuer:Math.max(4,rescuer)};
}

// Arcade visibility gate only: bounded cone, matching vertical level and a line-of-sight flag
// from the game's own authored collision boxes. No real-world sensor modelling.
export function scanExposure(scan,player,blocked=false){
 if(blocked)return 0;
 const py=(player.elevation??player.y)+(player.crouched?.78:1.55),dx=player.x-scan.x,dz=player.z-scan.z,d=Math.hypot(dx,dz);
 if(d>scan.range||Math.abs(py-scan.y)>4.4||d<.01)return 0;
 const bearing=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(bearing-scan.heading),Math.cos(bearing-scan.heading));
 return Math.abs(delta)<=scan.halfAngle?(player.crouched?.43:1)*(1-.32*d/scan.range):0;
}

export function prisonGrappleAim(game,anchor){
 const b=game.obstacles.find(o=>o.name===anchor.name);if(!b)return null;
 const p=game.player,[x,y]=anchor.anchor,z=b.z+b.hz-.002;
 return {direction:{x:x-p.x,y:y-(p.elevation+(p.crouched?.95:1.45)),z:z-p.z}};
}
export function createPrisonMantle(game,anchor){
 const p=game.player,b=game.grappleCollider,targetY=Math.max(anchor.anchor[1]+.65,(b?.y??0)+(b?.height??0)+.16,anchor.land[1]+.24);
 game.releaseGrapple({reason:'prison-ledge'});p.grounded=false;p.verticalSpeed=0;game.planarVelocity.x=game.planarVelocity.z=0;
 return {phase:0,targets:[{x:p.x,y:targetY,z:p.z},{x:anchor.land[0],y:targetY,z:anchor.land[2]},{x:anchor.land[0],y:anchor.land[1],z:anchor.land[2]}],blocked:0};
}
export function advancePrisonMantle(game,m,dt){
 const p=game.player,target=m.targets[m.phase],dx=target.x-p.x,dy=target.y-p.elevation,dz=target.z-p.z,d=Math.hypot(dx,dy,dz);
 if(d<.045){
  if(m.phase<2){m.phase++;return 'moving';}
  const surface=game.traversal.height(p.x,p.z,game.time,target.y+.25);if(Math.abs(surface-target.y)>.16)return 'blocked';
  p.elevation=surface;p.grounded=true;p.verticalSpeed=0;p.airJumps=0;game.planarVelocity.x=game.planarVelocity.z=0;return 'landed';
 }
 const n=Math.min(d,(m.phase===2?3.5:4.2)*dt)/d,res=sweepGrapplePlayer(game,{x:dx*n,y:dy*n,z:dz*n});p.grounded=false;p.verticalSpeed=0;
 if(res.blocked){m.blocked+=dt;if(m.blocked>.65)return 'blocked';}else m.blocked=0;
 return 'moving';
}

// Context recovery preserves all campaign identity, loadout and route parameters.
export function prisonResumeURL(href){const u=new URL(href,'https://pink-war.vercel.app/');u.searchParams.set('quality','low');u.searchParams.set('renderer','webgl');u.searchParams.set('resume','1');return u.href;}

// The coastline mode uses the shared non-legacy mantle (Chapter 13 globally stays legacy).
export function beginCoastLedge(game,ledge){
 const p=game.player,[x,,z]=ledge.hand??ledge.anchor,dx=x-p.x,dz=z-p.z;
 const m=findPlayerMantle(game,p,dx,dz,{legacy:false});
 if(!m||m.vault||m.support.name!==ledge.name)return null;
 p.mantle=m;p.mantleBlocked=0;game.event?.('mantle',{vault:false});return m;
}
// Hold the native hand-plant at its contact pose briefly before the existing traction resumes.
export function holdCoastLedge(m,dt){
 if(!m||m.coastHeld||m.progress<.38)return false;
 m.coastHold??=.42;const hold=Math.min(Math.max(0,dt),m.coastHold);m.elapsed=Math.max(0,m.elapsed-hold);m.coastHold-=hold;if(m.coastHold<=.001)m.coastHeld=true;return true;
}
export function coastJetpackLanded(game,gap,used){
 if(!used||!game.player.grounded)return false;const p=game.player,[x,y,z]=gap.land;
 const expected=game.traversal.surfaces(x,z).filter(s=>Math.abs(s.height-y)<.12).map(s=>s.id);
 return Math.abs(p.elevation-y)<.22&&game.traversal.surfaces(p.x,p.z).some(s=>expected.includes(s.id)&&Math.abs(s.height-y)<.22);
}
export function coastFall(p){return Number.isFinite(p.elevation)&&p.elevation<-33.3;}
export function coastCheckpoint(state){return COAST_CHECKPOINTS[state.coast]??COAST_CHECKPOINTS[COAST_DONE];}

// Camera clearance is a true padded segment in all three axes, including
// ceiling/floor geometry omitted by the legacy shoulder-only horizontal pad.
export function prisonCameraFraction(start,end,boxes,pad=.19){
 let f=1;const minX=Math.min(start.x,end.x),maxX=Math.max(start.x,end.x),minZ=Math.min(start.z,end.z),maxZ=Math.max(start.z,end.z),minY=Math.min(start.y,end.y),maxY=Math.max(start.y,end.y);
 for(const b of boxes||[]){
  if(!b||b.noCollision||b.trigger||!Number.isFinite(b.hx+b.hz+b.height))continue;
  const yaw=b.collisionYaw??b.surfaceYaw??0,rx=(yaw?b.hx+b.hz:b.hx)+pad,rz=(yaw?b.hx+b.hz:b.hz)+pad,ry=Math.abs(b.slope||0)*b.hz;
  if(b.x+rx<minX||b.x-rx>maxX||b.z+rz<minZ||b.z-rz>maxZ||(b.y??0)+b.height+pad+ry<minY||(b.y??0)-pad-ry>maxY)continue;
  const shape={...b,hx:b.hx+pad,hz:b.hz+pad,y:(b.y??0)-pad,height:b.height+2*pad};
  const t=segmentBox(start,end,shape);if(t===null)continue;
  if(t===0&&segmentBox(start,end,b)===null&&!pointInBox(end,shape))continue;
  f=Math.min(f,Math.max(0,t-.025));
 }return f;
}
function pointInBox(p,b){return segmentBox(p,p,b)!==null;}
export function prisonLadders(data){return data.ladders||[
 {name:'Ladder_A',x:0,z:128.4,base:[0,0,129],climbZ:128.78,top:[0,3.55,126.1]},
 {name:'Ladder_B',x:0,z:122.55,base:[0,3.55,123.4],climbZ:122.93,top:[0,8,120.9]}
];}
export function nearbyPrisonLadder(data,p){
 if(!p.grounded)return null;
 for(const [index,l] of prisonLadders(data).entries()){
  for(const [side,q] of [['up',l.base],['down',l.top]])if(Math.abs(p.elevation-q[1])<.24&&Math.hypot(p.x-q[0],p.z-q[2])<1.6)return {l,index,side};
 }return null;
}
export function beginPrisonLadder(game,near){
 if(!near||!game.player.grounded||game.player.mantle||game.grapple.phase!=='idle')return null;
 const {l,index,side}=near,p=game.player,[x,y,z]=l.top,[bx,by,bz]=l.base,h=y+.19;
 const up=[{x:bx,y:by,z:l.climbZ},{x:bx,y:h,z:l.climbZ},{x,y:h,z},{x,y,z}];
 const down=[{x,y:h,z},{x:bx,y:h,z:l.climbZ},{x:bx,y:by,z:l.climbZ},{x:bx,y:by,z:bz}];
 game.planarVelocity.x=game.planarVelocity.z=0;p.verticalSpeed=0;p.jumpImpulseX=p.jumpImpulseZ=0;p.grounded=false;p.crouched=false;
 return {l,index,side,phase:0,targets:side==='up'?up:down,blocked:0,elapsed:0};
}
export function stepPrisonLadder(game,m,dt){
 const p=game.player,t=m.targets[m.phase],dx=t.x-p.x,dy=t.y-p.elevation,dz=t.z-p.z,d=Math.hypot(dx,dy,dz);
 p.grounded=false;p.verticalSpeed=0;p.jumpImpulseX=p.jumpImpulseZ=0;game.planarVelocity.x=game.planarVelocity.z=0;
 if(d<.025){if(++m.phase<m.targets.length)return 'moving';p.grounded=true;p.elevation=t.y;p.verticalSpeed=0;return 'landed';}
 const k=Math.min(d,dt*(Math.abs(dy)>.02?1.28:1.55))/d,r=sweepGrapplePlayer(game,{x:dx*k,y:dy*k,z:dz*k});m.elapsed+=dt;
 if(r.blocked){m.blocked+=dt;if(m.blocked>.65)return 'blocked';}else m.blocked=0;
 return 'moving';
}

// The physical landing is authoritative: a player may use free climbing,
// jetpack or a suitable native grapple instead of the suggested route.
export function coastMilestone(game,stage){
 const p=game.player;if(!p.grounded||stage>=COAST_DONE)return stage;
 const surfaces=game.traversal.surfaces(p.x,p.z);
 let attained=stage;
 for(let i=stage+1;i<=COAST_DONE;i++){
  const cp=COAST_CHECKPOINTS[i],expected=game.traversal.surfaces(cp.x,cp.z).filter(s=>Math.abs(s.height-cp.y)<.12).map(s=>s.id);
  if(Math.abs(p.elevation-cp.y)<.18&&surfaces.some(s=>expected.includes(s.id)&&Math.abs(s.height-p.elevation)<.16)){
   if(i===COAST_DONE&&(p.z>152.1||Math.abs(p.x)>4))continue;
   attained=i;
  }
 }return attained;
}
