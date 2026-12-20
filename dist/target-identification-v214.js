import {OT01_DISPLAY,isOT01Designation} from './ot01-identity.js';
import {traceEnemyHit} from './game-logic.js';
import {shotIntersection,segmentBox} from './world-collision.js';
import {turretHitbox} from './arena-defense.js';

const ROBOTS=Object.freeze({
 probe:'S-19 · Sonde',scuttler:'RPT-17 · Rampant',stalker:'PO-07 · Poursuivant',
 spectre:OT01_DISPLAY,sp09:'SP-09 · Spectre',seer:'REC-01 · Reconnaissance',
 synth:'SY-05 · Synthétique',listener:'TR-15 · Traqueur',brute:'BR-11 · Brute',
 bulwark:'R-11 · Rempart',se04:'SE-04',se03:'SE-03',sentinel:'Sentinelle ORDRE',
 rec02:'REC-02',rec03:'REC-03',rec04:'REC-04',rec05:'REC-05',bastion:'BASTION-RX',
 prime:'ORDRE PRIME',n08:'Synthétique N-08',cerbere01:'CERBÈRE-01',
});
const label=s=>typeof s==='string'?s.replace(/[\u0000-\u001f]/g,'').trim().slice(0,56):'';
const passive=Object.freeze({hostile:false,partner:false,companion:false,identification:true});
const isHuman=e=>e.human===true||e.kind==='human'||e.form==='trooper';
export function identifyPinkWarsActor(e){
 if(!e||!(e.hp>0)||e.arrivalPending||e.civilian||e.friendly||e.neutralized)return null;
 const human=isHuman(e),override=e.n08?ROBOTS.n08:e.cerbere01?ROBOTS.cerbere01:'';
 const named=label(e.displayName||e.callsign||e.name||(e.form==='spectre'?e.boss:''));
 return {kind:human?'human':'robot',name:(!human&&e.form==='spectre'&&isOT01Designation(named)?OT01_DISPLAY:named)||
  (human?'Soldat de l’Ordre':override||ROBOTS[e.form]||(e.defenceTurret?'Tourelle ORDRE':'Robot de l’Ordre'))};
}
function identifyProp(hit){
 if(!hit)return null;
 if(hit.guardId||typeof hit.id==='string'&&hit.id.startsWith('human-janus:'))
  return {kind:'human',name:label(hit.targetName)||'Garde de l’Ordre'};
 const entry=hit.entry?.spec,raw=label(hit.targetName||entry?.name),name=isOT01Designation(raw)?OT01_DISPLAY:raw;
 const id=typeof hit.id==='string'?hit.id.toLowerCase():'';
 const series=id.match(/^rec-?0([2-5])(?:\b|[-_])/);
 const known=series?'REC-0'+series[1]:ROBOTS[id]||(id.includes('vigie')?'Vigie robotique':id.startsWith('turret')?'Tourelle ORDRE':null);
 if(entry||known||name)return {kind:'robot',name:name||known||'Défense ORDRE'};
 return null;
}
export function identifyPinkWarsTarget(game,start,end,checks={}){
 if(!game||!start||!end)return null;
 const trace=checks.trace||traceEnemyHit,wall=checks.wall||shotIntersection;
 const loX=Math.min(start.x,end.x)-5,hiX=Math.max(start.x,end.x)+5,loZ=Math.min(start.z,end.z)-5,hiZ=Math.max(start.z,end.z)+5;
 let nearest=1,info=null;
 for(const e of game.enemies||[]){
  if(e.x<loX||e.x>hiX||e.z<loZ||e.z>hiZ)continue;
  const who=identifyPinkWarsActor(e);if(!who)continue;
  const hit=trace(start,end,e);if(hit&&hit.t<nearest){nearest=hit.t;info=who;}
 }
 for(const e of game.turrets||[]){
  if(e.x<loX||e.x>hiX||e.z<loZ||e.z>hiZ||!(e.hp>0)||e.friendly)continue;
  const t=segmentBox(start,end,turretHitbox(e));
  if(t!==null&&t<nearest){nearest=t;info={kind:'robot',name:label(e.name)||'Tourelle ORDRE'};}
 }
 // Read the same fictional campaign prop hitboxes as the combat code; never fire or call an impact handler.
 const prop=game.campaignPropTarget?.(start,end,nearest,passive);
 if(prop&&prop.t<nearest){nearest=prop.t;info=identifyProp(prop);}
 if(!info)return null;
 const at={x:start.x+(end.x-start.x)*nearest,y:start.y+(end.y-start.y)*nearest,z:start.z+(end.z-start.z)*nearest};
 for(const o of game.obstacles||[]){if(wall(start,at,o)!==null)return null;}
 if((game.traversal?.traceGround?.(start,at)??null)!==null)return null;
 return info;
}

export function mountPinkWarsIdentification(doc,root){
 const panel=doc.createElement('div');panel.className='pw-target-identity';
 panel.hidden=true;panel.setAttribute('aria-hidden','true');
 const square=doc.createElement('span');square.className='pw-target-square';
 const caption=doc.createElement('span');caption.className='pw-target-caption';
 const escort=doc.createElement('b'),name=doc.createElement('em');caption.append(escort,name);panel.append(square,caption);root.append(panel);
 let stamp=-Infinity,last='',worldPoint=null,forward=null,from=null,to=null;
 const clear=()=>{last='';stamp=-Infinity;panel.hidden=true;};
 const update=(game,view,hero,companion)=>{
  const camera=view?.camera;
  if(!camera||view.active===false||game?.state!=='playing'||root.hidden||doc.hidden){if(last)clear();return;}
  const t=Number(game.time)||0;
  // Mobile keeps the same target until the next sample; no extra per-frame ray or DOM writes.
  if(t>=stamp&&t-stamp<.051)return;stamp=t;
  if(!worldPoint) {worldPoint=camera.position.clone();forward=worldPoint.clone();from=worldPoint.clone();to=worldPoint.clone();}
  camera.getWorldPosition(worldPoint);camera.getWorldDirection(forward);
  // Respect third-person camera parallax and the actual center of the projection.
  from.copy(worldPoint);to.copy(from).addScaledVector(forward,Math.min(150,camera.far||150));
  const result=identifyPinkWarsTarget(game,from,to);
  if(!result){if(last){last='';panel.hidden=true;}return;}
  const who=companion?(hero==='lylu'?'CARA':'GABY'):'',key=result.kind+'|'+result.name+'|'+who;
  if(key!==last){
   last=key;panel.dataset.kind=result.kind;escort.hidden=!who;escort.textContent=who;name.textContent=result.name;panel.hidden=false;
  }
 };
 return {update,clear,dispose(){clear();panel.remove();}};
}
