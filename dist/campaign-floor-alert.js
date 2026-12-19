const point=(id,x,z,y,yaw,radius)=>Object.freeze({id,x,z,y,yaw,radius});
export const FLOOR_ALERTS=Object.freeze({
 3:Object.freeze({stage:'depot',points:Object.freeze([
  point('quai-bas',12.15,-34.16,.134,.45,3.05),
  point('quai-haut',13.05,-29.98,.134,-.65,3.35),
  point('allee-des-cellules',31.2,-34.03,.134,.22,4.2)
 ])}),
 11:Object.freeze({stage:'surveillance',points:Object.freeze([
  point('allée-vigie',-53.50,-5.90,12,.17,3.35),
  point('seuil-vigie',-49.25,-2.62,12,1.3,3.20)
 ])})
});
export const FLOOR_ALERT_DELAY=1.15;
export function createFloorAlert(plan, notify=()=>{}){
 let hit=null,due=Infinity,completed=false;
 return {
  get id(){return hit;},
  get pending(){return hit!==null&&!completed;},
  reset(){hit=null;due=Infinity;completed=false;notify(null);},
  update(stage,player,time,launch){
   if(stage!==plan.stage||completed)return false;
   if(hit===null){
    if(player?.grounded===false||!Number.isFinite(player?.elevation))return false;
    const p=plan.points.find(p=>Math.abs(player.elevation-p.y)<=.88&&Math.hypot(player.x-p.x,player.z-p.z)<=p.radius);
    if(!p)return false;
    hit=p.id;due=time+FLOOR_ALERT_DELAY;notify(hit);return false;
   }
   if(time<due)return false;
   completed=true;launch(plan.points.find(p=>p.id===hit));return true;
  }
 };
}
