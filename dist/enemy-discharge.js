// The same fictional family drives the moving pulse and its discharge audio.
export const enemyDischargeKind=(form,weapon)=>{
  if(weapon==='bastion-pulse'||form==='bastion')return 'bastion';
  if(form==='rec02')return 'support';
  if(form==='turret')return 'sentry';
  if(weapon==='rec04-ion'||form==='rec04')return 'scout';
  if(weapon==='probe'||form==='probe')return 'rotor';
  if(weapon==='nova'||form==='brute'||form==='bulwark')return 'heavy';
  if(weapon==='thorn'||weapon==='lance'||form==='listener')return 'rail';
  if(form==='seer'||form==='scuttler')return 'pulse';
  return 'burst';
};
export const ENEMY_FLIGHT_SCALE=Object.freeze({
  burst:1.13,rail:1.48,pulse:1,heavy:.72,rotor:1,scout:1,support:1,sentry:1,bastion:1
});
