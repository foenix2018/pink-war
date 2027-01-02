import {createNanoWorkRoutine} from './aegis-nano-work-routine.js?v=1';
import {createNanoWorkAnimator} from './aegis-nano-work-animation.js?v=2';
import {rdStaffVisible,rdWorkCue} from './aegis-rd-staff-performance.js?v=1';
import {loadCrowdPack} from './campaign-crowd.js';
import {createHumanActor,loadHumanBody,loadHumanClips,HUMAN_CIVIL} from './human-actor.js?v=melee-1-rd-work-n07-contact2';
import {createAegisFeaturedCast} from './aegis-featured-cast.js';
import {REFUGE_STAFF,REFUGE_DINING_CHAIRS} from './aegis-refuge-layout.js?v=radio-v26-zones-abc-rd-work';
import {refugeDayPeriod,planRefugeResidents,placeSleepingResident,REFUGE_BAR_SLOTS,REFUGE_SLEEP_SLOTS,REFUGE_MEAL_SLOTS,REFUGE_LOUNGE_SLOTS,REFUGE_COURT_SLOTS} from './aegis-resident-clock.js';
import {NANO_TECHS,isNanoTechnician,addNanoTechnicianSchedule,nanoStaffActivity} from './nano-techniciens.js?v=1';
import {createResidentTravel} from './aegis-resident-travel.js';
import {EQUIPE_IDS,ajouterService,createVestiaire,enService,tenueDe} from './aegis-service.js';
import {createTenues,gardeRobe,jourDe} from './aegis-tenues.js?v=boot-budget-1';
import {nearestResidentTask} from './aegis-load-budget.js';
import {createCabines} from './aegis-cabines.js';
import {residentIdleOffset,residentLook,residentSeatBlend,residentVisualYaw,residentConversationPairs,residentSocialCue,residentNaturalActivity,residentLoungeFit} from './aegis-resident-performance.js?v=radio-v26';

