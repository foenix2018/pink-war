import {WEAPONS} from './game-logic.js';

const decimal=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2});
export function workshopWeaponStats(w){
 const stats=[['Dégâts de base',w.pellets>1?w.damage+' × '+w.pellets:w.damage]];
 if(!w.melee)stats.push(['Chargeur',w.dual?w.handCapacity+' × 2':w.capacity],['Rechargement',decimal.format(w.reload)+' s']);
 if(w.chargeTime>0)stats.push(['Charge',decimal.format(w.chargeTime)+' s']);
 else if(w.stunSeconds>0)stats.push(['Immobilisation',decimal.format(w.stunSeconds)+' s']);
 else stats.push([w.melee?'Entre deux coups':'Entre deux tirs',decimal.format(w.interval)+' s']);
 return stats;
}
export function carouselStep(index,delta,length){return ((index+delta)%length+length)%length;}

// Un seul WebP actif, pris hors ligne sur les modèles du jeu ; aucun nouveau canvas.
export function mountWeaponCarousel(parent,{indices,initial=indices[0],readState=()=>({}),onBrowse=()=>{},actionLabel,onAction,footnote='',extraActions=[]}){
 const doc=parent.ownerDocument,root=doc.createElement('section');
 root.className='wt-weapon-gallery';root.setAttribute('aria-roledescription','carrousel');root.setAttribute('aria-label','Fiches de l’arsenal');
 root.innerHTML=`
  <div class="wt-gallery-visual">
   <div class="wt-gallery-code" aria-hidden="true">AEGIS <span>//</span> FICHIER ARSENAL</div>
   <div class="wt-gallery-counter"></div>
   <img width="896" height="448" decoding="async" draggable="false">
   <span class="wt-gallery-no-photo" hidden>Visuel indisponible</span>
   <button type="button" class="wt-gallery-prev" aria-label="Arme précédente">‹</button>
   <button type="button" class="wt-gallery-next" aria-label="Arme suivante">›</button>
   <small class="wt-gallery-hint">Glisse vers la gauche ou la droite</small>
  </div>
  <div class="wt-gallery-copy">
   <p class="wt-gallery-eyebrow">01 / ARCHIVES D’ARMEMENT</p>
   <h2 class="wt-gallery-name" aria-live="polite"></h2>
   <p class="wt-gallery-role"></p>
   <dl class="wt-gallery-stats"></dl>
   <p class="wt-gallery-state"></p>
   <div class="wt-gallery-actions"><button type="button" class="wt-gallery-action"></button></div>
   <p class="wt-gallery-footnote"></p>
  </div>`;
 parent.append(root);
 const q=s=>root.querySelector(s),visual=q('.wt-gallery-visual'),img=q('img'),noPhoto=q('.wt-gallery-no-photo'),action=q('.wt-gallery-action');
 let index=Math.max(0,indices.indexOf(initial)),gesture=null;
 const secondary=extraActions.map(({id,label,run,disabled})=>{
  const b=doc.createElement('button');b.type='button';b.textContent=label;
  if(id)b.dataset.carouselAction=id;
  b.onclick=()=>run(indices[index]);q('.wt-gallery-actions').append(b);
  return {b,disabled};
 });
 function draw(){
  const i=indices[index],w=WEAPONS[i],state=readState(i);
  if(!w)return;
  q('.wt-gallery-name').textContent=w.name;q('.wt-gallery-role').textContent=w.label;
  q('.wt-gallery-counter').textContent=String(index+1).padStart(2,'0')+' / '+String(indices.length).padStart(2,'0');
  q('.wt-gallery-state').textContent=state.label||'';q('.wt-gallery-state').classList.toggle('is-locked',!!state.locked);
  q('.wt-gallery-footnote').textContent=footnote;
  q('.wt-gallery-stats').replaceChildren(...workshopWeaponStats(w).map(([label,value])=>{
   const cell=doc.createElement('div'),dt=doc.createElement('dt'),dd=doc.createElement('dd');
   dt.textContent=label;dd.textContent=value;cell.append(dt,dd);return cell;
  }));
  action.textContent=typeof actionLabel==='function'?actionLabel(i,state):actionLabel;action.disabled=!!state.disabled;
  for(const {b,disabled} of secondary)b.disabled=!!disabled?.(i,state);
  if(img.dataset.weapon!==w.id){
   img.dataset.weapon=w.id;img.alt=w.name+' · modèle de Pink Wars';img.hidden=false;noPhoto.hidden=true;
   img.src=new URL('./assets/terminal/weapons/'+w.id+'.webp',import.meta.url).href;
  }
 }
 img.onerror=()=>{img.hidden=true;noPhoto.hidden=false;};
 const step=delta=>{index=carouselStep(index,delta,indices.length);draw();onBrowse(indices[index]);};
 q('.wt-gallery-prev').onclick=()=>step(-1);q('.wt-gallery-next').onclick=()=>step(1);
 action.onclick=()=>onAction(indices[index]);
 const galleryKey=e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  e.preventDefault();e.stopPropagation();step(e.key==='ArrowRight'?1:-1);
 };
 root.addEventListener('keydown',galleryKey);
 visual.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('button'))return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY};visual.setPointerCapture?.(e.pointerId);
 });
 visual.addEventListener('pointerup',e=>{
  if(gesture?.id!==e.pointerId)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;
  if(Math.abs(dx)>=42&&Math.abs(dx)>Math.abs(dy)*1.25)step(dx<0?1:-1);
 });
 for(const type of ['pointercancel','lostpointercapture'])visual.addEventListener(type,()=>{gesture=null;});
 draw();
 return {root,refresh:draw,focus(){q('.wt-gallery-next').focus({preventScroll:true});},dispose(){root.remove();}};
}
