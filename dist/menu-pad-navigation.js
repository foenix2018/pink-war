// One flat-screen menu controller, independent of simulation and rendering.
// Native XR input and tactical weapon selector keep their own routing.
const ACTIVE='button:not(:disabled),a[href],input:not(:disabled):not([type=hidden]),select:not(:disabled),summary,[role=button]:not([aria-disabled=true]),[role=tab]:not([aria-disabled=true]),textarea:not(:disabled)';
const rootRegistry=new WeakMap();
let state=null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function menuPadRegister(root,options={}){if(!root)return()=>{};rootRegistry.set(root,options);return()=>rootRegistry.delete(root);}
function visible(node){
 if(!node||node.closest?.('[hidden],[inert],[aria-hidden=true]')||!node.getClientRects?.().length)return false;
 const s=getComputedStyle(node);return s.display!=='none'&&s.visibility!=='hidden'&&s.opacity!=='0';
}
function available(node){return visible(node)&&!node.disabled&&node.getAttribute('aria-disabled')!=='true'&&getComputedStyle(node).pointerEvents!=='none';}
export function dedicatedPadMenuOpen(doc=globalThis.document){return !!(doc?.querySelectorAll&&[...doc.querySelectorAll('[aria-label="Journal de mission"],#pw-tactical-gear')].some(visible));}
function ownOverlay(doc){
 return [...doc.querySelectorAll('.pw-range-armory,[aria-label="Journal de mission"],#pw-tactical-gear')].find(visible);
}
export function findMenuSurface(doc=globalThis.document){
 if(!doc?.body||doc.hidden||doc.body.classList.contains('xr-mode')||doc.body.classList.contains('in-xr'))return null;
 const modals=[...doc.querySelectorAll('dialog[open]')].filter(visible);
 if(modals.length)return modals.at(-1);
 // Dedicated weapon carousel (Rond confirms) and journal remain entirely native.
 if(ownOverlay(doc))return null;
 const roles=[...doc.querySelectorAll('[role=dialog]')].filter(n=>!n.matches('dialog')&&visible(n));
 if(roles.length)return roles.at(-1);
 const ids=['loading-error','loading-screen','prequel-loading','m01-route-loading','m02-route-loading','load','m00-action','doc','dialogue','overlay','complete','fin','sheet','shade','prequel-menu','story-map','viewer','pw-diag'];
 for(const id of ids){const n=doc.getElementById(id);if(!visible(n))continue;
  // Convergence's status element sits INSIDE its launch sheet and remains
  // allocated after the embedded modules are loaded. It is not a separate menu.
  if(id==='load'&&n.closest('#sheet,#shade'))continue;
  if(id==='load'&&!n.textContent.trim()&&!n.querySelector(ACTIVE))continue;
  return n;
 }
 const film=doc.getElementById('m20-film');
 if(visible(film)){const close=doc.getElementById('epilogue-close');if(visible(close))return close;const page=doc.getElementById('panel');if(page&&rootRegistry.has(film))return film;}
 const lobby=doc.getElementById('lobby');
 if(!doc.body.classList.contains('playing')&&visible(lobby))return lobby;
 const pathname=doc.location?.pathname||'';
 if(/(?:^|\/)(?:galerie|at-home|epilogue|prologue)\.html$/.test(pathname)){
  const panel=doc.getElementById('panel');return visible(panel)?panel:doc.body;
 }
 return null;
}
export function menuPadCandidates(root){
 if(!root)return [];
 const custom=rootRegistry.get(root)?.candidates?.();
 const all=custom||[...(root.matches?.(ACTIVE)?[root]:[]),...root.querySelectorAll(ACTIVE)];
 return all.filter(available);
}
export function menuDirection(pad){
 const down=i=>!!pad?.buttons?.[i]?.pressed||Number(pad?.buttons?.[i]?.value)>.5;
 if(down(12))return 'up';if(down(13))return 'down';if(down(14))return 'left';if(down(15))return 'right';
 const x=Number(pad?.axes?.[0])||0,y=Number(pad?.axes?.[1])||0;
 if(Math.max(Math.abs(x),Math.abs(y))<.55)return null;
 return Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down';
}
export function createMenuDirectionRepeat({delay=.36,interval=.14}={}){
 let last=null,until=0;
 return function tick(dir,now){if(!dir){last=null;until=0;return null;}if(dir!==last){last=dir;until=now+delay;return dir;}if(now>=until){until=now+interval;return dir;}return null;};
}
export function spatialMenuNext(items,current,dir){
 if(!items.length)return null;if(!items.includes(current))return items[0];
 const a=current.getBoundingClientRect(),cx=a.left+a.width/2,cy=a.top+a.height/2;
 let best=null,score=Infinity,hasAxis=false;
 for(const n of items){if(n===current)continue;const b=n.getBoundingClientRect(),dx=b.left+b.width/2-cx,dy=b.top+b.height/2-cy;
  const along=dir==='up'?-dy:dir==='down'?dy:dir==='left'?-dx:dx,off=dir==='up'||dir==='down'?Math.abs(dx):Math.abs(dy);
  if(Math.abs(along)>3)hasAxis=true;if(along<=3)continue;
  const value=along+off*2.7+off*off/(along+6);
  if(value<score){score=value;best=n;}
 }
 return best||(hasAxis?current:items[clamp(items.indexOf(current)+(dir==='up'||dir==='left'?-1:1),0,items.length-1)]);
}
export function adjustMenuControl(node,dir){
 if(dir!=='left'&&dir!=='right')return false;
 const sign=dir==='left'?-1:1;
 if(node?.matches('select')){
  const choices=[...node.options].map((o,i)=>[o,i]).filter(([o])=>!o.disabled&&!o.hidden);
  const at=Math.max(0,choices.findIndex(([,i])=>i===node.selectedIndex)),next=choices[clamp(at+sign,0,choices.length-1)]?.[1];
  if(next!==undefined&&next!==node.selectedIndex){node.selectedIndex=next;node.dispatchEvent(new Event('input',{bubbles:true}));node.dispatchEvent(new Event('change',{bubbles:true}));}return true;
 }
 if(node?.matches('input[type=range],input[type=number]')){
  const prior=node.value;try{sign>0?node.stepUp():node.stepDown();}catch{return false;}
  if(prior!==node.value){node.dispatchEvent(new Event('input',{bubbles:true}));node.dispatchEvent(new Event('change',{bubbles:true}));}return true;
 }
 if(node?.matches('input[type=radio]')&&node.name){
  const group=[...(node.form||node.closest('dialog')||document).querySelectorAll('input[type=radio]')].filter(n=>n.name===node.name&&available(n));
  if(group.length>1){const next=group[(group.indexOf(node)+sign+group.length)%group.length];next.click();focusMenuNode(next);return true;}
 }
 return false;
}
function click(node){if(!available(node))return false;if(node.matches('select,input[type=range],input[type=number],textarea'))return true;if(typeof node.click==='function')node.click();else node.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));return true;}
function clearFocus(doc){doc.querySelector('[data-pw-pad-focus]')?.removeAttribute('data-pw-pad-focus');}
function focusMenuNode(node){
 if(!node)return;clearFocus(node.ownerDocument);node.setAttribute('data-pw-pad-focus','');
 try{node.focus({preventScroll:true});}catch{node.focus?.();}
 const r=node.getBoundingClientRect();if(r.top<5||r.bottom>innerHeight-5||r.left<5||r.right>innerWidth-5)node.scrollIntoView?.({block:'nearest',inline:'nearest',behavior:'instant'});
}
function closeMenu(root){
 const cfg=rootRegistry.get(root);
 if(cfg?.back){cfg.back();return true;}
 const direct={viewer:'#viewer-close','story-map':'#story-back','m00-action':'#m00-cancel',doc:'#doc-close',archive:'#archive-close',dialogue:'#dit-choix .fin','m20-film':'#epilogue-close','pw-diag':'[aria-label*=Fermer]'}[root.id];
 const back=(direct&&document.querySelector(direct))||root.querySelector('[data-menu-back],[data-pause-action=resume],[data-pause-slot=resume],[data-armory-close],.fracture-settings-back,.close-dialog,#close,[aria-label="Fermer"],[aria-label="Retour"]');
 if(back&&available(back))return click(back);
 const textual=menuPadCandidates(root).find(n=>/^\s*(?:fermer|annuler|retour à la pause)\b/i.test(n.textContent));if(textual)return click(textual);
 if(root.matches('dialog[open]')){
  if(/^(?:result|echec|failure|finish|end-dialog|interlude-debrief)$/.test(root.id)){
   const link=menuPadCandidates(root).find(n=>n.matches('a[href]')&&/accueil|chapitres|retour|sélection/i.test(n.textContent+' '+n.getAttribute('aria-label')));
   if(link)return click(link);
   const button=menuPadCandidates(root).find(n=>n.matches('button')&&/accueil|chapitres|retour|sélection/i.test(n.textContent));return button?click(button):false;
  }
  const event=new Event('cancel',{cancelable:true});if(root.dispatchEvent(event)&&root.open)root.close();return true;}
 if(root.id==='epilogue-close')return click(root);
 if(root.id==='lobby')return false;
 if(root.id==='overlay'||root.id==='sheet'||root.id==='shade'||root.id==='prequel-menu'||root.id==='complete'||root===document.body){
  const link=menuPadCandidates(root).find(n=>n.matches('a[href]')&&/accueil|histoire|retour|sélection/i.test(n.textContent+' '+n.getAttribute('aria-label')));
  if(link)return click(link);
 }
 return false;
}
const isDown=(pad,i)=>!!pad?.buttons?.[i]?.pressed||Number(pad?.buttons?.[i]?.value)>.5;
const neutral=pad=>!pad||!pad.buttons?.some(b=>b.pressed||b.value>.15)&&!pad.axes?.some(v=>Math.abs(v)>.2);
// Synchronous guard in gameplay polling, not reliant on RAF ordering.
export function menuPadBlocksGameplay(pad){
 if(!pad||!globalThis.document)return false;
 const surface=findMenuSurface();if(surface){if(state)state.blockUntilNeutral=true;return true;}
 if(state?.blockUntilNeutral){if(neutral(pad))state.blockUntilNeutral=false;else return true;}
 return false;
}
export function installMenuPadNavigation({pads,readPads,doc=globalThis.document,raf=globalThis.requestAnimationFrame}={}){
 if(!doc||typeof raf!=='function'||globalThis.__PW_MENU_PAD_NAV)return globalThis.__PW_MENU_PAD_NAV;
 const repeat=createMenuDirectionRepeat();let surface=null,lastPad=null,prev=[],active=false,armed=false,lastFocus=null,lastTime=0;
 state={blockUntilNeutral:false};
 const css=doc.createElement('style');css.id='pw-menu-pad-style';css.textContent='[data-pw-pad-focus]{outline:3px solid #82ecff!important;outline-offset:3px!important;filter:brightness(1.13)}[data-pw-pad-focus][role=button]{outline:3px solid #82ecff!important;outline-offset:3px!important}';(doc.head||doc.documentElement).append(css);
 function poll(nowMs){
  raf(poll);
  const dt=lastTime?Math.min(.1,Math.max(0,(nowMs-lastTime)/1000)):0;lastTime=nowMs;
  const pad=pads.select(readPads(),{focused:!doc.hidden&&(!doc.hasFocus||doc.hasFocus())});
  if(!pad){if(active)clearFocus(doc);surface=null;lastPad=null;armed=active=false;prev=[];repeat(null,0);return;}
  const current=findMenuSurface(doc),id=pads.activeKey;
  if(current!==surface||id!==lastPad){
   if(surface)clearFocus(doc);
   if(current||surface)state.blockUntilNeutral=true;
   surface=current;lastPad=id;armed=false;repeat(null,0);prev=Array.from(pad.buttons,(_,i)=>isDown(pad,i));lastFocus=null;
  }
  if(!surface){active=false;if(neutral(pad))state.blockUntilNeutral=false;return;}
  active=true;state.blockUntilNeutral=true;
  const buttons=Array.from(pad.buttons,(_,i)=>isDown(pad,i)),before=prev,edge=i=>buttons[i]&&!before[i];prev=buttons;
  if(!armed){if(neutral(pad))armed=true;else return;}
  const items=menuPadCandidates(surface),opts=rootRegistry.get(surface);opts?.frame?.(pad,dt);
  let focused=items.includes(doc.activeElement)?doc.activeElement:items.includes(lastFocus)?lastFocus:null;
  if(!focused&&items.length){focused=opts?.initial?.(items)||items.find(n=>n.getAttribute('aria-pressed')==='true')||items[0];focusMenuNode(focused);lastFocus=focused;}
  const dir=repeat(menuDirection(pad),nowMs/1000);
  if(edge(9)){if(opts?.options)opts.options();else if(surface.matches('dialog[open]'))closeMenu(surface);return;}
  if(edge(1)){closeMenu(surface);return;}
  if(edge(3)&&opts?.triangle){opts.triangle();return;}
  if(dir){if(!adjustMenuControl(focused,dir)){const next=spatialMenuNext(items,focused,dir);focusMenuNode(next);lastFocus=next;}return;}
  if(edge(5)||edge(0)&&surface.id==='pw-title-splash'){click(focused);return;}
  if(focused&&focused!==lastFocus){focusMenuNode(focused);lastFocus=focused;}
 }
 doc.addEventListener('pointerdown',()=>{clearFocus(doc);lastFocus=null;},{passive:true,capture:true});
 raf(poll);
 const api={surface:()=>surface?.id||surface?.className||surface?.tagName?.toLowerCase()||null,focused:()=>doc.querySelector('[data-pw-pad-focus]')?.textContent?.trim()||null,blocked:()=>state.blockUntilNeutral};
 globalThis.__PW_MENU_PAD_NAV=api;return api;
}
