const b=(id,x,z,hx,hz)=>Object.freeze({id,x,z,hx,hz});
export const VEILLE=Object.freeze({
 left:-7.9,right:11.0,front:-218.4,back:-239.15,h:5.7,
 monuments:Object.freeze([
  Object.freeze({id:'GAB-1',name:'Gabrielle',x:-1.55,z:-236.35,r:2.08}),
  Object.freeze({id:'CAR-14',name:'Carla',x:4.65,z:-236.35,r:2.08})
 ]),
 gate:Object.freeze({x:8.38,z:-239.15,w:3.88,h:4.2}),
 release:Object.freeze({x:10.47,z:-235.35,r:1.55}),
 finish:Object.freeze({x:8.38,z:-244.16,r:1.7})
});
const V=VEILLE;
export const VEILLE_DECKS=Object.freeze([
 {x0:-.6,x1:3.7,z0:V.front-.17,z1:-213.43},
 {x0:V.left,x1:V.right,z0:V.back-.16,z1:V.front+.16},
 {x0:6.44,x1:10.32,z0:-246.35,z1:V.back+.13}
]);
export const VEILLE_SOLIDS=Object.freeze([
 b('liaison-ouest',-.59,-215.91,.18,2.50),b('liaison-est',3.69,-215.91,.18,2.50),
 b('retour-ouest',-4.25,V.front,3.65,.24),b('retour-est',7.35,V.front,3.65,.24),
 b('mur-ouest',V.left,-228.775,.24,10.43),b('mur-est',V.right,-228.775,.24,10.43),
 b('mur-fond',-.73,V.back,7.17,.23),b('jambage-est',10.66,V.back,.34,.23),
 b('sas-final-ouest',6.44,-242.74,.22,3.60),b('sas-final-est',10.32,-242.74,.22,3.60),
 b('butée-ligne-provisoire',8.38,-246.24,1.94,.18)
]);
export const VEILLE_FIXTURES=Object.freeze([
 ...V.monuments.map((m,i)=>b(m.id,m.x,m.z,1.63,.69)),
 b('banc-rose',-1.55,-227.65,1.91,.41),b('banc-bleu',4.65,-227.65,1.91,.41),
 b('jardinière',9.39,-227.18,1.04,3.53),
 ...[-5.1,1.55,6.91].map(x=>b('lanterne-'+x,x,-237.75,.39,.35)),
 b('placard',-6.43,-236.44,.69,.65),b('bureau',-6.48,-229.12,.88,1.21),
 b('boîtier-du-sas',V.release.x,V.release.z,.22,.33),
 b('registre-de-passage',9.99,V.finish.z,.32,.4)
]);
