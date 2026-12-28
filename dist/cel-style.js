// Display preference only: independent of progression, quality and player saves.
export const CEL_STYLE_KEY='pink-wars-render-style';
export const normalizeRenderStyle=value=>value==='cel'?'cel':'original';
function stored(){try{return normalizeRenderStyle(globalThis.localStorage?.getItem(CEL_STYLE_KEY));}catch{return 'original';}}
let mode=stored();
export const getRenderStyle=()=>mode;
export const celEnabled=()=>mode==='cel';
const CSS=`
html[data-pw-cel=on] .pw-visor-art path[fill-rule=evenodd]{fill:#141a29}
html[data-pw-cel=on] .pw-visor .pw-visor-art .lip{stroke:#3b4c6a;stroke-width:11px}
html[data-pw-cel=on] .pw-visor .pw-visor-art .foam{stroke:#080d18;stroke-width:7px}
html[data-pw-cel=on] .pw-visor-depth{box-shadow:inset 0 1vmin 0 rgba(5,9,15,.35)}
html[data-pw-cel=on] .pw-visor-sheen .l{background:linear-gradient(180deg,color-mix(in srgb,var(--visor-accent) 22%,transparent) 0 57%,transparent 57% 63%,color-mix(in srgb,var(--visor-accent) 10%,transparent) 63% 70%,transparent 70%);clip-path:polygon(10% 0,68% 0,100% 72%,72% 91%,35% 83%)}
html[data-pw-cel=on] .pw-visor-sheen .r{background:linear-gradient(180deg,rgba(219,232,255,.21) 0 47%,transparent 47% 54%,rgba(219,232,255,.10) 54% 67%,transparent 67%);clip-path:polygon(32% 0,90% 0,65% 83%,28% 91%,0 72%)}
html[data-pw-cel=on] .pw-visor .pw-visor-pane{background:linear-gradient(180deg,rgba(9,12,22,.55) 0 16%,rgba(9,12,22,.13) 16% 85%,color-mix(in srgb,var(--visor-accent) 15%,transparent) 85%);box-shadow:0 3px 0 rgba(6,10,20,.78)}
[data-pw-cel-toggle] span{font:600 .85em system-ui,sans-serif;letter-spacing:0;color:#d4dde3}
[data-pw-cel-toggle][aria-pressed=true] span{color:var(--pw-pause-accent,#ef91b4)}
`;
function paint(button){
 button.setAttribute('aria-pressed',String(celEnabled()));
 button.querySelector('span').textContent=celEnabled()?'Activé':'Original';
}
function sync(doc=globalThis.document){
 if(!doc?.documentElement)return;
 doc.documentElement.dataset.pwCel=celEnabled()?'on':'off';
 if(doc.head&&!doc.getElementById('pw-cel-style')){const style=doc.createElement('style');style.id='pw-cel-style';style.textContent=CSS;doc.head.append(style);}
 doc.querySelectorAll('[data-pw-cel-toggle]').forEach(paint);
}
export function setRenderStyle(value){
 mode=normalizeRenderStyle(value);
 try{globalThis.localStorage?.setItem(CEL_STYLE_KEY,mode);}catch{}
 sync();return mode;
}
export function createCelPauseButton(doc=globalThis.document){
 const button=doc.createElement('button');button.type='button';button.className='secondary-button pw-pause-render';
 button.dataset.pwCelToggle='';button.setAttribute('aria-label','Rendu graphique · Cel Shading');
 button.append(doc.createTextNode('Cel Shading'),doc.createElement('span'));
 button.onclick=()=>setRenderStyle(celEnabled()?'original':'cel');
 paint(button);sync(doc);return button;
}
export function mountCelPauseButton(container){
 if(!container?.ownerDocument||!container.matches?.('.fracture-choices,.mission-pause-main')||container.querySelector('[data-pw-cel-toggle]'))return;
 container.append(createCelPauseButton(container.ownerDocument));
}
globalThis.addEventListener?.('storage',e=>{if(e.key===CEL_STYLE_KEY||e.key===null){mode=stored();sync();}});
sync();
