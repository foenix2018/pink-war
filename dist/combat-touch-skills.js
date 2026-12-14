import {hudIcon} from './hud-appearance.js';

const ICON={
 skills:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 21.2 12 12 21.2 2.8 12Z"/><path d="M12 7v10M7 12h10"/></svg>',
 grapple:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 21c4 0 7-3 7-7v-2m0 0-3 3m3-3 2 3M5 4l8 9m-8 1 4 4 4-4M7 6l3-3"/></svg>',
 arc:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13 2-8 12h6l-1 8 9-13h-6z"/></svg>',
 close:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>',
};
const SKILLS=[
 ['grapple','Grappin',ICON.grapple],['arc','Arc électrique',ICON.arc],
 ['grenade','Grenade',hudIcon('grenade')],['shield','Bouclier',hudIcon('shield')],
];

export function mountTouchSkills(doc,root,{grenade,charge,eclipse=null}){
 const wrap=doc.createElement('div');wrap.className='pw-mobile-combat';
 wrap.innerHTML=`
  <button type="button" class="pw-mobile-skills-toggle" aria-label="Compétences" aria-expanded="false" aria-controls="pw-mobile-skills">${ICON.skills}</button>
  <div class="pw-mobile-skills" id="pw-mobile-skills" role="group" aria-label="Compétences de combat" aria-hidden="true" inert>
    <div class="pw-mobile-skills-grid">${SKILLS.map(([key,label,icon])=>`
      <div class="pw-mobile-skill"><div data-pw-skill-slot="${key}">
        <button type="button" class="pw-mobile-locked" disabled aria-label="${label} indisponible">${icon}</button>
      </div></div>`).join('')}
      <div class="pw-mobile-skill pw-mobile-eclipse-skill" hidden><div data-pw-skill-slot="eclipse">
        <button type="button" class="pw-mobile-eclipse pw-glass" aria-label="Équiper ÉCLIPSE-01" aria-pressed="false" title="ÉCLIPSE-01">${eclipse?.icon??''}</button>
      </div></div>
    </div>
    <button type="button" class="pw-mobile-skills-close" aria-label="Fermer les compétences">${ICON.close}</button>
  </div>`;
 const [toggle,panel]=wrap.children,close=panel.querySelector('.pw-mobile-skills-close');
 const query=doc.defaultView.matchMedia?.('(pointer:coarse)');
 const bladeSlot=panel.querySelector('.pw-mobile-eclipse-skill'),blade=bladeSlot.querySelector('button');
 const slot=key=>wrap.querySelector('[data-pw-skill-slot="'+key+'"]');
 const place=()=>{if(query?.matches){slot('grenade').append(grenade);root.dataset.touchSkills='true';}
  else {root.querySelector('.pw-hud-touch').append(grenade);delete root.dataset.touchSkills;setOpen(false);}};
 let shown=false,open=false;
 function setOpen(value,{focus=false}={}){
  value=!!value&&shown&&!root.hidden;
  if(value===open)return;
  open=value;wrap.dataset.open=String(open);toggle.setAttribute('aria-expanded',String(open));
  panel.inert=!open;panel.setAttribute('aria-hidden',String(!open));
  if(focus)(open?close:toggle).focus({preventScroll:true});
 }
 function bind(button,action){let touched=-1e4;
  button.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.pointerType==='touch'&&e.isPrimary!==undefined&&e.button===0){touched=performance.now();e.preventDefault();action(false);}});
  button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const keyboard=e.detail===0&&e.pointerType!=='touch'&&!e.sourceCapabilities?.firesTouchEvents;if(keyboard||performance.now()-touched>700)action(keyboard);});
 }
 bind(toggle,focus=>setOpen(!open,{focus}));bind(close,focus=>setOpen(false,{focus}));
 bind(blade,focus=>{if(open&&!bladeSlot.hidden&&eclipse?.equip?.())setOpen(false,{focus});});
 charge.classList.add('pw-mobile-charge');
 charge.querySelector('svg').outerHTML=hudIcon('melee');
 wrap.hidden=true;root.append(wrap);place();
 query?.addEventListener?.('change',place);
 return {get open(){return open;},setOpen,update(visible,{eclipseAvailable=false,eclipseEquipped=false}={}){
  const next=!!visible&&!!query?.matches;
  if(next!==shown){shown=next;wrap.hidden=!next;if(!next)setOpen(false);}
  const bladeVisible=next&&!!eclipse&&eclipseAvailable;
  if(bladeSlot.hidden===bladeVisible){bladeSlot.hidden=!bladeVisible;wrap.dataset.eclipse=String(bladeVisible);}
  const pressed=String(!!eclipseEquipped);
  if(blade.getAttribute('aria-pressed')!==pressed)blade.setAttribute('aria-pressed',pressed);
 },dispose(){query?.removeEventListener?.('change',place);wrap.remove();}};
}

export function dockTouchSkill(hud,button,key){
 const target=hud?.dataset.touchSkills==='true'?hud.querySelector('[data-pw-skill-slot="'+key+'"]'):hud;
 if(target&&button.parentNode!==target)target.append(button);
}
