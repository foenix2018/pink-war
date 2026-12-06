export const RELAY=Object.freeze({
 x:1.55, left:-16.5, right:19.6, front:-72.3, back:-112.8, ceiling:12.48,
 turbine:{x:-7.70,z:-95.15,r:2.86,z0:-104.8,z1:-85.5},
 console:{x:-2.70,z:-90.32,r:2.04},
 channel:{x:6.25,z:-104.25,r:2.08},
 checkpoint:{x:1.55,z:-118.24,r:1.98},
 gate:{x:1.55,z:-110.40,w:4.29,h:4.75}
});
const {left,right,front,back,gate:g}=RELAY;
export const RELAY_DECKS=Object.freeze([
 {id:'liaison-relais',x0:-.60,x1:3.70,z0:-72.55,z1:-66.93},
 {id:'centrale-secondaire',x0:left,x1:right,z0:back,z1:front+.24},
 {id:'seuil-pink',x0:-.60,x1:3.70,z0:-120.2,z1:-112.52},
]);
const b=(id,x,z,hx,hz)=>Object.freeze({id,x,z,hx,hz});
export const RELAY_FIXTURES=Object.freeze([
 b('socles-turbine',-7.7,-95.18,3.54,10.05),
 b('pompe-refroidissement',-12.65,-85.29,1.55,2.1),
 b('cuve-degazage',-12.39,-104.82,1.45,1.95),
 b('console-stabilisation',-2.70,-90.32,.62,.81),
 b('transformateur-a',11.70,-84.35,1.84,1.81),
 b('transformateur-b',11.70,-93.45,1.84,1.81),
 b('transformateur-c',11.70,-102.8,1.84,1.81),
 b('batteries',7.4,-95.03,1.30,2.53),
 b('poste-canal',6.25,-104.25,.68,.78),
 b('journal-03',3.24,-118.24,.35,.47)
]);
const slot0=g.x-g.w/2,slot1=g.x+g.w/2;
export const RELAY_SOLIDS=Object.freeze([
 b('liaison-relais-ouest',-.58,-69.84,.18,2.63),b('liaison-relais-est',3.64,-69.84,.18,2.63),
 b('retour-centrale-ouest',(left-.60)/2,front,(-.60-left)/2,.37),b('retour-centrale-est',(3.7+right)/2,front,(right-3.7)/2,.37),
 b('centrale-ouest',left+.10,-92.5,.36,20.35),b('centrale-est',right-.10,-92.5,.36,20.35),
 b('portique-canal-ouest',(left+slot0)/2,g.z,(slot0-left)/2,.57),
 b('portique-canal-est',(right+slot1)/2,g.z,(right-slot1)/2,.57),
 b('seuil-pink-ouest',-.58,-115.3,.20,4.90),b('seuil-pink-est',3.64,-115.3,.20,4.90),
 b('butée-pink-provisoire',1.55,-120.07,2.14,.20)
]);
