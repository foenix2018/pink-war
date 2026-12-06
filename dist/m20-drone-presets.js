// Fixed review frames for the ten concept scenes. The ninth is an existing
// post-farewell passage through sector 7, not a tenth physical floor.
export const M20_DRONE_PRESETS=Object.freeze([
 {name:'Dernier refuge',eye:[-141.42,14.01,105.4],look:[-147.6,13.87,98.8]},
 {name:'Galerie de séparation',eye:[-139.8,13.67,27.7],look:[-135,13.0,20.5]},
 {name:'Relais de secours',eye:[-62.30,13.67,28.0],look:[-55.5,13.2,21.6]},
 {name:'Chambre PINK',eye:[-62.1,14.24,-32.1],look:[-60,13.7,-45.5]},
 {name:'Corridor des mémoires',eye:[23.65,13.85,-56.7],look:[25,13.41,-61]},
 {name:'Salle de veille',eye:[22.25,13.8,35.9],look:[25,13.54,29]},
 {name:'Dernière ligne',eye:[124.71,13.68,54.46],look:[121,12.85,50]},
 {name:'Point de séparation',eye:[105.1,14.2,-46.25],look:[105,15.38,-56.7]},
 {name:'Le passage silencieux',eye:[100.68,13.66,-81.73],look:[98.2,12.9,-84],quiet:true},
 {name:'Aube nouvelle',eye:[117.2,14.0,-119.4],look:[121,13.65,-125],quiet:true,dawn:true},
].map(p=>Object.freeze({...p,eye:Object.freeze(p.eye),look:Object.freeze(p.look)})));
