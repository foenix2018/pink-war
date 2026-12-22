import {STATION_EXIT_X,STREET_ENEMY_MIN_X} from './m01bis-station-safety.js?v=1';
import {DORM_COLLIDERS} from './m01bis-dorm-plan.js?v=1';
import {M01_EDGE_COLLIDERS} from './m01bis-edge-plan.js';
import {N1_WALL_REPAIR} from './m01bis-collision-repair.js';
import {A3_FITOUT_FOOTPRINTS} from './m01bis-a3-fitout-plan.js';
import {VIADUC_SERVICE_FOOTPRINTS} from './m01bis-viaduc-service-plan.js';
import {WEST_CURTAIN_FOOTPRINTS} from './m01bis-perimeter-plan.js';
import {COLLAPSE_FOOTPRINTS} from './m01bis-collapse-plan.js';
import {SHOP_FOOTPRINTS} from './m01bis-shop-plan.js';
import {ANNEX_CARE_FOOTPRINTS} from './m01bis-annex-care-plan.js';
import {STATION_ROOM_COLLIDERS} from './m01bis-station-rooms-plan.js?v=remise-v67';
import {INFRA_FOOTPRINTS} from './m01bis-civil-infra-plan.js';
import {YARD_EVAC,STREET_EVAC,HANGAR_EVAC} from './m01bis-lived-in-plan.js';
import {CC0_VEHICLES} from './m01bis-rescue-vehicles.js?v=fptl-rlh-v66';
import {M01_SOLIDES} from './m01-solides.js';
import {M01_DEFENSE_BASES} from './m01-defense-layout.js';
// Canonical order, new coordinates. These are metre-scale gameplay footprints of the new Blender scene.
export const START=Object.freeze({x:-2.1,z:19.1,yaw:-.06});
export const COLLIDERS=Object.freeze([
  ...YARD_EVAC,...HANGAR_EVAC,
  ...INFRA_FOOTPRINTS.yard,...INFRA_FOOTPRINTS.hangar,
  ...STATION_ROOM_COLLIDERS,...DORM_COLLIDERS,...M01_EDGE_COLLIDERS.station,
  [-18.1,10.1,.19,15.25],[18.1,10.1,.19,15.25],[0,25.9,18.2,.225],
  [-10.9,2.84,9.1,.325],[10.9,2.84,9.1,.325],[-3,2.75,1.55,.43],[3,2.75,1.55,.43],
  [-14.4,-4.95,.18,8.2],[14.4,-4.95,.18,8.2],[-7.99,-13,6.52,.185],[7.99,-13,6.52,.185],
  [-12.95,-29.3,.21,16.3],[12.95,-26.33,.21,13.43],[12.95,-44.60,.21,.80],[0,-45.4,13,.19],
  [-6.9,-37.15,6.1,.21],[9.05,-37.15,3.95,.21],
  [-7,-23.25,2.8,1.57],[5.91,-18.48,.61,.41],[4.86,-18.71,.23,.30],[-3.95,-39.55,.10,.10],[6.51,-39.55,.10,.10],[-8.48,-21.32,.60,.44],[11.14,-25.15,.69,1.34],[-10.45,-19.09,.71,.71],[8.4,-21,1.52,.48],
  [8.02,-34.04,.55,.55], // râtelier de rechange hors du débattement de la porte
  [9.7,-27,.55,.39],[10.1,-28.3,.55,.39],[9.7,-29.4,.55,.39],[-10.4,-32.2,.55,.39],
  [8.5,-42.25,.95,.75],CC0_VEHICLES.apron.footprint,[-8.1,-42.7,1.4,.75],[-9.8,-43.1,.825,.75],
  ...[-1.97,1.97].flatMap(x=>[[x,1.37,.135,1.56],[x,-7.93,.135,4.31],[x,.19,.195,.085],[x,-4.49,.195,.085]]),
  CC0_VEHICLES.yard.footprint, // véhicule de secours, hors de la voie centrale
  ...[-13.68,-12.2,-10.72].map(x=>[x,5.8,.65,.435]),
  ...[10.52,12.0].map(x=>[x,7,.65,.435]),
  ...[-12.15,-7.42,-3.83].flatMap(x=>[[x,-10.65,1.29,.59],[x,-11.77,.24,.28]]),
  ...[4.4,6.04,7.68,9.32,10.96,12.60].map(x=>[x,-12.45,.74,.51]),
  ...[6.2,10.4].map(x=>[x,-8.54,1.685,.285])
]);
export const OPENING=[
 {id:'x-cour',label:'Entre dans la station AEGIS 07.'},
 {id:'main-courante',label:'Lis le journal de bord dans la salle de veille.',at:[-7.42,-9.41],radius:1.55,button:'Lire le journal'},
 {id:'casier',label:'Vérifie le casier de veille dans les vestiaires.',at:[10.96,-11.13],radius:1.2,button:'Ouvrir le casier'},
 {id:'gazole',label:'Au local technique, ouvre l’arrivée de gazole.',at:[-9.16,-19.19],radius:1.04,button:'Ouvrir le gazole',dialogue:'groupe'},
 {id:'demarreur',label:'Démarre le groupe électrogène.',at:[-4.54,-21.40],radius:1.25,button:'Démarrer le groupe'},
 {id:'porte-remise',label:'Commande la porte du hangar depuis son coffret.',at:[5.49,-36.30],radius:1.17,button:'Ouvrir la porte'},
 {id:'sortie-remise',label:'Quand le rideau est levé, franchis le seuil du hangar.'},
 {id:'sortie-cour',label:'Prends le passage de service à droite pour rejoindre le quartier des secours.'},
 {id:'portes-annexe',label:'Ouvre les portes de l’annexe sous l’arche du centre de secours.',at:[27.93,-48.52],radius:1.63,button:'Ouvrir les portes'},
 {id:'seuil-annexe',label:'Entre dans l’annexe médicale sous l’arche du centre de secours.'},
 {id:'registre-annexe',label:'Consulte le registre de garde sur le comptoir d’admission.',at:[24.85,-54.60],radius:1.04,button:'Lire le registre de garde'},
 {id:'sortie-annexe',label:'Rejoins la boutique par la sortie ouest de l’annexe.'},
 {id:'vitrine-ouest',label:'Traverse la boutique et rejoins la chaussée par la vitrine ouverte.'},
 {id:'traversee-ilot',label:'Contourne le barrage par la droite, jusqu’au pied du mur de soutènement.'},
 {id:'seuil-viaduc',label:'Passe le portail à l’est pour rejoindre le carrefour sous le viaduc.'},
 {id:'contournement-viaduc',label:'Longe le relais par l’allée nord, jusqu’au mur à l’est.'},
 {id:'montee-a3',label:'Franchis la porte est et monte jusqu’à la terrasse A3.'},
 {id:'relais-a3',label:'Identifie la source de l’émission sur le pupitre de la cabine A3.',at:[115.72,-97.21],radius:1.04,button:'Consulter la transmission A3',dialogue:'relais'},
 {id:'descente-archives',label:'Descends par le passage au sud de la terrasse A3.'},
 {id:'mecanisme-archives',label:'Actionne le déverrouillage mécanique à droite des portes vitrées.',at:[119.48,-65.94],radius:1.04,button:'Déverrouiller les portes',dialogue:'parvis'},
 {id:'bivouac',label:'Consulte le carnet du conservateur et des Épars.',at:[122.17,-60.79],radius:1.03,button:'Lire le carnet',dialogue:'bivouac'},
 {id:'restaurer-veille',label:'Active la restauration VEILLE-4 au terminal hors réseau.',at:[115.30,-45.77],radius:1.03,button:'Restaurer VEILLE-4'},
 {id:'copie-veille',label:'Restauration en cours. Tu peux te déplacer pendant la copie.'},
 {id:'registre',label:'Lis le fragment récupéré au terminal.',at:[115.30,-45.77],radius:1.06,button:'Lire le message VEILLE-4',dialogue:'copieOk'},
 {id:'seuil-serre',label:'Franchis la porte au fond des Archives pour rejoindre la grande serre.'},
 {id:'appel-monte-charge',label:'Appelle le monte-charge au pupitre de la serre.',at:[118.57,-18.96],radius:1.04,button:'Appeler le monte-charge'},
 {id:'embarquer',label:'Entre dans la cabine du monte-charge.'},
 {id:'descendre',label:'Commande la descente depuis la cabine.',at:[114.94,-15.99],radius:1.08,button:'Descendre aux Bas-Niveaux'},
 {id:'descente-en-cours',label:'Le monte-charge descend vers les Bas-Niveaux.'},
 {id:'fin-1bis',label:'Chapitre 1 bis terminé : Le Dernier Signal.',at:[116.48,-16.6],radius:3,button:'Voir la fin du chapitre'}
];
export const SHUTTER_STAGE=6;
const RESCUE_PROPS=Object.freeze([
 ...N1_WALL_REPAIR.street,...M01_EDGE_COLLIDERS.street,
 ...INFRA_FOOTPRINTS.street,
 ...STREET_EVAC,
 CC0_VEHICLES.wreck.footprint, // épave en bord de chaussée
 [24.44,-48.80,.46,.54],[31.42,-48.80,.46,.54],CC0_VEHICLES.ambulance.footprint,[25.2,-44.75,.72,.44],[24.12,-45.42,.72,.44],
 [38.4,-45.73,.72,.44],[48,-37.45,.72,.44],
 ...[21.9,38.2,54.2].map(x=>[x,-34.5,.11,.11]),
]);
export const ANNEX_STAGE=9;
export const ANNEX_ENTRY_Z=-49.92;
export const ANNEX_LOG=Object.freeze({
 title:'REGISTRE DE GARDE',stamp:'ANNEXE 05 · QUARTIER DES SECOURS',
 lines:Object.freeze(['Relève du soir : les derniers lits sont vides. Les soignants ont emporté de quoi tenir pour la nuit.', 'Si vous arrivez après nous, laissez le passage libre. Nous avons pris la sortie ouest.'])
});
export const WEST_STAGE=11;
export const WEST_GATE_Z=-63.63;
export const VIADUCT_STAGE=14;
export const VIADUCT_WRECK=Object.freeze({asset:'wrecked-sedan',footprint:[66.5,-94.55,2.13,1.32],yaw:-Math.PI/2,y:.022});
const VIADUCT_PROPS=Object.freeze([
 ...N1_WALL_REPAIR.viaduct,...M01_EDGE_COLLIDERS.bridge,
 ...VIADUC_SERVICE_FOOTPRINTS,
 ...INFRA_FOOTPRINTS.viaduct,
 [74.36,-86.15,3.30,3.28,1],[74.55,-89.90,3.90,.12],[74.55,-82.33,3.90,.12],
 [60.3,-94.8,.94,.86,1],[68.5,-93.32,.94,.86,1],[76.7,-91.76,.94,.86,1],[58.4,-75.1,.94,.86,1],
 [67.8,-76.83,.94,.86,1],[76.7,-79.01,.94,.86,1],
 [58.19,-89.61,.3,.3],[66.89,-93.38,.29,.29],[78.54,-94.2,.29,.29],[82.32,-78.61,.29,.29],
 [59.2,-90.43,.22,.24],[64.22,-91.99,.22,.24],[70.33,-86.1,.22,.24],[72.08,-88.65,.22,.24],[79.4,-88.33,.22,.24],[81.52,-80.5,.22,.24],
 ...[[61.25,-92.86],[61.98,-92.18],[60,-93.3],[80.37,-79.95],[82,-80.23],[84.1,-80.36]].map(([x,z])=>[x,z,.85,.32]),
 [56.61,-91.8,.61,.28],[61.35,-94.62,.61,.28],[79.87,-81.48,.61,.28],[80.87,-76.95,.61,.28],
 VIADUCT_WRECK.footprint
]);
function bridgeOccupancy(x,z,r){
 if(x<=55.1)return z>-88.79+r&&z<-85.84-r&&!M01_EDGE_COLLIDERS.bridge.some(p=>hitsFootprint(x,z,r,p));
 return x<85.39-r&&z>-97.67+r&&z<-74.55-r&&!VIADUCT_PROPS.some(p=>hitsFootprint(x,z,r,p));
}
export const A3_STAGE=16;
export function terraceHeight(x){
 return x<=86.4?0.018:0.018+4.782*Math.min(1,(x-86.4)/20);
}
const A3_PROPS=Object.freeze([
 ...A3_FITOUT_FOOTPRINTS,...M01_EDGE_COLLIDERS.a3,
 [109.34,-94.1,.39,.27],[110.26,-94.34,.43,.27],[112.51,-94.59,.36,.27],
 [123.01,-95.6,.43,.27],[123.98,-96.38,.36,.27],
 [109.84,-92.96,.07,.07],[113.68,-92.96,.07,.07],
 [121.55,-95.25,.78,.73],[115.72,-98.01,1.08,.44]
]);
function terraceOccupancy(x,z,r){
 if(x<=107.05)return z>-93.44+r&&z<-91.24-r;
 if(x>=125.57-r||z>=-86.22-r||z<=-99.25+r)return false;
 const cabin=x>109.88+r&&x<120.78-r;
 if(z<-98.53+r&&!cabin)return false;
 if(z<-95.31+r&&cabin&&z>-95.54-r&&!(x>114.26+r&&x<116.96-r))return false;
 if(z<-95.36+r&&((x>109.57-r&&x<109.89+r)||(x>120.76-r&&x<121.08+r)))return false;
 return !A3_PROPS.some(p=>hitsFootprint(x,z,r,p));
}
export const ARCHIVE_STAGE=18, ARCHIVE_COPY_STAGE=22, ARCHIVE_COPY_DURATION=75;
export function archiveGround(z){
 return Math.max(.018,4.80-4.782*Math.max(0,Math.min(1,(z+86.08)/19.95)));
}
export function archiveSeconds(remaining,elapsed){
 return Math.max(0,Math.min(ARCHIVE_COPY_DURATION,remaining)-Math.max(0,elapsed));
}
const ARCHIVE_PROPS=Object.freeze([
 ...N1_WALL_REPAIR.archive,
 ...[
 [111.64,-55.55,.37,6.70],[125.99,-54.35,.52,8.35],
 [115.36,-59.70,1.35,.69],[117.07,-59.68,.255,.27],[115.54,-58.65,.25,.27],
 [122.49,-44.67,1.42,.66],[123.27,-45.93,.245,.27],
 [113.22,-62.87,.50,.50],[113.08,-57.44,.49,.49],[125.03,-56.76,.44,.44],
 [125.17,-51.41,.50,.50],[113.11,-48.35,.59,.59],[126.03,-45.60,.46,.46],
 [118.32,-44.47,.40,.40],[124.9,-63.28,.41,.41],
 [115.04,-53.62,.76,1.26],[123.51,-57.42,.76,1.26],[122.94,-49.73,.76,1.26],[114.76,-46.8,.76,1.26]
].map(([x,z,hx,hz])=>[238.30-x,z,hx,hz])
]);
export const BIS_ARCHIVE_BALLISTICS=Object.freeze([
 [111.04,-53.55,.18,12.12],[127.35,-53.55,.18,12.12],
 [114.06,-65.35,3.04,.18],[123.70,-65.35,3.68,.18],
 [114.37,-41.84,3.34,.19],[124.10,-41.84,3.58,.19],
 ...ARCHIVE_PROPS
]);
export const GREENHOUSE_STAGE=24, GREENHOUSE_END=29;
// La serre est praticable quand sa porte est ouverte ou pendant le combat contre le boss (la porte se referme alors derrière
// le joueur) ; une fois le boss vaincu elle l'est toujours : sans cela le joueur, resté dans l'arène porte fermée, se trouvait
// sur un terrain non praticable et ne pouvait plus avancer jusqu'au monte-charge.
export const greenhouseWalkable=({ready,gate,locked,cleared})=>!!ready&&(gate>=.97||!!locked||!!cleared);
// La porte de la serre se rouvre d'elle-même quand le boss est vaincu, sinon en s'en approchant à 3,1 m.
export const greenhouseGateShouldOpen=({ready,locked,stage,gate,cleared,nearGate})=>!!ready&&!locked&&stage>=GREENHOUSE_STAGE&&gate<1&&(!!cleared||!!nearGate);
export const LIFT_X=116.48, LIFT_DOOR_Z=-18.25, LIFT_DEPTH=5.8;
export function greenhouseLiftY(progress){const q=Math.max(0,Math.min(1,progress));return -LIFT_DEPTH*q*q*(3-2*q);}
const GREENHOUSE_PROPS=Object.freeze([
 ...[-38.1,-33.77,-29.44,-25.1].flatMap(z=>[[113.28,z,1.28,1.62],[124.71,z,1.57,1.62]]),
 [125.38,-28.76,1.10,1.10,1],[126.82,-17.9,1.10,1.10,1],
 [114.11,-18.25,.32,.56],[118.85,-18.25,.32,.56]
]);
function greenhouseOccupancy(x,z,r,greenhouse,liftGate){
 if(z<-41.03+r)return greenhouse&&x>117.78+r&&x<120.52-r;
 if(!greenhouse||x<110.75+r||x>128.28-r||z>-15.39-r)return false;
 if(GREENHOUSE_PROPS.some(p=>hitsFootprint(x,z,r,p)))return false;
 if(z>LIFT_DOOR_Z-r&&Math.abs(x-LIFT_X)<2.33+r){
  return liftGate&&Math.abs(x-LIFT_X)<1.98-r&&z<-15.39-r;
 }
 return true;
}
function archiveOccupancy(x,z,r,door,greenhouse,liftGate){
 if(z>=-41.86-r)return greenhouseOccupancy(x,z,r,greenhouse,liftGate);
 if(z<-66.51)return x>117.18+r&&x<119.94-r;
 if(z<-64.96+r)return x>117.09+r&&x<120.03-r&&(door||z<-65.363-r);
 return x>111.04+r&&x<127.35-r&&z<-41.86-r&&!ARCHIVE_PROPS.some(p=>hitsFootprint(x,z,r,p));
}
const WEST_STOCK=Object.freeze([
 ...SHOP_FOOTPRINTS,
 [21.97,-68.42,.37,.98],[21.97,-71.18,.37,.98],[21.97,-73.9,.37,.98],
 [23.35,-74.18,.61,.54],[24.61,-74.18,.61,.54],
 [24.80,-72.19,1.30,.55],[23.12,-71.58,.42,.40],[30.94,-73.63,.66,.42],
]);
const WEST_STREET=Object.freeze([
 ...N1_WALL_REPAIR.island,...M01_EDGE_COLLIDERS.west,
 ...WEST_CURTAIN_FOOTPRINTS,
 ...COLLAPSE_FOOTPRINTS,
 ...[[29.3,-82.5],[30.95,-82.5],[32.61,-82.5],[17.65,-86.35],[46.2,-90.84],[47.86,-90.84]].map(([x,z])=>[x,z,.80,.41]),
 [34.3,-86.4,.35,.29],[44.59,-89.05,.35,.29],
 [27.3,-81.9,.13,.13],[39.45,-87.29,.13,.13],[46.57,-88.8,.13,.13],
 [20.9,-94.95,1.5,1.12],[29.15,-94.5,6.75,1.57]
]);
function westOccupancy(x,z,r){
 const hall=x>26.88+r&&x<29.4-r;
 if(z>-66.39-r)return hall;
 if(z>-75.93+r)return x>21.55+r&&x<34.45-r&&!WEST_STOCK.some(p=>hitsFootprint(x,z,r,p));
 if(z>-76.35-r)return x>23.17+r&&x<31.53-r;
 return x>16.87+r&&x<52.49-r&&z>-96.08+r&&!WEST_STREET.some(p=>hitsFootprint(x,z,r,p));
}
const ANNEX_PROPS=Object.freeze([
 ...ANNEX_CARE_FOOTPRINTS,
 [24.32,-55.38,1.43,.52],[24.12,-56.53,1.77,.21],
 [32.22,-56.77,.43,.98],[32.28,-60,.43,.98],[24.1,-61.17,.43,.98],
 [30.82,-56.52,.24,.27],[30.75,-59.82,.24,.27],[25.41,-61.30,.24,.27],
 [32.22,-57.94,.39,.07],[32.28,-61.23,.39,.07],[24.1,-62.33,.39,.07],
 [30.31,-55.67,.07,.57],[30.27,-59.35,.07,.52],[25.92,-61.705,.07,.43],
 [33.62,-57.91,.13,.28],[22.25,-60.25,.13,.13],
 [22.32,-58.06,.27,.77],[30.93,-63.25,.56,.27],
 [22.88,-63.28,.45,.33],[33.20,-63.28,.45,.33],
]);
function annexOccupancy(x,z,r,open,westOpen){
 const arch=x>25.18+r&&x<30.68-r;
 if(z>=-52.90+r)return arch&&(open||z>ANNEX_ENTRY_Z+r);
 if(z>-53.14-r&&!arch)return false;
 if(open&&z <= -63.45+r&&westOpen&&z>-63.90&&x>26.99+r&&x<29.28-r)return true;
 return open&&x>21.91+r&&x<34.09-r&&z>-63.45+r&&!ANNEX_PROPS.some(p=>hitsFootprint(x,z,r,p));
}
// Meter-scale line-of-sight geometry for the reconstructed campaign encounters.
// Floors/ramp visibility remain owned by the streamed sector assets.
export const FIELD_SECTORS=Object.freeze({
 8:{props:RESCUE_PROPS,bounds:{minX:STREET_ENEMY_MIN_X,maxX:64.52,minZ:-48.53,maxZ:-34.84},start:[17.4,-41.65],label:'Sécurise l’avenue avant d’ouvrir les portes de l’annexe.'},
 10:{props:ANNEX_PROPS,walls:[[22.9,-53.03,2.38,.13],[32.4,-53.03,1.92,.13]],bounds:{minX:22.10,maxX:33.92,minZ:-63.24,maxZ:-52.66},start:[28,-53.63],label:'Repousse les machines dans l’annexe avant de consulter le registre.'},
 12:{props:[...WEST_STOCK,...WEST_STREET],walls:[[22.3,-76.13,.77,.15],[32.97,-76.13,1.51,.15]],bounds:{minX:17.1,maxX:52.25,minZ:-95.83,maxZ:-66.3},start:[28.1,-67.35],label:'Sécurise la boutique et l’îlot ouest avant de poursuivre.'},
 15:{props:VIADUCT_PROPS,bounds:{minX:55.16,maxX:85.20,minZ:-97.44,maxZ:-74.76},start:[56.25,-87.5],label:'Dégage le carrefour et le passage vers le relais A3.'},
 18:{props:[],walls:[[117,-76.25,.16,9.3],[120.13,-76.25,.16,9.3]],bounds:{minX:117.26,maxX:119.90,minZ:-86,maxZ:-66.73},start:[118.55,-82.22],label:'Sécurise la descente jusqu’au parvis des Archives.'},
 19:{props:[],walls:[[117,-66,.15,1],[120.1,-66,.15,1]],bounds:{minX:117.25,maxX:119.9,minZ:-66.70,maxZ:-65.40},start:[118.55,-66.35],label:'Neutralise les sentinelles à l’entrée des Archives.'},
 20:{props:ARCHIVE_PROPS,bounds:{minX:111.18,maxX:127.13,minZ:-64.62,maxZ:-42.06},start:[118.55,-63.9],label:'Repousse la patrouille de la galerie avant de lire le carnet.'},
 25:{props:GREENHOUSE_PROPS,bounds:{minX:110.95,maxX:128.05,minZ:-40.84,maxZ:-18.40},start:[119.14,-39.8],label:'Sécurise la serre avant d’appeler le monte-charge.'}
});
// `rond` : piles, réservoirs et relais sont des ellipses, pas des carrés dont les coins arrêteraient le joueur dans le vide.
function hitsFootprint(x,z,r,[cx,cz,hx,hz,rond]){
 if(rond)return ((x-cx)/(hx+r))**2+((z-cz)/(hz+r))**2<1;
 const dx=Math.max(0,Math.abs(x-cx)-hx),dz=Math.max(0,Math.abs(z-cz)-hz);
 return dx*dx+dz*dz<r*r;
}
// Objets visibles du décor Blender que les emprises d'origine ne couvraient pas : rangés par mètre de parcours.
const solides=new Map();
for(const [x,z,w,d] of M01_SOLIDES)for(let k=Math.floor(z-d/2-1);k<=Math.floor(z+d/2+1);k++){if(!solides.has(k))solides.set(k,[]);solides.get(k).push([x,z,w/2,d/2]);}
const contreDecor=(x,z,r)=>!!solides.get(Math.floor(z))?.some(p=>hitsFootprint(x,z,r,p))||M01_DEFENSE_BASES.some(p=>hitsFootprint(x,z,r,p));
// Une main courante arrête le pas, pas la balle qui passe entre ses barres : les tirs ne rencontrent que les vraies pièces.
export const m01Tirs=(x,z,w,d,h,y,surface,parts)=>({shotParts:parts.map(([a,b,c,e,f,g])=>({x:(a+b)/2,z:(f+g)/2,y:y+c,hx:(b-a)/2,hz:(g-f)/2,height:e-c,surface})),
 shotBounds:{x,z,y,hx:w/2+.02,hz:d/2+.02,height:h+.02}});
