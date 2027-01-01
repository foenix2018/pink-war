// À pied pendant une sortie : le sol, les obstacles et l'engin garé, présentés au moteur commun du jeu (game-logic.js). Module pur.
// Course, saut, escalade, mise à couvert, corps à corps et tirs restent ceux des niveaux : rien n'est recopié ici.
export const BORNES=Object.freeze({minX:-634,maxX:634,minZ:-714,maxZ:554,min:-714,max:634});
/** Marche franchissable d'un pas ; en l'air, le pied doit déjà être au-dessus. */
export const MARCHE=.48;
/**
 * @param terrain solRoulant, solTerrain, bloque, matiere, impactSol, impactVolume (sortie-terrain.js)
 * @param libre (x,z) => vrai si une personne y tient : sol, rochers, arbres et engin
 */
export function creerMarche(terrain,libre){
 const sol=(x,z)=>terrain.solRoulant(x,z);
 return {
  bounds:BORNES,navigation:{size:9,edge:-8},routes:[],lifts:[],maxMoveStep:.10,
  surfaces:(x,z)=>[{id:'sol',height:sol(x,z),surface:terrain.matiere(x,z)}],height:sol,routeForSurface:()=>null,
  canWalk(x,z,r,q){
   const h=sol(x,z);if(!Number.isFinite(h))return false;
   if(q&&h>(q.grounded!==false?(q.elevation||0)+MARCHE:(q.elevation||0)+.15))return false;
   // Posé par une descente au ras d'un obstacle, on peut toujours en ressortir.
   return libre(x,z)||!!q&&!libre(q.x,q.z)&&!terrain.bloque(x,z);
  },
  traceGround(a,b){const s=terrain.impactSol(a,b),v=terrain.impactVolume(a,b);return s===null?v:v===null?s:Math.min(s,v);}
 };
}
/** L'engin garé, plein pour les tirs et la mise à couvert. */
export const corpsEngin=(kind,e)=>kind==='chasse'?{kind:'vehicle',x:e.x,z:e.z,y:e.y+.29,hx:.95,hz:3.74,height:1.55,collisionYaw:e.yaw,surface:'metal',mantle:false}:({kind:'vehicle',x:e.x,z:e.z,y:(e.y||0)+(kind==='shaheen'?.35:0),hx:kind==='shaheen'?2.13:1.12,hz:kind==='shaheen'?6.5:2.65,height:kind==='shaheen'?2.6:2,collisionYaw:e.yaw,surface:'metal',mantle:false});
