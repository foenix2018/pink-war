// Display only. The caller supplies the outcome of the existing stealth rules.
const state=(id,hex,body,radar,alpha,rate,modulation,dash)=>
 Object.freeze({id,hex,body,radar,alpha,rate,modulation,dash:Object.freeze(dash)});
export const I2_OPTIC=Object.freeze({
 patrol:state('patrol',0xe8a45a,'#edb974','#e0a76532',.155,.46,.12,[]),
 lure:state('lure',0x69e1ef,'#73e6f4','#73dcf14a',.203,1.15,.22,[4,3]),
 sound:state('sound',0xffc257,'#ffd181','#ffc25764',.245,1.28,.26,[2,2]),
 alert:state('alert',0xff5264,'#ff7789','#ff52647c',.304,1.82,.31,[]),
 off:state('off',0x344653,'#71808a','#0000',0,0,0,[])
});
export function i2OpticState(drone,clock){
 if(drone.down)return I2_OPTIC.off;
 if((drone.opticCue==='sight'||drone.opticCue==='reinforcement'))return I2_OPTIC.alert;
 if(drone.opticCue==='sound')return I2_OPTIC.sound;
 if(drone.target&&drone.lure>clock)return I2_OPTIC.lure;
 return I2_OPTIC.patrol;
}
export function i2OpticOpacity(mode,clock,dark=false){
 const pulse=1+mode.modulation*Math.sin(clock*mode.rate*2*Math.PI);
 return mode.alpha*pulse*(dark?.73:1);
}
export function i2CurrentControl(items){
 return ['A','B','X'].find(k=>items.some(item=>item.k===k&&!item.used))??null;
}
