import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

export const MOBILE_SCENARIOS=Object.freeze(['stand','planque-tenues','n11-traversee','n19-ordre']);
export const MOBILE_RATINGS=Object.freeze({
 reference:{minFPS:57,maxP95:20,maxP99:33.4,maxStalls:.005},
 fallback:{minFPS:29,maxP95:36,maxP99:50,maxStalls:.01}
});
const MIN_ACTIVE_MS=600000;
const MIN_COLD_RUNS=3;
const CHECKS=['touchControls','pauseResume','audioDirection','objectivesReadable','checkpointResume'];
const mean=a=>a.reduce((s,n)=>s+n,0)/a.length;
const percentile=(sorted,q)=>sorted[Math.ceil(q*sorted.length)-1];
const numeric=(v,min)=>Number.isFinite(v)&&v>=min;
const round=n=>Number(n.toFixed(2));

export function gradeMobileRun(run={}){
 if(run===null||typeof run!=='object')return {status:'invalid',errors:['Le rapport doit être un objet.']};
 const device=run.device||{},render=run.renderer;
 const frames=run.presentedFrameIntervalsMs;
 const errors=[];
 if(!Array.isArray(frames)||!frames.length||frames.length>360000||frames.some(x=>!Number.isFinite(x)||x<=0)){
  return {status:'invalid',errors:['presentedFrameIntervalsMs doit contenir des durées strictement positives.']};
 }
 const ordered=[...frames].sort((a,b)=>a-b);
 const durationMs=mean(frames)*frames.length;
 const stats={seconds:round(durationMs/1000),fps:round(frames.length*1000/durationMs),
  p95Ms:round(percentile(ordered,.95)),p99Ms:round(percentile(ordered,.99)),
  longFrames:frames.filter(x=>x>50).length};
 const cold=run.coldStartMs;
 if(Array.isArray(cold)&&cold.length>=MIN_COLD_RUNS&&cold.every(x=>numeric(x,1))){
  stats.coldMedianMs=round(percentile([...cold].sort((a,b)=>a-b),.5));stats.coldWorstMs=Math.max(...cold);
 }else errors.push('Trois démarrages à froid minimum, jusqu’aux commandes actives.');
 if(device.model!=='iPhone 14 Pro'||device.physical!==true||device.browser!=='Safari'||typeof device.os!=='string'||!device.os.trim()){
  errors.push('Une mesure sur iPhone 14 Pro physique dans Safari, avec version iOS, est nécessaire pour valider.');
 }
 if(!['webgpu','webgl2'].includes(render)||!['auto','performance'].includes(run.profile))errors.push('Indiquer le moteur réel et le profil testé.');
 if(typeof run.revision!=='string'||!run.revision.trim())errors.push('Indiquer la révision mesurée.');
 if(!MOBILE_SCENARIOS.includes(run.scenario))errors.push('Utiliser l’un des quatre parcours de référence.');
 if(durationMs<MIN_ACTIVE_MS)errors.push('Dix minutes de jeu actif minimum, hors pauses et onglet masqué.');
 if(!Number.isInteger(run.crashes)||run.crashes<0||!Number.isInteger(run.contextLosses)||run.contextLosses<0){
  errors.push('Renseigner les plantages et pertes de contexte, même à zéro.');
 }
 if(CHECKS.some(k=>typeof run.checks?.[k]!=='boolean'))errors.push('La checklist commandes, pause, son, lisibilité et reprise doit être renseignée.');
 if(errors.length)return {status:'unverified',stats,errors};
 if(run.crashes||run.contextLosses||CHECKS.some(k=>!run.checks[k])){
  return {status:'blocked',stats,errors:['Perte de session ou échec d’un contrôle joueur.']};
 }
 const meets=limit=>frames.length*1000/durationMs>=limit.minFPS&&percentile(ordered,.95)<=limit.maxP95&&
  percentile(ordered,.99)<=limit.maxP99&&stats.longFrames/frames.length<=limit.maxStalls;
 const status=meets(MOBILE_RATINGS.reference)&&run.profile==='auto'&&render==='webgpu'?'reference':
  meets(MOBILE_RATINGS.fallback)?'fallback':'below-budget';
 return {status,stats,errors:[]};
}

export function gradeMobileSuite(runs){
 if(!Array.isArray(runs))return {status:'unverified',missing:MOBILE_SCENARIOS,results:[]};
 const results=runs.map(run=>({scenario:run?.scenario,revision:run?.revision,...gradeMobileRun(run)}));
 const missing=MOBILE_SCENARIOS.filter(s=>!results.some(r=>r.scenario===s&&r.status==='reference'));
 const revisions=new Set(results.filter(r=>r.status==='reference').map(r=>r.revision));
 const blockers=results.filter(r=>r.status==='blocked');
 return {status:blockers.length?'blocked':!missing.length&&revisions.size===1?'reference':'unverified',missing,mixedRevisions:revisions.size>1,results};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{
  const input=JSON.parse(readFileSync(process.argv[2]||0,'utf8'));
  const r=Array.isArray(input)?gradeMobileSuite(input):gradeMobileRun(input);
  console.log(JSON.stringify(r,null,2));if(r.status!=='reference')process.exitCode=1;
 }catch(error){console.error(error.message);process.exitCode=2;}
}
