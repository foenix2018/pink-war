// Fictional shot families for Pink Wars. The launch event and the moving bolt
// carry the same tag so the speed, pulse silhouette and sound agree.
export const enemyDischargeKind=(form,weapon)=>{
  if(weapon==='bastion-pulse'||weapon==='nova'||['brute','bulwark','bastion'].includes(form))return 'heavy';
  if(weapon==='thorn'||weapon==='lance'||form==='listener')return 'rail';
  if(weapon==='rec04-ion'||weapon==='probe'||['probe','seer','scuttler','rec04','rec02'].includes(form))return 'pulse';
  return 'burst';
};
export const ENEMY_FLIGHT_SCALE=Object.freeze({burst:1.13,rail:1.48,pulse:1,heavy:.72});
