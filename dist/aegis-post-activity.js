// The anchors are in each actor's +Z-forward local space, in metres.
// Both sequences leave the root and legs to the original grounded idle.
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const envelope=(t,a,b,c,d)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)));
export function postActivityCue(role,time,{front=false,reduced=false}={}){
 const mara=role==='briefing',period=mara?12:9;
 const t=reduced?(mara?2:4):((time%period)+period)%period;
 const mark=mara?envelope(t,1.3,1.8,3.3,3.9):envelope(t,2.4,2.8,5.2,5.9);
 const gesture=mara?envelope(t,4.4,5.2,6.8,7.7):envelope(t,6.2,6.7,7.4,8.0);
 const review=1-Math.max(mara?gesture:0,front?(mara?.84:.40):0);
 const tap=reduced?0:mark*(.5+.5*Math.cos(t*(mara?12:10)));
 return {phase:mark>.45?(mara?'annoter':'contrôler'):gesture>.45?(mara?'expliquer':'inspecter'):(mara?'relire':'lire'),
  tilt:.21*review+(mara?.07:.14)*mark,tap,
  left:[.176,mara?1.103:1.168+.075*gesture,.28],
  right:[-.241+.172*mark+(mara?-.081:.039)*gesture,(mara?1.018:1.087)+.124*mark+(mara?.176:.138)*gesture-.026*tap,
    .21+.097*mark+(mara?.123:.081)*gesture],
  prop:[.061,mara?1.149:1.211+.075*gesture,.305],propPitch:-1.84+(mara?.13:.24)*gesture,
  signal:mark>.47};
}

function disposeProp(g){
 g.removeFromParent();g.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
}
function equipment(T,role){
 const group=new T.Group(),mara=role==='briefing';
 group.name=mara?'AEGIS / dossier de briefing':'AEGIS / lecteur de stock';
 const add=(name,geo,color,x,y,z,emissive=0)=>{
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.72,emissive}));
  mesh.name=name;mesh.position.set(x,y,z);group.add(mesh);return mesh;
 };
 const slab=(name,color,x,y,z,w,h,d)=>add(name,new T.BoxGeometry(w,h,d),color,x,y,z);
 const w=mara?.225:.213,h=mara?.154:.133, corner=.013,x=w/2,y=h/2;
 const outline=new T.Shape();
 outline.moveTo(-x+corner,-y);outline.lineTo(x-corner,-y);outline.lineTo(x,-y+corner);
 outline.lineTo(x,y-corner);outline.lineTo(x-corner,y);outline.lineTo(-x+corner,y);
 outline.lineTo(-x,y-corner);outline.lineTo(-x,-y+corner);outline.closePath();
 add('boîtier à coins abattus',new T.ExtrudeGeometry(outline,{steps:1,depth:.010,bevelEnabled:false}),mara?0x4b3632:0x263e43,0,0,-.013);
 let signal;
 if(mara){
  slab('fiche cartonnée',0xb7ae91,0,.001,-.0005,w*.86,h*.82,.004);
  slab('pince en acier',0x757b80,0,.067,.004,.064,.017,.007);
  for(let i=0;i<5;i++)slab(i===0?'en-tête':'ligne de compte rendu',i===0?0x7d3e2e:0x625e51,-.015,.043-i*.016,.002,i===4?.078:.132,.0025,.001);
 }else{
  slab('écran de contrôle',0x163034,-.012,.003,0,.147,.089,.003);
  for(let i=0;i<3;i++)slab('ligne de stock',i===2?0xa17b42:0x578986,-.023,.024-i*.02,.002,.107-i*.019,.004,.002);
  signal=add('voyant validation',new T.SphereGeometry(.005,8,4),0x6bbd9e,.080,.028,.004,0x1e6e52);
  slab('bouton ganté',0x7d7866,.080,-.008,.002,.017,.022,.005);
 }
 return {group,signal,dispose:()=>disposeProp(group)};
}

export function createPostActivity(T,pivot,scene,role){
 const limb=side=>['Arm','ForeArm','Hand'].map(n=>scene.getObjectByName(side+n));
 const left=limb('Left'),right=limb('Right'),head=scene.getObjectByName('Head');
 if([...left,...right,head].some(o=>!o))return null;
 const {group,signal,dispose}=equipment(T,role);pivot.add(group);
 const controlled=[...left.slice(0,2),...right.slice(0,2),head],base=controlled.map(o=>o.quaternion.clone());
 const world=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),target=new T.Vector3(),axis=new T.Vector3(),pole=new T.Vector3(),elbow=new T.Vector3(),
  from=new T.Vector3(),to=new T.Vector3(),q=new T.Quaternion(),parent=new T.Quaternion(),rot=new T.Quaternion();
 function aim(bone,child,goal){
  from.copy(child.getWorldPosition(b)).sub(bone.getWorldPosition(a)).normalize();
  to.copy(goal).sub(a).normalize();
  if(from.lengthSq()<.5||to.lengthSq()<.5)return;
  bone.getWorldQuaternion(rot);
  q.setFromUnitVectors(from,to).multiply(rot);
  bone.parent.getWorldQuaternion(parent).invert();bone.quaternion.copy(parent.multiply(q));
  bone.updateWorldMatrix(false,true);
 }
 function reach([upper,fore,hand],point,side){
  upper.getWorldPosition(a);fore.getWorldPosition(b);hand.getWorldPosition(c);
  const l1=a.distanceTo(b),l2=b.distanceTo(c);
  if(l1<.02||l2<.02)return;
  pivot.localToWorld(target.fromArray(point));axis.copy(target).sub(a);
  const d=Math.min(l1+l2-.004,Math.max(Math.abs(l1-l2)+.004,axis.length()));
  axis.normalize();target.copy(a).addScaledVector(axis,d);
  pivot.localToWorld(pole.set(.32*side,.92,.07));pole.sub(a).addScaledVector(axis,-pole.dot(axis)).normalize();
  const along=(l1*l1-l2*l2+d*d)/(2*d);
  elbow.copy(a).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-along*along)));
  aim(upper,fore,elbow);
  aim(fore,hand,target);
 }
 return {
  prepare(){controlled.forEach((bone,i)=>bone.quaternion.copy(base[i]));},
  update(t,player,reduced){
   controlled.forEach((bone,i)=>base[i].copy(bone.quaternion));
   let front=false,look=0;
   if(player){
    pivot.worldToLocal(world.set(player.x,pivot.position.y,player.z));
    front=world.z>.42&&world.z<4.2&&Math.abs(world.x)<3;
    if(front)look=Math.max(-.25,Math.min(.25,Math.atan2(world.x,world.z)))*.54;
   }
   const cue=postActivityCue(role,t,{front,reduced});
   group.position.fromArray(cue.prop);group.rotation.x=cue.propPitch;
   reach(left,cue.left,1);reach(right,cue.right,-1);
   head.rotateX(cue.tilt);head.rotateY(look);
   if(signal)signal.material.emissiveIntensity=cue.signal?1.15:.30;
   return cue.phase;
  },dispose
 };
}
