// Display only: the combat engine remains the sole source of health and shield.
const CAP_HP=100;
const SEGMENTS=[
  'M1.3 0H6.7L7.5 .75 6.7 1.5H1.3L.55 .75Z',
  'M7.05 1.75 7.8 1.05 8.55 1.75V5.45L7.8 6.25 7.05 5.45Z',
  'M7.05 7.6 7.8 6.8 8.55 7.6V11.3L7.8 12.08 7.05 11.3Z',
  'M1.3 11.55H6.7L7.5 12.3 6.7 13.05H1.3L.55 12.3Z',
  'M0 7.6 .75 6.8 1.5 7.6V11.3L.75 12.08 0 11.3Z',
  'M0 1.75 .75 1.05 1.5 1.75V5.45L.75 6.25 0 5.45Z',
  'M1.3 5.78H6.7L7.5 6.53 6.7 7.28H1.3L.55 6.53Z',
];
const DIGITS=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
  .map(s=>[...s].map(c=>SEGMENTS[c.charCodeAt(0)-97]).join(' '));
const HEART='M0 3.8-.5 3.4-3.5 .5C-6-2-2.7-5-.8-3.1L0-2.3l.8-.8C2.7-5 6-2 3.5.5L.5 3.4Z';
const SHIELD='M0-4.25c1.35 1.02 2.8 1.56 4.0 1.77V.15c0 1.98-1.42 3.56-4 4.85-2.58-1.29-4-2.87-4-4.85v-2.63c1.2-.21 2.65-.75 4-1.77Z';
const arc=(r,a,b)=>{
  const p=d=>{const t=d*Math.PI/180;return (28+r*Math.sin(t)).toFixed(5)+' '+(28-r*Math.cos(t)).toFixed(5);};
  return `M ${p(a)} A ${r} ${r} 0 1 1 ${p(b)}`;
};
const BLUE=arc(21,20,340),PINK=arc(13.9,209,511);
let serial=0;
const clamp=(value,max)=>Math.min(max,Math.max(0,Number(value)||0));
export function vitalsDiscState({hp=0,shield=0,shieldCapacity=0}={}){
  hp=clamp(hp,CAP_HP);
  const hasShield=Number(shieldCapacity)>0;
  shield=hasShield?clamp(shield,shieldCapacity):0;
  return {hp:Math.ceil(hp),hpFill:Math.round(hp*10)/10,shield:Math.ceil(shield),
    shieldFill:hasShield?Math.round(shield/shieldCapacity*1000)/10:0,hasShield};
}
export function timerDigitLayout(value,ceiling=CAP_HP){
  const digits=String(Math.ceil(clamp(value,ceiling)));
  const scale=digits.length===3?.79:1;
  const left=28-(8.55+(digits.length-1)*10.75)*scale/2;
  const top=28-13.05*scale/2;
  return {x:left,y:top,scale,transform:`translate(${left.toFixed(3)} ${top.toFixed(3)}) scale(${scale})`,
    paths:[0,1,2].map(i=>DIGITS[digits[i]]||'')};
}
export function mountCombatVitals(host){
  const id='pw-vitals-disc-'+(++serial);
  host.insertAdjacentHTML('afterbegin',`
    <svg class="pw-vitals-disc-graphic" viewBox="0 0 56 56" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="${id}-glass" cx="30%" cy="17%" r="94%"><stop stop-color="#b8d7ff" stop-opacity=".26"/><stop offset=".36" stop-color="#759cc8" stop-opacity=".12"/><stop offset=".72" stop-color="#0b1528" stop-opacity=".18"/><stop offset="1" stop-color="#96b9e8" stop-opacity=".26"/></radialGradient>
        <linearGradient id="${id}-rim" x2="0" y2="1"><stop stop-color="#9ca9c8" stop-opacity=".64"/><stop offset="1" stop-color="#495b7b" stop-opacity=".64"/></linearGradient>
        <linearGradient id="${id}-glint"><stop stop-color="#f0f8ff" stop-opacity=".84"/><stop offset="1" stop-color="#c5e1ff" stop-opacity="0"/></linearGradient>
        <linearGradient id="${id}-pink" x2="1" y2="1"><stop stop-color="#ff89cc"/><stop offset=".53" stop-color="#ff428f"/><stop offset="1" stop-color="#ff6ab5"/></linearGradient>
        <linearGradient id="${id}-blue" x2="1" y2="1"><stop stop-color="#83dcff"/><stop offset=".55" stop-color="#2997ff"/><stop offset="1" stop-color="#70d7ff"/></linearGradient>
      </defs>
      <circle cx="28" cy="28.65" r="27" fill="none" stroke="#040915" stroke-opacity=".35" stroke-width=".75"/>
      <circle class="pw-vitals-lens" cx="28" cy="28" r="26.4" fill="url(#${id}-glass)" stroke="url(#${id}-rim)" stroke-width=".58"/>
      <path d="M3.3 20.7A26 26 0 0 1 36 3.2" fill="none" stroke="url(#${id}-glint)" stroke-width=".67" stroke-linecap="round"/>
      <path d="M51.4 38.3A25.6 25.6 0 0 1 22.9 53" fill="none" stroke="#c1dfff" stroke-opacity=".24" stroke-width=".55"/>
      <g data-vitals-shield-ring fill="none" stroke-width="3.65" stroke-linecap="round">
        <path d="${BLUE}" stroke="#172d44"/>
        <path class="pw-vitals-shield-progress" d="${BLUE}" pathLength="100" stroke="url(#${id}-blue)" stroke-dasharray="0 100" visibility="hidden"/>
        <path d="${SHIELD}" transform="translate(28 6.8) scale(.79)" stroke="#55bbff" stroke-width="1.25" stroke-linejoin="round"/>
      </g>
      <g fill="none" stroke-width="3.65" stroke-linecap="round">
        <path d="${PINK}" stroke="#441d36"/>
        <path class="pw-vitals-health-progress" d="${PINK}" pathLength="100" stroke="url(#${id}-pink)" stroke-dasharray="0 100" visibility="hidden"/>
        <path d="${HEART}" transform="translate(28 41.9) scale(.83)" stroke="#ff65a9" stroke-width="1.25" stroke-linejoin="round"/>
      </g>
      <g class="pw-vitals-digits" fill="#fff5fb" stroke="#21152a" stroke-opacity=".56" stroke-width=".38" paint-order="stroke"><path/><path transform="translate(10.75 0)"/><path transform="translate(21.5 0)"/></g>
    </svg>`);
  const graphic=host.querySelector('.pw-vitals-disc-graphic');
  const healthPath=graphic.querySelector('.pw-vitals-health-progress'),shieldPath=graphic.querySelector('.pw-vitals-shield-progress');
  const shieldRing=graphic.querySelector('[data-vitals-shield-ring]'),digits=graphic.querySelector('.pw-vitals-digits');
  const glyphs=digits.children;
  let previous=null;
  function paintArc(path,amount,previousAmount){
    if(previousAmount===amount)return;
    path.setAttribute('stroke-dasharray',amount+' 100');
    if(Boolean(previousAmount)!==Boolean(amount))path.setAttribute('visibility',amount>0?'visible':'hidden');
  }
  function update(s){
    const next=vitalsDiscState(s);
    paintArc(healthPath,next.hpFill,previous?.hpFill);
    paintArc(shieldPath,next.shieldFill,previous?.shieldFill);
    if(next.hasShield!==previous?.hasShield)shieldRing.setAttribute('opacity',next.hasShield?'1':'.45');
    if(next.hp!==previous?.hp){
      const shape=timerDigitLayout(next.hp);
      digits.setAttribute('transform',shape.transform);
      shape.paths.forEach((d,i)=>glyphs[i].setAttribute('d',d));
    }
    if(next.hp!==previous?.hp||next.shield!==previous?.shield||next.hasShield!==previous?.hasShield){
      const label=next.hp+' points de vie'+(next.hasShield?' · Bouclier : '+next.shield:' · Sans bouclier');
      host.setAttribute('aria-label',label);
      host.title=label;
    }
    previous=next;
  }
  return {update};
}
