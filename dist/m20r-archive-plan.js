const solid=(id,x,z,hx,hz)=>Object.freeze({id,x,z,hx,hz});
export const ARCHIVE=Object.freeze({
 left:-5.2,right:8.6,front:-170.1,back:-207.6,roof:6.4,
 rackX:-4.19,rackStart:-178,rackPitch:1.55,racks:17,
 desks:Object.freeze([{x:6.75,z:-180.8},{x:6.75,z:-190.1}].map(Object.freeze)),
 glass:Object.freeze([{x:-3.86,z:-174.65},{x:6.87,z:-184.89},{x:6.87,z:-203.8}].map(Object.freeze)),
 read:Object.freeze({x:6.75,z:-180.8,r:1.95}),copy:Object.freeze({x:6.75,z:-190.1,r:1.95}),
 side:Object.freeze({x:11.85,z:-201,r:1.85}),
 gate:Object.freeze({x:1.55,z:-207.6,w:4.3,h:4.2}),
 finish:Object.freeze({x:1.55,z:-211.7,r:1.85})
});
const A=ARCHIVE;
export const ARCHIVE_DECKS=Object.freeze([
 {id:'archive-access',x0:-.6,x1:3.7,z0:A.front-.15,z1:-166.22},
 {id:'archive-aisle',x0:A.left,x1:A.right,z0:A.back-.11,z1:A.front+.18},
 {id:'archive-annex',x0:8.38,x1:13.6,z0:-203.0,z1:-194.35},
 {id:'veille-access',x0:-.60,x1:3.70,z0:-213.65,z1:A.back+.16}
]);
export const ARCHIVE_FIXTURES=Object.freeze([
 ...Array.from({length:A.racks},(_,i)=>solid('baie-'+i,A.rackX,A.rackStart-i*A.rackPitch,.715,.72)),
 ...A.desks.map((v,i)=>solid('pupitre-'+i,v.x,v.z,.70,1.39)),
 ...A.desks.map((v,i)=>solid('tabouret-'+i,v.x-.96,v.z+1.83,.38,.38)),
 ...A.glass.map((v,i)=>solid('vitrine-'+i,v.x,v.z,.68,1.22)),
 solid('archive-secondaire',A.side.x,A.side.z,.87,.59),
 solid('greffier-sortie',3.3,A.finish.z,.35,.45)
]);
const wall=(id,x,z,hx,hz)=>solid(id,x,z,hx,hz);
export const ARCHIVE_SOLIDS=Object.freeze([
 wall('liaison-ouest',-.59,-168.15,.18,2.1),wall('liaison-est',3.67,-168.15,.18,2.1),
 wall('retour-ouest',-2.9,A.front,2.3,.28),wall('retour-est',6.15,A.front,2.45,.28),
 wall('mur-ouest',A.left,-188.85,.29,18.86),
 wall('mur-est-sud',A.right,(-194.35+A.front)/2,.29,(A.front+194.35)/2),
 wall('mur-est-nord',A.right,(-203+A.back)/2,.29,(-203-A.back)/2),
 wall('annexe-sud',11.1,-194.35,2.58,.26),wall('annexe-nord',11.1,-203,2.58,.26),
 wall('annexe-fond',13.6,-198.675,.21,4.35),
 wall('fascia-ouest',-2.9,A.back,2.3,.33),wall('fascia-est',6.15,A.back,2.45,.33),
 wall('sas-veille-ouest',-.59,-210.67,.18,3.06),wall('sas-veille-est',3.67,-210.67,.18,3.06),
 wall('butée-veille-provisoire',A.gate.x,-213.53,2.15,.20)
]);
