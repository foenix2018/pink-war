// M20 — La dernière veille : équipements hauts des plateaux ouverts.
// Dans la halle du complexe CONVERGENCE : réservoirs cryogéniques au dernier refuge, colonnes de procédé à la
// dernière ligne ; dehors, à l'aube nouvelle, des tours de signalisation en treillis.
// Module pur, sans dépendance : le rendu (m20-skyline.js) et la physique (m20-layout.js) lisent la même
// emprise. Les quatre équipements de chaque plateau sont dans les angles, à plus de 14 m de tout parcours,
// objectif, ravitaillement ou point d'apparition : ni les routes ni les combats ne changent.
const SITES={
 'sector-0':{kind:'cryo',h:[13,10.5,10.5,12],w0:2.7,w1:2.7},
 'sector-6':{kind:'colonne',h:[25,22,22,25],w0:2.3,w1:2.3},
 'sector-8':{kind:'aube',h:[17,14,14,17],w0:1.9,w1:.7}
};
export const TOWER_INSET=20,TOWER_MARGIN=.18;
export function groundTowerPlan(floors,{inset=TOWER_INSET}={}){
 const out=[];
 for(const [sector,s] of Object.entries(SITES)){
  const f=floors.find(p=>p.id===sector);if(!f)continue;
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz],i)=>out.push({
   id:`skyline-${sector}-${i}`,sector,kind:s.kind,x:f.x+sx*inset,z:f.z+sz*inset,y:f.height,
   h:s.h[i],w0:s.w0,w1:s.w1,yaw:Math.atan2(-sx,-sz),corner:i
  }));
 }
 return out;
}
// Une seule boîte par équipement, de la dalle au sommet : cuve, colonne ou treillis restent dans l'emprise.
export function groundTowerColliders(plan){
 return plan.map(t=>({id:t.id,kind:'post',x:t.x,z:t.z,y:t.y,hx:t.w0/2+TOWER_MARGIN,hz:t.w0/2+TOWER_MARGIN,height:t.h,navPad:.12}));
}
