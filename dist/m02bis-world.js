import {M02_PURPOSE_LAYOUT} from './m02bis-purpose-layout.js?v=usages-1';
import {serviceFurnitureAt} from './m02bis-service-furniture.js?v=usages-1';
import {towerGround} from './m02bis-tower.js?v=usages-1';
import {M02_SOLIDES} from './m02-solides.js';
import {TRANSIT_BARRIER_Z,transitGround,transitStep} from './m02bis-transit.js?v=transit-1-sas-lateral-1';
export const START=Object.freeze({x:43,z:92,yaw:Math.PI*.5,pitch:0});
export const REGISTER=Object.freeze({x:22,z:84.06,radius:1.04});
export const BATTERY=Object.freeze({x:31,z:87.4,radius:.91});
export const RADIO=Object.freeze({x:32,z:82.4,radius:1.04});
export const CRANK=Object.freeze({x:4.6,z:81.6,radius:1.42});
// Zones calmes : le carnet de la cuisine, dans le dispensaire, et le poste de veille, dans le local radio.
export const CUISINE=Object.freeze({x:16.4,z:84.6,radius:1.2});
export const VEILLE=Object.freeze({x:29.7,z:84.4,radius:1.35});
const stalls=[[-26.4,82.51],[-20.1,82.51],[-13.81,82.51],[-7.3,82.51],[-25.5,95.43],[-18.9,95.43],[-12.2,95.43],[-5.3,95.43],[4.1,95.43]];
const stock=[[-25.4,88.95],[-19.1,87.82],[-12.55,91.89],[-6.60,87.61],[2.81,89.41],[-23.19,85.04],[-15.27,94.08],[-4.37,93.59],[6.09,96.34]];
export const MARKET_VAULT_STOCK=Object.freeze(stock.map(([x,z])=>Object.freeze({x,z,y:0,hx:.64,hz:.42,height:.82,mantle:true,kind:"caisse du marché"})));
export const MARKET_PROPS=Object.freeze([
 ...M02_PURPOSE_LAYOUT.market,
 ...stalls.map(([x,z])=>({x,z,hx:1.38,hz:.66,height:1.04})),
 ...MARKET_VAULT_STOCK,
 {x:7.8,z:84.27,hx:.87,hz:.39,height:.96},{x:-27.45,z:85.45,hx:.87,hz:.39,height:.96},
 {x:4.60,z:81.29,hx:.23,hz:.23,height:1.25}
]);
export const STREET_CLINIC=Object.freeze({x:0,z:53,radius:1.75});
export const STREET_TERMINAL=Object.freeze({x:-8,z:14,radius:1.73});
export const STREET_PATROL=Object.freeze([[-1,22],[1,7],[0,-3],[2,-25],[-1,-34]]);
export const STREET_PROPS=Object.freeze([
 ...M02_PURPOSE_LAYOUT.street,
 ...[[-4.48,44.5],[4.89,37.4],[-4.7,27.0],[4.61,18.5],[3.80,6.0],[-5.65,-11.2],[4.5,-21.5],[-3.9,-34.2]]
   .map(([x,z])=>({x,z,hx:.85,hz:.43,height:.95})),
 {x:-1.89,z:53,hx:.89,hz:.38,height:.86},
 ...[-10.8,-8.79,-6.78,-4.75].map(x=>({x,z:55.54,hx:.43,hz:.96,height:.66})),
 ...[49.6,51.25,52.9].map(z=>({x:-12.40,z,hx:.41,hz:.66,height:2.14})),
 ...[47.85,58.15].map(z=>({x:-8.28,z,hx:4.71,hz:.14,height:3.54})),
 ...[48.02,52.26,57.86].map(z=>({x:-2.61,z,hx:.18,hz:.19,height:3.45})),
 {x:-8.43,z:13.54,hx:.41,hz:.36,height:1.56},
 {x:-11.95,z:14.4,hx:.18,hz:4.03,height:3.7},
 ...[10.38,18.22].map(z=>({x:-8.37,z,hx:.19,hz:.21,height:3.61})),
 ...[12.13,15.29].map(z=>({x:-11.54,z,hx:.34,hz:.33,height:1.53}))
]);
function streetOccupancy(x,z,r,transit=false,transitDoor=false){
 if(z>78.36-r)return Math.abs(x)<2.78-r;
 if(!inside(x,-13.35+r,13.35-r)||z<(transit?-68.5:TRANSIT_BARRIER_Z+.18)+r)return false;
 // Portique, massifs et marches sont pleins dès l'entrée dans la rue, barrage levé ou non.
 if(z<12&&!transitGround(x,z,r,transitDoor))return false;
 return !STREET_PROPS.some(o=>Math.hypot(Math.max(0,Math.abs(x-o.x)-o.hx),Math.max(0,Math.abs(z-o.z)-o.hz))<r);
}
export const STAGES=Object.freeze([
 'Sors du monte-charge des Archives.',
 'Suis le couloir vers le dispensaire des Épars.',
 'Consulte le registre sur le bureau du dispensaire.',
 'Registre lu. Rejoins le local radio par le couloir de service.',
 'Raccorde la fiche au banc de batteries.',
 'Allume la radio sur l’établi, fréquence civile 147.3.',
 'Transmission d’Inès reçue. Rejoins le marché par le couloir.',
 'Repousse les éclaireurs du Directoire dans le marché.',
 'Actionne la manivelle de la grille, puis défends le marché.',
 'Grille levée. Sors vers la rue des Bas-Niveaux.',
 'Localise les civils au poste de soins d’Inès.',
 'Repousse la patrouille, puis consulte le terminal HELIX.',
 'Monte par l’escalier de droite jusqu’au terminal des passerelles (+12 m).',
 'Redescends par l’escalier de gauche et déverrouille le sas de la tour.',
 'Traverse le sas ouvert et rejoins le parvis de la tour.',
 'Neutralise les quatre unités du poste de contrôle dans le hall.',
 'Récupère le badge du Directoire sur le bureau du poste.',
 'Badge récupéré. Présente-le au lecteur du coffre, côté ouest.',
 'Dans le coffre, neutralise la sécurité et récupère le module de décryptage.',
 'Rejoins le quai à l’est. Repousse les renforts et actionne le verrouillage.',
 'Convoi immobilisé. Neutralise les derniers renforts.',
 'Choisis quoi extraire du convoi 03.',
 'Extraction terminée.'
]);
const BEDS=[[14.46,81.79],[16.66,81.79],[18.86,81.79],[14.46,87.17],[25.80,87.20],[25.80,81.81]];
const obstacles=[
 ...BEDS.flatMap(([x,z])=>[[x,z,.48,1.02],[x+.81,z-.75,.20,.25]]),
 [22,83.61,.82,.39], [22.26,80.41,1.20,.36], [23.73,89.47,.65,.31], [16.4,84.6,.36,.22], 
 [27.64,83.16,.33,2.2],[12.41,85.04,.18,.51],
 ...[16.4,23.44,31,35.88].map(x=>[x,93.69,.34,.15])
];
const inside=(v,a,b)=>v>a&&v<b;
// Mobilier des salles de l'enclave (dispensaire, couloir, local radio) : mêmes emprises pour la marche et pour les tirs.
const RADIO_FURNITURE=[[30.23,87.42,.78,.70],[32,81.59,1.68,.67],[38.67,83.31,.61,1.78],[29.7,84.4,.64,.38]];
export const ROOM_BLOCKS=Object.freeze([...obstacles,...RADIO_FURNITURE].map(([x,z,hx,hz])=>Object.freeze({x,z,hx,hz,y:0,height:1,kind:'cover'})));
// Objets visibles relevés sur le décor Blender (m02-solides.js), rangés par bandes de 4 m.
const RAYONS=new Map();
for(const [x,z,w,d] of M02_SOLIDES)for(let k=Math.floor((z-d/2-.5)/4);k<=Math.floor((z+d/2+.5)/4);k++){if(!RAYONS.has(k))RAYONS.set(k,[]);RAYONS.get(k).push([x,z,w/2,d/2]);}
const contreDecor=(x,z,r)=>!!RAYONS.get(Math.floor(z/4))?.some(([a,b,hx,hz])=>Math.hypot(Math.max(0,Math.abs(x-a)-hx),Math.max(0,Math.abs(z-b)-hz))<r);
export function canOccupy(x,z,gate=false,r=.27,radioGate=false,marketGate=false,exitOpen=false,streetOpen=false,transitOpen=false,transitDoor=false,towerOpen=false,towerDoor=false,vaultDoor=false,dockOpen=false){
 if(!Number.isFinite(x)||!Number.isFinite(z)||serviceFurnitureAt(x,z,r)||contreDecor(x,z,r))return false;
 if(towerOpen&&transitDoor&&z< -68.16)return towerGround(x,z,r,towerDoor,vaultDoor,dockOpen);
 if(streetOpen&&exitOpen&&z<79.1)return streetOccupancy(x,z,r,transitOpen,transitDoor);
 if(x>=39.78-r&&x<=40.27+r)
  return gate&&inside(z,90.49+r,93.51-r);
 if(x>40.27+r)return inside(x,40.27+r,45.83-r)&&inside(z,88.14+r,95.86-r);
 if(x<12.20+r){
  if(!marketGate)return false;
  if(x>=11.63-r)return inside(z,90.34+r,93.64-r);
  if(!inside(x,-29.77+r,11.63-r)||z>=97.74-r)return false;
  if(z<80.34+r)return exitOpen&&Math.abs(x)<2.78-r&&z>78.55+r;
  return !MARKET_PROPS.some(o=>Math.hypot(Math.max(0,Math.abs(x-o.x)-o.hx),Math.max(0,Math.abs(z-o.z)-o.hz))<r);
 }
 const south=89.85-r,north=90.15+r;
 if(z>=south&&z<=north){
  return inside(x,18.55+r,21.45-r)||(radioGate&&inside(x,32.53+r,35.47-r));
 }
 if(z<south&&x>28){
  if(!radioGate||!inside(x,28.19+r,39.77-r)||!inside(z,80.14+r,south))return false;
  return !RADIO_FURNITURE.some(([x0,z0,hx,hz])=>Math.hypot(Math.max(0,Math.abs(x-x0)-hx),Math.max(0,Math.abs(z-z0)-hz))<r);
 }
 const envelope=z>north?inside(z,north,93.76-r):
     inside(x,12.16+r,27.80-r)&&inside(z,80.14+r,south);
 if(!envelope)return false;
 return !obstacles.some(([a,b,hx,hz])=>Math.hypot(Math.max(0,Math.abs(x-a)-hx),Math.max(0,Math.abs(z-b)-hz))<r);
}
export function move(p,dx,dz,gate,radioGate=false,marketGate=false,exitOpen=false,streetOpen=false,transitOpen=false,transitDoor=false,towerOpen=false,towerDoor=false,vaultDoor=false,dockOpen=false,clear=()=>true){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.115));
 const attempt=(x,z)=>{
  const ground=canOccupy(x,z,gate,.27,radioGate,marketGate,exitOpen,streetOpen,transitOpen,transitDoor,towerOpen,towerDoor,vaultDoor,dockOpen);
  const height=streetOpen&&z<10&&z>-68.5?transitStep(p,x,z,ground):ground?0:null;
  if(height!==null&&clear(x,z,height))Object.assign(p,{x,z,y:height});
 };
 for(let k=0;k<n;k++){attempt(p.x+dx/n,p.z);attempt(p.x,p.z+dz/n);}
}
export function step(i,p){
 if(i===0&&p.x<39)return 1;
 if(i===1&&p.z<89.35&&p.x<27.8)return 2;
 if(i===3&&p.x>28.5&&p.z<89.35)return 4;
 if(i===6&&p.x<11.38)return 7;
 if(i===9&&pointInStreet(p))return 10;
 return i;
}
export function canRead(p){return Math.hypot(p.x-REGISTER.x,p.z-REGISTER.z)<REGISTER.radius;}
export const near=(p,o)=>Math.hypot(p.x-o.x,p.z-o.z)<o.radius;
function pointInStreet(p){return Math.abs(p.x)<2.52&&p.z<78.42;}
