// Le Creuset des Cendres, fin du niveau 1 : plan, hauteurs, postes et arrivées. Mètres du jeu, z vers la sortie.
// Le décor Blender (tools/blender/creuset) lit ce même fichier : ce qui se voit et ce qui se parcourt ont une seule source.
const PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const CREUSET_ZONE_NAMES=Object.freeze(['DESCENTE','SÉCURITÉ','ASSEMBLAGE','FONDERIE','CONTRÔLE','PASSERELLES','ARÈNE DU BOSS','SORTIE N2']);
export const CREUSET_ZONE_IDS=Object.freeze(['descente','securite','assemblage','fonderie','controle','passerelles','arene','sortie']);
// Arène : rayon praticable, fosse de métal en fusion jusqu'au mur, sommet de la coupole.
export const CREUSET_ARENE=Object.freeze({x:0,z:306,r:41,mur:46,haut:46});
// Emprises praticables par secteur : [x0, x1, z0, z1]. L'arène ajoute son disque.
export const CREUSET_SOLS=Object.freeze([
 [[-2.7,2.7,.35,24.2],[-5.2,5.2,24,32],[-2.7,2.7,31.8,50.2],[-5.2,5.2,50,53.5],[-2.3,2.3,53.3,54.2]],
 [[-2.3,2.3,54.2,55],[-12,12,54.7,83.5],[-2.6,2.6,83.3,84.2]],
 [[-2.6,2.6,84.2,85],[-22,22,84.7,145.3],[-2.6,2.6,145.1,146.2]],
 [[-2.6,2.6,146.2,147],[-26,26,146.7,207.3],[25.8,26.7,159.2,162.8],[-2.6,2.6,207.1,208.2]],
 [[26.5,27,159.2,162.8],[26.8,44,156,188]],
 [[-2.6,2.6,208.2,209.8],[-28,28,209.6,218.2],[-28,28,247.8,256.6],[-1.55,1.55,218,248],[-24.55,-21.45,218,248],[21.45,24.55,218,248],
  [-3.2,3.2,229.5,236.5],[-26.2,-19.8,229.5,236.5],[19.8,26.2,229.5,236.5],[-2.8,2.8,256.4,258.2]],
 [[-2.8,2.8,258.2,266],[-2.6,2.6,346,352.2]],
 [[-2.6,2.6,352.2,353],[-5,5,352.8,367.7],[-1.9,1.9,367.5,371.4]],
].map(l=>Object.freeze(l.map(Object.freeze))));
// Portes : la troisième s'ouvre dans le mur latéral de la Fonderie.
export const CREUSET_PORTES=Object.freeze([
 {x:0,z:54.2,l:4.6,h:4.4,axe:'z'},{x:0,z:84.2,l:5.2,h:4.6,axe:'z'},{x:0,z:146.2,l:5.2,h:4.8,axe:'z'},{x:26.3,z:161,l:3.6,h:3.2,axe:'x'},
 {x:0,z:208.2,l:5.2,h:4.8,axe:'z'},{x:0,z:258.2,l:5.6,h:5.6,axe:'z'},{x:0,z:352.2,l:5.2,h:4.6,axe:'z'}].map(Object.freeze));
export const CREUSET_BOUNDS=Object.freeze({minX:-47,maxX:47,minZ:0,maxZ:372});
// Trois passerelles franchissent la gorge à trois hauteurs.
export const CREUSET_PONTS=Object.freeze([{x:-23,y:-6},{x:0,y:0},{x:23,y:6}].map(Object.freeze));
export const CREUSET_GORGE=Object.freeze({z0:218,z1:248,fond:-19});
const dans=([x0,x1,z0,z1],x,z)=>x>=x0&&x<=x1&&z>=z0&&z<=z1;
const disque=(x,z,r=0)=>(x-CREUSET_ARENE.x)**2+(z-CREUSET_ARENE.z)**2<=(CREUSET_ARENE.r-r)**2;
const interieur=(i,x,z)=>CREUSET_SOLS[i].some(r=>dans(r,x,z))||i===6&&disque(x,z);
// Limites en z des secteurs, dans l'ordre du parcours (le Contrôle est une dérivation de la Fonderie).
const COUPES=[54.2,84.2,146.2,null,208.2,258.2,352.2];
export function creusetStageAt(x,z){
 if(x>26.25&&z>155&&z<190)return 4;
 return z<COUPES[0]?0:z<COUPES[1]?1:z<COUPES[2]?2:z<COUPES[4]?3:z<COUPES[5]?5:z<COUPES[6]?6:7;
}
export const creusetStageContains=(i,x,z)=>creusetStageAt(x,z)===i&&interieur(i,x,z);
const praticable=(x,z)=>{const i=creusetStageAt(x,z);if(interieur(i,x,z))return true;
 // de part et d'autre d'une porte, les deux emprises se touchent
 return i>0&&interieur(i-1,x,z)||i<7&&interieur(i+1,x,z)||i===5&&interieur(3,x,z)||i===3&&interieur(5,x,z);};
