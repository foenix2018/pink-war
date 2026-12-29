// Layout-only compatibility for the legacy campaign document/boss/timer panels.
// This never mutates simulation, input, subtitles, or the official HUD data.
export function mountCampaignHudClearance(doc,root){
 const hud=doc.getElementById('hud'),archive=doc.getElementById('doc'),van=doc.getElementById('van'),timer=doc.getElementById('timer');
 const noop={dispose(){}};
 // N5 has its separate route and no #van; native dialogs and the special N20 HUD are not replaced.
 if(!hud||!archive||van?.parentElement!==hud||timer?.parentElement!==hud)return noop;
 const win=doc.defaultView,body=doc.body;
 if(!win)return noop;
 body.classList.add('pw-campaign-dock');
 const panels=[van,timer,doc.getElementById('top'),doc.getElementById('notice')].filter(Boolean);
 let frame=0,disposed=false,last=-1,previousFocus=null;
 function measure(){
  frame=0;if(disposed)return;
  const active=!hud.hidden&&(!van.hidden||!timer.hidden);
  let bottom=0;
  if(active)for(const e of panels){const b=e.getBoundingClientRect();if(b.width>0&&b.height>0)bottom=Math.max(bottom,b.bottom);}
  bottom=Math.ceil(bottom);
  if(bottom!==last){last=bottom;body.style.setProperty('--pw-dock-bottom',`${bottom}px`);}
 }
 function schedule(){if(!disposed&&!frame)frame=win.requestAnimationFrame(measure);}
 const observer=typeof win.ResizeObserver==='function'?new win.ResizeObserver(schedule):null;
 for(const el of panels)observer?.observe(el);
 win.addEventListener('resize',schedule);
 // The reading scroll region is keyboard-accessible and the original close button stays in DOM.
 const reading=archive.querySelector('#doc-body'),close=archive.querySelector('#doc-close');
 archive.setAttribute('role','dialog');archive.setAttribute('aria-modal','true');archive.setAttribute('aria-labelledby','doc-title');
 if(reading){reading.tabIndex=0;reading.setAttribute('role','region');reading.setAttribute('aria-label','Texte du document');}
 function archiveState(){
  if(!archive.hidden){
   if(previousFocus===null)previousFocus=doc.activeElement;
   if(reading){reading.scrollTop=0;reading.focus({preventScroll:true});}
  }else if(previousFocus){
   if(previousFocus.isConnected&&previousFocus!==doc.body)previousFocus.focus?.({preventScroll:true});
   previousFocus=null;
  }
 }
 const modal=typeof win.MutationObserver==='function'?new win.MutationObserver(archiveState):null;
 modal?.observe(archive,{attributes:true,attributeFilter:['hidden']});if(!archive.hidden)archiveState();
 function trapTab(e){
  if(archive.hidden||e.key!=='Tab'||!reading||!close)return;
  const focus=doc.activeElement;
  if((e.shiftKey&&focus===reading)||(!e.shiftKey&&focus===close)||!archive.contains(focus)){e.preventDefault();(e.shiftKey?close:reading).focus({preventScroll:true});}
 }
 doc.addEventListener('keydown',trapTab,true);schedule();
 return {dispose(){if(disposed)return;disposed=true;observer?.disconnect();modal?.disconnect();win.removeEventListener('resize',schedule);doc.removeEventListener('keydown',trapTab,true);if(frame)win.cancelAnimationFrame(frame);body.classList.remove('pw-campaign-dock');body.style.removeProperty('--pw-dock-bottom');}};
}
