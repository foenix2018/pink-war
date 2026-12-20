import {M21_ENEMY_BLUEPRINTS,createEnemyPlanCanvas} from './m21-blueprints.js?v=archive-ot01-1';

const MANIFEST=Object.freeze({
 id:'00',kind:'dispatch',title:'Ordres de terrain',
 lines:Object.freeze([
  '« Convoi 02 : transfert prioritaire. Destination : Anneau logistique, gare de fret. »',
  'Le registre confirme le transfert vers l’Anneau. Les noms des prisonniers restent scellés.',
 ]),
});
export const M21_ARCHIVE_FILES=Object.freeze([
 MANIFEST,...M21_ENEMY_BLUEPRINTS.map(([id,title,sub,detail],index)=>Object.freeze({
  id,kind:'blueprint',title,lines:Object.freeze([sub,detail]),index,
 })),
]);
const bounds=index=>Math.max(0,Math.min(M21_ARCHIVE_FILES.length-1,index));
export function archiveFile(index){return M21_ARCHIVE_FILES[bounds(index)]??MANIFEST;}
const pos=(index)=>String(index+1).padStart(2,'0')+' / '+String(M21_ARCHIVE_FILES.length).padStart(2,'0');
export function archiveJournal(index,{change,copy,close}){
 const page=archiveFile(index);
 const choices=[
  ...(index>0?[{label:(index===1?'RETOUR AUX ORDRES':'FICHIER PRÉCÉDENT'),action:()=>change(index-1)}]:[]),
  ...(index<M21_ARCHIVE_FILES.length-1?[{label:'FICHIER SUIVANT',action:()=>change(index+1)}]:[]),
  page.kind==='dispatch'?{label:'COPIER LES ORDRES',action:copy}:{label:'FERMER LE TERMINAL',action:close},
 ];
 return {stamp:'ORDRE · TERMINAL DES ARCHIVES · '+pos(index),title:page.kind==='dispatch'?page.title:page.id+' · '+page.title,lines:page.lines,choices};
}
export function mountArchiveTerminal(host,{onClose=()=>{},onCopy=()=>{}}={}){
 const doc=host.ownerDocument,root=doc.createElement('div');root.className='archive-terminal';
 root.innerHTML=`
 <div class="archive-terminal-top"><label for="archive-file-select">Fichier</label>
 <select id="archive-file-select"></select><output aria-label="Position du fichier" data-arc="position"></output></div>
 <div data-arc="page" class="archive-terminal-page">
  <header><span data-arc="id"></span><h2 data-arc="title"></h2></header>
  <div data-arc="art" class="archive-terminal-diagram" hidden></div>
  <p data-arc="summary" class="archive-terminal-summary"></p><p data-arc="detail"></p>
 </div>
 <nav class="archive-terminal-nav" aria-label="Feuilleter les fichiers">
  <button class="button" type="button" data-arc="prev">‹ Précédent</button>
  <button class="button" type="button" data-arc="next">Suivant ›</button>
  <button class="button" type="button" data-arc="close">Fermer</button>
  <button class="button primary" type="button" data-arc="copy">Copier les ordres</button>
 </nav><span class="archive-terminal-sr" role="status" aria-live="polite"></span>`;
 const $=key=>root.querySelector('[data-arc="'+key+'"]'),select=root.querySelector('select');
 for(const [i,page] of M21_ARCHIVE_FILES.entries()){
  const opt=doc.createElement('option');opt.value=String(i);
  opt.textContent=page.kind==='dispatch'?'00 · '+page.title:page.id+' · '+page.title;
  select.append(opt);
 }
 host.append(root);
 let current=0,active=false;
 const art=$('art'),announce=root.querySelector('[role=status]');
 function go(index){
  if(!active)return;
  current=bounds(index);const page=archiveFile(current);select.value=String(current);
  $('position').value=pos(current);$('id').textContent=page.kind==='dispatch'?'TRAFIC INTERCEPTÉ':'SCHÉMA · '+page.id;
  $('title').textContent=page.title;$('summary').textContent=page.lines[0];$('detail').textContent=page.lines[1];
  art.replaceChildren();art.hidden=page.kind==='dispatch';
  if(!art.hidden){
   const diagram=createEnemyPlanCanvas(page.index,doc);
   if(diagram){diagram.setAttribute('role','img');diagram.setAttribute('aria-label','Schéma illustré du châssis '+page.id);art.append(diagram);}
  }
  $('prev').disabled=current===0;$('next').disabled=current===M21_ARCHIVE_FILES.length-1;
  $('copy').hidden=page.kind!=='dispatch';
  announce.textContent=page.title+' · '+pos(current);
 }
 const proxy=(fn)=>()=>{if(active)fn();};
 $('prev').onclick=proxy(()=>go(current-1));$('next').onclick=proxy(()=>go(current+1));
 $('close').onclick=proxy(onClose);$('copy').onclick=proxy(onCopy);
 select.onchange=proxy(()=>go(Number(select.value)));
 return {open(){
  active=true;go(0);
  // Focus the navigation (not the selector) so ← / → page immediately.
  $('next').focus({preventScroll:true});
 },close(){active=false;art.replaceChildren();},key(event){
  if(!active)return false;
  if(event.key==='Escape'||event.code==='KeyF'){onClose();return true;}
  if(event.key==='Tab'){
   const tabbable=[...root.querySelectorAll('button:not([disabled]):not([hidden]),select')],from=tabbable.indexOf(doc.activeElement);
   if(event.shiftKey&&from<=0){tabbable.at(-1)?.focus();return true;}
   if(!event.shiftKey&&(from<0||from===tabbable.length-1)){tabbable[0]?.focus();return true;}
  }
  if(event.target===select)return false;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
   go(current+(event.key==='ArrowRight'?1:-1));return true;
  }
  return false;
 }};
}
