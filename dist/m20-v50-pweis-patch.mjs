// Local fictional procedures on the existing V50 distribution console and armoured sas.
// This overlay does not touch the meshes, actor logic, Prime, consent, or packed assets.
export function patchM20Pweis(files){
 const next={...files},mission='m20-brief-mission-v11.mjs',entry='v32-campaign-entry.mjs';
 const ch=(name,old,value)=>{const src=next[name];if(typeof src!=='string'||src.split(old).length!==2)throw Error('Convergence PWEIS : ancre non unique '+name+' '+old.slice(0,55));next[name]=src.replace(old,value);};
 ch(mission,"motifTaken=false;\n const releaseGate", "motifTaken=false,localProcedure=null;\n const releaseGate");
 ch(mission,"function switchTo(id){if(id===phase)return;phase=id;", "function switchTo(id){if(id===phase)return;localProcedure=null;phase=id;");
 ch(mission," const atConsent=()=>", ` const beginProcedure=(id,site,radius,duration)=>{if(localProcedure)return false;localProcedure={id,site,radius,duration,elapsed:0,paused:false};return true;};
 const procedureValue=()=>localProcedure?{id:localProcedure.id,target:localProcedure.site,remaining:Math.max(0,localProcedure.duration-localProcedure.elapsed),total:localProcedure.duration,progress:localProcedure.elapsed/localProcedure.duration,paused:localProcedure.paused}:null;
 const atConsent=()=>`);
 ch(mission,"get distributionVerified(){return distributionVerified;}","get distributionVerified(){return distributionVerified;},get localProcedure(){return procedureValue();}");
 ch(mission,"   const [label,detail]=labels[phase];",`   const [label,detail]=labels[phase];
   if(localProcedure){const v=procedureValue(),what=v.id==='distribution'?'la distribution':'le verrou du sas';return {target:v.target,label,detail:v.paused?'Revenir au poste pour vérifier '+what:'Rester au poste · '+Math.ceil(v.remaining)+' s · '+what};}`);
 ch(mission,"phase='centralDown';section=null;opened=false;distributionVerified=false;resetConsent();", "phase='centralDown';section=null;opened=false;distributionVerified=false;localProcedure=null;resetConsent();");
 ch(mission,"restoreCheckpoint(){if(!saved)return;phase=saved.phase;", "restoreCheckpoint(){if(!saved)return;localProcedure=null;phase=saved.phase;");
 ch(mission,"if(phase==='centralRoom'&&near(p,powerPanel,2.1,1))return {label:'Contrôler la distribution',kind:'distribution'};", "if(phase==='centralRoom'&&!localProcedure&&near(p,powerPanel,2.1,1))return {label:'Vérifier le relais de secours',kind:'distribution'};");
 ch(mission,"if(phase==='down'&&!opened&&near(p,gate,3,1))return {label:'Ouvrir la porte blindée',kind:'sas'};", "if(phase==='down'&&!opened&&!localProcedure&&near(p,gate,3,1))return {label:'Vérifier le verrou du sas',kind:'sas'};");
 ch(mission,"if(it?.kind==='distribution'){distributionVerified=true;switchTo('centralReturn');notice('DISTRIBUTION VÉRIFIÉE · RETOUR AU HANGAR');return it;}","if(it?.kind==='distribution'){beginProcedure('distribution',powerPanel,2.1,4.5);notice('RELAIS DE SECOURS · RESTER AU PUPITRE');return it;}");
 ch(mission,"if(it?.kind==='sas'){opened=true;updateWorld();notice('SAS OUVERT · RAMPE VERS PRIME');return it;}","if(it?.kind==='sas'){beginProcedure('sas',gate,3,2.8);notice('CONTRÔLE LOCAL DU SAS');return it;}");
 ch(mission,"   if(p.elevation<-38){this.restoreCheckpoint();return;}",`   if(p.elevation<-38){this.restoreCheckpoint();return;}
   if(localProcedure){const s=localProcedure;s.paused=!near(p,s.site,s.radius,1);if(!s.paused)s.elapsed=Math.min(s.duration,s.elapsed+Math.max(0,Math.min(.1,Number(dt)||0)));if(s.elapsed>=s.duration){localProcedure=null;if(s.id==='distribution'){distributionVerified=true;switchTo('centralReturn');notice('DISTRIBUTION VÉRIFIÉE · RETOUR AU HANGAR');}else if(s.id==='sas'){opened=true;updateWorld();notice('SAS OUVERT · RAMPE VERS PRIME');}}}`);
 ch(entry," if(mission.phase==='down'){\n   if(p.elevation>"," if(mission.phase==='down'&&!mission.localProcedure){\n   if(p.elevation>");
 ch(entry,"if(distributionLamp&&distributionLamp.userData.verified!==mission.distributionVerified){\n    distributionLamp.userData.verified=mission.distributionVerified;const c=mission.distributionVerified?0x4bdd82:0xffa05b;\n    distributionLamp.material.color.setHex(c);distributionLamp.material.emissive.setHex(c);\n   }",`if(distributionLamp){const s=mission.localProcedure,working=s?.id==='distribution'&&!s.paused;const state=mission.distributionVerified?'verified':working?(Math.floor(clock*3)%2?'checking':'standby'):'standby';if(distributionLamp.userData.pweisState!==state){distributionLamp.userData.pweisState=state;const c=state==='verified'?0x4bdd82:state==='checking'?0xffdf8f:0xffa05b;distributionLamp.material.color.setHex(c);distributionLamp.material.emissive.setHex(c);}}`);
 return next;
}
