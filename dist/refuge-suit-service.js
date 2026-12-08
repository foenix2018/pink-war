export const SUIT_SERVICE_DURATION=2;
// The refuge workbench operates a single deposited suit. Nothing changes until
// the player connects the bench, confirms the test, and the save succeeds.
const NONE=()=>({phase:'idle',progress:0});

export function suitServiceAvailability({civil=false,level=1,selected=level,cell=null,shield=0,capacity=0}={}){
 if(!civil)return 'wearing';
 if(level!==selected||!cell?.loaded||cell.tier!==level||cell.phase!=='ready')return 'cylinder';
 if(!(capacity>0))return 'no-shield';
 if(shield>=capacity)return 'full';
 return 'available';
}

export function createRefugeSuitService({onChange=()=>{},commit=()=>false,duration=SUIT_SERVICE_DURATION}={}){
 let state=NONE(),identity=null;
 const change=next=>{state=next;onChange({...next});return true;};
 function reset(){identity=null;return change(NONE());}
 function live(target){return target?.id===identity&&suitServiceAvailability(target)==='available';}
 function connect(target){
  if(!['idle','failed'].includes(state.phase)||suitServiceAvailability(target)!=='available'||!target.id)return false;
  identity=target.id;return change({phase:'connected',progress:0});
 }
 function run(target){
  if(state.phase!=='connected'||!live(target))return false;
  return change({phase:'running',progress:0});
 }
 function tick(dt,target){
  if(!['connected','running'].includes(state.phase))return false;
  if(!live(target))return reset();
  if(state.phase!=='running'||!(dt>0)||!Number.isFinite(dt))return false;
  const progress=Math.min(1,state.progress+Math.min(.1,dt)/duration);
  if(progress<1)return change({phase:'running',progress});
  let saved=false;
  try{saved=commit(target)===true;}catch{}
  return change({phase:saved?'done':'failed',progress:saved?1:0});
 }
 return {connect,run,tick,reset,snapshot:()=>({...state})};
}
