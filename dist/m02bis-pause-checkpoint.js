import {START,canOccupy} from './m02bis-world.js';
const anchors=[null,[37.8,92],[21.9,84.8],[33.9,92.4],[34,88.35],[31.5,87.39],[14.5,92],[10.45,92],[4.62,82.65],[.40,81.72],[0,55],[0,20],[7.45,9.3],[-5.65,-44.3],[-5,-60.25],[-5,-77.4],[-5,-81],[.25,-85],[-13,-88],[10,-88.8],[10,-88.8]];
export function m02PauseCheckpoint(requested){
 const stage=Number.isInteger(requested)&&requested>=0&&requested<23?Math.min(requested,19):0;
 if(stage===0)return {stage,x:START.x,z:START.z,y:0,yaw:START.yaw};
 const [x,z]=anchors[stage];
 const can=(x,z)=>canOccupy(x,z,true,.30,stage>=3,stage>=6,stage>=9,stage>=10,stage>=12,stage>=14,stage>=14,stage>=15,stage>=18,stage>=19);
 function valid(x,z){
  return can(x,z)&&[[.5,0],[-.5,0],[0,.5],[0,-.5]].some(([dx,dz])=>can(x+dx*.5,z+dz*.5)&&can(x+dx,z+dz));
 }
 if(valid(x,z))return {stage,x,z,y:0};
 for(let d=.15;d<=2.4;d+=.15)for(let i=0;i<16;i++){
  const u=x+d*Math.cos(i*Math.PI/8),v=z+d*Math.sin(i*Math.PI/8);
  if(valid(u,v))return {stage,x:u,z:v,y:0};
 }
 return null;
}
