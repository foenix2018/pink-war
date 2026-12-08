import {Assembly,matrix,bevelBox,limb} from './geo.js';
import {FACTORY} from './m03bis-layout.js';

// Two articulated service arms inside the existing machine envelope. The room
// retains its static collision hull; idle machinery never occupies an aisle.
export function createM03bisFactoryMotion(T,parent,{low=false}={}){
 const root=new T.Group();root.name='M03bis / reconditionnement · bras et soudure';parent.add(root);
 const steel=new T.MeshStandardMaterial({color:0x89949c,roughness:.5,metalness:.65});
 const body=new T.MeshStandardMaterial({color:0xb58030,roughness:.66,metalness:.31});
 const dark=new T.MeshStandardMaterial({color:0x292d30,roughness:.76,metalness:.44});
 const warm=new T.MeshBasicMaterial({color:0xffae59,toneMapped:false});
 const cool=new T.MeshBasicMaterial({color:0xffece0,toneMapped:false});
 function shape(parent,build){
  const a=new Assembly();
  function add(m,g,at){a.add(g,m,at?matrix(at):null,false);g.dispose();}
  const b=(m,w,h,d,x,y,z)=>add(m,bevelBox(w,h,d,.02,1),[x,y,z]);
  const r=(m,a,b,r0,r1=r0)=>add(m,limb(a,b,r0,r1,low?6:9));
  build(b,r);
  for(const node of a.build(parent))node.receiveShadow=true;
  for(const i of a.items)i.geometry.dispose();
 }
 const line=FACTORY.line,arms=[];
 for(const x of [-47.4,-35.4]){
  const pedestal=new T.Group();pedestal.position.set(x,0,line.z-.54);root.add(pedestal);
  shape(pedestal,(b,r)=>{
   b(dark,.65,.16,.51,0,.99,-.07);r(steel,[0,1.05,0],[0,1.26,0],.238);
   for(const z of [-.21,.2])for(const x of [-.27,.27])r(steel,[x,1.035,z],[x,1.1,z],.037);
  });
  const shoulder=new T.Group();shoulder.position.y=1.255;pedestal.add(shoulder);
  shape(shoulder,(b,r)=>{
   b(body,.26,.88,.29,0,.41,0);r(dark,[0,.12,-.137],[0,.70,-.137],.064,.041);
   r(steel,[-.19,.08,0],[.19,.08,0],.152);r(steel,[-.17,.82,0],[.17,.82,0],.116);
   r(steel,[.144,.2,-.12],[.144,.76,.03],.035);
  });
  const elbow=new T.Group();elbow.position.y=.82;shoulder.add(elbow);
  shape(elbow,(b,r)=>{
   b(body,.20,.63,.24,0,.27,0);r(steel,[0,.57,0],[0,.75,0],.105,.065);
   r(dark,[0,.7,0],[0,.85,0],.054,.028);
   r(steel,[0,.85,0],[0,.91,0],.019,.009);
  });
  const indicator=new T.Mesh(new T.BoxGeometry(.106,.06,.022),warm);indicator.position.set(0,1.25,-.26);pedestal.add(indicator);
  const flash=new T.Mesh(new T.IcosahedronGeometry(.065,0),cool);flash.position.y=.93;elbow.add(flash);
  arms.push({shoulder,elbow,flash,indicator});
 }
 const pose=(arm,t,active,index)=>{
  const phase=t*1.35+index*2.9;
  arm.shoulder.rotation.x=active?.48+.15*Math.sin(phase):.19;
  arm.elbow.rotation.x=active?1.67+.34*Math.sin(phase+.7):1.11;
  arm.flash.visible=active&&Math.sin(phase)>.80&&Math.sin(t*35)>.35;
  arm.indicator.visible=active;
 };
 let powered=false,stopped=false,working=false;
 return {root,update(t,eye,state={}){
  powered=!!state.powered;stopped=!!state.stopped;
  const near=!!eye&&Math.hypot(eye.x+41,eye.z-line.z)<29;
  root.visible=near;working=near&&powered&&!stopped;
  if(near)arms.forEach((arm,i)=>pose(arm,t,working,i));
 },stats:()=>({arms:arms.length,powered,stopped,working,collisionsAdded:0}),dispose(){
  root.removeFromParent();root.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
  for(const m of [steel,body,dark,warm,cool])m.dispose();
 }};
}