const TOUR=Array.from({length:8},(_,k)=>[Math.cos(k*PI/4),Math.sin(k*PI/4)]);
export function creusetCanWalk(x,z,r=.25){
 if(!Number.isFinite(x+z))return false;
 if(!praticable(x,z))return false;
 for(const [c,s] of TOUR)if(!praticable(x+c*r,z+s*r))return false;
 return true;
}
// Escalier du Contrôle, le long du mur est de la Fonderie : 3,60 m en huit mètres.
export const CREUSET_ESCALIER=Object.freeze({x0:21.6,x1:26,z0:150,z1:158,palier:164,y:3.6});
export function creusetHeight(x,z){
 if(z<54.2){if(z<=8)return 13;if(z<24)return 13-6*(z-8)/16;if(z<=32)return 7;if(z<50)return 7-7*(z-32)/18;return 0;}
 const E=CREUSET_ESCALIER;
 if(z>=146&&z<208.2){
  if(x>26.2)return E.y;
  if(x>=E.x0-.05&&z>E.z0&&z<=E.palier+.05)return E.y*clamp((z-E.z0)/(E.z1-E.z0),0,1);
  return 0;
 }
 if(z>=208.2&&z<258.2){
  if(z>CREUSET_GORGE.z0+.05&&z<CREUSET_GORGE.z1-.05)return x>10?6:x<-10?-6:0;
  return clamp((Math.abs(x)-6)/12,0,1)*6*Math.sign(x);
 }
 if(z>=352.2)return 4*clamp((z-356)/10,0,1);
 return 0;
}
// Métal en fusion de la Fonderie : axes et demi-largeur. Les tabliers isolés le franchissent sans danger.
export const CREUSET_COULEES=Object.freeze([
 Object.freeze({l:1.05,p:[[13.2,177],[-13.5,177],[-13.5,199]]}),Object.freeze({l:.85,p:[[7,177],[7,197]]}),Object.freeze({l:.85,p:[[-13.5,190],[-20.5,190]]}),
]);
export const CREUSET_BASSINS=Object.freeze([[-13.5,200.5,3.4],[7,198.6,2.8],[-22,190,2.4]].map(Object.freeze));
export const CREUSET_TABLIERS=Object.freeze([[-2.3,2.3,174.9,179.1],[-11,-8.2,174.9,179.1],[4.9,9.1,184.6,187.4],[-15.6,-11.4,182.6,185.4],[14.2,19,174,180]].map(Object.freeze));
const versSegment=(x,z,[a,b],[c,d])=>{const u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1);return Math.hypot(x-a-u*t,z-b-v*t);};
export function creusetHazardAt(x,z){
 if(z<170||z>207||x>25)return false;
 if(CREUSET_TABLIERS.some(r=>dans(r,x,z)))return false;
 if(CREUSET_BASSINS.some(([a,b,r])=>Math.hypot(x-a,z-b)<r-.1))return true;
 return CREUSET_COULEES.some(({l,p})=>p.some((q,i)=>i&&versSegment(x,z,p[i-1],q)<l-.08));
}
// Pupitres : centre du meuble, côté opérateur (yaw : 0 = +z). Le joueur se place à un mètre devant.
const P=(id,zone,x,z,yaw,titre)=>Object.freeze({id,zone,x,z,yaw,titre});
export const CREUSET_PUPITRES=Object.freeze([
 P('secours',0,4.45,28,-PI/2,'POSTE DE SECOURS'),
 P('central',1,-3.4,62.2,PI,'SAS · CENTRAL'),P('derivation',1,10.6,62.2,PI,'SAS · DÉRIVATION'),P('verrou',1,-4.1,82.0,PI,'VERROU'),
 P('convoyeur',2,4.7,91.2,PI,'CONVOYEUR'),P('portique',2,-4.7,117,PI/2,'PORTIQUE'),P('sas-fonderie',2,4.3,143.4,PI,'ACCÈS FONDERIE'),
 P('volet',3,-5.2,157.6,PI,'VOLET THERMIQUE'),P('sas-controle',3,19.4,151.6,PI,'ACCÈS CONTRÔLE'),
 P('coulee',4,30.2,172,PI/2,'ALIMENTATION'),
 P('palier-bas',5,-26.0+.15,233,PI/2,'PALIER BAS'),P('palier-median',5,2.75,233,-PI/2,'PALIER MÉDIAN'),P('palier-haut',5,25.75,233,-PI/2,'PALIER HAUT'),
 P('reacteur',6,-5.6,270.5,PI,'RÉACTEUR'),P('monte-charge',7,3.2,365.2,-PI*.5,'ARCHIVES'),
]);
const devant=p=>{const x=p.x+Math.sin(p.yaw)*1.0,z=p.z+Math.cos(p.yaw)*1.0;return {x,y:creusetHeight(x,z),z,yaw:p.yaw,id:p.id};};
const point=(x,z)=>({x,y:creusetHeight(x,z),z});
// Réserves d'urgence : armoire murale visible, ouverte après la première commande du secteur.
export const CREUSET_RESERVES=Object.freeze([null,[-11.2,70],[-21.2,122],null,null,[-6.8,256.3],[9.5,268.6],null].map(v=>v&&Object.freeze(v)));
const ARRIVEES=[
 [[0,40]],
 [[-9,76.5],[9,77],[6.5,71],[-6.5,72],[0,78.5]],
 [[0,113.5],[17,104],[-17,127],[17.5,134],[-17,99],[0,132],[3,124]],
 [[-20,184],[1.5,196],[-6,203],[17,200],[-21,160],[14,190]],
 [[40,160],[40,184]],
 [[-23,242.5],[-23,225],[-26,252],[-20.5,252.6],[0,243],[0,224],[4.4,254.6],[-3.6,254.6],[23,242.5],[23,225],[26,252],[20.5,252.6]],
 [[-22,322],[22,322],[-30,300],[30,300]],
 [[0,358]],
];
const postes=i=>CREUSET_PUPITRES.filter(p=>p.zone===i).map(devant);
// `controls` suit l'ordre des commandes de la mission ; `alternate` est la dérivation facultative du sas.
export const CREUSET_STATIONS=Object.freeze(CREUSET_ZONE_IDS.map((_,i)=>{
 let controls=postes(i),alternate=null;if(i===1){alternate=controls[1];controls=[controls[0],controls[2]];}
 const r=CREUSET_RESERVES[i],supply=r?point(r[0]+Math.sign(-r[0])*.9*(i===1||i===2?1:0),r[1]-(i>=5?.9:0)):undefined;
 return Object.freeze({...controls[0],radius:2.25,nodes:controls,controls,alternate,supply,spawns:Object.freeze(ARRIVEES[i].map(([x,z])=>Object.freeze(point(x,z))))});
}));
export const CREUSET_START=Object.freeze({...point(0,2.2),yaw:PI}),CREUSET_CHECKPOINT=Object.freeze({...point(2.6,28),yaw:PI}),CREUSET_EXIT=Object.freeze(point(0,369.6));
export const CREUSET_BOSS_SPAWN=Object.freeze({x:0,y:0,z:312,yaw:PI});
export const CREUSET_BOSS_LANES=Object.freeze([0,7.4,-7.4,13.8,-13.8]);
