import {timerDigitLayout} from './combat-vitals-disc.js?v=anneaux-verre-3';

const BULLET='M-1.6 1.4v-3.1C-1.6-3-.55-4.1 0-4.5c.55.4 1.6 1.5 1.6 2.8v3.1ZM-2.1 2.2h4.2v1.2h-4.2Z';
const BLADE='M-6.2 4.7-3 1.5l-1.15-1.15.85-.85L-2.1.7 2.2-3.6 6.1-5.3 4.4-1.4.1 2.9l1.18 1.18-.85.85-1.17-1.18-3.3 3.3Z';
const uint=value=>Number.isFinite(Number(value))?Math.max(0,Math.floor(Number(value))):0;
export function ammoDiscState({ammo=0,capacity=0,melee=false}={}){
  const count=melee?0:uint(ammo),slots=melee?0:uint(capacity);
  return {count,slots,lit:Math.min(count,slots),melee:!!melee};
}
export function magazineTickPaths(capacity){
  const slots=uint(capacity),span=318,start=201,r=20.6,step=slots?span/slots:0;
  const point=degree=>{
    const a=degree*Math.PI/180;
    return (28+r*Math.sin(a)).toFixed(4)+' '+(28-r*Math.cos(a)).toFixed(4);
  };
  return Array.from({length:slots},(_,i)=>{
    const mid=start+(i+.5)*step,half=Math.min(5.1,step*.32);
    return `M${point(mid-half)}A${r} ${r} 0 0 1 ${point(mid+half)}`;
  });
}
let serial=0;
export function mountAmmoDisc(button){
  const id='pw-magazine-disc-'+(++serial);
  button.insertAdjacentHTML('afterbegin',`
    <svg class="pw-ammo-disc-graphic" viewBox="0 0 56 56" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="${id}-glass" cx="30%" cy="17%" r="94%"><stop stop-color="#b8d7ff" stop-opacity=".26"/><stop offset=".36" stop-color="#759cc8" stop-opacity=".12"/><stop offset=".72" stop-color="#0b1528" stop-opacity=".18"/><stop offset="1" stop-color="#96b9e8" stop-opacity=".26"/></radialGradient>
        <linearGradient id="${id}-rim" x2="0" y2="1"><stop stop-color="#9ca9c8" stop-opacity=".64"/><stop offset="1" stop-color="#495b7b" stop-opacity=".64"/></linearGradient>
        <linearGradient id="${id}-glint"><stop stop-color="#f0f8ff" stop-opacity=".84"/><stop offset="1" stop-color="#c5e1ff" stop-opacity="0"/></linearGradient>
      </defs>
      <circle cx="28" cy="28.65" r="27" fill="none" stroke="#040915" stroke-opacity=".35" stroke-width=".75"/>
      <circle class="pw-ammo-lens" cx="28" cy="28" r="26.4" fill="url(#${id}-glass)" stroke="url(#${id}-rim)" stroke-width=".58"/>
      <path d="M3.3 20.7A26 26 0 0 1 36 3.2" fill="none" stroke="url(#${id}-glint)" stroke-width=".67" stroke-linecap="round"/>
      <circle class="pw-ammo-operation" cx="28" cy="28" r="24.25" pathLength="100" transform="rotate(-90 28 28)" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="0 100" visibility="hidden"/>
      <path class="pw-ammo-track" fill="none" stroke="#a8bdde" stroke-opacity=".29" stroke-width="2.6" stroke-linecap="butt"/>
      <path class="pw-ammo-loaded" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="butt"/>
      <g class="pw-ammo-digits" fill="#fff5fb" stroke="#21152a" stroke-opacity=".56" stroke-width=".38" paint-order="stroke"><path/><path transform="translate(10.75 0)"/><path transform="translate(21.5 0)"/></g>
      <path class="pw-ammo-cartridge" d="${BULLET}" fill="currentColor" transform="translate(28 48) scale(1.05)"/>
      <path class="pw-ammo-blade" d="${BLADE}" fill="currentColor" transform="translate(28 28) scale(1.65)" visibility="hidden"/>
    </svg>`);
  const graphic=button.querySelector('.pw-ammo-disc-graphic');
  const get=sel=>graphic.querySelector('.pw-ammo-'+sel);
  const track=get('track'),loaded=get('loaded'),digits=get('digits'),cartridge=get('cartridge'),blade=get('blade'),operation=get('operation');
  let previous=null,ticks=[],lastProgress=-1,lastLabel='';
  return {update(s,{meleeLabel='',modeLabel=''}={}){
    const next=ammoDiscState(s);
    if(next.slots!==previous?.slots){
      ticks=magazineTickPaths(next.slots);
      track.setAttribute('d',ticks.join(' '));
    }
    if(next.lit!==previous?.lit||next.slots!==previous?.slots)loaded.setAttribute('d',ticks.slice(0,next.lit).join(' '));
    if(next.count!==previous?.count||next.melee!==previous?.melee){
      const shape=timerDigitLayout(next.count,999);
      digits.setAttribute('transform',shape.transform);
      shape.paths.forEach((d,i)=>digits.children[i].setAttribute('d',d));
    }
    if(next.melee!==previous?.melee){
      for(const path of [digits,cartridge])path.setAttribute('visibility',next.melee?'hidden':'visible');
      blade.setAttribute('visibility',next.melee?'visible':'hidden');
    }
    const progress=next.melee?0:Math.min(100,Math.max(0,Math.round((s.reloading?s.reloadProgress:s.mode?.chargeRatio||0)*100)));
    if(progress!==lastProgress){
      operation.setAttribute('stroke-dasharray',progress+' 100');
      operation.setAttribute('visibility',progress?'visible':'hidden');
      lastProgress=progress;
    }
    const label=(s.weapon||'Arme')+' · '+(next.melee?meleeLabel||'Lame sans munitions':`${next.count} / ${next.slots} munitions${s.reloading?' · Recharge en cours':' · Recharger'}`)+(modeLabel?' · '+modeLabel:'');
    if(label!==lastLabel){button.setAttribute('aria-label',label);button.title=label;lastLabel=label;}
    previous=next;
  }};
}

