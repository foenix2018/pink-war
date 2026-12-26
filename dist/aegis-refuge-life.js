import {loadCrowdPack} from './campaign-crowd.js';
import {createHumanActor,loadHumanBody,loadHumanClips,HUMAN_CIVIL} from './human-actor.js?v=melee-1';
import {createAegisFeaturedCast} from './aegis-featured-cast.js';
import {REFUGE_STAFF,REFUGE_DINING_CHAIRS} from './aegis-refuge-layout.js?v=forum-v1';
import {refugeDayPeriod,planRefugeResidents,placeSleepingResident} from './aegis-resident-clock.js';
import {createResidentTravel} from './aegis-resident-travel.js';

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
 'habitant-ouest':'H_OUEST','habitant-est':'H_EST','forum-intake':'H_FORUM',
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
const routineIds=new Set(AEGIS_ROUTINE_RESIDENTS.map(p=>p.id));
const isSeated=r=>r==='meal'||r==='lounge'||r==='bar';
export function refugeBodyCue(role,index,t,reduced=false,near=false){
 const r=reduced?0:Math.sin(t*.73+index*1.12),u=reduced?0:Math.sin(t*1.11+index*.47);
 const sitting=isSeated(role),active=role==='chat'||role==='brief'||role==='staff-briefing-officer'||role==='staff-forum-intake';
 const eat=(role==='meal'||role==='bar')&&!reduced?Math.max(0,Math.sin(t*.42+index*1.93))**4:0;
 const cook=role.startsWith('staff-canteen');
 return {sleeping:role==='sleep',sitting,drop:sitting?(role==='lounge'?.242:.402):0,body:.065+r*.026,
  look:(near?.17:0)+r*.14,gesture:(active?.23:role==='repair'?.40:cook?.29:.086)+(active?u*.18:u*.11),
  eat,work:role==='repair'?.4+u*.16:0};
}

