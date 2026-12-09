import {m02bisKit} from './m02bis-kit-data.js';
import {validM02Checkpoint} from './m02-checkpoint-index.js';
import {M02_STREET_CHECKPOINTS} from './m02-street.js';
import {STAGE as CANON} from './m02-extension-layout.js';
import {canOccupy} from './m02bis-world.js?v=quai-1';
const stages={
 'x-arrivee':0,'x-dispensaire':1,'x-radio':3,'x-eclaireurs':7,'x-grille':8,
 'x-tour':15,'x-badge':16,'x-coffre':17,'x-manifeste':18,'x-quai':19,'x-fin':21
};
// Pure handoff candidate for a future, explicitly approved campaign cut-over.
// Never mutate localStorage, never mix heroes, and do not infer a player's choice.
export function planM02bisCheckpoint(original,hero){
 if(!['ghju','lylu'].includes(hero)||!validM02Checkpoint(original,hero))return null;
 const street=original.stage==='x-rue';
 const i=street?(original.streetStage??0):null;
 let stage=street?10+i:stages[original.stage];
 if(original.stage==='x-radio'&&original.version===2&&original.done?.includes('batterie'))stage=5;
 if(!Number.isInteger(stage))return null;
 const stable=street?M02_STREET_CHECKPOINTS[i]:CANON[original.stage]?.checkpoint;
 if(!stable)return null;
 const safe={
  0:{x:43,z:92},1:{x:20,z:92},3:{x:34,z:91.4},5:{x:31.1,z:88.9},7:{x:10,z:92},8:{x:2,z:86},
  15:{x:0,z:-78},16:{x:0,z:-84},17:{x:-10,z:-88},18:{x:-16,z:-88},19:{x:10,z:-88.8},21:{x:40,z:-88.8}
 };
 const pos=street?stable:safe[stage];
 if(!pos)return null;
 const y=street?stable.elevation||0:0;
 if(y===0&&!canOccupy(pos.x,pos.z,true,.27,stage>=3,stage>=6,stage>=9,stage>=10,stage>=12,stage>=14,stage>=14,stage>=15,stage>=18,stage>=19))return null;
 return {copyOnly:true,hero,sourceStage:original.stage,data:{x:pos.x,z:pos.z,y,yaw:stable.yaw,stage,seenIntro:stage>0,patrolCleared:street?(i>1||i===1&&!!original.patrolCleared):stage>=15,choice:null,kit:m02bisKit(original,hero)}};
}
