import {hudIcon} from './hud-appearance.js';

const ICON={
 butt:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3.3 14.5 8.6-5.3 2.8 1.1 3.8-2.6 2 3.1-9 5.7-3.1 1-3.2-.1z"/><path d="m3 8 3 2m.7-5 .9 3.1m.9 12.7 2-1.6"/></svg>',
 skills:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 21.2 12 12 21.2 2.8 12Z"/><path d="M12 7v10M7 12h10"/></svg>',
 grapple:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 21c4 0 7-3 7-7v-2m0 0-3 3m3-3 2 3M5 4l8 9m-8 1 4 4 4-4M7 6l3-3"/></svg>',
 arc:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13 2-8 12h6l-1 8 9-13h-6z"/></svg>',
 close:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>',
};
const SKILLS=[
 ['grapple','Grappin',ICON.grapple],['arc','Arc électrique',ICON.arc],
 ['grenade','Grenade',hudIcon('grenade')],['shield','Bouclier',hudIcon('shield')],
];

export function mountTouchSkills(doc,root,{grenade,charge,melee}){
 const wrap=doc.createElement('div');wrap.className='pw-mobile-combat';
 wrap.innerHTML=`
  <button type="button" class="pw-mobile-skills-toggle" aria-label="Compétences" aria-expanded="false" aria-controls="pw-mobile-skills">${ICON.skills}</button>
  <div class="pw-mobile-skills" id="pw-mobile-skills" role="group" aria-label="Compétences de combat" aria-hidden="true" inert>
    <div class="pw-mobile-skills-grid">${SKILLS.map(([key,label,icon])=>`
      <div class="pw-mobile-skill"><div data-pw-skill-slot="${key}">
        <button type="button" class="pw-mobile-locked" disabled aria-label="${label} indisponible">${icon}</button>
      </div></div>`).join('')}</div>
    <button type="button" class="pw-mobile-skills-close" aria-label="Fermer les compétences">${ICON.close}</button>
  </div>`;
 const [toggle,panel]=wrap.children,close=panel.querySelector('.pw-mobile-skills-close');
 const query=doc.defaultView.matchMedia?.('(pointer:coarse)');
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
  button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(e.detail===0||performance.now()-touched>700)action(e.detail===0);});
 }
 bind(toggle,focus=>setOpen(!open,{focus}));bind(close,focus=>setOpen(false,{focus}));
 charge.classList.add('pw-mobile-charge');
 charge.querySelector('svg').outerHTML=hudIcon('melee');
 melee.classList.add('pw-mobile-melee');
 melee.querySelector('svg').outerHTML=ICON.butt;
 wrap.hidden=true;root.append(wrap);place();
 query?.addEventListener?.('change',place);
 return {get open(){return open;},setOpen,update(visible){
  const next=!!visible&&!!query?.matches;if(next!==shown){shown=next;wrap.hidden=!next;if(!next)setOpen(false);}
 },dispose(){query?.removeEventListener?.('change',place);wrap.remove();}};
}

export function dockTouchSkill(hud,button,key){
 const target=hud?.dataset.touchSkills==='true'?hud.querySelector('[data-pw-skill-slot="'+key+'"]'):hud;
 if(target&&button.parentNode!==target)target.append(button);
}