// Clone existing lightweight rig geometry only for a post whose detailed file fails.
export const REFUGE_BACKUP_CAST=Object.freeze({
 'briefing-officer':'H_FORUM','logistics-operator':'H_REPARATION'
});
export function createRefugeLife(T,root,{low=false,maraHere=true,loadCrowd=loadCrowdPack,loadFeatured,loadHumans=async ids=>({clips:await loadHumanClips(),bodies:await Promise.all(ids.map(loadHumanBody))}),now=()=>new Date()}={}){
 const group=new T.Group();group.name='AEGIS / habitants et bulletin du refuge';root.add(group);
 const model=new T.Group();model.name='AEGIS / personnages du refuge';group.add(model);
 let phase='quotidien',period='matin',disposed=false,loaded=false,count=0,realMinute=null,nextClock=-Infinity,schedule=new Map(),scheduleKey='';
 const assets=new Set(),mats=new Set(),rigs=[],travel=createResidentTravel();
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
 const humans=new Map();let humansTried=false,lastT=null;
 function startHumans(people){
  if(humansTried)return;humansTried=true;
  const ids=people.map((_,i)=>HUMAN_CIVIL[(i*5+2)%HUMAN_CIVIL.length]);
  Promise.resolve().then(()=>loadHumans(ids)).then(({clips,bodies})=>{
   if(disposed)return;
   people.forEach((p,i)=>{
    const actor=createHumanActor(ids[i],bodies[i],clips,{seed:301+i});actor.setIntent({armed:false});
    actor.root.visible=false;actor.root.name='AEGIS / '+p.id+' / humain';actor.root.userData.shadowActor={scale:.80};model.add(actor.root);humans.set(p.id+'|'+p.role,actor);
   });
  }).catch(error=>console.warn('AEGIS / habitants réalistes indisponibles (repli sur les mannequins)',error?.message||error));
 }
 let ready=null,crowdAttempts=0,retryAt=0,lastUpdate=0;
 function start(){crowdAttempts++;return ready=Promise.resolve().then(()=>loadCrowd('planque'))
 .then(glb=>{
  if(disposed){glb.scene.traverse(o=>{if(o.isMesh){o.geometry?.dispose();o.material?.dispose?.();}});return;}
  glb.scene.traverse(o=>{if(o.isMesh){assets.add(o.geometry);mats.add(o.material);}});
  const people=REFUGE_STAFF.filter(p=>Object.hasOwn(REFUGE_CROWD_STAFF,p.id)).map(p=>({...p,variant:REFUGE_CROWD_STAFF[p.id],role:'staff-'+p.id})).concat(AEGIS_EXTRA_SEATS);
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
 let tour=0;
 function update(t,player,complete=[]){
  if(disposed)return;
  lastUpdate=t;
  if(t>0&&!ready&&crowdAttempts<2&&t>=retryAt)start();
  phase=refugeLifePhase(complete);count=0;tour++;
  // Re-read the device's real local hour (including timezone changes) on
  // arrival and every two game seconds; never advance the schedule by game time.
  if(t>=nextClock||t<nextClock-3||realMinute===null){
   const date=now();period=refugeDayPeriod(date);realMinute=date.getHours()*60+date.getMinutes();nextClock=t+2;
  }
  const key=phase+'|'+period;
  if(scheduleKey!==key){scheduleKey=key;schedule=planRefugeResidents(AEGIS_ROUTINE_RESIDENTS,phase,period);travel.assign(schedule,t);}
  travel.advance(t,player);
  featured.update(t,player);
  repair.visible=phase==='reparation';triage.visible=phase==='accueil';
  for(const rig of rigs){
   const {p:original,i,body,bones:b,hip}=rig;
   const scheduled=routineIds.has(original.id),resident=scheduled?travel.pose(original.id):null;
   const p=resident??original;
   const current=original.backup?featured.useBackup(original.id):scheduled?!!resident:true;
   const distance=player?Math.hypot(p.x-player.x,p.z-player.z):0;
   const shown=!featured.visible(p.id)&&current&&(!player||(distance<(low?22:34)&&Math.abs((player.elevation??0)-p.y)<5.4));
   const human=!original.backup?humans.get(original.id+'|'+original.role):null;
   if(human){
    body.visible=false;human.root.visible=shown;human.setActive(shown);
    if(!shown)continue;count++;
    if(p.role==='sleep'){
     // Use the existing animated body, posed once, with only a tiny breathing
     // movement while it rests. No extra animation mixer or additional assets.
     const bedKey=p.slot+'|'+phase;
     if(human.sleepKey!==bedKey){
      human.setIntent({vx:0,vz:0,crouch:false,sit:false,armed:false,look:null});
      human.state.sit=0;human.root.rotation.set(0,0,0,'YXZ');
      human.update(.016);
      human.sleepBase=placeSleepingResident(T,human.root,human.bones,p);
      human.sleepKey=bedKey;
     }
     human.root.position.y=human.sleepBase+(reduced?0:Math.sin(t*1.52+i*1.9)*.0025);
     human.setActive(false);continue;
    }
    human.sleepKey=null;
    const c=refugeBodyCue(p.role,i,t,reduced,distance<2.4),dt=lastT===null||t===lastT?0.016:Math.min(.1,Math.max(.001,t-lastT));
    // Les postes gardent le cap de l'ancien modèle (regard vers +Z à yaw 0) ; le jeu regarde −Z : on ajoute π.
    human.root.position.set(p.x,p.y-.004,p.z);human.root.rotation.set(0,p.yaw+Math.PI,0,'YXZ');
    human.setIntent({vx:p.vx??0,vz:p.vz??0,crouch:false,sit:c.sitting,sitDrop:p.sitDrop??(p.role==='lounge'?.30:.40)});
    // Caché par un mur (decor-visible.js) : il garde sa pose. Loin, sur téléphone : une image sur deux.
    if(human.peau===undefined){human.peau=null;human.root.traverse(o=>{if(o.isSkinnedMesh)human.peau??=o;});}
    const du=(human.retard||0)+dt;if(human.peau?.layers.mask===0||low&&distance>9&&(tour+i)%2){human.retard=Math.min(.1,du);continue;}
    human.retard=0;human.update(du);
    continue;
   }
   body.visible=shown;
   if(!body.visible)continue;count++;
   const c=refugeBodyCue(p.role,i,t,reduced,distance<2.4);
   if(p.role==='sleep'){
    const bedKey=p.slot+'|'+phase;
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
   rig.sleepKey=null;
   const cook=p.role.startsWith('staff-canteen');
   // The two cooks work asynchronously: serving hand / steadying hand.
   const serving=cook&&!reduced?.5+.5*Math.sin(t*.92+i*2.7):0;
   const flex=c.sitting?(p.role==='lounge'?1.10:1.32):0;
   body.position.set(p.x,p.y-.004,p.z);body.rotation.set(0,p.yaw,0,'YXZ');
   b.Pelvis.position.y=hip-(p.sitDrop??c.drop);
   b.Chest.rotation.x=c.body+c.work*.27+(c.sitting?.09:0);b.Head.rotation.y=c.look;b.Head.rotation.x=(p.role==='lounge'?-.04:.04)+c.eat*.08;
   for(const [side,k] of [[-1,'L'],[1,'R']]){
    b['Upper'+k].rotation.x=-.19-c.gesture*(side<0?.58:1)-(side===1?c.eat*.48+serving*.36:serving*.07);
    b['Elbow'+k].rotation.x=-.34-c.gesture*.58-(side===1?c.eat*.83+serving*.32:0);
    b['Upper'+k].rotation.z=.085*side;
    const stride=p.role==='walk'&&Math.hypot(p.vx??0,p.vz??0)>.05?Math.sin(t*7.8+i)*side*.37:0;
    b['Thigh'+k].rotation.x=-flex+stride;b['Knee'+k].rotation.x=flex*(p.role==='lounge'?1.23:1.17)+Math.max(0,-stride)*.65;b['Foot'+k].rotation.x=-flex*.20;
   }
  }
  lastT=t;
 }
 update(0);
 return{get ready(){return ready;},update,setNavigation:travel.setNavigation,stats:()=>({phase,period,localHour:realMinute===null?null:String(Math.floor(realMinute/60)).padStart(2,'0')+':'+String(realMinute%60).padStart(2,'0'),
   travel:travel.stats(),scheduled:[...schedule.values()].map(({id,role,slot,x,y,z})=>({id,role,slot,x,y,z})),
   asleep:[...schedule.values()].filter(p=>p.role==='sleep').length,
   seated:[...schedule.values()].filter(p=>isSeated(p.role)).length,
   bulletin:AEGIS_LIFE[phase].headline,loaded,cast:rigs.filter(r=>!r.p.backup).length,featured:featured.stats(),visible:count,repair:repair.visible,triage:triage.visible}),
  dispose(){disposed=true;for(const h of humans.values())h.dispose();humans.clear();featured.dispose();group.removeFromParent();for(const a of assets)a.dispose();for(const m of mats)m?.dispose?.();}};
}