export const m01SolidObstacles=()=>M01_SOLIDES.map(([x,z,w,d,height,y,surface,parts],i)=>({x,z,hx:w/2,hz:d/2,y,height,surface,kind:'decor-'+i,navPad:.01,...(parts?m01Tirs(x,z,w,d,height,y,surface,parts):{})}));
export function canOccupy(x,z,r=.29,...open){return !contreDecor(x,z,r)&&praticable(x,z,r,...open);}
function praticable(x,z,r=.29,doorOpen=false,rescueOpen=true,annexOpen=false,westOpen=false,bridgeOpen=false,a3Open=false,archiveOpen=false,archiveDoor=false,greenhouse=false,liftGate=false){
 if(x>106.2&&z>=-86.22-r){
  return Boolean(archiveOpen&&a3Open&&bridgeOpen&&westOpen&&annexOpen&&rescueOpen&&doorOpen&&archiveOccupancy(x,z,r,archiveDoor,greenhouse,liftGate));
 }
 if(x>=85.39-r&&z<-75)return Boolean(a3Open&&bridgeOpen&&westOpen&&annexOpen&&rescueOpen&&doorOpen&&terraceOccupancy(x,z,r));
 if(x>=52.49-r&&z<-74.8)return Boolean(bridgeOpen&&westOpen&&annexOpen&&rescueOpen&&doorOpen&&bridgeOccupancy(x,z,r));
 if(z<=-63.89)return westOpen&&annexOpen&&rescueOpen&&doorOpen&&westOccupancy(x,z,r);
 if(x>12.74-r&&z<-31&&(x>13||z<-37.4)){
  if(!doorOpen||!rescueOpen)return false;
  if(z<-48.75+r&&x>=21.6&&x<=34.4&&annexOccupancy(x,z,r,annexOpen,westOpen))
    return !RESCUE_PROPS.some(p=>hitsFootprint(x,z,r,p));
  const neck=x<15.2&&z>=-43.71+r&&z<=-39.87-r;
  const street=x>=14.95&&x<=64.77-r&&z>=-48.75+r&&z<=-34.64-r;
  return (neck||street)&&!RESCUE_PROPS.some(p=>hitsFootprint(x,z,r,p));
 }
 if(x<-17.91+r||x>17.91-r||z>25.675-r||z<-45.21+r||(z<-13&&Math.abs(x)>12.74-r))return false;
 if(!doorOpen&&Math.abs(z+37.15)<.23+r&&x>-.81-r&&x<5.11+r)return false;
 return !COLLIDERS.some(([cx,cz,hx,hz])=>{
   const dx=Math.max(0,Math.abs(x-cx)-hx),dz=Math.max(0,Math.abs(z-cz)-hz);
   return dx*dx+dz*dz<r*r;
 });
}
// A checkpoint made before a wall repair may sit just inside the new footprint.
// Project back to the nearest point in the same sector; do not reset campaign progress.
export function recoverStationPosition(x,z,...flags){
 if(canOccupy(x,z,.29,...flags))return {x,z};
 const sector=(x,z)=>x>106.2&&z>=-86.5?6:x>=85.1&&z<-75?5:x>=52.2&&z<-74.8?4:z<=-63.89?3:x>=21.6&&z<-49.3?2:x>12.74&&z<-31?1:0;
 const prior=sector(x,z);
 for(let d=.12;d<=4.2;d+=.12){
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16,u=x+Math.cos(a)*d,v=z+Math.sin(a)*d;
   if(sector(u,v)===prior&&canOccupy(u,v,.29,...flags))return {x:u,z:v};
  }
 }
 return null;
}
export function moveStation(p,dx,dz,doorOpen=false,rescueOpen=true,annexOpen=false,westOpen=false,bridgeOpen=false,a3Open=false,archiveOpen=false,archiveDoor=false,greenhouse=false,liftGate=false){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14));
 for(let i=0;i<n;i++){
   const x=p.x+dx/n,z=p.z+dz/n;
   if(canOccupy(x,p.z,.29,doorOpen,rescueOpen,annexOpen,westOpen,bridgeOpen,a3Open,archiveOpen,archiveDoor,greenhouse,liftGate))p.x=x;
   if(canOccupy(p.x,z,.29,doorOpen,rescueOpen,annexOpen,westOpen,bridgeOpen,a3Open,archiveOpen,archiveDoor,greenhouse,liftGate))p.z=z;
 }
 return p;
}
export function stepStation(stage,point,interact=false){
 if(stage===0&&point.z<2.10&&Math.abs(point.x)<1.50)return 1;
 if(stage===SHUTTER_STAGE&&point.z<-39.3&&point.x>-.6&&point.x<5.0)return 7;
 if(stage===7&&point.x>STATION_EXIT_X&&point.z>-48.6&&point.z<-34.7)return 8;
 if(stage===ANNEX_STAGE&&point.x>25.2&&point.x<30.7&&point.z<-53.2)return 10;
 if(stage===WEST_STAGE&&point.z<-66.60&&point.x>23&&point.x<33)return 12;
 if(stage===12&&point.z<-76.65)return 13;
 if(stage===13&&point.x>42.45&&point.z<-85.1&&point.z>-88.8)return 14;
 if(stage===VIADUCT_STAGE&&point.x>55.70)return 15;
 if(stage===15&&point.x>82.1&&point.z<-90.9&&point.z>-94.4)return 16;
 if(stage===A3_STAGE&&point.x>108.0)return 17;
 if(stage===ARCHIVE_STAGE&&point.x>117.2&&point.x<119.95&&point.z>-66.57)return 19;
 if(stage===GREENHOUSE_STAGE&&point.z>-40.56&&Math.abs(point.x-119.15)<1.22)return 25;
 if(stage===26&&point.z>-17.62&&point.z<-15.42&&Math.abs(point.x-LIFT_X)<1.75)return 27;
 if(stage>=28)return stage;
 const task=OPENING[stage];
 if(interact&&task?.at&&Math.hypot(task.at[0]-point.x,task.at[1]-point.z)<task.radius)return stage+1;
 return stage;
}