// XR uses the existing HUD canvas instead of adding a mesh or texture.
// The same tick paths and numeric glyphs drive both screen and headset.
export function ammoDiscFromGame(game){
  const weapon=game?.weapon||{};
  const reloading=Number(game?.reloadRemaining)>0;
  const reloadProgress=reloading?1-game.reloadRemaining/Math.max(.001,Number(weapon.reload)||1):0;
  const operation=Math.max(0,Math.min(1,reloading?reloadProgress:weapon.chargeTime>0?Number(game?.charge)||0:0));
  return {...ammoDiscState({ammo:game?.ammo?.[game?.weaponIndex],capacity:weapon.capacity,melee:weapon.melee}),
    operation:Math.round(operation*10)/10};
}
export function createAmmoDiscPainter(){
  const cartridge=new Path2D(BULLET),blade=new Path2D(BLADE);
  let slots=-1,lit=-1,count=-1,ticks=[],track=new Path2D(),loaded=new Path2D(),timer,glyphs=[];
  return function paint(ctx,x,y,diameter,s,accent='#f58cbb'){
    if(slots!==s.slots){
      slots=s.slots;ticks=magazineTickPaths(slots);
      track=new Path2D(ticks.join(' '));lit=-1;
    }
    if(lit!==s.lit){lit=s.lit;loaded=new Path2D(ticks.slice(0,lit).join(' '));}
    if(count!==s.count){count=s.count;timer=timerDigitLayout(count,999);glyphs=timer.paths.filter(Boolean).map(d=>new Path2D(d));}
    ctx.save();ctx.translate(x,y);ctx.scale(diameter/56,diameter/56);
    const glass=ctx.createRadialGradient(17,9,1,25,24,32);
    glass.addColorStop(0,'rgba(169,203,247,.26)');glass.addColorStop(.58,'rgba(19,31,53,.28)');glass.addColorStop(1,'rgba(151,187,238,.36)');
    ctx.beginPath();ctx.arc(28,28,26.4,0,Math.PI*2);ctx.fillStyle=glass;ctx.fill();
    ctx.strokeStyle='rgba(200,222,250,.62)';ctx.lineWidth=.65;ctx.stroke();
    ctx.beginPath();ctx.arc(28,28,25.9,3.43,4.87);ctx.strokeStyle='rgba(239,249,255,.55)';ctx.stroke();
    ctx.strokeStyle='rgba(168,189,222,.32)';ctx.lineWidth=2.6;ctx.lineCap='butt';ctx.stroke(track);
    ctx.strokeStyle=accent;ctx.stroke(loaded);
    if(!s.melee&&s.operation>0){
      ctx.beginPath();ctx.arc(28,28,24.25,-Math.PI/2,Math.PI*(2*s.operation-.5));ctx.lineWidth=1;ctx.stroke();
    }
    if(s.melee){ctx.fillStyle=accent;ctx.translate(28,28);ctx.scale(1.65,1.65);ctx.fill(blade);}
    else{
      ctx.save();ctx.translate(timer.x,timer.y);ctx.scale(timer.scale,timer.scale);
      ctx.strokeStyle='rgba(13,20,36,.68)';ctx.lineWidth=.45;ctx.fillStyle=s.count?'#fff5fb':'#ff9bb4';
      glyphs.forEach((g,i)=>{ctx.save();ctx.translate(i*10.75,0);ctx.stroke(g);ctx.fill(g);ctx.restore();});ctx.restore();
      ctx.translate(28,48);ctx.scale(1.05,1.05);ctx.fillStyle=accent;ctx.fill(cartridge);
    }
    ctx.restore();
  };
}
