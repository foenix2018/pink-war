import {START,FIELD_SECTORS,GREENHOUSE_END,canOccupy,recoverStationPosition} from './m01bis-world.js';
const anchors=[null,[0,-1.7],[-2,-8.25],[0,-15.2],[-7.74,-20.3],[1.04,-16.5],[1.02,-34.5],[3.75,-41.8],null,[27.93,-47.49],null,[28.12,-61.97],null,[27.6,-79.2],[50.3,-87.5],null,[83.5,-92.3],[113.85,-96.8],null,null,null,[117.9,-46.8],[118.10,-46.8],[116.6,-45.9],[119.15,-42.25],null,[119.15,-20.7],[116.48,-17.24]];
export function m01CheckpointFlags(stage){
 return [stage>=6,true,stage>=9,stage>=11,stage>=14,stage>=16,stage>=18,stage>=20,stage>=24,stage>=26];
}
export function m01PauseCheckpoint(requested,save={}){
 const stage=Number.isInteger(requested)&&requested>=0&&requested<GREENHOUSE_END?Math.min(requested,27):0;
 if(stage===0)return {stage,...START};
 const flags=m01CheckpointFlags(stage);
 const point=anchors[stage]??FIELD_SECTORS[stage]?.start;
 const can=(x,z)=>canOccupy(x,z,.29,...flags);
 const clear=(q)=>{
  if(!q||!can(q.x,q.z))return false;
  return [[.60,0],[-.60,0],[0,.60],[0,-.60]].some(([dx,dz])=>[.33,.67,1].every(t=>can(q.x+dx*t,q.z+dz*t)));
 };
 function safe(x,z){
  const q={x,z};if(clear(q))return q;
  for(let d=.16;d<=1.60;d+=.16)for(let i=0;i<16;i++){
   const a=i*Math.PI/8,q={x:x+d*Math.cos(a),z:z+d*Math.sin(a)};
   if(clear(q))return q;
  }
  return null;
 }
 const result=(point&&safe(...point))??safe(save.x,save.z)??recoverStationPosition(save.x,save.z,...flags);
 return result?{...result,stage,yaw:Number.isFinite(save.yaw)?save.yaw:START.yaw}:null;
}
