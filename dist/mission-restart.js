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
export function addMissionRestartActions(container,{onRestart=()=>navigateMissionRestart('level'),onCheckpoint,confirmRestart=(text)=>globalThis.confirm(text),onError=()=>{}}={}){
 if(!container||!onCheckpoint)return;
 const doc=container.ownerDocument;
 let busy=false;
 for(const [key,label,action] of [
  ['checkpoint','Recommencer depuis le dernier checkpoint',onCheckpoint],
  ['restart','Recommencer le niveau',onRestart]
 ]){
  const button=doc.createElement('button');button.type='button';button.textContent=label;button.dataset.pauseAction=key;
  button.addEventListener('click',async()=>{
   if(busy||key==='restart'&&!confirmRestart('Repartir du début de ce niveau ? Ta progression dans les autres niveaux sera conservée.'))return;
   busy=true;
   try{await action();}catch(e){onError(e?.message||'Impossible de relancer le niveau.');}
   finally{busy=false;}
  });
  const settings=container.querySelector('[data-pause-action="settings"]');
  if(settings)container.insertBefore(button,settings);else container.append(button);
 }
}
