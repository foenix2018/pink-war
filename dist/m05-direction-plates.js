// Canonical support sides for the first half of Ligne 9. Direction text, not
// a screen-space arrow, stays oriented for the player visible on approach.
export const M05_DIRECTION_PLATES=Object.freeze([
 {id:'couloir',lines:['CORRESPONDANCE · QUAI 9','DIRECTION ORME'],x:2.73,y:1.75,z:-48.20,yaw:Math.PI,w:1.62,h:.42,face:'z1',approach:[2,-53]},
 {id:'local',lines:['LOCAL TECHNIQUE','ACCÈS RÉSERVÉ'],x:15.795,y:1.62,z:-59.77,yaw:-Math.PI/2,w:1.09,h:.35,face:'x1',approach:[12,-59]},
 {id:'secours',lines:['SECOURS AEGIS','POSTE MÉDICAL'],x:1.798,y:1.70,z:-33.83,yaw:-Math.PI/2,w:1.01,h:.32,face:'x1',approach:[-.8,-35]},
 {id:'correspondance',lines:['HALLES-BASSES · QUAI 9 →'],x:1.794,y:1.62,z:-29.88,yaw:-Math.PI/2,w:1.62,h:.34,face:'x1',approach:[-.94,-31]},
 {id:'marche',lines:['MARCHÉ DES HALLES','ENTRÉE'],x:36.90,y:1.63,z:-18.20,yaw:Math.PI,w:1.49,h:.38,face:'z1',approach:[33,-20.4]},
 {id:'quai',lines:['QUAI 9','RIDEAU · COMMANDE PAR RELAIS'],x:86.63,y:1.68,z:1.8,yaw:Math.PI,w:1.43,h:.39,face:'z1',approach:[84,-2]},
 {id:'tunnel',lines:['TUNNEL TECHNIQUE','POMPES P9'],x:30.205,y:1.68,z:38.98,yaw:Math.PI/2,w:1.46,h:.39,face:'x2',approach:[33,38.5]},
 {id:'p9',lines:['SALLE DES POMPES P9','RÉGIE DES EAUX →'],x:-57.58,y:1.65,z:37.795,yaw:Math.PI,w:1.31,h:.36,face:'z1',approach:[-55,35.2]},
].map(p=>Object.freeze({...p,approach:Object.freeze(p.approach),lines:Object.freeze(p.lines)})));

export const M05_EXIT_PLATES=Object.freeze([
 {id:'galerie-ecluse',lines:['GALERIE DE L’ÉCLUSE','P9 · ACCÈS TECHNIQUE'],x:-73.28,y:1.75,z:51.80,yaw:Math.PI,w:1.48,h:.39,face:'z1',approach:[-75,47.9]},
 {id:'ecluse',lines:['ÉCLUSE P9','DANGER · PORTE LOURDE'],x:-62.20,y:1.72,z:77.02,yaw:-Math.PI/2,w:1.49,h:.40,face:'x1',approach:[-66.5,73.6]},
 {id:'chambre',lines:['NŒUD JANUS-9','ACCÈS TECHNIQUE ←'],x:-44.80,y:1.72,z:75.80,yaw:Math.PI,w:1.42,h:.39,face:'z1',approach:[-47.6,72.9]},
 {id:'orme',lines:['POSTE ORME','TRANSMISSION'],x:19.80,y:1.73,z:90.62,yaw:-Math.PI/2,w:1.25,h:.37,face:'x1',approach:[15.8,87.7]},
 {id:'cabine',lines:['MONTE-CHARGE','SORTIE DE SERVICE'],x:43.80,y:1.68,z:88.65,yaw:-Math.PI/2,w:1.33,h:.39,face:'x1',approach:[40.5,86.6]},
].map(p=>Object.freeze({...p,approach:Object.freeze(p.approach),lines:Object.freeze(p.lines)})));
