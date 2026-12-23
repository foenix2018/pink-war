// Nombre de lampes constant. three.js écrit ce nombre dans chaque programme graphique : une lampe qui apparaît ou disparaît (arme masquée en
// vue extérieure, lame Éclipse, éclair de tir) faisait recompiler toutes les matières du niveau, soit plusieurs secondes de gel sur iPhone.
// Des lampes éteintes tiennent la place de celles qui manquent ; leur calcul est sauté par les programmes (shadow-reach.js).
export function createLightBudget(T,scene,{point=6,spot=1,ignorer=[]}={}){
 const racine=new T.Group();racine.name='Lampes de réserve';scene.add(racine);
 const reserve={point:[],spot:[]},total={point,spot},n={point:0,spot:0},exclus=new Set([racine,...ignorer]);
 // Les décors cuits ne portent aucune lampe : ils ne sont pas parcourus.
 function compter(o){
  if(!o.visible||exclus.has(o))return;
  if(o.isPointLight)n.point++;else if(o.isSpotLight)n.spot++;
  for(const enfant of o.children)compter(enfant);
 }
 function tenir(){
  n.point=n.spot=0;compter(scene);
  for(const genre of ['point','spot']){
   if(n[genre]>total[genre])total[genre]=n[genre];
   const manque=total[genre]-n[genre],l=reserve[genre];
   while(l.length<manque){const o=genre==='point'?new T.PointLight(0,0,.01,2):new T.SpotLight(0,0,.01);o.userData.companionLight=true;o.castShadow=false;racine.add(o);if(o.target)racine.add(o.target);l.push(o);}
   l.forEach((o,i)=>{o.visible=i<manque;});
  }
  return total;
 }
 return {tenir,total,dispose(){racine.removeFromParent();}};
}
