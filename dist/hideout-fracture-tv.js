/** Shared by the two physical TVs in AEGIS. No iframe or audio until the player selects the cartridge. */
export function mountFractureTV({hero,onOpen,onClose,onScore}){
 const dialog=document.createElement('dialog');
 dialog.id='fracture-crt';dialog.setAttribute('aria-labelledby','fracture-crt-name');
 dialog.innerHTML='<div class="crt-cabinet"><header class="crt-controls"><strong id="fracture-crt-name">AEGIS <span>·</span> FRACTURE</strong><button type="button" class="crt-exit" aria-label="Éteindre la télé et revenir à la Planque"><i></i> Éteindre</button></header><div class="crt-tube"><p class="crt-status" role="status">Recherche du signal…</p></div><footer class="crt-type" aria-hidden="true">AEGIS VIDEO SYSTEM <span>STÉRÉO · 16 BITS</span></footer></div>';
 document.body.append(dialog);
 const tube=dialog.querySelector('.crt-tube'),status=dialog.querySelector('.crt-status'),exit=dialog.querySelector('button');
 let iframe=null,returnFocus=null,timer,origin;
 function close(){
  if(!iframe)return;
  clearTimeout(timer);iframe.remove();iframe=null;dialog.close();onClose?.();
  if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
  returnFocus=null;
 }
 function open({cartridge='original'}={}){
  if(iframe)return;
  const url=new URL(cartridge==='v2'?'./fracture-arcade-v2.html':'./fracture-arcade.html',import.meta.url);
  url.searchParams.set('mode','tv');url.searchParams.set('hero',hero);origin=url.origin;
  returnFocus=document.activeElement;status.textContent='Recherche du signal…';status.hidden=false;
  iframe=document.createElement('iframe');
  iframe.title='Pink Wars · Fracture';iframe.allow='autoplay; gamepad';
  iframe.src=url.href;tube.prepend(iframe);dialog.showModal();onOpen?.();exit.focus({preventScroll:true});
  timer=setTimeout(()=>{if(iframe&&!status.hidden)status.textContent='Signal indisponible. Éteins puis rallume la télé.';},12000);
 }
 exit.onclick=close;
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 document.addEventListener('visibilitychange',()=>{
  if(iframe&&document.hidden)iframe.contentWindow?.postMessage({source:'pink-wars-hideout',type:'PINK_WARS_ARCADE_PAUSE'},origin);
 });
 window.addEventListener('message',e=>{
  if(!iframe||e.origin!==origin||e.source!==iframe.contentWindow||e.data?.source!=='pink-wars-fracture')return;
  const d=e.data;
  if(d.type==='PINK_WARS_ARCADE_READY'){clearTimeout(timer);status.hidden=true;iframe.focus({preventScroll:true});}
  else if(d.type==='PINK_WARS_ARCADE_CLOSE')close();
  else if(d.type==='PINK_WARS_ARCADE_RESULT'&&d.completed===true&&Number.isSafeInteger(d.score)&&d.score>=0&&d.score<=999999)onScore?.(d.score);
 });
 return {open,close,get active(){return !!iframe;}};
}
