import {mountMapProbe,animateMapProbe} from './patrol-s19-visual.js';
// Recognizable ORDRE patrol craft. Shared geometry, authored flight paths unchanged.
export function createPatrolFleet(T,mats,{compact=false,count=6}={}){
 const wing=new T.Shape();wing.moveTo(.40,-.22);wing.lineTo(1.59,-.34);wing.lineTo(1.66,.08);wing.lineTo(.92,.29);wing.lineTo(.40,.24);wing.closePath();
 const wingGeo=new T.ExtrudeGeometry(wing,{depth:.085,bevelEnabled:false});wingGeo.rotateX(-Math.PI/2);
 const bodyGeo=new T.SphereGeometry(.85,compact?12:20,10),ductGeo=new T.CylinderGeometry(.24,.22,.16,compact?10:16,1,true),motorGeo=new T.CylinderGeometry(.105,.115,.15,10),guardGeo=new T.TorusGeometry(.24,.026,5,16);guardGeo.rotateX(-Math.PI/2);
 const lensGeo=new T.SphereGeometry(.115,10,8),lampGeo=new T.SphereGeometry(.055,8,6),bladeGeo=new T.BoxGeometry(.37,.022,.065),fleet=[];
 for(let i=0;i<count;i++){
  const g=new T.Group();g.name='ORDRE / drone de patrouille';
  const add=(geo,mat,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,mats[mat]);o.position.set(x,y,z);g.add(o);return o;};
  add(bodyGeo,'dark').scale.set(.86,.43,1.10);add(lensGeo,'red',0,-.04,.89);
  const rotors=[];
  for(const q of [-1,1]){
   const w=add(wingGeo,'steel');w.scale.x=q;
   add(ductGeo,'dark',q*1.35,.03,.03);add(motorGeo,'steel',q*1.35,.03,.03);add(guardGeo,'steel',q*1.35,.11,.03);add(lampGeo,'red',q*1.61,.045,.02);
   const rotor=new T.Group();rotor.position.set(q*1.35,.075,.03);g.add(rotor);
   for(let j=0;j<2;j++){const b=new T.Mesh(bladeGeo,mats.steel);b.rotation.y=j*Math.PI/2;rotor.add(b);}rotors.push(rotor);
  }
  g.userData.rotors=rotors;mountMapProbe(T,g);fleet.push(g);
 }
 return fleet;
}
export function animatePatrolRotors(g,t){animateMapProbe(g,t);if(g.userData.mapS19?.visualReady)return;for(let i=0;i<(g.userData.rotors||[]).length;i++)g.userData.rotors[i].rotation.y=t*(i? -18:18);}
