// Volumes où l'œil peut se trouver dans la planque, lus dans le jeu : node visibilite-planque.mjs > volumes.json
import {PLANQUE_ZONES} from '../../dist/planque-decor.js';
console.log(JSON.stringify(PLANQUE_ZONES.map((z,i)=>({i,id:z.id,dehors:!!z.dehors,fond:!!z.fond,boites:[z.boite,...(z.autres||[])]}))));
