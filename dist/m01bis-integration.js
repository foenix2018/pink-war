import {canOccupy,GREENHOUSE_END} from './m01bis-world.js?v=campagne-1';
import {creusetCampaignURL} from './m01-creuset-route.js?v=1';
const legacyPoints={
 'x-cour':[0,-2.1,19.1,0],'x-garde':[1,0,-1.7,0],'x-vestiaires':[2,0,-10.0,0],
 'x-groupe':[3,0,-15.2,0],'x-remise':[5,0,-31.0,0],'x-sortie':[7,3.8,-41.8,0],
 power:[10,28.0,-54.39,0],archive:[10,28.0,-54.39,0],workshop:[12,28.12,-67.25,0],
 investigation:[13,28.0,-79.2,0],sabotage:[15,57.2,-87.5,-Math.PI*.5],
 exit:[16,83.5,-92.3,-Math.PI*.5],
 'x-route':[18,118.6,-86.05,Math.PI],'x-entree':[19,118.65,-66.18,Math.PI],
 'x-bivouac':[20,118.62,-63.9,Math.PI],'x-copie':[21,115.88,-45.9,0],
 'x-depart':[23,115.88,-45.9,0],'x-fin':[27,116.48,-16.5,0]
};
export function migrateM01ToRebuilt(extension,core,hero){
 const accepted=[extension,core].filter(s=>s?.characterId===hero&&legacyPoints[s.stage]);
 if(!accepted.length||!['ghju','lylu'].includes(hero))return null;
 const s=accepted.sort((a,b)=>(b.savedAt||0)-(a.savedAt||0))[0];
 const [stage,x,z,yaw]=legacyPoints[s.stage];
 if(!canOccupy(x,z,.29,stage>=6,true,stage>=9,stage>=11,stage>=14,stage>=16,stage>=18,stage>=20,stage>=24,stage>=26))return null;
 const carried={};
 for(const n of ['weaponIndex','health','shield','charges'])if(Number.isFinite(s[n]))carried[n]=s[n];
 for(const n of ['ammo','owned'])if(Array.isArray(s[n]))carried[n]=s[n].slice(0,128);
 if(s.dualAmmo&&typeof s.dualAmmo==='object'&&!Array.isArray(s.dualAmmo))carried.dualAmmo={...s.dualAmmo};
 return {stage,x,z,yaw,groupeComplete:stage>=5,archiveComplete:stage>=24,carried};
}
export function chapterOneNext({hero,official,search}){
 if(official)return creusetCampaignURL(hero,search);
 const incoming=new URLSearchParams(search);
 const params=new URLSearchParams({character:hero==='lylu'?'lylu':'ghju'});
 for(const name of ['renderer','quality'])if(incoming.has(name))params.set(name,incoming.get(name));
 return './niveau2bis.html?'+params;
}

// The run checkpoint and durable campaign unlock are intentionally independent.
// A completed run never supplies a player position for a new entry.
export function planM01Entry({resume,rebuilt,legacy=()=>null,legacyFinished=()=>false}={}){
 if(resume==='0')return {checkpoint:null,completedRun:false};
 if(rebuilt?.stage===GREENHOUSE_END)return {checkpoint:null,completedRun:true};
 if(rebuilt)return {checkpoint:rebuilt,completedRun:false};
 const old=legacy();
 if(old?.extension?.stage==='x-fin'&&legacyFinished())return {checkpoint:null,completedRun:true};
 return {checkpoint:old?.checkpoint??null,completedRun:false};
}
