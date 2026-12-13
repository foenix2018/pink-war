// Authored floor-mounted posts. No roof or wall mounting.
const m16Stages=Object.freeze(['arena','wave-b','tunnel','relay']);
const site=(p,floor)=>Object.freeze({...p,base:'ground',floor,y:floor+.205});
export const M16_SENTRY_SITES=Object.freeze([
 site({id:'assaut-sas',x:93,z:-57,scale:.78,range:22,yaw:.41,stages:m16Stages,salvage:[95.6,-55.3]},12),
 site({id:'assaut-flanc-est',x:124,z:-70,scale:.92,range:30,yaw:-.58,stages:m16Stages,salvage:[125.7,-68.5]},12),
]);
export function m17SentrySites(floor){
 return [site({id:'rempart-ouest',x:-152,z:139,scale:1.04,range:42,yaw:Math.PI*.86,stages:['s0-0','s0-1','s1-0','s1-1'],ally:true},floor),
  site({id:'rempart-sud',x:91,z:-129,scale:1.08,range:39,yaw:.68,stages:['s5-0','s5-1','arena','wave-b','s6-2'],ally:true},floor)];
}
export function sentryPostColliders(sites){
 // The low foundation won't intercept the turret's shots or cover its target.
 return sites.map(s=>({id:'sentry-post-'+s.id,kind:'poste de vigie',x:s.x,z:s.z,y:s.floor,hx:1.09,hz:1.09,height:.42,navPad:.08}));
}
