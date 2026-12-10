import {MACHINES,Y} from './m13-layout.js';

export const CHECKPOINT_TOWERS=Object.freeze(MACHINES.filter(p=>/^gate-[01]$/.test(p.id)).map(Object.freeze));
export const CHECKPOINT_GANTRY=Object.freeze({x:-100,y:Y+10,z:54,width:32.56,depth:1.55,
 raisedUnder:9.46,signX:-100,signY:Y+10,signZ:54.813});
export const CONTROL_LIGHTS=Object.freeze(CHECKPOINT_TOWERS.map(p=>Object.freeze({
 x:p.x,y:p.y+9.24,z:p.z+p.d*.492,w:1.34,h:.091
})));
export function m13CheckpointMode(done=[]){
 return done.includes('security-data')?'autorise':done.includes('security')?'relais':'controle';
}
