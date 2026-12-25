import {createGymEquipment} from './hideout-gym-equipment.js';
import {bevelBox,merge} from './geo.js';
import {STRIKES,STRIKE_LENGTH} from './lylu-civil-motion.js?v=civil-mocap-1-bag-1';
import {createHeavyBag,createBagSwing} from './heavy-bag.js';
import {BAG_SITE,FITNESS_PROGRAMS} from './hideout-fitness.js';
// Physical training props in the same scene as the animated LYLU rig.
export function createFitnessProps(T,scene,materials){
 const root=new T.Group();root.name='Gym / appareils interactifs';scene.add(root);
 const gym=createGymEquipment(T,root,materials);
 const steel=materials.get('Métal brossé'),rubber=materials.get('Cuir et joints'),black=materials.get('Cadres anthracite'),pink=materials.get('Tissu rose');
 const add=(parent,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;};
 const group=()=>{const o=new T.Group();root.add(o);return o;};
 const cylinder=(p,r,h,m,x=0,y=0,z=0,n=24)=>{const o=add(p,new T.CylinderGeometry(r,r,h,n),m,x,y,z);o.rotation.z=Math.PI/2;return o;};
 const bar=group();bar.name='Barre olympique mobile';cylinder(bar,.014,2.20,steel);
 for(const s of [-1,1]){cylinder(bar,.025,.45,steel,s*.875);for(let i=0;i<3;i++){cylinder(bar,i===2?.18:.225,.055,rubber,s*(.79+i*.065));cylinder(bar,.045,.012,steel,s*(.82+i*.065));}cylinder(bar,.038,.035,steel,s*1.035);}
 const dumbbells=[];for(let j=0;j<2;j++){const g=group();g.name='Haltère mobile';cylinder(g,.016,.27,steel);for(const s of [-1,1]){cylinder(g,.092,.09,black,s*.10,0,0,6);cylinder(g,.033,.012,pink,s*.151,0,0,8);}dumbbells.push(g);}
 const seat=group();seat.name='Siège coulissant rameur';add(seat,bevelBox(.31,.085,.31,.029,2),rubber);
 const carriage=[bevelBox(.20,.052,.171,.010,1).translate(0,-.052,0)];
 for(const x of [-.059,.059])for(const z of [-.083,.083])carriage.push(new T.CylinderGeometry(.026,.026,.035,10).rotateX(Math.PI/2).translate(x,-.074,z));
 const joined=merge(carriage);carriage.forEach(g=>g.dispose());add(seat,joined,steel);
 const handle=group();handle.name='Poignée rameur';cylinder(handle,.017,.38,steel);for(const s of [-1,1])cylinder(handle,.026,.115,rubber,s*.123);
 const cable=add(root,new T.CylinderGeometry(.006,.006,1,8),black);const axis=new T.Vector3(1,0,0),up=new T.Vector3(0,1,0),fixed=new T.Vector3(8.12,.62,10.14);
 function span(obj,a,b){obj.position.copy(a).add(b).multiplyScalar(.5);const d=b.clone().sub(a);if(d.lengthSq()>.000001)obj.quaternion.setFromUnitVectors(axis,d.normalize());}
 function update(id,pose){bar.position.set(8.75,1.40,5.48);bar.quaternion.identity();seat.position.set(6.80,.385,10.14);handle.position.set(7.70,.65,10.14);handle.rotation.set(0,Math.PI/2,0);for(const d of dumbbells)d.visible=id==='dumbbells'&&!!pose;
  if(id&&pose){const {left,right,pelvis}=pose;if(id==='squat')span(bar,left,right);if(id==='dumbbells'){for(const [i,p] of [left,right].entries()){dumbbells[i].position.copy(p);dumbbells[i].position.y-=.025;dumbbells[i].rotation.set(0,Math.PI/2,0);}}if(id==='rower'){span(handle,left,right);seat.position.x=Math.max(6.22,Math.min(7.65,pelvis.x));}}
  const a=handle.position,b=fixed,d=b.clone().sub(a);cable.position.copy(a).add(b).multiplyScalar(.5);cable.scale.y=Math.max(.001,d.length());cable.quaternion.setFromUnitVectors(up,d.normalize());
 }
 // Sac de frappe bridé sous la poutre du milieu de la salle. Le décor de la salle est écrasé en z (×0,87) : le sac est recalibré pour rester rond.
 const bag=createHeavyBag(T,{mount:'ceiling',ceiling:3.375,pivotY:BAG_SITE.pivotY}),swing=createBagSwing();
 bag.root.name='Gym / sac de frappe';bag.root.position.set(BAG_SITE.x,0,BAG_SITE.z);bag.root.scale.z=1/.87;root.add(bag.root);
 let beatPhase=0,beatSession=null;
 // Les trois impacts d'une répétition (lylu-civil-motion.js) font partir le sac vers l'avant (−x : le pratiquant fait face à l'ouest).
 const beats=STRIKES.map(s=>[(s.at+s.delay)/STRIKE_LENGTH,s.delay>.15?1.3:1]);
 function updateBag(session,dt){
  if(session?.id==='bag'){
   const {duration}=FITNESS_PROGRAMS.bag,phase=(session.elapsed%duration)/duration;
   if(beatSession===session){for(const [at,power] of beats)if(beatPhase<at&&phase>=at||(phase<beatPhase&&(at>beatPhase||at<=phase)))swing.hit(-1,0,power);}
   beatSession=session;beatPhase=phase;
  }else{beatSession=null;beatPhase=0;}
  swing.step(dt);bag.setSwing(swing.state);
 }
 /** Coup libre donné par le joueur : direction monde et puissance (armor-combat.js). */
 const strikeBag=s=>{if(s)swing.hit(s.x,s.z,s.power);};
 update(null,null);return{update,updateBag,strikeBag,updateActivity:gym.update,bagSwing:swing,snapshot:()=>({bag:bag.snapshot(),gym:gym.snapshot(),bar:bar.position.toArray(),seat:seat.position.toArray(),handle:handle.position.toArray(),dumbbells:dumbbells.filter(d=>d.visible).length})};
}
