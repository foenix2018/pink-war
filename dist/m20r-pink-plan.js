export const PINK=Object.freeze({
 x:1.55,left:-11.3,right:14.4,front:-126.2,back:-160.6,ceiling:9.11,
 stations:Object.freeze([
  Object.freeze({id:'GAB-1',x:-4.68,z:-141.58,rx:2.33,rz:2.85,consoleX:-3.71,consoleZ:-136.98,side:-1}),
  Object.freeze({id:'CAR-14',x:7.78,z:-141.58,rx:2.31,rz:2.85,consoleX:6.81,consoleZ:-136.98,side:1})
 ]),
 pinkConsole:Object.freeze({x:-3.71,z:-136.98,r:2.05}),
 blueConsole:Object.freeze({x:6.81,z:-136.98,r:2.05}),
 release:Object.freeze({x:4.79,z:-154.7,r:2.11}),
 checkpoint:Object.freeze({x:1.55,z:-164.18,r:1.91}),
 gate:Object.freeze({x:1.55,z:-158.45,w:4.3,h:4.34})
});
const {left,right,front,back,gate:g}=PINK;
export const PINK_DECKS=Object.freeze([
 {id:'liaison-pink',x0:-.60,x1:3.70,z0:-126.38,z1:-119.93},
 {id:'chambre-pink',x0:left,x1:right,z0:back,z1:front+.24},
 {id:'seuil-archives',x0:-.60,x1:3.70,z0:-166.4,z1:-160.37},
]);
const b=(id,x,z,hx,hz)=>Object.freeze({id,x,z,hx,hz});
export const PINK_FIXTURES=Object.freeze([
 ...PINK.stations.map(s=>b(s.id,s.x,s.z,s.rx,s.rz)),
 b('pupitre-rose',PINK.pinkConsole.x,PINK.pinkConsole.z,.65,.59),
 b('pupitre-bleu',PINK.blueConsole.x,PINK.blueConsole.z,.65,.59),
 b('analyse-synchronisation',PINK.release.x,PINK.release.z,.65,.63),
 b('paillasse-ouest',-9.17,-137.3,.99,1.67),
 b('paillasse-est',12.22,-138.8,1.01,1.64),
 b('distribution-ouest',-7.35,-148.05,.94,1.64),
 b('distribution-est',10.39,-148.05,.95,1.64),
 b('journal-04',3.24,-164.1,.35,.47)
]);
const slot0=g.x-g.w/2,slot1=g.x+g.w/2;
export const PINK_SOLIDS=Object.freeze([
 b('liaison-pink-ouest',-.58,-123.18,.18,2.95),b('liaison-pink-est',3.64,-123.18,.18,2.95),
 b('retour-pink-ouest',(left-.60)/2,front,(-.60-left)/2,.36),b('retour-pink-est',(3.7+right)/2,front,(right-3.7)/2,.36),
 b('mur-pink-ouest',left+.10,-143.40,.36,17.22),b('mur-pink-est',right-.10,-143.40,.36,17.22),
 b('sas-archives-ouest',(left+slot0)/2,g.z,(slot0-left)/2,.52),
 b('sas-archives-est',(right+slot1)/2,g.z,(right-slot1)/2,.52),
 b('seuil-archives-ouest',-.58,-162.48,.20,3.98),b('seuil-archives-est',3.64,-162.48,.20,3.98),
 b('butée-archives-provisoire',1.55,-166.26,2.13,.19)
]);