export const AEGIS_LIFE=Object.freeze({
 quotidien:Object.freeze({tag:'QUOTIDIEN',headline:'LE REFUGE EST OUVERT',line:'Repas au réfectoire · accueil au forum',tv:'Les services du refuge reprennent leur rythme.',color:'#a9e3ce'}),
 accueil:Object.freeze({tag:'ACCUEIL',headline:'ACCUEIL DES FAMILLES',line:'Boissons chaudes et couvertures au réfectoire',tv:'Le réfectoire accueille les nouveaux arrivants.',color:'#f4baa0'}),
 reparation:Object.freeze({tag:'RÉPARATION',headline:'RÉPARATIONS EN COURS',line:'Laissez le passage libre vers les ateliers',tv:'Les équipes remettent les ateliers en service.',color:'#e4cda0'}),
 veille:Object.freeze({tag:'VEILLE',headline:'UNE PLACE DE PLUS',line:'La table du réfectoire reste ouverte',tv:'Les habitants ont rallumé les lumières de la cour.',color:'#afd5e5'})
});
export function refugeLifePhase(completed=[]){
 return completed.includes(20)?'veille':completed.includes(17)?'reparation':completed.includes(12)?'accueil':'quotidien';
}
const floor=-4.6;
export const REFUGE_CROWD_STAFF=Object.freeze({
 'canteen-operator-a':'H_CUISINE_A','canteen-operator-b':'H_CUISINE_B',
 'habitant-ouest':'H_OUEST','habitant-est':'H_EST','forum-intake':'H_FORUM','radio-duty-a':'H_FORUM','radio-duty-b':'H_REPARATION',
});
const seat=id=>REFUGE_DINING_CHAIRS.find(c=>c.id===id);
export const AEGIS_EXTRA_SEATS=Object.freeze([
 {id:'dining-neve',chair:'repas-0-chair--1-1',variant:'H_REPAS_1',role:'meal',phases:['quotidien','accueil','reparation','veille']},
 {id:'dining-milo',chair:'repas-1-chair-1--1',variant:'H_REPAS_2',role:'meal',phases:['quotidien','accueil','veille']},
 {id:'dining-guest',chair:'repas-4-chair--1-1',variant:'H_REPAS_3',role:'meal',phases:['accueil','reparation']},
 {id:'lounge-neve',x:-22.98,y:floor,z:34.60,yaw:Math.PI,variant:'H_REPOS_1',role:'lounge',phases:['quotidien','accueil','veille']},
 {id:'lounge-milo',x:-14.9,y:floor,z:34.60,yaw:Math.PI,variant:'H_REPOS_2',role:'lounge',phases:['quotidien','veille']},
 {id:'court-talk',x:-6.55,y:floor,z:25.89,yaw:1.04,variant:'H_COUR_1',role:'chat',phases:['quotidien','accueil','reparation','veille']},
 {id:'court-guest',x:-4.90,y:floor,z:27.07,yaw:-2.06,variant:'H_COUR_2',role:'chat',phases:['accueil','veille']},
 {id:'court-repair',x:-9.33,y:floor,z:35.0,yaw:-1.50,variant:'H_REPARATION',role:'repair',phases:['reparation']},
 {id:'forum-visitor',x:-14.58,y:floor,z:22.71,yaw:-1.66,variant:'H_VISITE',role:'brief',phases:['accueil','reparation','veille']}
].map(a=>{const b=a.chair&&seat(a.chair);return Object.freeze(b?{...a,x:b.x,y:b.y,z:b.z,yaw:b.side>0?Math.PI:0}:a);}));
// The two ordinary corridor residents join the same routines. Duty staff
// (kitchen, welcome, logistics, command) retain their posts and story gates.
export const AEGIS_ROUTINE_RESIDENTS=Object.freeze([...AEGIS_EXTRA_SEATS,...REFUGE_STAFF.filter(p=>p.id.startsWith('habitant-')).map(p=>Object.freeze({...p,variant:REFUGE_CROWD_STAFF[p.id],role:'staff-'+p.id,phases:['quotidien','accueil','reparation','veille']}))]);
const routineIds=new Set([...AEGIS_ROUTINE_RESIDENTS,...NANO_TECHS].map(p=>p.id).concat(EQUIPE_IDS));
// Keep identities stable across the eight schedules, while avoiding two
// identical faces sitting or sleeping next to one another. Only three of
// the existing generic assignments needed correction; no new model/texture.
const residentBodyOverrides=Object.freeze({'radio-duty-a':'civ_work','radio-duty-b':'civ_med','dining-neve':'civ_m01','court-talk':'civ_f03','habitant-est':'civ_m01','habitant-ouest':'civ_m05','forum-intake':'civ_f07','lounge-milo':'civ_work','rd-research-nano':'civ_med','rd-research-armor':'civ_f01','logistics-operator':'civ_m05'});
export const refugeResidentBodyId=(p,index)=>residentBodyOverrides[p.id]??HUMAN_CIVIL[(index*5+2)%HUMAN_CIVIL.length];
// The Rocketbox worker's rigid helmet and mesh visor are independent glTF primitives.
// Make only the refuge's cloned actor bare-headed; the source body and campaign actors stay intact.
export function removeRefugeHelmet(root){
 let hidden=0;
 root.traverse(o=>{
  if(o.isMesh&&!Array.isArray(o.material)&&/^(?:civ_work_(?:helmet|opacity))$/i.test(o.material?.name||'')){
   o.visible=false;hidden++;
  }
 });
 return hidden;
}
const isSeated=r=>r==='meal'||r==='lounge'||r==='bar'||r.startsWith('staff-radio-duty');
export function refugeBodyCue(role,index,t,reduced=false,near=false){
 const r=reduced?0:Math.sin(t*.73+index*1.12),u=reduced?0:Math.sin(t*1.11+index*.47);
 const sitting=isSeated(role),active=role==='chat'||role==='brief'||role==='staff-briefing-officer'||role==='staff-forum-intake';
 const eat=(role==='meal'||role==='bar')&&!reduced?Math.max(0,Math.sin(t*.42+index*1.93))**4:0;
 const cook=role.startsWith('staff-canteen')||role.startsWith('staff-rd-research')||role.startsWith('staff-radio-duty');
 return {sleeping:role==='sleep',sitting,drop:sitting?(role==='lounge'?.242:.402):0,body:.065+r*.026,
  look:(near?.17:0)+r*.14,gesture:(active?.23:role==='repair'?.40:cook?.29:.086)+(active?u*.18:u*.11),
  eat,work:role==='repair'?.4+u*.16:0};
}

