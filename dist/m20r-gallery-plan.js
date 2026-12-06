// Scene 02. Continuous floor from the refuge threshold, including the neck
// under the shared hall bulkhead. Side machinery follows this same plan.
export const GALLERY=Object.freeze({
 x:1.55, left:-5.05, right:8.15, front:-28.3, back:-62.5, ceiling:6.62,
 breaker:{x:6.62,z:-43.70,r:2.16},
 release:{x:5.86,z:-57.22,r:2.08},
 checkpoint:{x:1.10,z:-65.10,r:1.96},
 gate:{x:1.55,z:-60.62,w:4.29,h:4.2}
});
const {left,right,front,back,gate:g}=GALLERY;
export const GALLERY_DECKS=Object.freeze([
 {id:'liaison-technique',x0:-.60,x1:3.70,z0:-28.5,z1:-23.9},
 {id:'galerie',x0:left,x1:right,z0:back,z1:front+.24},
 {id:'seuil-relais',x0:-.60,x1:3.70,z0:-67.2,z1:-62.2},
]);
const b=(id,x,z,hx,hz)=>Object.freeze({id,x,z,hx,hz});
export const GALLERY_FIXTURES=Object.freeze([
 b('pompe-A',-3.52,-34.86,1.10,1.57),b('pompe-B',-3.49,-44.75,1.15,1.70),
 b('pompe-C',-3.83,-54.23,.86,1.23),
 b('enrouleur',6.26,-34.53,1.05,1.08),b('tourets',6.83,-49.34,.99,1.19),
 b('tableaux-amont',7.0,-39.55,.61,1.20),b('disjoncteur',6.62,-43.70,.57,1.1),
 b('armoire-sortie',5.86,-57.22,.55,.49),b('poste-raccord',3.31,-65.1,.30,.39)
]);
const slot0=g.x-g.w/2,slot1=g.x+g.w/2;
export const GALLERY_SOLIDS=Object.freeze([
 b('liaison-ouest',-.58,-25.99,.18,2.1),b('liaison-est',3.64,-25.99,.18,2.1),
 b('retour-avant-ouest',(left-.60)/2,front,(-.60-left)/2,.32),b('retour-avant-est',(3.7+right)/2,front,(right-3.7)/2,.32),
 b('mur-ouest',left+.06,-45.22,.29,17.1),b('mur-est',right-.06,-45.22,.29,17.1),
 b('cloison-sortie-ouest',(left+slot0)/2,g.z,(slot0-left)/2,.46),
 b('cloison-sortie-est',(right+slot1)/2,g.z,(right-slot1)/2,.46),
 b('raccord-ouest',-.58,-64.85,.21,2.40),b('raccord-est',3.64,-64.85,.21,2.40),
 b('fond-provisoire',1.55,-67.12,2.14,.18),
]);
