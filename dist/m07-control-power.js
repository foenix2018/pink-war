export const VEILLE_DOCK=Object.freeze({dx:32.82,dz:-3.48,radius:.43,height:1.07,reach:2.38});
export const veilleRoomContains=(ch,centreZ,p)=>!!p&&p.x-ch.x>=26.25&&p.x-ch.x<=33.75&&Math.abs(p.z-centreZ)<4.25;
export const veilleName=hero=>hero==='lylu'?'Cara':'Gaby';
const smooth=x=>{const t=Math.max(0,Math.min(x,1));return t*t*(3-2*t);};
export function createVeilleSequence(){
 let phase='off',age=0;
 return {
  start(){if(phase!=='off')return false;phase='approach';age=0;return true;},
  reset(){phase='off';age=0;},
  advance(dt,inside){
   if(phase==='off'||phase==='on')return;
   if(!inside){phase=phase==='approach'?'off':'on';age=0;return;}
   if(!Number.isFinite(dt)||dt<=0)return;
   age+=dt;
   phase=age>=2.55?'on':age>=1.82?'depart':age>=1.11?'boot':'approach';
  },
  state(){
   return {phase,age,power:phase==='on'?1:(phase==='boot'||phase==='depart')?smooth((age-1.11)/.55):0,
    docked:phase==='boot',busy:phase==='approach'||phase==='boot'||phase==='depart'};
  }
 };
}
