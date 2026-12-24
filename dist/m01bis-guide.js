import {arrowGuidance} from './objective-arrow.js';
import {stepStation} from './m01bis-world.js?v=portes-v77';
const target=(label,x,z,r=.68)=>Object.freeze({label,x,z,r});
const GOALS=Object.freeze({
 0:target('Entrée de la caserne',0,1.58),
 1:target('Journal · salle de veille',-7.42,-9.41,1.27),
 2:target('Casier · vestiaires',10.96,-11.13,.99),
 3:target('Arrivée de gazole',-9.16,-19.19,.86),
 4:target('Démarreur du groupe',-4.54,-21.40,.86),
 5:target('Commande du rideau',5.49,-36.30,.98),
 6:target('Passer sous le rideau',2.14,-39.87,.52),
 7:target('Sortie de service à droite',17.19,-41.82,.70),
 8:target('Portes de l’annexe',27.93,-48.52,1.19),
 9:target('Entrée de l’annexe',28.14,-53.72,.59),
 10:target('Registre · accueil médical',24.85,-54.60,.91),
 11:target('Sortie de l’annexe',28.14,-67.35,.67),
 12:target('Vitrine ouverte',28.14,-77.38,.73),
 13:target('Passage à droite du barrage',43.65,-87.26,.76),
 14:target('Portail du viaduc',56.69,-87.32,.69),
 15:target('Allée nord · sortie est',83.65,-92.35,.77),
 16:target('Montée vers A3',109.08,-92.35,.67),
 17:target('Pupitre radio A3',115.72,-97.21,.84),
 18:target('Porche des Archives',118.55,-65.94,.39),
 19:target('Commande de la porte vitrée',119.48,-65.94,.87),
 20:target('Carnet du conservateur',122.17,-60.79,.85),
 21:target('Terminal VEILLE-4',115.30,-45.77,.84),
 23:target('Message VEILLE-4',115.30,-45.77,.84),
 24:target('Sas de la grande serre',119.15,-40.03,.56),
 25:target('Appel du monte-charge',118.57,-18.96,.81),
 26:target('Entrée du monte-charge',116.48,-16.88,.59),
 27:target('Commande de descente',114.94,-15.99,.85),
 29:target('Fin du chapitre',116.48,-16.60,2.38)
});
const WALK_GOALS=new Set([0,6,7,9,11,12,13,14,15,16,18,24,26]);
export function guidanceGoal(stage,control){
 if(control)return target(control.title,...control.at,1.18);
 const goal=GOALS[stage];
 return goal&&WALK_GOALS.has(stage)?{...goal,walkStage:stage}:goal??null;
}
function reached(goal,p){
 return sqr(p.x,p.z,goal.x,goal.z)<goal.r**2&&
  (goal.walkStage===undefined||stepStation(goal.walkStage,p)!==goal.walkStage);
}
const sqr=(x,z,a,b)=>(x-a)**2+(z-b)**2;
function heap(){
 const values=[];
 return {size:()=>values.length,push(o){
  let i=values.length;values.push(o);
  while(i>0){const parent=(i-1)>>1;if(values[parent].score<=o.score)break;values[i]=values[parent];i=parent;}
  values[i]=o;
 },pop(){
  const o=values[0],last=values.pop();if(!values.length)return o;
  let i=0;
  while(i*2+1<values.length){
   let child=i*2+1;if(child+1<values.length&&values[child+1].score<values[child].score)child++;
   if(values[child].score>=last.score)break;values[i]=values[child];i=child;
  }
  values[i]=last;return o;
 }};
}
function walkableSpan(a,b,can){
 const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.15));
 for(let k=1;k<=n;k++){const t=k/n;if(!can(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}
 return true;
}
export function findM01GuidePath(start,goal,can,{step=.39,maxNodes=5800}={}){
 if(!goal)return null;
 if(reached(goal,start))return [];
 const delta=[[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]];
 const at=(x,z)=>({x:start.x+x*step,z:start.z+z*step});
 const key=(a,b)=>a+':'+b,visited=new Set(),memo=new Map(),best=new Map(),q=heap();
 const inside=(x,z)=>x>-19&&x<130&&z>-101&&z<26;
 const open=(x,z)=>{
  const k=key(x,z);
  if(!memo.has(k)){const p=at(x,z);memo.set(k,inside(p.x,p.z)&&can(p.x,p.z));}
  return memo.get(k);
 };
 const gap=(x,z)=>Math.max(0,Math.hypot(start.x+x*step-goal.x,start.z+z*step-goal.z)-goal.r);
 const initial={x:0,z:0,cost:0,score:gap(0,0),parent:null};
 best.set('0:0',initial);q.push(initial);
 let last=null;
 while(q.size()&&visited.size<maxNodes){
  const cur=q.pop(),k=key(cur.x,cur.z);
  if(visited.has(k)||best.get(k)!==cur)continue;
  visited.add(k);
  if(reached(goal,at(cur.x,cur.z))){last=cur;break;}
  for(const [dx,dz] of delta){
   const x=cur.x+dx,z=cur.z+dz,j=key(x,z);
   if(visited.has(j)||!open(x,z)||dx&&dz&&(!open(cur.x+dx,cur.z)||!open(cur.x,cur.z+dz)))continue;
   if(!walkableSpan(at(cur.x,cur.z),at(x,z),can))continue;
   const cost=cur.cost+step*(dx&&dz?Math.SQRT2:1);
   if((best.get(j)?.cost??Infinity)<=cost)continue;
   const next={x,z,cost,score:cost+gap(x,z)*1.20,parent:cur};best.set(j,next);q.push(next);
  }
 }
 if(!last)return null;
 const raw=[];while(last.parent){raw.push(at(last.x,last.z));last=last.parent;}raw.push(at(0,0));raw.reverse();
 const route=[];
 // Visible route corners: avoid directing the player through a solid wall.
 for(let i=0;i<raw.length-1;){
  let end=i+1;
  for(let j=i+2;j<raw.length;j++){
   if(!walkableSpan(raw[i],raw[j],can))break;
   end=j;
  }
  route.push(raw[end]);i=end;
 }
 return route;
}
const routeDistance=(p,path)=>path.reduce((a,b)=>({d:a.d+Math.hypot(b.x-a.x,b.z-a.z),...b}),{d:0,...p}).d;
export function makeM01Guide(can){
 let plan=null,key='',last=-Infinity,origin=null;
 return {
  update(now,p,goal,flags){
   if(!goal){plan=null;key='';return null;}
   const nextKey=[goal.label,goal.x,goal.z,goal.r,goal.walkStage,...flags.map(Number)].join(':');
   if(reached(goal,p)){key='';plan=null;return {label:goal.label,near:true,at:{x:goal.x,z:goal.z}};}
   const passable=(x,z)=>can(x,z,flags);
   while(plan?.length>1&&sqr(p.x,p.z,plan[0].x,plan[0].z)<.85**2&&walkableSpan(p,plan[1],passable))plan.shift();
   const blocked=plan?.[0]&&!walkableSpan(p,plan[0],passable);
   if(key!==nextKey||!origin||now-last>390&&(blocked||sqr(p.x,p.z,origin.x,origin.z)>2.35**2)){
    plan=findM01GuidePath(p,goal,passable);key=nextKey;
    origin={x:p.x,z:p.z};last=now;
   }else if(blocked)return {label:goal.label,search:true};
   if(!plan?.length)return {label:goal.label,search:true};
   const q=plan[0],bearing=arrowGuidance(p,q,p.yaw)?.bearing??0;
   return {label:goal.label,angle:bearing,metres:Math.ceil(routeDistance(p,plan)),at:{x:q.x,z:q.z},chemin:plan};
  }
 };
}
