// Sensibilité de la visée aux joysticks (demande du 24 décembre 2026) : un réglage pour la manette, un pour le tactile.
// Boutons − / + plutôt qu'un curseur : ils se parcourent à la croix de la manette comme le reste de la pause.
export const SENSITIVITY_KEYS=Object.freeze({pad:'pink-wars-sensibilite-manette',touch:'pink-wars-sensibilite-tactile'});
export const SENSITIVITY_STEPS=Object.freeze([40,60,80,100,120,140,160,180,200]);
const cache={};
const storage=()=>{try{return globalThis.localStorage||null;}catch{return null;}};
export const normaliseSensitivity=v=>SENSITIVITY_STEPS.includes(Number(v))?Number(v):100;
export function getSensitivity(kind){
  if(cache[kind]===undefined){let v=null;try{v=storage()?.getItem(SENSITIVITY_KEYS[kind]);}catch{}cache[kind]=normaliseSensitivity(v);}
  return cache[kind];
}
export function setSensitivity(kind,value){
  cache[kind]=normaliseSensitivity(value);
  try{storage()?.setItem(SENSITIVITY_KEYS[kind],String(cache[kind]));}catch{}
  return cache[kind];
}
export const padLook=()=>getSensitivity('pad')/100;
export const touchLook=()=>getSensitivity('touch')/100;
globalThis.addEventListener?.('storage',()=>{delete cache.pad;delete cache.touch;});

export function createSensitivityControl(doc=document){
  const root=doc.createElement('div');root.className='pw-sensitivity';root.dataset.sensitivitySetting='';
  root.setAttribute('role','group');root.setAttribute('aria-label','Sensibilité des joysticks');
  root.style.cssText='display:flex;flex-direction:column;gap:4px;pointer-events:auto;width:100%';
  const refreshers=[];
  for(const [kind,label] of [['pad','Sensibilité manette'],['touch','Sensibilité tactile']]){
    const row=doc.createElement('div');row.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:40px';
    const title=doc.createElement('span');title.textContent=label;
    const box=doc.createElement('span');box.style.cssText='display:flex;align-items:center;gap:6px';
    const value=doc.createElement('output');value.style.cssText='min-width:48px;text-align:center';
    const make=(text,delta,name)=>{const b=doc.createElement('button');b.type='button';b.textContent=text;b.dataset.sensitivity=kind+name;
      b.setAttribute('aria-label',label+' : '+(delta>0?'augmenter':'réduire'));
      b.style.cssText='border:1px solid #d4bdd465;border-radius:7px;min-width:38px;min-height:34px;background:#191725;color:#fbeefa;font:inherit;cursor:pointer';
      b.onclick=e=>{e.preventDefault();e.stopPropagation();const i=SENSITIVITY_STEPS.indexOf(getSensitivity(kind));setSensitivity(kind,SENSITIVITY_STEPS[Math.max(0,Math.min(SENSITIVITY_STEPS.length-1,i+delta))]);refresh();};
      return b;};
    const refresh=()=>{value.textContent=getSensitivity(kind)+' %';};refreshers.push(refresh);
    box.append(make('−',-1,'-moins'),value,make('+',1,'-plus'));row.append(title,box);root.append(row);refresh();
  }
  root.refresh=()=>refreshers.forEach(f=>f());
  return root;
}
