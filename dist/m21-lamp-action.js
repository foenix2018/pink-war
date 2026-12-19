// Extend the existing shared touch skills layout only in this interlude.
export function addDesertLampAction(root,toggle){
 const grid=root.querySelector('.pw-mobile-skills-grid'),grenade=grid?.querySelector('[data-pw-skill-slot="grenade"]')?.closest('.pw-mobile-skill');
 if(!grenade)return {set(){}};
 const doc=root.ownerDocument,cell=doc.createElement('div'),slot=doc.createElement('div'),button=doc.createElement('button');
 cell.className='pw-mobile-skill m21-lamp-skill';slot.dataset.pwSkillSlot='lamp';button.type='button';
 button.className='m21-lamp-toggle pw-glass';button.title='Lampe · L';button.setAttribute('aria-label','Lampe');button.setAttribute('aria-pressed','false');
 button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v4l-3 4v9a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-9L7 7zM7 7h10m-5 8v2"/></svg><span>Lampe</span>';
 button.addEventListener('pointerdown',e=>e.stopPropagation());
 button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();toggle();});
 slot.append(button);cell.append(slot);grenade.after(cell);grid.dataset.m21Equipment='true';
 return {set(value){button.setAttribute('aria-pressed',String(!!value));}};
}
