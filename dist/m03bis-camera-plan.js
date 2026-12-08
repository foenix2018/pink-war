// Fixed optical-height and survey shots in the same Vesper coordinate frame.
// Keep the original chapter and the variant comparable without changing gameplay.
export const M03BIS_VIEWS=Object.freeze([
 ['avenue','Avenue des Secours',[3,1.72,62],[-13,3,32],[44,56,82],[0,0,35]],
 ['annexe','Annexe médicale',[-18,1.72,19],[-31,1.26,27],[-6,37,42],[-30,0,31]],
 ['atelier','Atelier technique',[24,1.72,25],[31,2,31],[51,37,43],[30,0,28]],
 ['depot','Dépôt logistique',[26.7,1.72,-15.9],[40,2.4,-12],[65,48,8],[37,2,-15]],
 ['retention','Cour de rétention',[65.1,1.72,69.5],[65.4,1.58,63.65],[80,40,75],[58,0,57]],
 ['a3','Relais A3',[-18.2,6.78,-26],[-18.4,6.2,-29.5],[-5,37,-10],[-21,4,-28]],
 ['fracture','Barrage et fracture',[5.5,1.72,-75],[0,4,-89],[24,42,-55],[0,5,-88]],
 ['viaduc-ouest','Poste électrique',[-66.5,1.72,-50.5],[-68.5,2,-54.4],[-80,46,-46],[-58,3,-55]],
 ['usine','Usine de reconditionnement',[-35.3,1.72,-64.7],[-41,2.8,-74],[-15,45,-64],[-41,3,-75]],
 ['voie-est','Voie de service est',[20,1.72,-39.2],[46,3,-37],[54,48,-17],[38,5,-41]],
 ['echangeur','Échangeur effondré',[76,1.72,-41.8],[79.8,4,-52.7],[112,53,-28],[80,5,-58]],
 ['gare','Gare de fret',[81.25,1.72,-89.1],[77,1.9,-94.5],[106,45,-67],[80,4,-87]],
]);
export function m03bisWaypoints(){
 return [['Vue aérienne de Vesper',[0,82,61],[0,0,-49]],...M03BIS_VIEWS.flatMap(([,label,eye,target,aerial,focus])=>[
  [label+' · joueur',eye,target],[label+' · aérien',aerial,focus]
 ])];
}
