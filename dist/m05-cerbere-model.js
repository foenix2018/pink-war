import {authoredEye,tickOptic,optic} from './enemy-optical-vfx.js';
// Original stylized quadruped for Ligne 9. All assemblies move in local space;
// small repeating parts share geometry. No textures or additional fetch at fight start.
export function makeCerbereModel(T){
 const root=new T.Group();root.name='CERBÈRE-Ω · quadrupède Orme';root.userData.form='scuttler';
 const coat=new T.MeshStandardMaterial({color:0x505054,roughness:.65,metalness:.59});
 const edge=new T.MeshStandardMaterial({color:0x969da5,roughness:.49,metalness:.69});
 const black=new T.MeshStandardMaterial({color:0x171b23,roughness:.85,metalness:.20});
 const warning=new T.MeshStandardMaterial({color:0x663223,roughness:.71,metalness:.22});
 const lens=new T.MeshStandardMaterial({color:0xff6a26,emissive:0xff3509,emissiveIntensity:2,roughness:.31,metalness:.16});
 const coreMat=new T.MeshStandardMaterial({color:0xffe6bd,emissive:0xff5d2b,emissiveIntensity:2.9,roughness:.19,metalness:.13});
 const shaft=new T.CylinderGeometry(1,1,1,10),small=new T.CylinderGeometry(1,1,1,6);
 const ribs=new T.BoxGeometry(1,1,1);
 function mesh(parent,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;}
 function plate(parent,x,y,z,w,h,d,m){
  const s=new T.Shape(),c=.22;s.moveTo(-.5+c,-.5);s.lineTo(.5-c,-.5);s.lineTo(.5,-.5+c);s.lineTo(.5,.31);
  s.lineTo(.30,.5);s.lineTo(-.30,.5);s.lineTo(-.5,.31);s.lineTo(-.5,-.5+c);s.closePath();
  const o=mesh(parent,new T.ExtrudeGeometry(s,{depth:.8,bevelEnabled:true,bevelSize:.038,bevelThickness:.05,curveSegments:1,bevelSegments:1,steps:1}),m,x,y,z-d*.40);
  o.scale.set(w,h,d);return o;
 }
 function pipe(parent,a,b,r,m,g=shaft){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);const o=mesh(parent,g,m,...A.addScaledVector(v,.5).toArray());
  o.scale.set(r,v.length(),r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;
 }
 function bar(parent,x,y,z,w,h,d,m){const o=mesh(parent,ribs,m,x,y,z);o.scale.set(w,h,d);return o;}
 const chassis=new T.Group();root.add(chassis);optic(root,chassis,lens,{pos:[0,1.538,-1.978],radius:.26});
 // Armored taper, ribs and neck stack; hoses end in actual flanges.
 plate(chassis,0,1.37,.17,1.39,.86,2.52,coat);
 plate(chassis,0,1.65,-.04,1.09,.34,1.89,warning);
 plate(chassis,0,1.03,.22,1.14,.42,2.06,black);
 for(const side of [-1,1]){
  const x=side*.75;
  plate(chassis,x,1.39,-.44,.22,.52,.85,edge);
  plate(chassis,x,1.40,.53,.18,.52,.81,coat);
  for(let i=0;i<5;i++){
   const o=bar(chassis,x,1.42,.19+i*.142,.082,.22,.054,black);o.rotation.x=.21;
  }
  pipe(chassis,[x*.87,1.17,-.94],[x*.86,1.06,1.12],.049,black);
  pipe(chassis,[x*.89,1.17,-.94],[x*.87,1.06,-.83],.063,edge);
  for(let i=0;i<3;i++)pipe(chassis,[x,1.51,-.66+i*.28],[x+side*.04,1.51,-.66+i*.28],.041,edge,small);
 }
 plate(chassis,0,1.49,-1.39,.838,.426,.68,black);
 plate(chassis,0,1.51,-1.67,.88,.36,.56,coat);
 const snout=plate(chassis,0,1.37,-1.77,.71,.217,.34,warning);snout.rotation.x=-.19;
 for(const x of [-.248,0,.248]){
  pipe(chassis,[x,1.538,-1.923],[x,1.538,-1.948],.079,edge);
  pipe(chassis,[x,1.538,-1.950],[x,1.538,-1.972],.052,lens);
 }
 for(let i=0;i<4;i++)plate(chassis,0,1.81,-.55+i*.43,1.01-i*.041,.091,.268,edge);
 const core=pipe(chassis,[0,.57,-.56],[0,.58,-1.04],.240,coreMat);
 const coreCage=[];
 for(let i=0;i<5;i++){
  const a=i*Math.PI*2/5,x=.30*Math.cos(a),y=.58+.30*Math.sin(a);
  coreCage.push(pipe(chassis,[x,y,-.55],[x,y,-1.06],.025,edge));
 }
 const doors=[-1,1].map(s=>plate(chassis,s*.27,.73,-.84,.49,.235,.71,black));
 const legs=[];
 for(const side of [-1,1])for(const front of [-1,1]){
  const leg=new T.Group();leg.name=front<0?(side<0?'Articulation gauche':'Articulation droite'):'Appui arrière';leg.position.set(side*.78,.24,front*1.01);root.add(leg);
  plate(leg,side*.025,.005,front*.065,.422,.197,.54,edge);
  const hip=pipe(leg,[-side*.29,.97,0],[side*.155,.97,0],.219,coat);
  pipe(leg,[0,.77,0],[side*.082,.28,front*.013],.125,black);
  pipe(leg,[side*.084,.52,.15],[side*.084,.23,.102],.058,edge);
  pipe(leg,[side*.084,.87,.171],[side*.084,.51,.15],.084,warning);
  const wheel=pipe(leg,[-side*.17,.25,-.11],[side*.20,.25,-.11],.169,edge);
  const signal=pipe(leg,[side*.201,.25,-.11],[side*.229,.25,-.11],.099,lens);
  for(const dx of [-.128,0,.128])plate(leg,dx,-.083,front*.152,.094,.103,.155,black);
  legs.push({leg,front,side,hip,wheel,signal});
 }
 root.userData.animate=(clock,_phase,_visible,e,time)=>{
  const vulnerable=time<(e.cerbereOpenUntil||0),wind=e.cerbereMode==='warn',down=e.cerbereMode==='down';
  lens.emissiveIntensity=wind?2.35+Math.abs(Math.sin(clock*18))*2.25:1.6;
  tickOptic(root,clock,(e.hp??1)<=0);core.visible=vulnerable;for(const c of coreCage)c.visible=vulnerable;
  doors[0].visible=doors[1].visible=!vulnerable;
  const stride=e.phase||0,moving=Math.min(1,Math.hypot(e.motionX||0,e.motionZ||0)/2.8);
  chassis.rotation.x=(down?.10:wind?-.05:0)+Math.sin(stride*2)*.027*moving;
  chassis.position.y=down?-.12:Math.abs(Math.cos(stride))*moving*.053;
  for(const [i,p] of legs.entries()){
   const t=stride+(p.front===p.side?Math.PI:0);
   p.leg.rotation.x=-.15*Math.sin(t)*moving+(down?p.front*.17:0);
   p.leg.position.y=.225+Math.max(0,Math.sin(t))*.084*moving;
   const worn=p.front<0&&(e.cerbereLeg?.[p.side<0?0:1]||0)>=1800;
   p.signal.visible=!worn;p.wheel.rotation.y=down&&worn?p.side*.17:0;
  }
 };
 return root;
}
