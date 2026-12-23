// Escouade d'ORDRE : la tête commune des soldats et des robots, pour tous les niveaux qui utilisent ArenaGame.
// Les modules existants décident du couvert voisin, du recul et du geste propre à chaque modèle. Celui-ci ajoute ce qui
// manquait pour que le groupe paraisse réfléchir :
//  - un contact partagé avec un délai de transmission (rien n'est lu dans la position réelle d'un joueur caché) ;
//  - une carte des angles morts : quelles cases le joueur voit-il depuis l'endroit où on l'a repéré ;
//  - des rôles (appui, débordement, garde, fouille, repli) et des trajets qui passent par les angles morts ;
//  - un tir de couverture sur le dernier endroit vu, une grenade contre un joueur retranché ;
//  - une fouille répartie quand le contact est perdu, au lieu de courir tous au même point ;
//  - la mémoire des endroits où des équipiers sont tombés (on n'y repasse pas un par un).
// Tout calcul long est découpé : au plus `budget` sondes par pas de simulation.
import {solidCollider,footprintContains} from './world-collision.js';

// Sol réel sous un point, à une marche près de l'étage demandé. Certains niveaux (19) déclarent leurs dalles à part du terrain.
export function floorNear(game,x,z,y,step){
 let best=NaN;
 for(const f of game.traversal?.surfaces?.(x,z,game.time??0)||[]){const h=f?.height;if(Number.isFinite(h)&&Math.abs(h-y)<=step&&!(h<=best))best=h;}
 if(Number.isFinite(best))return best;
 const h=game.surfaceHeight?.(x,z,game.time,y+step);return Number.isFinite(h)?h:y;
}
export const SQUAD_MIND=Object.freeze({
 budget:110,window:72,maxCost:78,reach:40,floorGap:.75,radio:17,radioDelay:.75,
 flankAfter:1.5,roleHold:5.5,campAfter:4.5,suppress:[.35,2.7],searchAfter:2.7,searchFor:22,
 grenade:Object.freeze({min:7.5,max:23,camp:4.5,every:11,windup:.75,radius:4.6,damage:46,contact:1.4,fuse:1.35}),
 dodge:Object.freeze({aim:.30,every:3.6,step:2.5})
});
// Distance de combat recherchée par modèle (m) et goût pour le débordement (petit = volontaire).
const RANGE=Object.freeze({trooper:[9,19],stalker:[7,16],synth:[9,20],seer:[13,25],listener:[10,21],scuttler:[3,8]});
const FLANK_TASTE=Object.freeze({scuttler:0,stalker:1,trooper:2,synth:3,listener:4});
const SEARCHERS=new Set(['trooper','stalker','synth','seer','listener','scuttler','brute','bulwark']);
const SUPPRESSORS=new Set(['trooper','stalker','synth','listener']);
const DODGERS=new Set(['stalker','seer','scuttler','trooper']);
export const SQUAD_BARKS=Object.freeze({
 contact:['Contact ! Ouvrez le feu !','Je l’ai en visuel !','Hostile repéré !'],
 flank:['Je déborde, couvrez-moi !','Je prends le flanc !','Je contourne !'],
 suppress:['Feu de couverture !','Clouez-le sur place !','Ne le laissez pas sortir !'],
 grenade:['Grenade !','Je le déloge : grenade !'],
 lost:['Plus de visuel. On fouille.','Il a bougé. Vérifiez les angles.','Contact perdu, on se répartit.'],
 heard:['Vous avez entendu ?','Bruit suspect, je vérifie.'],
 down:['Homme à terre !','On a perdu un homme !'],
 retreat:['Repli, je décroche !','Je suis touché, couvrez-moi !'],
 clear:['Secteur vide. On reprend les postes.','Rien ici. Restez vigilants.']
});

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const human=e=>e.form==='trooper';
const own=e=>e.boss||e.cerbere||e.cerbere01||e.n08||typeof e.stepCustom==='function'||e.defenceTurret||e.arrivalPending||e.squadMind===false;
const member=e=>e.hp>0&&SEARCHERS.has(e.form)&&!own(e);
const TILE=16,CLEAR=[.58,.90,1.06];
const clearance=r=>r<=.5?0:r<=.82?1:2;

