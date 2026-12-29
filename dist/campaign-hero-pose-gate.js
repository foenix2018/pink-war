// Presentation only. The first-person weapon is a separate rig; its model,
// HUD, state and game clock keep updating. A hidden 3P body has no visible
// skin/foot/cloth pose to evaluate. On reveal, explicitly reset stale foot
// anchors using the existing native presentationSnap path, not gameplay.
export function createCampaignHeroPoseGate(){
 let hidden=false,skipped=0,evaluated=0,resumed=0;
 function sample({view,tracked=false,visible=true}={}){
  if(view==='fps'&&!tracked&&!visible){hidden=true;skipped++;return {evaluate:false,snap:false};}
  const snap=hidden;hidden=false;evaluated++;if(snap)resumed++;
  return {evaluate:true,snap};
 }
 return {sample,reset(){hidden=false;},stats:()=>({hidden,skipped,evaluated,resumed})};
}
