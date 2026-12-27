export const HACK_SECONDS=3.0,HACK_RADIUS=2.5;
export const IDENTITY_CONSOLE=Object.freeze({x:-82.8,z:-26,y:0,radius:2.4});
export const IDENTITY_READER=Object.freeze({x:-82.40,y:1.04,z:-27.28});
export function hackEligible(e,now){return !!e&&e.hp>0&&(e.stunnedUntil>now||e.hp<=Math.max(1,(e.maxHp||e.hp)*.35));}
export const hackProgress=(elapsed)=>Math.max(0,Math.min(1,elapsed/HACK_SECONDS));
export function identityNear(player,p,radius=HACK_RADIUS){return !!p&&Math.abs((player.elevation||0)-(p.y||0))<1.6&&Math.hypot(player.x-p.x,player.z-p.z)<=radius;}
