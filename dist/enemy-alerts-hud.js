// Deux signaux lisibles pendant un combat, communs à tous les niveaux : la grenade d'ORDRE à fuir (direction, distance,
// mèche restante) et l'ordre crié par un soldat. Rien d'autre : pas de radar, pas de position révélée.
const DANGER=6.4,CAPTION=1.9;
export function hostileGrenadeNear(game){
 let best=null;const p=game?.player;if(!p)return null;
 for(const c of game.thrownCharges||[]){
  if(!c.hostile)continue;const d=Math.hypot(c.x-p.x,c.z-p.z,(c.y-(p.elevation||0))*.6);
  if(d<=(c.radius||4.6)+DANGER-4.6&&(!best||d<best.distance))best={x:c.x,z:c.z,distance:d,inside:d<(c.radius||4.6),left:Math.max(0,c.fuseAt-game.time)};
 }
 return best;
}
// Angle à l'écran (0 = devant, positif = à droite) à partir du cap de la vue.
export function alertBearing(game,at,yaw=game.player.yaw||0){
 const x=at.x-game.player.x,z=at.z-game.player.z,s=Math.sin(yaw),c=Math.cos(yaw);return Math.atan2(c*x-s*z,-s*x-c*z);
}
export function enemyCaption(game){
 const b=game?.enemyBark;return b&&game.time>=b.at&&game.time-b.at<CAPTION?b.text:'';
}
const STYLE=`.pw-enemy-alerts{position:absolute;inset:0;pointer-events:none}
.pw-alert-grenade{--angle:0deg;position:absolute;left:50%;top:50%;width:0;height:0;color:#ffd9a0;text-align:center}
.pw-alert-grenade i{position:absolute;left:-11px;top:-11px;width:22px;height:22px;transform:rotate(var(--angle)) translateY(-104px);background:currentColor;clip-path:polygon(50% 0,100% 100%,50% 72%,0 100%);filter:drop-shadow(0 0 5px #000a)}
.pw-alert-grenade b{position:absolute;left:-60px;width:120px;top:64px;font-size:12px;letter-spacing:.16em;font-weight:700;text-shadow:0 1px 4px #000c}
.pw-alert-grenade span{position:absolute;left:-60px;width:120px;top:80px;font-size:11px;text-shadow:0 1px 4px #000c}
.pw-alert-grenade.inside{color:#ff7d5c}.pw-alert-grenade.soon i{animation:pw-alert-soon .16s steps(2) infinite}
@keyframes pw-alert-soon{50%{opacity:.25}}
.pw-alert-bark{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--pw-base) + 118px);margin:0;max-width:min(78vw,440px);padding:5px 12px;border-radius:12px;background:#0a121bb0;color:#f2dcd3;font-size:12.5px;line-height:1.3;text-align:center;text-shadow:0 1px 3px #000a}
@media (orientation:portrait) and (max-width:700px){.pw-alert-bark{bottom:auto;top:calc(var(--pw-top) + 116px)}}
@media (prefers-reduced-motion:reduce){.pw-alert-grenade.soon i{animation:none}}`;
// Retiré avec le HUD, dont il est un enfant.
export function mountEnemyAlerts(root){
 const doc=root.ownerDocument;
 if(!doc.getElementById('pw-enemy-alerts-style')){const style=doc.createElement('style');style.id='pw-enemy-alerts-style';style.textContent=STYLE;doc.head?.append(style);}
 const box=doc.createElement('div');box.className='pw-enemy-alerts';
 box.innerHTML='<div class="pw-alert-grenade" hidden role="alert"><i aria-hidden="true"></i><b>GRENADE</b><span></span></div><p class="pw-alert-bark" hidden></p>';
 root.append(box);
 const grenade=box.firstElementChild,distance=grenade.querySelector('span'),bark=box.lastElementChild;let angle=null,shown='',near='';
 return {update(game,active=true){
  const g=active?hostileGrenadeNear(game):null;if(grenade.hidden===!!g)grenade.hidden=!g;
  if(g){
   const a=Math.round(alertBearing(game,g)*180/Math.PI/4)*4;if(a!==angle){angle=a;grenade.style.setProperty('--angle',a+'deg');}
   const text=Math.max(1,Math.round(g.distance))+' m';if(text!==near)distance.textContent=near=text;
   grenade.classList.toggle('inside',g.inside);grenade.classList.toggle('soon',g.left<.7);
  }
  const text=active?enemyCaption(game):'';if(text!==shown){shown=text;bark.hidden=!text;if(text)bark.textContent='ORDRE · « '+text+' »';}
 },dispose(){box.remove();}};
}
