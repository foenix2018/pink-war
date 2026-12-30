import {ASTRA_FINISHES,astraFinish,setAstraFinish} from './astra-colors.js';

// Même choix dans le vestiaire et dans les chambres de la planque.
export function astraPicker(hero,{showName=false,onChange}={}){
 const group=document.createElement('div'),choices=[];
 group.className='astra-picker';
 group.setAttribute('role','group');
 const label=document.createElement('strong');
 group.append(label);
 for(const [id,name]of Object.entries(ASTRA_FINISHES)){
  const b=document.createElement('button');
  b.type='button';b.dataset.astraFinish=id;b.textContent=name;
  b.onclick=()=>{
   setAstraFinish(hero,id);
   refresh(hero);
   onChange?.(hero,id);
  };
  choices.push(b);group.append(b);
 }
 function refresh(id,disabled=false){
  hero=id;
  const name=hero.toUpperCase(),current=astraFinish(hero);
  group.dataset.astraHero=hero;
  group.setAttribute('aria-label','Finition Astra de '+name);
  label.textContent=showName?name:'Finition';
  for(const b of choices){
   b.disabled=disabled;
   b.setAttribute('aria-pressed',String(b.dataset.astraFinish===current));
  }
 }
 refresh(hero);
 return {group,refresh};
}
