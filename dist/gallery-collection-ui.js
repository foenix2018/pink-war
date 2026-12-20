import {ARMOR_STAGES} from './armor-progression.js';
import {GALLERY_HEROES,outfitKey,outfitDetails,parseGalleryOutfit,galleryOutfitTitle} from './gallery-collection.js';

function node(tag,text='',cls=''){
 const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;
}
const button=(text,handler)=>{const b=node('button',text);b.type='button';b.onclick=handler;return b;};
const makeOption=(label,value)=>{const o=node('option',label);o.value=String(value);return o;};
export function outfitThumb(key){
 const frame=node('div','', 'gallery-thumb gallery-outfit-thumb');
 frame.dataset.state='loading';
 const label=galleryOutfitTitle(parseGalleryOutfit(key));
 frame.setAttribute('role','img');frame.setAttribute('aria-label','Aperçu du modèle de jeu : '+label);
 const img=node('img','','gallery-thumb-image');img.alt='';img.decoding='async';img.dataset.model=key;
 frame.append(node('span','RENDU 3D','gallery-thumb-fallback'),img);
 return frame;
}
export function createOutfitCollection({open,refresh,armoredHero='GHJU'}={}){
 let hero=GALLERY_HEROES.includes(armoredHero)?armoredHero:'GHJU',a=1,b=6;
 const root=node('div','','collection-viewport');
 const intro=node('section','','collection-intro'),copy=node('div'),pick=node('div','','collection-heroes');
 copy.append(node('span','ATELIER AEGIS','tag'),node('h2','Six tenues, deux héros'),node('p','Les tenues du jeu, sans arme. Choisis un héros pour les comparer au même angle.'));
 intro.append(copy,pick);
 const compare=node('section','','collection-compare');compare.setAttribute('aria-label','Comparateur de tenues');
 const compareHeader=node('div','','collection-compare-head');compareHeader.append(node('h3','Comparer deux tenues'));
 const selectors=node('div','','collection-selectors');
 const select=(label,start,choose)=>{
  const wrap=node('label',label),s=node('select');
  for(const outfit of ARMOR_STAGES)s.append(makeOption(`${outfit.level} · ${outfit.name}`,outfit.level));
  s.value=String(start);s.onchange=()=>{choose(Number(s.value));paintComparison();};
  wrap.append(s);selectors.append(wrap);return s;
 };
 select('Tenue A',a,value=>a=value);select('Tenue B',b,value=>b=value);
 compareHeader.append(selectors);
 const pair=node('div','','collection-pair');
 compare.append(compareHeader,pair);
 const grid=node('section','','grid collection-outfits');grid.setAttribute('aria-label','Les six tenues');
 root.append(intro,compare,grid);
 const actions=GALLERY_HEROES.map(id=>{
  const btn=button(id,()=>{if(hero===id)return;hero=id;paint();});pick.append(btn);return btn;
 });
 function paintComparison(){
  pair.replaceChildren(...[a,b].map(level=>{
   const spec=outfitDetails(level),key=outfitKey(hero,level);
   return createGalleryDossier({name:'Tenue '+level+' · '+spec.name,type:hero,group:'tenues',
    description:spec.shield?`${spec.shield} pts de bouclier · –${spec.healthReduction} % de dégâts santé`:'Saut simple · pas de bouclier',
    model:key,open,compact:true,subheading:'Protection'});
  }));
  refresh?.();
 }
 function paint(){
  root.dataset.hero=hero;
  actions.forEach((action,i)=>action.setAttribute('aria-pressed',String(GALLERY_HEROES[i]===hero)));
  grid.replaceChildren(...ARMOR_STAGES.map(({level})=>{
   const spec=outfitDetails(level),key=outfitKey(hero,level);
   return createGalleryDossier({name:spec.name,type:level===1?'TENUE 01 · DE DÉPART':`TENUE ${String(level).padStart(2,'0')} · PLAN CHAPITRE ${String(spec.chapter).padStart(2,'0')}`,
    id:'tenue-'+level,description:spec.addition,group:'tenues',model:key,open,
    stats:[['Bouclier',spec.shield+' pts'],['Protection',spec.healthReduction?`–${spec.healthReduction} % de dégâts santé`:'De base']],
    extras:spec.capabilities.length?[(() => {
     const facts=node('ul','','enemy-dossier-capabilities');
     for(const capability of spec.capabilities)facts.append(node('li',capability));
     return facts;
    })()]:[]});
  }));
  paintComparison();
 }
 paint();return root;
}

export function createGalleryDossier({
 name,type,description,group,stats=[],subheading='Caractéristiques',extras=[],artwork,
 model=name,open,id,compact=false
}){
 const card=node('article','','card enemy-dossier'+(compact?' compact-dossier':''));
 card.dataset.group=group;
 if(id)card.id=id;
 const head=node('div','','enemy-dossier-head');
 head.append(node('h2',name),node('span',type,'enemy-dossier-kind'));
 const pair=node('div','','enemy-dossier-pair');
 const specs=node('section','','enemy-square enemy-specs');
 specs.setAttribute('aria-label',subheading+' : '+name);
 specs.tabIndex=0;
 specs.append(node('h3',subheading));
 if(stats.length){
  const list=node('dl','','enemy-dossier-stats');
  for(const [label,value] of stats){
   const field=node('div');
   field.append(node('dt',label+' : '),node('dd',String(value)));
   list.append(field);
  }
  specs.append(list);
 }
 if(description)specs.append(node('p',description,'enemy-dossier-description'));
 specs.append(...extras);

 let photo;
 if(artwork){
  photo=node('div','','enemy-square gallery-static-art');
  photo.append(artwork);
 }else{
  photo=button('',()=>open(model));
  photo.className='enemy-square enemy-photo-launch';
  photo.setAttribute('aria-label','Examiner '+name+' en 3D');
  const frame=node('span','','gallery-thumb enemy-dossier-portrait');
  frame.dataset.state='loading';
  const img=node('img','','gallery-thumb-image');img.alt='';img.decoding='async';img.dataset.model=model;
  const fallback=node('span','Aperçu 3D','gallery-thumb-fallback');
  frame.append(fallback,img);photo.append(frame,node('span','Examiner en 3D ↗','enemy-dossier-action'));
 }
 pair.append(specs,photo);
 card.append(head,pair);return card;
}
export function createEnemyDossier({name,type,description,group,hp,weakpoint,open}){
 const stats=hp!==undefined||weakpoint!==undefined?
  [['PV de base',hp??'À vérifier'],['Point faible',weakpoint??'Non documenté']]:[];
 return createGalleryDossier({name,type,description,group,stats,open});
}
