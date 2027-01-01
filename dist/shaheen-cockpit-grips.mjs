/**
 * PINK WARS | Animation d’accessoires visuels du cockpit de transport.
 * Lecture seule du paquet de jeu déjà normalisé {x,z,turn,climb}.
 * Aucun accès à la simulation, au son, au vol, aux périphériques, ni à la caméra.
 * À appeler sur la racine glTF « shaheen-t-cockpit-v3.glb ».
 */
export function bindShaheenCockpitGrips(root) {
 const hand = (side) => [[1,'PW_STICK_'],[.30,'PW_BOOT_'],[.67,'PW_BOOT_']]
   .map(([gain,prefix],i)=>{const name=prefix+side+(['','_BAS','_HAUT'][i]),o=root.getObjectByName(name);
     if(!o?.quaternion) throw Error('Shaheen T / articulation absente : '+name);
     return {gain,q:o.quaternion,rest:o.quaternion.clone(),pose:o.quaternion.clone()};});
 const left=hand('L'),right=hand('R'),axes=[0,0,0,0],RAD=Math.PI/180;
 const norm=v=>Number.isFinite(v)?Math.max(-1,Math.min(1,v)):0;
 function set(hand,pitch,roll){
   for(const h of hand){const a=pitch*RAD*h.gain*.5,b=-roll*RAD*h.gain*.5,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
     h.pose.set(cb*sa,sb*sa,sb*ca,cb*ca);h.q.copy(h.rest).multiply(h.pose);}
 }
 function reset(){axes.fill(0);for(const h of [...left,...right]) h.q.copy(h.rest);}
 function update(dt,inp={},pilotActive=true) {
   if(!pilotActive){reset();return;}
   const sec=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
   function approach(i,raw){const t=norm(raw);axes[i]+=(t-axes[i])*(1-Math.exp(-(t===0?19:16)*sec));if(!t&&Math.abs(axes[i])<.00015)axes[i]=0;}
   approach(0,inp?.x);approach(1,inp?.z);approach(2,inp?.turn);approach(3,inp?.climb);
   set(left,-15*axes[1],17*axes[0]);set(right,15*axes[3],-17*axes[2]);
 }
 return {update,reset};
}
