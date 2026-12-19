/** Les Sables muets: authored encounters and bounded reinforcement queues. */
const guard=(form,...path)=>({form,path});
const entry=[
 guard('stalker',[9,38],[10.8,41.2],[11,47]),
 guard('synth',[-8.35,53],[-8.4,56.5],[-11,57.4]),
 guard('stalker',[-7.75,38.2],[-7.9,41.2],[-8.35,45.1]),
 guard('synth',[9,54],[11.3,52],[10.65,46]),
 guard('stalker',[1.1,56.5],[-2.2,56.9],[-6.3,57.4]),
 guard('synth',[2.65,40.5],[1.0,39.6],[-1.95,39.8]),
];
const react=[
 guard('stalker',[11.8,58.4],[9.2,58.1],[9,53.35]),
 guard('synth',[6.8,59],[4.3,57.4],[6.85,54.8]),
 guard('stalker',[-10.8,59.15],[-8.5,58.1],[-6.9,55.8]),
];
const intercepted=[
 guard('synth',[11.5,34.8],[9.3,36.6],[10.9,41.1]),
 guard('stalker',[-1.85,59.0],[-4.8,58.7],[-7.8,57.75]),
 guard('stalker',[8.9,41.2],[9.2,46.6],[12.15,47.5]),
];

const alarmWave=[
 guard('synth',[-8.75,47.4],[-8.02,48.4],[-7.74,46.6]),
 guard('synth',[-4.5,56.9],[-6.85,56.5],[-8.0,56.65]),
 guard('synth',[-8.58,58.8],[-8.77,57.4],[-8.48,55.7]),
 guard('synth',[.8,56.3],[-1.85,55.7],[-3.4,56.5]),
 guard('synth',[-8.42,42.4],[-8.65,46.3],[-7.75,45.2]),
 guard('stalker',[-3.11,59.15],[-5.37,58.68],[-7.38,57.9]),
 guard('synth',[-12.6,58.5],[-10.87,57.3],[-8.7,56.6]),
 guard('synth',[1.9,59.35],[-1.4,58.9],[-2.65,56.85]),
 guard('synth',[-8.83,39.14],[-8.7,42.24],[-8.46,45.8]),
];
// Air units enter above the unobstructed perimeter aisles, not inside the core or balcony supports.
const airRoutes=[
 guard('probe',[-8.75,46.6],[-8.57,42.4],[-8.42,49.0]),
 guard('probe',[9.7,51.8],[10.8,43.6],[7.8,55.8]),
 guard('probe',[-8.1,59.15],[-11.3,58.4],[-8.8,56.2]),
 guard('probe',[1.45,58.4],[2.5,55.7],[-2.15,56.3]),
];
const withRole=(route,form)=>({...route,form});
const asAlert=(route,wave)=>({...route,ambush:true,wave});
const draw=(pool,rng)=>pool.splice(Math.min(pool.length-1,Math.floor(rng()*pool.length)),1)[0];
function firstWave(low){
 const first=[withRole(alarmWave[0],'spectre'),airRoutes[0],withRole(alarmWave[1],'trooper'),alarmWave[2],
  alarmWave[3],withRole(alarmWave[4],'spectre'),alarmWave[5],airRoutes[2],alarmWave[7]];
 return first.slice(0,low?7:9).map(g=>asAlert(g,1));
}
// This floor detachment is already stationed in the facility; it doesn't need a radio call.
const localDetail=()=>[withRole(alarmWave[0],'spectre'),airRoutes[0],withRole(alarmWave[1],'trooper')]
 .map(g=>({...asAlert(g,0),source:'local'}));

export function onSablesServiceApproach(p,{doorOpen=false,spiral=false}={}){
 const y=p?.elevation??0;
 if(y<3.12)return false;
 if(spiral)return true;
 if(!p||!doorOpen)return false;
 // Meet the upper end of the ramp a little before the lookout: enemies arrive
 // below it while the player is still walking, not after a narrow tile is crossed.
 const onRamp=p.x>=-12.25&&p.x<=-9.75&&p.z>=48.85&&p.z<=51.1;
 const onLookout=p.x>=-12.25&&p.x<=-6.95&&p.z>=51.1&&p.z<=55.8;
 return onRamp||onLookout;
}