// Clone existing lightweight rig geometry only for a post whose detailed file fails.
export const REFUGE_BACKUP_CAST=Object.freeze({
 'briefing-officer':'H_FORUM','logistics-operator':'H_REPARATION'
});
export function createRefugeLife(T,root,{low=false,maraHere=true,loadCrowd=loadCrowdPack,loadFeatured,loadHumans=async ids=>({clips:await loadHumanClips(),bodies:await Promise.all(ids.map(loadHumanBody))}),now=()=>new Date(),renderer=null,vestiaires=true}={}){
 const group=new T.Group();group.name='AEGIS / habitants et bulletin du refuge';root.add(group);
 const model=new T.Group();model.name='AEGIS / personnages du refuge';group.add(model);
 let zoneCEnabled=false,nanoEnabled=true;
 let phase='quotidien',period='matin',disposed=false,loaded=false,count=0,realMinute=null,nextClock=-Infinity,schedule=new Map(),scheduleKey='',hadPlayer=false;
 const assets=new Set(),mats=new Set(),rigs=[],travel=createResidentTravel(),nanoRoutine=createNanoWorkRoutine(),nanoAnimator=createNanoWorkAnimator();
 let nanoProcess=()=>null;
 // Tenues : uniforme ou blouse pendant le service, sweat ou t-shirt le reste du temps.
 const tenues=createTenues({renderer,compact:low||undefined}),cabines=vestiaires?createCabines(T,group,{low}):null,robes=new Map(),relayes=new Set();let jour=0;
 const robe=id=>{const k=id+'|'+jour;if(!robes.has(k))robes.set(k,gardeRobe(id,jour));return robes.get(k);};
 const vestir=(id,tenue)=>{for(const [cle,a] of humans)if(cle.startsWith(id+'|'))tenues.habiller(a,tenue,robe(id)).catch(e=>console.warn('AEGIS / tenue indisponible',id,e?.message||e));};
 const vestiaire=createVestiaire({voyage:travel,changer:vestir,voulue:id=>{const porte=vestiaire?.porte(id);return tenueDe(id,realMinute??0,porte&&porte!=='uniforme'&&porte!=='blouse'?porte:robe(id).tenue);}});
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true;
 // Avant l'interlude II (chapitres 1 à 15), l'officier du forum n'est pas Mara Voss : Tony prépare les briefings à son poste de commandement.
 // Le poste reste libre, sans figurant de remplacement, tant que Mara n'a pas rejoint AEGIS (voir story-contacts.js).
 const featured=createAegisFeaturedCast(T,model,{staff:maraHere?REFUGE_STAFF:REFUGE_STAFF.filter(p=>p.id!=='briefing-officer'),low,reduced,load:loadFeatured});
 const keys=['Pelvis','Chest','Head','UpperL','UpperR','ElbowL','ElbowR','ThighL','ThighR','KneeL','KneeR','FootL','FootR'];
 const mk=(c,r=.68,m=.35)=>{const a=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});mats.add(a);return a;};
 const brass=mk(0x91806b,.54,.50),dark=mk(0x28313a,.62,.49),ivory=mk(0xc9c0a3,.87,.025),bottle=mk(0x637b71,.78,.08),paper=mk(0xa6a692,.89,.02);
 const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,low?8:14);
 assets.add(box);assets.add(cyl);
 function place(geo,mat,parent,x,y,z,w,h,d){
  const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
 }
 const repair=new T.Group(),triage=new T.Group();group.add(repair,triage);
 // Fixtures are wall-backed or sit on existing surfaces. Neither volume changes routes.
 for(const z of [34.62,35.42]){
  place(box,brass,repair,-10.67,floor+.37,z,.30,.71,.084);
  place(box,dark,repair,-10.65,floor+.72,z,.34,.11,.14);
 }
 place(box,dark,repair,-10.57,floor+.78,35.01,.56,.11,1.02);
 place(box,brass,repair,-10.60,floor+.87,35.03,.31,.16,.50);
 place(box,bottle,repair,-10.43,floor+.971,34.72,.19,.28,.16);
 place(box,ivory,triage,-22.80,floor+.544,32.78,.55,.031,.31);
 for(let i=0;i<3;i++)place(box,i%2?paper:ivory,triage,-22.56,floor+.563+i*.034,32.72,.41,.035,.28);
 // Place meal service around the centers of the existing tables, away from their seats.
 for(const [x,z] of [[13.4,21.5],[18.3,20.9],[23.25,21.5],[13.45,25.4],[23.35,25.4]]){
  place(cyl,ivory,group,x-.16,floor+.836,z,.151,.018,.151);
  place(cyl,bottle,group,x+.215,floor+.875,z+.081,.050,.111,.050);
  place(box,paper,group,x+.375,floor+.825,z-.115,.23,.012,.16);
 }
 for(const x of [-21.38,-12.19]){
  place(box,dark,group,x,floor+1.72,13.245,1.43,.95,.141);
  place(box,paper,group,x,floor+1.72,13.333,1.25,.78,.027);
  for(let i=0;i<5;i++){
   const y=floor+1.50+i*.104;
   place(box,i%2?dark:bottle,group,x-.16+(i%3)*.06,y,13.353,.85-(i%3)*.16,.024,.016);
  }
 }
 // Habitants réalistes (corps Rocketbox, assis / debout, mouvements Mixamo) : ils remplacent les anciens mannequins dès qu'ils sont
 // chargés ; en cas d'échec de chargement, les anciens mannequins restent en place (repli).
 const humans=new Map(),humanQueue=[],bodyLoads=new Map();
 let humansTried=false,enAttente=false,lastT=null,nextHumanAt=0,humanFailures=0,humanPeak=0;
 function commitHuman(cle,a){humans.set(cle,a);if(cle.startsWith('logistics-operator'))relayes.add('logistics-operator');vestir(cle.split('|')[0],vestiaire.porte(cle.split('|')[0])??robe(cle.split('|')[0]).tenue);}
 function buildHuman(id,p,i,body,clips){
  const actor=createHumanActor(id,body,clips,{seed:301+i});actor.setIntent({armed:false});removeRefugeHelmet(actor.root);
  if(actor.actions.idle)actor.actions.idle.time=residentIdleOffset(i,actor.actions.idle.getClip().duration);
  actor.root.visible=false;actor.root.name='AEGIS / '+p.id+' / humain';actor.root.userData.shadowActor={scale:.80};model.add(actor.root);return actor;
 }
 // Compact refuge: a single fully dressed actor at a time, chosen against the
 // actual real-time travel pose rather than its old fixed workplace. The baked
 // animated resident remains visible until every new clothing mesh is ready.
 function pumpHumans(t,player){
  if(!low||disposed||enAttente||t<nextHumanAt||!humanQueue.length)return;
  const task=nearestResidentTask(humanQueue,k=>routineIds.has(k.p.id)?travel.pose(k.p.id):k.p,player,{radius:26,floorGap:6.2,now:t});if(!task)return;
  humanQueue.splice(humanQueue.indexOf(task),1);enAttente=true;humanPeak=Math.max(humanPeak,1);
  const {p,id,i}=task,cle=p.id+'|'+p.role;let actor=null;
  if(!bodyLoads.has(id))bodyLoads.set(id,Promise.resolve().then(()=>loadHumans([id])).then(({clips,bodies})=>{if(!bodies?.[0])throw Error('Corps absent');return {clips,body:bodies[0]};}));
  bodyLoads.get(id).then(async({clips,body})=>{
   if(disposed)return;actor=buildHuman(id,p,i,body,clips);
   const tenue=vestiaire.porte(p.id)??robe(p.id).tenue;
   if(!await tenues.habiller(actor,tenue,robe(p.id)))throw Error('Tenue non prête');
   if(disposed){actor.dispose();actor.root.removeFromParent();return;}
   commitHuman(cle,actor);actor=null;
  }).catch(error=>{if(actor){actor.dispose();actor.root.removeFromParent();}humanFailures++;console.warn('AEGIS / mannequin conservé',p.id,error?.message||error);})
  .finally(()=>{enAttente=false;nextHumanAt=lastUpdate+.25;});
 }

 function startHumans(people){
  people=people.concat(REFUGE_STAFF.filter(p=>p.id==='logistics-operator').map(p=>({...p,role:'staff-'+p.id})));
  if(humansTried)return;humansTried=true;
  const ids=people.map(refugeResidentBodyId);
  if(low){humanQueue.push(...people.map((p,i)=>({p,i,id:ids[i]})));nextHumanAt=lastUpdate+.8;return;}
  enAttente=true;humanPeak=people.length;
  Promise.resolve().then(()=>Promise.all([loadHumans(ids),tenues.precharger().catch(()=>null)])).then(async([{clips,bodies}])=>{
   if(disposed)return;
   const prets=[];
   people.forEach((p,i)=>{
    if(!bodies[i])return;
    const actor=buildHuman(ids[i],p,i,bodies[i],clips);prets.push([p.id+'|'+p.role,actor]);
   });
   // Habillés avant d'être montrés : personne n'apparaît dans ses anciens vêtements.
   await Promise.all(prets.map(([cle,a])=>{const id=cle.split('|')[0];return tenues.habiller(a,vestiaire.porte(id)??robe(id).tenue,robe(id)).catch(e=>console.warn('AEGIS / tenue indisponible',id,e?.message||e));}));
   if(disposed){for(const [,a] of prets)a.dispose();return;}
   for(const [cle,a] of prets)commitHuman(cle,a);
  }).catch(error=>console.warn('AEGIS / habitants réalistes indisponibles (repli sur les mannequins)',error?.message||error)).finally(()=>{enAttente=false;});
 }
 let ready=null,crowdAttempts=0,retryAt=0,lastUpdate=0;
 function start(){crowdAttempts++;return ready=Promise.resolve().then(()=>loadCrowd('planque'))
 .then(glb=>{
  if(disposed){glb.scene.traverse(o=>{if(o.isMesh){o.geometry?.dispose();o.material?.dispose?.();}});return;}
  glb.scene.traverse(o=>{if(o.isMesh){assets.add(o.geometry);mats.add(o.material);}});
  const people=REFUGE_STAFF.filter(p=>Object.hasOwn(REFUGE_CROWD_STAFF,p.id)).map(p=>({...p,variant:REFUGE_CROWD_STAFF[p.id],role:'staff-'+p.id})).concat(AEGIS_EXTRA_SEATS,REFUGE_STAFF.filter(p=>p.id.startsWith('rd-research')).map(p=>({...p,variant:p.id.endsWith('nano')?'H_REPARATION':'H_FORUM',role:'staff-'+p.id})));
  const backups=REFUGE_STAFF.filter(p=>Object.hasOwn(REFUGE_BACKUP_CAST,p.id)).map(p=>({...p,variant:REFUGE_BACKUP_CAST[p.id],role:'staff-'+p.id,backup:true}));
  for(const [i,p] of [...people,...backups].entries()){
   const id=p.variant,body=glb.scene.getObjectByName(id)?.clone(true);
   if(!body)continue;
   const bones=Object.fromEntries(keys.map(k=>[k,body.getObjectByName(id+'_'+k)]));
   if(Object.values(bones).some(b=>!b))continue;
   body.visible=false;body.name='AEGIS / '+p.id+(p.backup?' / secours':'');body.userData.shadowActor={scale:.80};model.add(body);
   rigs.push({p,i,body,bones,hip:bones.Pelvis.position.y});
  }
  loaded=rigs.filter(r=>!r.p.backup).length===people.length;
  startHumans(people);
 }).catch(error=>{if(!disposed){ready=null;retryAt=lastUpdate+2.5;console.warn('AEGIS / habitants détaillés indisponibles',error);}});}
 let tour=0,socialPairs=new Map(),nextSocial=-Infinity,rdDialogue=null;
 function poseYaw(holder,p,dt,snap=false){
  const prev=holder.refugePoint,relocated=prev&&Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z)>2.4;
  holder.refugeYaw=residentVisualYaw(holder.refugeYaw,p.yaw||0,dt,{snap:snap||relocated,reduced});
  if(prev){prev.x=p.x;prev.y=p.y;prev.z=p.z;}else holder.refugePoint={x:p.x,y:p.y,z:p.z};
  return holder.refugeYaw;
 }
 function update(t,player,complete=[]){
  if(disposed)return;
  lastUpdate=t;rdDialogue=null;
  if(t>0&&!ready&&crowdAttempts<2&&t>=retryAt)start();
  phase=refugeLifePhase(complete);count=0;tour++;
  const dt=lastT===null?.016:Math.min(.1,Math.max(0,t-lastT));
  const loungeFit=residentLoungeFit(root.parent?.userData?.residentBakedLounge===true);
  // Re-read the device's real local hour (including timezone changes) on
  // arrival and every two game seconds; never advance the schedule by game time.
  if(t>=nextClock||t<nextClock-3||realMinute===null){
   const date=now();period=refugeDayPeriod(date);realMinute=date.getHours()*60+date.getMinutes();jour=jourDe(date);nextClock=t+2;
  }
  const key=phase+'|'+period+'|'+nanoStaffActivity(realMinute)+'|'+zoneCEnabled+'|'+nanoEnabled+'|'+[...EQUIPE_IDS,'habitant-est'].map(id=>+enService(id,realMinute)).join('');
  const arrival=!!player&&!hadPlayer;if(player)hadPlayer=true;
  const nanoOccupants=NANO_TECHS.map(p=>travel.pose(p.id)).filter(Boolean);
  const workChanged=nanoRoutine.update(t,realMinute,nanoOccupants,{enabled:nanoEnabled});
  if(scheduleKey!==key||arrival||workChanged){scheduleKey=key;const base=nanoRoutine.apply(addNanoTechnicianSchedule(planRefugeResidents(AEGIS_ROUTINE_RESIDENTS,phase,period),period,{minute:realMinute,zoneC:zoneCEnabled,nanoEnabled,barSlots:REFUGE_BAR_SLOTS,sleepSlots:REFUGE_SLEEP_SLOTS,mealSlots:REFUGE_MEAL_SLOTS}));schedule=base;
   vestiaire.regler(ajouterService(base,period,{minute:realMinute,zoneC:zoneCEnabled,repas:REFUGE_MEAL_SLOTS,bar:REFUGE_BAR_SLOTS,lits:REFUGE_SLEEP_SLOTS,salon:REFUGE_LOUNGE_SLOTS,cour:REFUGE_COURT_SLOTS}),t,{direct:arrival||!player&&!hadPlayer});}
  travel.advance(t,player);pumpHumans(t,player);vestiaire.avancer(t);cabines?.update(t,player,vestiaire.fermes(t));
  const process={...nanoProcess(),routine:nanoRoutine.snapshot(),occupants:NANO_TECHS.map(p=>travel.pose(p.id)).filter(Boolean)};
  const workCue=p=>nanoEnabled? nanoAnimator.cue(p,t,player,reduced,process,true) : rdWorkCue(p,t,player,reduced);
  if(t>=nextSocial||t<nextSocial-1){socialPairs=residentConversationPairs(travel.occupants());nextSocial=t+.35;}
  featured.update(t,player,relayes);
  repair.visible=phase==='reparation';triage.visible=phase==='accueil';
  for(const rig of rigs){
   const {p:original,i,body,bones:b,hip}=rig;
   const scheduled=routineIds.has(original.id),resident=scheduled?travel.pose(original.id):null;
   const p=resident??original;
   const human=humans.get(original.id+'|'+original.role)??null,current=original.backup&&!human?featured.useBackup(original.id):scheduled?!!resident:true;
   const distance=player?Math.hypot(p.x-player.x,p.z-player.z):0;
   const rdStaff=isNanoTechnician(p)&&p.role.startsWith('staff-rd-research');
   const shown=!featured.visible(p.id)&&current&&(!rdStaff||rdStaffVisible(player))&&(!player||(distance<(low?22:34)&&Math.abs((player.elevation??0)-p.y)<5.4));
   if(human){
    body.visible=false;human.root.visible=shown;human.setActive(shown);
    if(!shown){human.presented=false;continue;}count++;
    const reveal=!human.presented;human.presented=true;
    if(p.role==='sleep'){
     // Use the existing animated body, posed once, with only a tiny breathing
     // movement while it rests. No extra animation mixer or additional assets.
     const bedKey=p.slot;
     if(human.sleepKey!==bedKey){
      human.setIntent({vx:0,vz:0,crouch:false,sit:false,armed:false,look:null,refugeActivity:null});
      human.state.sit=0;human.root.rotation.set(0,0,0,'YXZ');
      human.update(.016);
      human.sleepBase=placeSleepingResident(T,human.root,human.bones,p);
      human.sleepKey=bedKey;
     }
     human.root.position.y=human.sleepBase+(reduced?0:Math.sin(t*1.52+i*1.9)*.0025);
     human.setActive(false);continue;
    }
    const waking=human.sleepKey!==null&&human.sleepKey!==undefined;human.sleepKey=null;
    const rdCue=rdStaff?workCue(p):null;
    const social=residentSocialCue(p,socialPairs.get(p.id),t,reduced),near=residentLook(p,player,{reduced}),look=rdCue?.look??(social.speaking+social.listening>.08?social.look:near??social.look),c=refugeBodyCue(p.role,i,t,reduced,!!look),activity=rdCue?.activity??residentNaturalActivity(p,i,t,social,reduced);
    // Les postes gardent le cap de l'ancien modèle (regard vers +Z à yaw 0) ; le jeu regarde −Z : on ajoute π.
    const loungeDepth=(p.role==='lounge'||p.role==='rise'&&p.previousRole==='lounge')?loungeFit.depth*(reveal||waking?Number(c.sitting):human.state.sit):0;
    human.root.position.set(p.x-Math.sin(p.yaw||0)*loungeDepth,p.y-.004,p.z-Math.cos(p.yaw||0)*loungeDepth);human.root.rotation.set(0,poseYaw(human,p,dt,reveal||waking)+Math.PI,0,'YXZ');
    if(reveal||waking)human.state.sit=Number(c.sitting);
    if(c.sitting||p.role==='rise')human.seatDrop=p.sitDrop??((p.role==='lounge'||p.previousRole==='lounge')?loungeFit.drop:.40);
    if(look){human.refugeLook??=new T.Vector3();human.refugeLook.set(look.x,look.y,look.z);}
    human.setIntent({vx:p.vx??0,vz:p.vz??0,crouch:false,sit:c.sitting,sitDrop:human.seatDrop??.40,look:look?human.refugeLook:null,refugeActivity:activity});
    // Caché par un mur (decor-visible.js) : il garde sa pose. Loin, sur téléphone : une image sur deux.
    if(human.peau===undefined){human.peau=null;human.root.traverse(o=>{if(o.isSkinnedMesh)human.peau??=o;});}
    const du=Math.min(.1,(human.retard||0)+dt);if(!reveal&&(human.peau?.layers.mask===0||low&&distance>9&&(tour+i)%2)){human.retard=du;continue;}
    human.retard=0;if(du>0||reveal||waking)human.update(du||.016);
    if(rdCue?.speech&&human.bones?.jaw)rdDialogue=rdCue.speech;
    continue;
   }
   body.visible=shown; // Transition sans apparition : le mannequin animé garde sa place jusqu'à la tenue prête.
   if(!body.visible){rig.presented=false;continue;}count++;
   const reveal=!rig.presented;rig.presented=true;
   const rdCue=rdStaff?workCue(p):null;
    const social=residentSocialCue(p,socialPairs.get(p.id),t,reduced),near=residentLook(p,player,{reduced}),look=rdCue?.look??(social.speaking+social.listening>.08?social.look:near??social.look),c=refugeBodyCue(p.role,i,t,reduced,!!look),activity=rdCue?.activity??residentNaturalActivity(p,i,t,social,reduced);
   if(p.role==='sleep'){
    const bedKey=p.slot;
    if(rig.sleepKey!==bedKey){
     b.Pelvis.position.y=hip;b.Chest.rotation.set(.02,0,0);b.Head.rotation.set(0,.035,0);
     for(const [side,k] of [[-1,'L'],[1,'R']]){
      b['Upper'+k].rotation.set(-.04,0,.08*side);
      b['Elbow'+k].rotation.x=-.14;
      b['Thigh'+k].rotation.x=-.06;b['Knee'+k].rotation.x=.12;b['Foot'+k].rotation.x=-.04;
     }
     rig.sleepBase=placeSleepingResident(T,body,b,p,{legacy:true});rig.sleepKey=bedKey;
    }
    body.position.y=rig.sleepBase+(reduced?0:Math.sin(t*1.52+i*1.9)*.0025);
    continue;
   }
   const waking=rig.sleepKey!==null&&rig.sleepKey!==undefined;rig.sleepKey=null;
   const cook=p.role.startsWith('staff-canteen');
   // The two cooks work asynchronously: serving hand / steadying hand.
   const serving=cook&&!reduced?.5+.5*Math.sin(t*.92+i*2.7):0;
   rig.sitMix=residentSeatBlend(rig.sitMix??0,c.sitting,dt,reveal||waking);
   if(c.sitting||p.role==='rise'){rig.seatDrop=p.sitDrop??((p.role==='lounge'||p.previousRole==='lounge')?.242:.402);rig.seatLounge=p.role==='lounge'||p.previousRole==='lounge';}
   const flex=rig.sitMix*(rig.seatLounge?1.10:1.32);
   body.position.set(p.x,p.y-.004,p.z);body.rotation.set(0,poseYaw(rig,p,dt,reveal||waking),0,'YXZ');
   b.Pelvis.position.y=hip-rig.sitMix*(rig.seatDrop??.402);
   b.Chest.rotation.x=c.body+c.work*.27+rig.sitMix*.09-(activity.torso??0);b.Chest.rotation.z=activity.torsoRoll??0;const lookYaw=look?Math.atan2(Math.sin(Math.atan2(look.x-p.x,look.z-p.z)-(p.yaw||0)),Math.cos(Math.atan2(look.x-p.x,look.z-p.z)-(p.yaw||0))):c.look;rig.lookYaw=residentVisualYaw(rig.lookYaw,Math.max(-1.0,Math.min(1.0,lookYaw)),dt,{snap:reveal||waking,reduced});b.Head.rotation.y=rig.lookYaw;b.Head.rotation.x=(p.role==='lounge'?-.04:.04)+c.eat*.08-(activity.headPitch??0);
   for(const [side,k] of [[-1,'L'],[1,'R']]){
    b['Upper'+k].rotation.x=-.19-c.gesture*(side<0?.58:1)-(side===1?c.eat*.48+serving*.36:serving*.07);
    b['Elbow'+k].rotation.x=-.34-c.gesture*.58-(side===1?c.eat*.83+serving*.32:0);
    if(c.sitting){const rest=activity['contact'+k]??activity['lap'+k]??0;b['Upper'+k].rotation.x-=rest*.31;b['Elbow'+k].rotation.x-=rest*.40;}
    b['Upper'+k].rotation.z=.085*side;
    const stride=p.role==='walk'&&Math.hypot(p.vx??0,p.vz??0)>.05?Math.sin(t*7.8+i)*side*.37:0;
    b['Thigh'+k].rotation.x=-flex+stride;b['Knee'+k].rotation.x=flex*(rig.seatLounge?1.23:1.17)+Math.max(0,-stride)*.65;b['Foot'+k].rotation.x=-flex*.20;
   }
  }
  lastT=t;
 }
 update(0);
 return{get ready(){return ready;},update,rdDialogue:()=>rdDialogue,setNavigation(nav,options={}){zoneCEnabled=!!options.zoneC;nanoEnabled=options.nanoEnabled!==false;nanoProcess=options.nanoProcess??(()=>null);travel.setNavigation(nav,options);},nanoStaffVisualsReady:()=>NANO_TECHS.every(p=>rigs.some(r=>r.p.id===p.id)||[...humans.keys()].some(k=>k.startsWith(p.id+'|'))),residentOccupants:travel.occupants,habilleur:tenues,tenues:()=>({...vestiaire.stats(),...tenues.stats(),cabinesPretes:!!cabines?.stats().pret,qui:Object.fromEntries([...vestiaire.effectif().keys()].map(id=>[id,vestiaire.porte(id)]))}),stats:()=>({phase,period,localHour:realMinute===null?null:String(Math.floor(realMinute/60)).padStart(2,'0')+':'+String(realMinute%60).padStart(2,'0'),
   travel:travel.stats(),scheduled:[...schedule.values()].map(({id,role,slot,x,y,z})=>({id,role,slot,x,y,z})),
   asleep:[...schedule.values()].filter(p=>p.role==='sleep').length,
   seated:[...schedule.values()].filter(p=>isSeated(p.role)).length,
   nanoRoutine:nanoRoutine.snapshot(),humanLoad:{compact:low,pending:humanQueue.length,active:enAttente?1:0,peak:humanPeak,loaded:humans.size,distinctBodies:bodyLoads.size,failures:humanFailures},bulletin:AEGIS_LIFE[phase].headline,rdDialogue,rdStaffReady:[...humans.keys()].filter(k=>k.startsWith('rd-research')).length,loaded,cast:rigs.filter(r=>!r.p.backup).length,featured:featured.stats(),visible:count,repair:repair.visible,triage:triage.visible}),
  dispose(){disposed=true;humanQueue.length=0;bodyLoads.clear();for(const h of humans.values())h.dispose();humans.clear();tenues.dispose();cabines?.dispose();featured.dispose();group.removeFromParent();for(const a of assets)a.dispose();for(const m of mats)m?.dispose?.();}};
}