export function createSquadMind(){
 let tiles=new Map(),danger=new Map(),dangerKey='',tilesFor=null,tilesLength=0,tilesAt=-99;
 let contact=null,deaths=[],known=new Map(),jobs=[],running=null,roles=new Map(),pockets=null,last=-1;
 let engagedSince=null,anchor=null,nextRoles=0,nextPockets=0,nextBark=0,grenadeAt=-99,lostSaid=false,wave=0,lastTold=-99;
 const stats={plans:0,routes:0,failed:0,flanks:0,suppress:0,grenades:0,searches:0,dodges:0,retreats:0,sondes:0,maxStep:0};
 const N=SQUAD_MIND.window,cost=new Float32Array(N*N),from=new Int32Array(N*N),closed=new Uint8Array(N*N);
 const heapKey=new Float32Array(N*N*4),heapCell=new Int32Array(N*N*4);let heapSize=0,spent=0;

 function reset(){
  tiles.clear();danger.clear();dangerKey='';contact=null;deaths=[];known.clear();jobs=[];running=null;roles.clear();pockets=null;last=-1;
  engagedSince=null;anchor=null;nextRoles=0;nextPockets=0;nextBark=0;grenadeAt=-99;lostSaid=false;wave=0;lastTold=-99;
 }
 // ---- terrain -----------------------------------------------------------------------------------------------------
 function tileOf(map,x,z,make){const k=((Math.floor(x/TILE)+512)<<11)|(Math.floor(z/TILE)+512);let t=map.get(k);if(!t){t=make();map.set(k,t);}return t;}
 const slot=(x,z)=>(((z%TILE)+TILE)%TILE)*TILE+(((x%TILE)+TILE)%TILE);
 function ground(game,x,z,floor){
  const t=tileOf(tiles,x,z,()=>({walk:new Uint8Array(TILE*TILE),h:new Float32Array(TILE*TILE)})),i=slot(x,z);
  if(!t.walk[i]){spent++;stats.sondes++;t.walk[i]=probeCell(game,x,z,floor,t,i);}
  return t;
 }
 // 1 : passage large · 2 : robot moyen · 3 : soldat seulement · 9 : plein
 function probeCell(game,x,z,floor,t,i){
  const b=game.player?.worldBounds??game.traversal?.bounds,lim=98;
  if(x<(b?.minX??b?.min??-lim)+.6||x>(b?.maxX??b?.max??lim)-.6||z<(b?.minZ??b?.min??-lim)+.6||z>(b?.maxZ??b?.max??lim)-.6)return 9;
  if(game.traversal?.canWalk&&game.traversal.canWalk(x,z,.5)===false||game.squadGround?.(x,z,.5)===false)return 9;
  const h=floorNear(game,x,z,floor,1.1);
  if(!Number.isFinite(h)||h<floor-6||h<-40)return 9;
  t.h[i]=h;
  const pt={x,z},near=game.combatObstacleCandidates(pt,pt,CLEAR[2]);let level=0;
  for(const o of near){
   if(!solidCollider(o)||o.walkableSurface||o.passageDoor||o.verticalOnly||o.shotOnly)continue;
   const y=o.y||0;if(y>h+1.75||y+o.height<h+.36)continue;
   if(!footprintContains(o,x,z,CLEAR[2]))continue;
   if(footprintContains(o,x,z,CLEAR[0]))return 9;
   level=Math.max(level,footprintContains(o,x,z,CLEAR[1])?2:1);
  }
  return level+1;
 }
 const passable=(code,size)=>code!==9&&code<=3-size;
 // ---- angles morts --------------------------------------------------------------------------------------------------
 // 0 : le joueur ne voit pas la case · 1 : muret (on y disparaît accroupi) · 2 : à découvert
 function exposure(game,x,z,h,view=null){
  const seenFrom=view?.contact||contact,t=tileOf(view?.danger||danger,x,z,()=>new Uint8Array(TILE*TILE)),i=slot(x,z);
  if(!t[i]){
   const eye={x:seenFrom.x,y:seenFrom.eye,z:seenFrom.z};spent++;stats.sondes++;
   if(game.blockedByShot(eye,{x,y:h+1.45,z}))t[i]=1;
   else{spent++;stats.sondes++;t[i]=game.blockedByShot(eye,{x,y:h+.92,z})?2:3;}
  }
  return t[i]-1;
 }
 function syncDanger(){
  const k=contact?Math.round(contact.x/1.6)+','+Math.round(contact.z/1.6)+','+Math.round(contact.y):'';
  if(k!==dangerKey){dangerKey=k;danger=new Map();}
 }
 // ---- file de priorité ------------------------------------------------------------------------------------------------
 function push(k,c){
  let i=heapSize++;if(i>=heapKey.length){heapSize--;return;}
  while(i>0){const p=(i-1)>>1;if(heapKey[p]<=k)break;heapKey[i]=heapKey[p];heapCell[i]=heapCell[p];i=p;}
  heapKey[i]=k;heapCell[i]=c;
 }
 function pop(){
  const c=heapCell[0],k=heapKey[--heapSize],l=heapCell[heapSize];let i=0;
  for(;;){let n=i*2+1;if(n>=heapSize)break;if(n+1<heapSize&&heapKey[n+1]<heapKey[n])n++;if(heapKey[n]>=k)break;heapKey[i]=heapKey[n];heapCell[i]=heapCell[n];i=n;}
  heapKey[i]=k;heapCell[i]=l;return c;
 }
 // ---- recherche de trajet : la case la mieux notée, atteinte par le chemin le moins exposé -----------------------------
 function* search(game,e,role,target){
  const size=clearance(e.radius||.65),floor=e.elevation||0,view={contact:{...contact},danger},threat=view.contact,aim=target||threat;
  const ox=Math.round((e.x+aim.x)/2)-N/2,oz=Math.round((e.z+aim.z)/2)-N/2,sx=Math.round(e.x),sz=Math.round(e.z);
  if(sx<=ox||sz<=oz||sx>=ox+N-1||sz>=oz+N-1)return null;
  const [lo,hi]=RANGE[e.form]||[6,18],mates=[...roles.values()].filter(r=>r.e!==e&&r.goal).map(r=>r.goal);
  const axis=supportAxis(e,threat);
  cost.fill(Infinity);closed.fill(0);heapSize=0;
  const start=(sz-oz)*N+(sx-ox);cost[start]=0;from[start]=-1;push(0,start);
  let best=null,bestScore=-Infinity;const weight=WARY[role],slope=SLOPE[role];
  while(heapSize){
   const c=pop();if(closed[c])continue;closed[c]=1;
   const cx=ox+c%N,cz=oz+((c/N)|0),d=cost[c];if(d>SQUAD_MIND.maxCost)break;
   const t=ground(game,cx,cz,floor),i=slot(cx,cz),h=t.h[i];
   if(c!==start||passable(t.walk[i],size)){
    const s=note(game,e,role,target,{x:cx,z:cz,h,lo,hi,mates,axis,size,threat,view})-d*slope;
    if(s>bestScore){bestScore=s;best=c;}
   }
   // Aucune case plus lointaine ne peut rattraper la meilleure : on arrête.
   if(best!==null&&CEILING[role]-d*slope<bestScore)break;
   for(let q=0;q<8;q++){
    const nx=cx+DX[q],nz=cz+DZ[q];if(nx<=ox||nz<=oz||nx>=ox+N-1||nz>=oz+N-1)continue;
    const n=(nz-oz)*N+(nx-ox);if(closed[n])continue;
    const g=ground(game,nx,nz,floor),j=slot(nx,nz);if(!passable(g.walk[j],size)||Math.abs(g.h[j]-(c===start?floor:h))>.55)continue;
    if(q>3){const a=ground(game,cx,nz,floor),b=ground(game,nx,cz,floor);if(!passable(a.walk[slot(cx,nz)],size)||!passable(b.walk[slot(nx,cz)],size))continue;}
    let w=q>3?1.414:1;const near=Math.hypot(nx-threat.x,nz-threat.z);
    if(near<34){const x=exposure(game,nx,nz,g.h[j],view);w*=1+(x===2?.9:x*.35)*weight;if(near<4.5&&role!=='fouille')w+=6;}
    for(const p of deaths)if(Math.abs(p.x-nx)<2.6&&Math.abs(p.z-nz)<2.6)w+=3.5;
    if(d+w<cost[n]){cost[n]=d+w;from[n]=c;push(d+w,n);}
   }
   if(spent>=SQUAD_MIND.budget){yield;if(!contact||role!=='fouille'&&dist(contact,threat)>7)return null;}
  }
  if(best===null||bestScore<FLOOR[role])return null;
  const cells=[];for(let c=best;c>=0&&cells.length<200;c=from[c])cells.push(c);
  cells.reverse();
  const pts=cells.map(c=>{const x=ox+c%N,z=oz+((c/N)|0),t=ground(game,x,z,floor),i=slot(x,z);return {x,z,h:t.h[i],exp:exposure(game,x,z,t.h[i],view)};});
  const goal=pts[pts.length-1];
  // Le repli de tir : la case cachée la plus proche du poste, sinon s'accroupir derrière un muret.
  let hide=null;
  if(role!=='fouille'&&goal.exp>0)for(let q=0;q<8;q++){
   const x=goal.x+DX[q],z=goal.z+DZ[q],t=ground(game,x,z,floor),i=slot(x,z);
   if(passable(t.walk[i],size)&&Math.abs(t.h[i]-goal.h)<.5&&exposure(game,x,z,t.h[i],view)===0){hide={x,z};if(q<4)break;}
  }
  return {role,path:straighten(game,pts,size,floor,view),goal,hide,low:goal.exp===1&&human(e),contact:{x:threat.x,z:threat.z},score:bestScore,length:cost[best],hidden:pts.filter(p=>p.exp===0).length/pts.length};
 }
 // Garde les virages utiles : une ligne droite n'est prise que si elle reste praticable et pas plus exposée que le détour.
 function straighten(game,pts,size,floor,view){
  const out=[];let i=0;
  while(i<pts.length-1){
   let j=Math.min(pts.length-1,i+9);
   for(;j>i+1;j--){
    const a=pts[i],b=pts[j],n=Math.ceil(dist(a,b)/.5);let ok=true,seenOnPath=0;
    for(let k=i;k<=j;k++)seenOnPath=Math.max(seenOnPath,pts[k].exp);
    for(let k=1;k<n&&ok;k++){
     const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n,rx=Math.round(x),rz=Math.round(z),t=ground(game,rx,rz,floor),s=slot(rx,rz);
     ok=passable(t.walk[s],size)&&exposure(game,rx,rz,t.h[s],view)<=seenOnPath;
    }
    if(ok)break;
   }
   out.push(pts[j]);i=j;
  }
  return out.length?out:[pts[pts.length-1]];
 }
 const CEILING={flank:18,appui:9,bond:9,garde:9,repli:12,fouille:0},FLOOR={flank:-3,appui:-15,bond:-9,garde:-16,repli:-9,fouille:-18};
 const WARY={flank:1.15,appui:.8,bond:.75,garde:.7,repli:1.4,fouille:.3},SLOPE={flank:.17,appui:.2,bond:.2,garde:.2,repli:.3,fouille:.1};
 const DX=[1,-1,0,0,1,1,-1,-1],DZ=[0,0,1,-1,1,-1,1,-1];
 // L'axe d'appui : d'où le joueur est déjà menacé. Un débordement doit arriver franchement ailleurs.
 function supportAxis(e,at){
  let x=0,z=0,n=0;for(const r of roles.values())if(r.e!==e&&r.role!=='flank'&&r.e.hp>0){x+=r.e.x;z+=r.e.z;n++;}
  const p=n?{x:x/n,z:z/n}:e;return Math.atan2(p.x-at.x,p.z-at.z);
 }
 function note(game,e,role,target,c){
  if(role==='fouille')return -Math.hypot(c.x-target.x,c.z-target.z)*2.4;
  const r=Math.hypot(c.x-c.threat.x,c.z-c.threat.z),bad=Math.max(0,c.lo-r,r-c.hi);
  if(role==='repli'){
   const now=dist(e,c.threat);if(r<now+2.5||exposure(game,c.x,c.z,c.h,c.view)!==0)return -Infinity;
   return 4+Math.min(8,(r-now)*.4);
  }
  if(r>c.hi+6||r<Math.min(c.lo,4))return -Infinity;
  const x=exposure(game,c.x,c.z,c.h,c.view);if(x===0)return -Infinity;
  let s=-bad*1.3;
  for(const m of c.mates)if(Math.hypot(m.x-c.x,m.z-c.z)<3.2)s-=5;
  if(x===1&&human(e))s+=2.4;else{let near=false;for(let q=0;q<4&&!near;q++){const X=c.x+DX[q],Z=c.z+DZ[q],t=ground(game,X,Z,e.elevation||0),i=slot(X,Z);near=passable(t.walk[i],c.size)&&exposure(game,X,Z,t.h[i],c.view)===0;}s+=near?3:-3.5;}
  if(role==='flank'){
   // Un vrai débordement voit le joueur accroupi, pas seulement le dessus de son abri.
   const turn=Math.abs(wrap(Math.atan2(c.x-c.threat.x,c.z-c.threat.z)-c.axis));if(turn<.80||!lowLine(game,c))return -Infinity;
   s+=11*clamp((turn-.65)/1.1,0,1);
   if(Number.isFinite(c.threat.yaw)){const back=Math.abs(wrap(Math.atan2(c.x-c.threat.x,c.z-c.threat.z)-c.threat.yaw));s+=(e.form==='scuttler'?4:2.2)*clamp((back-1.2)/1.5,0,1);}
  }else if(role==='bond'){if(r>dist(e,c.threat)-3.5)return -Infinity;}
  else if(c.threat.crouched&&!lowLine(game,c))s-=6;
  return s;
 }
 const lowLine=(game,c)=>{spent++;stats.sondes++;return !game.blockedByShot({x:c.x,y:c.h+1.45,z:c.z},{x:c.threat.x,y:c.threat.y+.8,z:c.threat.z});};
 // ---- contact partagé --------------------------------------------------------------------------------------------------
 function readContact(game,members,dt){
  const t=game.time,p=game.player;let seer=null,heard=null;
  for(const e of members){
   const sees=e.awareness==='engaged'&&t-(e.lastSeenAt??-99)<=dt+.05;
   if(sees&&(!seer||dist(e,p)<dist(seer,p)))seer=e;
   const h=Math.max(e.lastHeardAt??-99,e.lastSeenAt??-99);
   if(!sees&&h>(contact?.t??-99)+.05&&t-h<.4&&Number.isFinite(e.lastKnownX)&&(!heard||h>heard.h))heard={e,h};
  }
  if(seer){
   const v=game.playerVelocity||{x:0,z:0};
   if(!contact||t-contact.seenAt>6)engagedSince=t;
   contact={x:p.x,z:p.z,y:p.elevation||0,eye:(p.elevation||0)+1.5,stand:(p.elevation||0)+1.5,t,seenAt:t,by:seer,src:'vue',vx:v.x||0,vz:v.z||0,yaw:Math.atan2(-Math.sin(p.yaw||0),-Math.cos(p.yaw||0)),crouched:!!p.crouched};
   // « Il est là ! » : ceux qui fouillaient lâchent leur coin et reviennent au combat.
   if(pockets)for(const r of roles.values()){r.e.alertedUntil=Math.max(r.e.alertedUntil||0,t+4);if(r.e!==seer){r.e.lastKnownX=p.x;r.e.lastKnownZ=p.z;r.e.lastKnownHeight=p.elevation||0;}}
   pockets=null;lostSaid=false;wave=0;
  }else if(heard&&(!contact||t-contact.t>.5)){
   const e=heard.e,y=e.lastKnownHeight||0;
   contact={x:e.lastKnownX,z:e.lastKnownZ,y,eye:y+1.5,stand:y+1.5,t:heard.h,seenAt:contact?.seenAt??-99,by:e,src:'son',vx:0,vz:0,yaw:NaN,crouched:false};
   engagedSince??=t;pockets=null;wave=0;
  }
  if(contact){
   if(!anchor||dist(anchor,contact)>2.8)anchor={x:contact.x,z:contact.z,t};
   if(t-contact.t>SQUAD_MIND.searchFor+8){contact=null;anchor=null;engagedSince=null;pockets=null;roles.clear();jobs=[];running=null;}
  }
  syncDanger();
  return seer;
 }
 // La radio : l'équipier proche apprend la position après un délai, et doit encore trouver le joueur de ses yeux.
 function radio(game,members,seer){
  const t=game.time;if(!contact||!seer||t-(engagedSince??t)<.35)return;
  if(t-lastTold<.45)return;lastTold=t;
  for(const e of members){
   if(e===seer||e.awareness==='engaged'||e.form==='spectre')continue;
   const d=dist(e,seer);if(Math.abs((e.elevation||0)-(seer.elevation||0))>1.2||d>(e.awareness==='patrol'?SQUAD_MIND.radio:SQUAD_MIND.reach))continue;
   const due=known.get(e.id);
   if(due===undefined){known.set(e.id,t+SQUAD_MIND.radioDelay+d*.03);continue;}
   if(t<due)continue;
   e.lastKnownX=contact.x;e.lastKnownZ=contact.z;e.lastKnownHeight=contact.y;e.lastHeardAt=t;
   if(e.awareness==='patrol')e.awareness='search';
   e.alertedUntil=Math.max(e.alertedUntil||0,t+5);
  }
 }
 // ---- rôles -------------------------------------------------------------------------------------------------------------
 const squadOf=(game,members)=>members.filter(e=>e.awareness!=='patrol'&&Math.abs((e.elevation||0)-contact.y)<SQUAD_MIND.floorGap&&dist(e,contact)<SQUAD_MIND.reach);
 function setRole(e,role,t){const r={e,role,at:t,plan:null,goal:null,i:0,phase:null,until:0,cycles:0,tries:0};roles.set(e.id,r);return r;}
 function assign(game,members){
  const t=game.time;if(t<nextRoles)return;nextRoles=t+.35;
  const team=squadOf(game,members),ids=new Set(team.map(e=>e.id));
  for(const id of [...roles.keys()])if(!ids.has(id))roles.delete(id);
  if(!team.length)return;
  const lost=t-contact.t,camp=t-(anchor?.t??t);
  if(lost>SQUAD_MIND.searchAfter){
   if(!pockets&&lost<SQUAD_MIND.searchFor)openSearch(game,team);
   if(!pockets)return;
   const ranged=team.filter(e=>e.ranged&&RANGE[e.form]).sort((a,b)=>dist(a,contact)-dist(b,contact)),guards=team.length>=3?1:0;
   for(const e of team){
    const r=roles.get(e.id),want=ranged.indexOf(e)>=0&&ranged.indexOf(e)<guards?'garde':'fouille';
    if(r?.role==='flank'&&lost<7&&!r.done)continue;
    if(!r||!['garde','fouille'].includes(r.role))setRole(e,want,t);
   }
   return;
  }
  const able=team.filter(e=>FLANK_TASTE[e.form]!==undefined&&e.hp>(e.maxHp||e.hp)*.34),current=[...roles.values()].filter(r=>r.role==='flank');
  const old=t-(engagedSince??t),want=old<SQUAD_MIND.flankAfter?0:able.length>=6?2:team.length>=2?1:camp>6?1:0;
  for(const e of team){const r=roles.get(e.id);if(!r||['garde','fouille'].includes(r.role))setRole(e,'appui',t);}
  if(current.length<want){
   const pick=able.filter(e=>{const r=roles.get(e.id);return r.role==='appui'&&t>=(e.noFlankUntil||0)&&!e.meleeIntent&&dist(e,contact)>5.5;})
    .sort((a,b)=>FLANK_TASTE[a.form]-FLANK_TASTE[b.form]||(a.tactics?.cover?1:0)-(b.tactics?.cover?1:0)||a.id-b.id)[0];
   if(pick){setRole(pick,'flank',t);if(human(pick))say(game,pick,'flank');}
  }
 }
 function ask(game,r,role,target=null){if(r.job)return;r.job={r,role,target,run:null};jobs.push(r.job);}
 function think(game){
  spent=0;
  while(spent<SQUAD_MIND.budget){
   if(!running){running=jobs.shift();if(!running)break;if(roles.get(running.r.e.id)!==running.r||running.r.e.hp<=0||!contact){running.r.job=null;running=null;continue;}stats.plans++;running.run=search(game,running.r.e,running.role,running.target);}
   const {value,done}=running.run.next();
   if(!done)break;
   const r=running.r;r.job=null;running=null;
   if(value){stats.routes++;r.plan=value;r.goal=value.goal;r.i=0;r.phase=null;r.cycles=0;r.mark=null;r.tries=0;if(value.role==='flank')stats.flanks++;}
   else{stats.failed++;r.tries++;r.plan=null;r.goal=null;r.retryAt=game.time+1.1;
    if(r.role==='flank'&&r.tries>=2){r.e.noFlankUntil=game.time+9;roles.delete(r.e.id);}
    if(r.role==='fouille'&&r.pocket){r.pocket.seen=true;r.pocket=null;}}
  }
  stats.maxStep=Math.max(stats.maxStep,spent);
 }
 // ---- fouille -----------------------------------------------------------------------------------------------------------
 function openSearch(game,team){
  stats.searches++;pockets=[];const t=game.time,v=Math.hypot(contact.vx,contact.vz),k=v>1?Math.min(8,v*1.6)/v:0;
  const guess={x:contact.x+contact.vx*k,z:contact.z+contact.vz*k};
  for(const [ring,count] of wave?[[17,10],[24,8]]:[[2.2,4],[6.5,7],[11.5,9]])for(let i=0;i<count;i++){
   const a=i/count*Math.PI*2+ring*.7,x=Math.round(contact.x+Math.sin(a)*ring),z=Math.round(contact.z+Math.cos(a)*ring),g=ground(game,x,z,contact.y);
   if(!passable(g.walk[slot(x,z)],0))continue;
   pockets.push({x,z,h:g.h[slot(x,z)],seen:false,by:null,w:12/(1+Math.hypot(x-guess.x,z-guess.z)/5)});
  }
  if(!lostSaid){lostSaid=true;const e=team.find(human);if(e)say(game,e,'lost');}
 }
 function watchPockets(game,members){
  const t=game.time;if(!pockets||t<nextPockets)return;nextPockets=t+.22;
  for(const e of members){
   if(e.awareness==='patrol'||!roles.has(e.id))continue;
   e.alertedUntil=Math.max(e.alertedUntil||0,t+.7);
   const eye={x:e.x,y:(e.elevation||0)+1.45,z:e.z},look=(e.yaw||0)+Math.PI;let rays=0;
   for(const p of pockets){
    if(p.seen||rays>=3)continue;const d=dist(e,p);if(d>11||Math.abs(p.h-(e.elevation||0))>1.2)continue;
    if(d>1.6&&Math.abs(wrap(Math.atan2(p.x-e.x,p.z-e.z)-look))>1.15)continue;
    rays++;if(d<1.6||!game.blockedByShot(eye,{x:p.x,y:p.h+1,z:p.z}))p.seen=true;
   }
  }
  if(pockets.every(p=>p.seen)||t-contact.t>SQUAD_MIND.searchFor){
   if(!wave&&t-contact.t<SQUAD_MIND.searchFor-6){wave=1;openSearch(game,members);for(const r of roles.values()){r.plan=null;r.pocket=null;}}
   else{const e=members.find(m=>human(m)&&roles.has(m.id));if(e)say(game,e,'clear');for(const r of roles.values())r.e.alertedUntil=Math.min(r.e.alertedUntil||0,t+.4);roles.clear();jobs=[];running=null;contact=null;anchor=null;engagedSince=null;pockets=null;}
  }
 }
 const pocketFor=(e,r)=>{let best=null,score=-Infinity;for(const p of pockets||[]){if(p.seen||p.by&&p.by!==e.id&&roles.get(p.by)?.pocket===p)continue;const s=p.w-dist(e,p)*.42;if(s>score){score=s;best=p;}}if(best){best.by=e.id;r.pocket=best;}return best;};
 // ---- voix ---------------------------------------------------------------------------------------------------------------
 function say(game,e,kind,force=false){
  const t=game.time;if(!human(e)||(!force&&t<nextBark))return;nextBark=t+3.4;
  const list=SQUAD_BARKS[kind],text=list[Math.floor(game.random()*list.length)%list.length];
  game.enemyBark={id:e.id,kind,text,at:t,x:e.x,y:(e.elevation||0)+1.7,z:e.z};game.event('enemy-bark',game.enemyBark);
 }
 // ---- grenade ------------------------------------------------------------------------------------------------------------
 function grenades(game,members){
  const G=SQUAD_MIND.grenade,t=game.time;
  for(const e of members){
   const g=e.grenadeThrow;if(!g||t<g.until)continue;e.grenadeThrow=null;
   if((e.stunnedUntil||0)<=t)throwHostileGrenade(game,e,g.at);
  }
  if(!contact||game.hostileGrenades===false||!game.drawsCharges||t-grenadeAt<G.every||t-contact.t>7||t-(anchor?.t??t)<G.camp||contact.src!=='vue')return;
  const at={x:anchor.x,y:contact.y,z:anchor.z};
  if(members.some(e=>dist(e,at)<6))return;
  const e=members.filter(e=>human(e)&&(e.grenades??=1)>0&&e.awareness!=='patrol'&&(e.stunnedUntil||0)<=t&&dist(e,at)>G.min&&dist(e,at)<G.max&&Math.abs((e.elevation||0)-at.y)<2.4&&lobClear(game,e,at)).sort((a,b)=>dist(a,at)-dist(b,at))[0];
  if(!e)return;
  grenadeAt=t;e.grenades--;stats.grenades++;e.grenadeThrow={at,until:t+G.windup,start:t};say(game,e,'grenade',true);
 }
 // ---- déroulement ---------------------------------------------------------------------------------------------------------
 function step(game,dt){
  const t=game.time;if(t<last)reset();last=t;
  if(tilesFor!==game.obstacles||tilesLength!==game.obstacles.length||t-tilesAt>7){tiles=new Map();danger=new Map();tilesFor=game.obstacles;tilesLength=game.obstacles.length;tilesAt=t;}
  const members=[...game.enemies,...(game.squadRecruits||[])].filter(member),ids=new Set(members.map(e=>e.id));
  deaths=deaths.filter(d=>t-d.t<26);
  for(const [id,e] of [...roster])if(!ids.has(id)){
   roster.delete(id);known.delete(id);roles.delete(id);
   if(e.hp<=0){deaths.push({x:e.x,z:e.z,t});const mate=members.find(m=>human(m)&&dist(m,e)<16);if(mate&&human(e))say(game,mate,'down',true);}
  }
  for(const e of members)roster.set(e.id,e);
  if(!members.length){if(contact)reset();return;}
  const seer=readContact(game,members,dt);
  if(!contact)return;
  radio(game,members,seer);assign(game,members);watchPockets(game,members);
  if(contact){grenades(game,members);think(game);}
 }
 const roster=new Map();
 // Trajet : point de passage suivant, ou null quand on est arrivé (ou bloqué).
 function follow(game,e,r){
  const p=r.plan;while(r.i<p.path.length&&dist(e,p.path[r.i])<(r.i===p.path.length-1?.38:.6))r.i++;
  if(r.i>=p.path.length)return null;
  const w=p.path[r.i],d=dist(e,w),t=game.time;
  if(!r.mark||r.mark.i!==r.i||d<r.mark.d-.2){r.mark={i:r.i,d,t};}
  else if(t-r.mark.t>1.5&&(e.stunnedUntil||0)<=t){r.plan=null;r.goal=null;r.stuck=(r.stuck||0)+1;r.retryAt=t+.8;if(r.stuck>2&&r.role==='flank'){e.noFlankUntil=t+9;roles.delete(e.id);}return false;}
  return w;
 }
 const face=(e,p)=>Math.atan2(p.x-e.x,p.z-e.z)+Math.PI;
 const stay=(e,o)=>({point:{x:e.x,z:e.z},stopDistance:.12,speedScale:0,canFire:false,...o});
 function order(game,e,ctx){
  if(!contact||!member(e)||e.awareness==='patrol')return null;
  const t=game.time,seen=!!ctx.seen;
  if(e.grenadeThrow)return stay(e,{state:'windup',yaw:face(e,e.grenadeThrow.at)});
  if(Math.abs((e.elevation||0)-contact.y)>=SQUAD_MIND.floorGap)return null;
  const dodge=sidestep(game,e,seen);if(dodge)return dodge;
  const r=roles.get(e.id);if(!r)return null;
  // Un soldat blessé décroche vers un angle mort, une fois ; les robots gardent leur propre seuil de repli.
  if(human(e)&&r.role!=='repli'&&e.hp<(e.maxHp||e.hp)*.36&&t>(e.nextFallback||0)&&t-contact.t<4){e.nextFallback=t+16;stats.retreats++;say(game,e,'retreat',true);return run(game,e,setRole(e,'repli',t),ctx);}
  if(r.role==='appui')return support(game,e,r,ctx);
  return run(game,e,r,ctx);
 }
 function run(game,e,r,ctx){
  const t=game.time,seen=!!ctx.seen,under=(e.suppressedUntil||0)>t;
  if(r.role==='fouille'){
   if(!pockets)return null;
   if(r.pocket?.seen){r.pocket=null;r.plan=null;r.lookUntil=t+.5+(e.id%3)*.2;}
   if(t<(r.lookUntil||0))return stay(e,{state:'search-listen',yaw:(e.yaw||0)+Math.sin(t*2.4+e.id)*1.1});
   if(!r.plan&&!r.job&&t>=(r.retryAt||0)){const p=pocketFor(e,r);if(p)ask(game,r,'fouille',p);}
  }else if(!r.plan&&!r.job&&t>=(r.retryAt||0))ask(game,r,r.role);
  if(!r.plan)return r.role==='fouille'?stay(e,{state:'search-listen',yaw:(e.yaw||0)+Math.sin(t*1.8+e.id)*.8}):null;
  // Le joueur a franchement changé de place : ce plan ne vaut plus rien.
  if(r.role!=='fouille'&&r.role!=='repli'&&contact.src==='vue'&&dist(r.plan.contact,contact)>5.5&&t-(r.replanAt||-9)>1.2){r.replanAt=t;r.plan=null;r.goal=null;r.phase=null;return null;}
  if(!r.phase){
   const w=follow(game,e,r);if(w===false)return null;
   if(w){
    const moving={point:w,stopDistance:.22,speedScale:PACE[r.role]*(human(e)?1.25:1)*(r.role==='fouille'&&r.pocket&&dist(e,r.pocket)>7?1.55:1),state:STATE[r.role],yaw:seen?undefined:face(e,w)};
    if(r.role==='flank'){
     // Dernier angle mort avant de se montrer : on attend que l'appui tire, au plus 2,4 s.
     if(r.i>=r.plan.path.length-1&&!seen&&!r.waited){const fire=recentFire(game,e);r.holdAt??=t;if(!fire&&t-r.holdAt<2.4&&roster.size>1)return stay(e,{state:'cover',crouched:human(e),crouchAmount:human(e)?1:0,yaw:face(e,contact)});r.waited=true;}
     return {...moving,canFire:seen&&!human(e)};
    }
    return {...moving,canFire:seen&&r.role!=='repli'};
   }
   if(r.role==='fouille'){if(r.pocket)r.pocket.seen=true;return stay(e,{state:'search-listen',yaw:(e.yaw||0)+1});}
   if(r.role==='flank'&&(e.form==='scuttler'||!e.ranged)){r.done=true;e.noFlankUntil=t+6;roles.delete(e.id);return null;}
   r.phase=r.role==='repli'?'abri':'tir';r.until=t+(r.role==='repli'?3.2:2.6);r.shots=e.lastShotAt;r.count=0;
  }
  return post(game,e,r,ctx,under);
 }
 // Au poste : on se montre pour tirer, on se cache pour souffler ; deux passages sans voir le joueur et on change de plan.
 function post(game,e,r,ctx,under){
  const t=game.time,seen=!!ctx.seen,p=r.plan;
  if(e.lastShotAt!==r.shots){r.shots=e.lastShotAt;r.count++;}
  if(r.phase==='tir'){
   if(r.role==='garde'){if(seen)r.until=t+2;return {point:p.goal,stopDistance:.3,speedScale:1,canFire:seen,state:'peek',yaw:face(e,contact)+(seen?0:Math.sin(t*.9+e.id)*.55),crouched:p.low,crouchAmount:0};}
   if(under&&t>(r.shyAt||0)||t>=r.until||r.count>=(human(e)?5:4)){
    if(!seen&&!r.count)r.cycles++;else r.cycles=0;
    r.phase='abri';r.shyAt=t+2.2;r.until=t+.8+(e.id%4)*.22+(under?.4:0);r.count=0;
    if(r.cycles>=2){finish(e,r,t);return null;}
   }
   return {point:p.goal,stopDistance:.26,canFire:seen,state:'peek',crouched:false,crouchAmount:0,speedScale:1};
  }
  if(t>=r.until){if(r.role==='repli'){finish(e,r,t);return null;}r.phase='tir';r.until=t+2.6;r.count=0;}
  const at=p.hide||p.goal,low=p.low||human(e);
  return {point:at,stopDistance:.24,canFire:false,state:'cover',crouched:low,crouchAmount:low?1:0,speedScale:1.1};
 }
 function finish(e,r,t){r.done=true;roles.delete(e.id);e.noFlankUntil=t+(r.role==='flank'?4:2);}
 // Appui : garde le couvert existant ; sinon tir de couverture, bond en avant quand un équipier tire, poste quand on est pris à partie.
 function support(game,e,r,ctx){
  const t=game.time,seen=!!ctx.seen,under=(e.suppressedUntil||0)>t,range=dist(e,contact);
  if(!RANGE[e.form]||!e.ranged)return null;
  // Un équipier voit le joueur, pas celui-ci : son abri ne sert à rien, il cherche un poste d'où il voit.
  if(seen||t-contact.seenAt>1)r.blindSince=null;else r.blindSince??=t;
  if(r.blindSince!==null&&t-r.blindSince>2.8+(e.id%3)*.6&&!r.plan&&!r.job&&t>=(r.retryAt||0)){r.blindSince=t;ask(game,r,'appui');}
  if(r.plan){if(e.tactics)e.tactics.cover=null;return run(game,e,r,ctx);}
  // Contact à découvert : une rafale d'abord, l'abri ensuite. Rester muet en courant vers une caisse n'effraie personne.
  if(seen&&!under&&(r.opened??-99)<t-14&&range<30&&(!e.tactics?.cover||e.tactics.state==='relocate')){r.opened=t;r.openUntil=t+1.5;r.openShots=e.lastShotAt;r.openCount=0;}
  if(t<(r.openUntil||0)&&seen&&!under){if(e.lastShotAt!==r.openShots){r.openShots=e.lastShotAt;r.openCount++;}if(r.openCount<(human(e)?3:2))return stay(e,{state:'peek',canFire:true});r.openUntil=0;}
  if(e.tactics?.cover)return null;
  // Soldat d'un niveau : il n'a pas les couverts des robots, l'escouade lui choisit un poste dès la première rafale passée.
  if(e.recruit&&!r.job&&t>=(r.retryAt||0)&&t>=(r.openUntil||0)&&range<34){r.retryAt=t+2.6;ask(game,r,'appui');}
  const lost=t-contact.t,S=SQUAD_MIND.suppress;
  if(!seen&&contact.src==='vue'&&lost>S[0]&&lost<S[1]&&SUPPRESSORS.has(e.form)&&range>6&&range<34&&t-(e.lastSeenAt??-99)<S[1]+.3&&gunners(game,e)<2){
   if(!e.coverFire||t-e.coverFire>4){stats.suppress++;say(game,e,'suppress');}e.coverFire=t;
   return stay(e,{state:'peek',canFire:true,suppress:{x:contact.x,y:contact.stand-.12,z:contact.z},yaw:face(e,contact)});
  }
  if(r.job)return null;
  if(t>=(r.retryAt||0)){
   if(seen)r.openSince??=t;else r.openSince=null;
   if(under&&seen||r.openSince!==null&&t-r.openSince>2.4+(e.id%3)*.5&&range>7){ask(game,r,'appui');r.retryAt=t+3.5;}
   else if(range>13&&recentFire(game,e)&&t-(r.bondAt??r.at)>3+(e.id%3)){r.bondAt=t;ask(game,r,'bond');r.retryAt=t+3;}
  }
  return null;
 }
 const gunners=(game,e)=>{let n=0;for(const a of roster.values())if(a!==e&&game.time-(a.coverFire??-99)<.3)n++;return n;};
 const recentFire=(game,e)=>{for(const a of roster.values())if(a!==e&&game.time-(a.lastShotAt??-99)<1.2)return true;return false;};
 // Quand le joueur garde son viseur sur un modèle léger, celui-ci s'écarte d'un pas vif au lieu d'attendre le tir.
 function sidestep(game,e,seen){
  const D=SQUAD_MIND.dodge,t=game.time;
  if(!DODGERS.has(e.form)||!seen||e.meleeIntent||e.tactics?.cover||(e.stunnedUntil||0)>t||t<(e.dodgeAt||0)){e.aimedSince=null;return null;}
  const p=game.player,dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);if(d<5||d>30){e.aimedSince=null;return null;}
  const off=Math.abs(wrap(Math.atan2(dx,dz)-contact.yaw));
  if(off*d>.75){e.aimedSince=null;return null;}
  e.aimedSince??=t;if(t-e.aimedSince<D.aim+(e.id%4)*.09)return null;
  e.aimedSince=null;e.dodgeAt=t+D.every+(e.id%5)*.5;
  const size=clearance(e.radius||.65),floor=e.elevation||0,first=(Math.floor(t*3)+e.id)%2?1:-1;
  for(const s of [first,-first]){
   let ok=true;for(const k of [1.2,D.step]){const x=Math.round(e.x-dz/d*s*k),z=Math.round(e.z+dx/d*s*k),g=ground(game,x,z,floor),i=slot(x,z);ok&&=passable(g.walk[i],size)&&Math.abs(g.h[i]-floor)<.45;}
   if(!ok)continue;
   e.evadePoint={x:e.x-dz/d*s*D.step,z:e.z+dx/d*s*D.step};e.evadeUntil=t+.75;stats.dodges++;
   return {point:e.evadePoint,stopDistance:.35,canFire:true,state:'evade',speedScale:1.45,crouched:false};
  }
  return null;
 }
 const PACE={flank:1.45,appui:1.3,bond:1.35,garde:1.15,fouille:1.02,repli:1.45};
 const STATE={flank:'flank',appui:'relocate',bond:'relocate',garde:'relocate',fouille:'search-sweep',repli:'withdraw'};
 // Réglages transmis aux couverts existants dès qu'on se bat à plusieurs.
 const TEAM={leash:{travel:9,drift:3},fireOnMove:true},ALONE={};
 const context=e=>roster.size>1&&roster.has(e.id)?TEAM:ALONE;
 return {step,order,context,reset,stats:()=>({...stats}),
  state:()=>({contact:contact&&{x:contact.x,z:contact.z,t:contact.t,src:contact.src},camp:anchor&&last>=0?last-anchor.t:0,deaths:deaths.length,pockets:pockets?.length??0,unseen:pockets?.filter(p=>!p.seen).length??0,
   roles:[...roles.values()].map(r=>({id:r.e.id,form:r.e.form,role:r.role,phase:r.phase,planned:!!r.plan,hidden:r.plan?.hidden??null,length:r.plan?.length??null}))})};
}

