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
 copy.append(node('span','ATELIER AEGIS','tag'),node('h2','Six tenues, deux héros'),node('p','Les variantes portées dans le jeu, sans arme pour mieux lire les silhouettes. Change de héros ou compare deux tenues au même angle.'));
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
 select('À gauche',a,value=>a=value);select('À droite',b,value=>b=value);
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
   const item=node('article','','collection-side');const cap=node('div');
   cap.append(node('strong',`Tenue ${level} · ${spec.name}`),node('small',spec.shield?`${spec.shield} pts de bouclier · –${spec.healthReduction} % de dégâts santé`:'Saut simple · pas de bouclier'));
   item.append(outfitThumb(key),cap,button('Examiner',()=>open(key)));
   return item;
  }));
  refresh?.();
 }
 function paint(){
  root.dataset.hero=hero;
  actions.forEach((action,i)=>action.setAttribute('aria-pressed',String(GALLERY_HEROES[i]===hero)));
  grid.replaceChildren(...ARMOR_STAGES.map(({level})=>{
   const spec=outfitDetails(level),key=outfitKey(hero,level),card=node('article','','card collection-card');
   card.dataset.group='tenues';card.id='tenue-'+level;
   const facts=node('ul','','collection-facts');
   for(const cap of spec.capabilities)facts.append(node('li',cap));
   card.append(node('span',level===1?'TENUE 01 · DE DÉPART':`TENUE ${String(level).padStart(2,'0')} · PLAN CHAPITRE ${String(spec.chapter).padStart(2,'0')}`,'tag'),
    outfitThumb(key),node('h2',spec.name),node('p',spec.addition),facts,
    node('small',`${spec.shield} pts de bouclier · ${spec.healthReduction?`–${spec.healthReduction} % de dégâts santé`:'protection de base'}`,'collection-protection'),
    button('Examiner en 3D',()=>open(key)));
   return card;
  }));
  paintComparison();
 }
 paint();return root;
}
