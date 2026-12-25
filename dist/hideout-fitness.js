export const FITNESS_TARGET=100;
export const FITNESS_EFFECTS=Object.freeze({melee:.25,movement:.10,resistance:.15});

const program=(stat,label,reps,duration,anchor,timed=false)=>Object.freeze({stat,label,reps,duration,anchor:Object.freeze(anchor),timed});
export const FITNESS_PROGRAMS=Object.freeze({
 squat:program('strength','Squat barre',10,3.6,{x:6.85,z:5.4,yaw:Math.PI/2}),
 dumbbells:program('dexterity','Curl haltères',12,3,{x:8.75,z:7.65,yaw:Math.PI/2}),
 rower:program('endurance','Rameur',15,2.8,{x:7.30,z:10.14,yaw:-Math.PI/2}),
 treadmill:program('endurance','Course sur tapis',60,1,{x:5.55,z:5.0,elevation:.157,yaw:0},true),
 mat:program('strength','Squats au poids du corps',12,3.6,{x:9.75,z:8.966,elevation:.073,yaw:Math.PI/2}),
 // Sac de frappe : le pratiquant se tient face à l'ouest (yaw π/2), à 1 m du sac pendu au plafond, au milieu de la salle ; une répétition = un enchaînement droite-gauche.
 bag:program('strength','Sac de frappe',15,1.4,{x:9.0,z:7.759,yaw:Math.PI/2})
});

const statKeys=['strength','dexterity','endurance'];
const bounded=value=>Number.isFinite(Number(value))?Math.min(Number.MAX_SAFE_INTEGER,Math.max(0,Number(value))):0;
const count=value=>Math.floor(bounded(value));

export function normalizeFitness(saved){
 const stats=Object.fromEntries(statKeys.map(key=>[key,Math.min(FITNESS_TARGET,count(saved?.[key]))]));
 const legacy=stats.strength+stats.dexterity+stats.endurance;
 return {...stats,sessions:Math.max(legacy,count(saved?.sessions)),seconds:bounded(saved?.seconds)};
}

export function fitnessProgress(fitness){
 const sessions=normalizeFitness(fitness).sessions;
 return Math.min(FITNESS_TARGET,sessions)/FITNESS_TARGET;
}

export function fitnessBonuses(fitness){
 const progress=fitnessProgress(fitness);
 return {melee:1+FITNESS_EFFECTS.melee*progress,movement:1+FITNESS_EFFECTS.movement*progress,resistance:1-FITNESS_EFFECTS.resistance*progress};
}

export function createFitnessSession(id){
 const p=FITNESS_PROGRAMS[id];
 return p?{id,elapsed:0,reps:0,goal:p.reps,complete:false,claimed:false}:null;
}

export function advanceFitness(session,dt){
 if(!session||session.complete)return session;
 const p=FITNESS_PROGRAMS[session.id];
 const duration=p.reps*p.duration;
 session.elapsed=Math.min(duration,session.elapsed+Math.max(0,Math.min(.08,Number(dt)||0)));
 session.reps=Math.min(p.reps,Math.floor((session.elapsed+1e-7)/p.duration));
 session.complete=session.reps===p.reps;
 return session;
}

export function claimFitness(session,profile){
 if(!session?.complete||session.claimed||!profile?.fitness)return 0;
 session.claimed=true;
 const {stat,reps,duration}=FITNESS_PROGRAMS[session.id];
 const progress=normalizeFitness(profile.fitness),before=progress[stat];
 progress[stat]=Math.min(FITNESS_TARGET,before+1);
 progress.sessions=count(progress.sessions+1);
 progress.seconds=bounded(Math.round((progress.seconds+reps*duration)*1000)/1000);
 profile.fitness=progress;
 return progress[stat]-before;
}

export const FITNESS_ADDITIONS=Object.freeze([
 {id:'treadmill',name:'Tapis de course',x:6.7,z:6.724},
 {id:'mat',name:'Tapis de gym',x:6.29,z:7.27}
]);
// Sac de frappe (coordonnées de la salle avant son implantation V3) : le sac pend au plafond, au milieu de la pièce, avec plus d'un
// mètre libre tout autour (on tourne autour pour frapper) ; le tapis de course est dans l'angle nord-ouest, le tapis de sol près des casiers.
export const BAG_ADDITION=Object.freeze({id:'bag',name:'Sac de frappe',x:9.0,z:7.759});
export const BAG_SITE=Object.freeze({x:8.0,z:7.759,reach:.99,pivotY:2.55});
export const TREADMILL_SPEED=3.1;
export const TREADMILL_SIZE=Object.freeze({w:.88,d:1.75,h:.157});

export function extendFitnessLayout(layout){
 if(!layout.fitnessRuntimeRevision)return layout;
 if(!layout.fitnessEquipment.some(e=>e.id==='treadmill')){
  layout.fitnessEquipment.push(...FITNESS_ADDITIONS);
  const {x,z}=FITNESS_PROGRAMS.treadmill.anchor;
  layout.colliders.push(
   {kind:'Gym tapis de course',x,z,hx:TREADMILL_SIZE.w/2,hz:TREADMILL_SIZE.d/2,y:0,height:TREADMILL_SIZE.h},
   {kind:'Gym console du tapis',x,z:z-.46,hx:TREADMILL_SIZE.w/2,hz:.23,y:TREADMILL_SIZE.h,height:.81}
  );
 }
 if(!layout.fitnessEquipment.some(e=>e.id==='bag')){
  layout.fitnessEquipment.push({...BAG_ADDITION});
  layout.colliders.push({kind:'Gym sac de frappe',x:BAG_SITE.x,z:BAG_SITE.z,hx:.20,hz:.20,y:0,height:2.6,shape:'disc'});
 }
 return layout;
}

export function fitnessTime(seconds){
 const t=count(seconds),minutes=Math.floor(t/60);
 return minutes+' min '+String(t%60).padStart(2,'0')+' s';
}