function followUp(low,rng,previous,id){
 const count=(low?4:5)+Math.min(3,Math.floor(rng()*4));
 const ground=alarmWave.slice(), air=airRoutes.slice(), roster=[];
 if(air.length>1&&previous) {const i=air.findIndex(g=>g.path===previous);if(i>=0)air.splice(i,1);}
 const lead=draw(air,rng);
 roster.push(lead,withRole(draw(ground,rng),'synth'),withRole(draw(ground,rng),'spectre'));
 while(roster.length<count){
  if(!low&&roster.length===4&&rng()<.54&&air.length)roster.push(draw(air,rng));
  else roster.push(withRole(draw(ground,rng),rng()<.36?'spectre':'synth'));
 }
 // Fisher-Yates: the first contact is not always the same role or entrance.
 for(let i=roster.length-1;i>0;i--){
  const j=Math.min(i,Math.floor(rng()*(i+1)));[roster[i],roster[j]]=[roster[j],roster[i]];
 }
 return {roster:roster.map(g=>asAlert(g,id)),lead:lead.path};
}

export function createSablesPatrols(low=false,startStep=1,random=Math.random){
 const entered=[false,startStep>=4,startStep>=5], pending=[], reinforcements=[], detail=[];
 const limit=low?5:8, alarmLimit=limit+2, aerialLimit=low?1:2;
 let due=0, alarmDue=0, spawned=0, alarmSpawned=0, alarmTriggered=false, alarmWaveId=0,
  radioClosed=startStep>=7, previousAir=airRoutes[0].path, localTriggered=false, localSpawned=0;
 function alarm(time){
   if(alarmTriggered||radioClosed)return false;
   alarmTriggered=true;alarmWaveId=1;alarmDue=time+.35;
   reinforcements.push(...firstWave(low));
   return true;
 }
 function closeRelay(){radioClosed=true;pending.length=0;reinforcements.length=0;}
 return {
  alarm, closeRelay,
  service(time){
   if(!radioClosed)return alarm(time)?'radio':null;
   if(localTriggered||alarmSpawned>0)return null;
   localTriggered=true;alarmDue=time+.25;
   detail.push(...localDetail());
   return 'local';
  },
  isAlarmTriggered:()=>alarmTriggered,
  isStopped:()=>radioClosed,
  update({step,inside,time,enemies,spawn,alarmAlive=Infinity,airborne=0,onWave}){
   if(!entered[0]&&inside&&step>=3){
    entered[0]=true;
    for(const g of low?entry.slice(0,5):entry)if(spawn(g))spawned++;
    due=time+1.6;
   }
   if(!entered[0])return;
   if(step>=7&&!radioClosed)closeRelay();
   if(radioClosed){
    if(!detail.length||enemies>=alarmLimit||time<alarmDue)return;
    const i=detail.findIndex(g=>(g.form!=='probe'||airborne<aerialLimit)&&spawn(g));
    if(i>=0){detail.splice(i,1);localSpawned++;spawned++;alarmDue=time+(low?.56:.41);}
    return;
   }
   if(step>=4&&!entered[1]){entered[1]=true;pending.push(...react);}
   if(step>=5&&!entered[2]){entered[2]=true;pending.push(...(low?intercepted.slice(0,2):intercepted));}
   if(alarmTriggered&&!reinforcements.length&&alarmAlive<=2){
    const next=followUp(low,random,previousAir,++alarmWaveId);
    previousAir=next.lead;
    reinforcements.push(...next.roster);
    alarmDue=time+.65+random()*.72;
    onWave?.(alarmWaveId,next.roster.length,alarmAlive);
   }
   if(reinforcements.length){
    if(enemies>=alarmLimit||time<alarmDue)return;
    const i=reinforcements.findIndex(g=>(g.form!=='probe'||airborne<aerialLimit)&&spawn(g));
    if(i>=0){
     reinforcements.splice(i,1);alarmSpawned++;spawned++;
     alarmDue=time+(low?.58:.40)+random()*(low?.27:.22);
    }
    return;
   }
   // While the alarm is live, reserve scene capacity for its incoming wave.
   if(alarmTriggered||!pending.length||enemies>=limit||time<due)return;
   if(spawn(pending[0])){pending.shift();spawned++;due=time+1.1;}
  },
  stats:()=>({spawned,pending:pending.length,limit,alarmTriggered,alarmSpawned,
   alarmPending:reinforcements.length,alarmLimit,alarmWaveId,aerialLimit,radioClosed,localTriggered,localSpawned,localPending:detail.length}),
 };
}