// Trajectoire tendue vers un point : montée, sommet, descente, sans plafond ni mur sur la courbe.
function lob(e,at){
 const from={x:e.x,y:(e.elevation||0)+1.72,z:e.z},dx=at.x-from.x,dz=at.z-from.z,r=Math.hypot(dx,dz)||1,T=clamp(r/11.5,.75,1.7),g=9.81;
 return {from,T,vx:dx/T,vz:dz/T,vy:(at.y+.1-from.y+.5*g*T*T)/T};
}
function lobClear(game,e,at){
 const l=lob(e,at);let a=l.from;
 for(const k of [.25,.5,.75,.93]){const t=l.T*k,b={x:l.from.x+l.vx*t,y:l.from.y+l.vy*t-4.905*t*t,z:l.from.z+l.vz*t};if(game.blocked(a,b))return false;a=b;}
 return true;
}
export function throwHostileGrenade(game,e,at){
 const G=SQUAD_MIND.grenade,l=lob(e,at),n=Math.hypot(l.vx,l.vz)||1;
 const c={id:game.nextId++,hostile:true,thrower:e.id,x:l.from.x,y:l.from.y,z:l.from.z,vx:l.vx,vy:l.vy,vz:l.vz,spin:{x:-l.vz/n*9,y:3,z:l.vx/n*9},bounces:0,resting:false,rolling:false,
  originX:l.from.x,originY:l.from.y,originZ:l.from.z,thrownAt:game.time,fuse:l.T+G.fuse,fuseAt:game.time+l.T+G.fuse,radius:G.radius};
 (game.thrownCharges||=[]).push(c);
 game.event('enemy-grenade',{id:c.id,by:e.id,x:c.x,y:c.y,z:c.z});
 return c;
}
// Une grenade d'ORDRE blesse sans tuer d'un coup : on a le temps de la voir, de l'entendre et de sortir du rayon.
export function hostileGrenadeDamage(d){
 const G=SQUAD_MIND.grenade;if(!Number.isFinite(d)||d>=G.radius)return 0;
 return d<=G.contact?G.damage:G.damage*Math.pow(1-(d-G.contact)/(G.radius-G.contact),1.15);
}
