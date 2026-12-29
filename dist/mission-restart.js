// One navigation hand-off for mission restarts. Never touch global progress.
export function missionRestartURL(href,kind){
 const url=new URL(href);
 url.searchParams.delete('restart');
 url.searchParams.set('resume',kind==='checkpoint'?'1':'0');
 url.searchParams.set('pause-restart',kind==='checkpoint'?'checkpoint':'level');
 return url.href;
}
export function finishMissionRestart(href=location.href,replace=(url)=>history.replaceState(history.state,'',url)){
 const url=new URL(href);
 if(!['level','checkpoint'].includes(url.searchParams.get('pause-restart')))return false;
 url.searchParams.delete('pause-restart');url.searchParams.delete('resume');
 try{replace(url.href);}catch{}
 return true;
}
export const navigateMissionRestart=kind=>location.replace(missionRestartURL(location.href,kind));
// The browser's native confirm() cannot be navigated with a DualShock on
// iPhone. The confirmation stays inside the same pause surface: no modal
// stack, no extra keyboard focus trap, and R1 never counts twice.
const RESTART_QUESTION='Repartir du début de ce niveau ? Ta progression dans les autres niveaux sera conservée.';
export function addMissionRestartActions(container,{onRestart=()=>navigateMissionRestart('level'),onCheckpoint,confirmRestart,onError=()=>{}}={}){
 if(!container||!onCheckpoint)return {get confirmationOpen(){return false;},cancelConfirmation(){return false;}};
 const doc=container.ownerDocument;let busy=false,pending=null;
 const prompt=doc.createElement('section');prompt.className='fracture-choices';prompt.hidden=true;prompt.style.gridColumn='1/-1';prompt.style.marginTop='0';prompt.dataset.pauseRestartConfirm='';prompt.setAttribute('aria-label','Confirmer le redémarrage du niveau');
 const question=doc.createElement('p');question.textContent=RESTART_QUESTION;question.setAttribute('role','status');question.style.gridColumn='1/-1';question.style.margin='0 0 8px';
 const cancel=doc.createElement('button');cancel.type='button';cancel.textContent='Annuler';cancel.dataset.pauseRestartCancel='';cancel.setAttribute('data-menu-back','');cancel.style.gridColumn='1/-1';
 const accept=doc.createElement('button');accept.type='button';accept.textContent='Recommencer le niveau';accept.className='fracture-primary';accept.dataset.pauseRestartAccept='';
 prompt.append(question,cancel,accept);
 function settle(value){
  const current=pending;if(!current)return false;
  pending=null;prompt.hidden=true;for(const [node,hidden] of current.hidden)node.hidden=hidden;
  current.origin?.focus?.({preventScroll:true});current.resolve(value);return true;
 }
 function ask(origin){
  return new Promise(resolve=>{
   const hidden=[...container.children].filter(node=>node!==prompt).map(node=>[node,node.hidden]);
   pending={resolve,origin,hidden};for(const [node] of hidden)node.hidden=true;
   prompt.hidden=false;cancel.focus({preventScroll:true});
  });
 }
 cancel.addEventListener('click',()=>settle(false));accept.addEventListener('click',()=>settle(true));
 for(const [key,label,action] of [
  ['checkpoint','Recommencer depuis le dernier checkpoint',onCheckpoint],
  ['restart','Recommencer le niveau',onRestart]
 ]){
  const button=doc.createElement('button');button.type='button';button.textContent=label;button.dataset.pauseAction=key;
  button.addEventListener('click',async()=>{
   if(busy)return;
   busy=true;
   try{
    if(key==='restart'&&!(await (confirmRestart?confirmRestart(RESTART_QUESTION):ask(button))))return;
    await action();
   }catch(e){onError(e?.message||'Impossible de relancer le niveau.');}
   finally{busy=false;}
  });
  const settings=container.querySelector('[data-pause-action="settings"]');
  if(settings)container.insertBefore(button,settings);else container.append(button);
 }
 container.append(prompt);
 return {get confirmationOpen(){return Boolean(pending);},cancelConfirmation(){return settle(false);}};
}
