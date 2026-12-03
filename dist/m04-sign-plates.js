// Look and support are independent: camera approaches the painted face before
// passing the opening; the plate and folded tabs stay on the authored wall.
export const JANUS_PLATES=Object.freeze([
 {id:'inspection',title:'SAS D’INSPECTION',sub:'BADGE JANUS OBLIGATOIRE',picto:'eye',x:3.37,y:1.70,z:74.25,w:1.49,h:.40,yaw:0,wall:'z2',approach:[0,80]},
 {id:'hangar',title:'HANGAR DE DRONES',sub:'RELAIS OUEST',picto:'bolt',x:-39.75,y:1.72,z:32.22,w:1.55,h:.40,yaw:Math.PI/2,wall:'x2',approach:[-34,34]},
 {id:'atelier',title:'ATELIER SERVEUR',sub:'RELAIS EST',picto:'bolt',x:39.75,y:1.72,z:31.63,w:1.50,h:.40,yaw:-Math.PI/2,wall:'x1',approach:[34,34]},
 {id:'maintenance',title:'PASSAGE DE MAINTENANCE',sub:'ANNEAU JANUS',picto:'phase',x:3.24,y:1.71,z:-29.75,w:1.52,h:.38,yaw:0,wall:'z2',approach:[0,-24]},
 {id:'anneau',title:'ANNEAU DE LA COLONNE',sub:'ZONE DE SYNCHRONISATION',picto:'phase',x:1.75,y:1.72,z:-39.75,w:1.38,h:.39,yaw:-Math.PI/2,wall:'x1',approach:[-1,-36.8],arrow:'←'},
 {id:'relais-ouest',title:'RELAIS OUEST',sub:'RÉSEAU DE SECOURS 400 V',picto:'bolt',x:-91.75,y:1.69,z:24.6,w:1.32,h:.36,yaw:Math.PI/2,wall:'x2',approach:[-86,25]},
 {id:'relais-est',title:'RELAIS EST',sub:'RÉSEAU DE SECOURS 400 V',picto:'bolt',x:91.75,y:1.69,z:31.4,w:1.32,h:.36,yaw:-Math.PI/2,wall:'x1',approach:[85,32]},
].map(p=>Object.freeze({...p,approach:Object.freeze(p.approach)})));
