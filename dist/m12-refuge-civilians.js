const URL_MODEL='./assets/m12-resonance/civils-aegis.glb';
const height=16;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
export const REFUGEE_PLAN=Object.freeze([
 {id:'M12_NEVE',name:'Neve · rescapée',home:[.90,-45.48],ward:[2.13,-46.36],escape:[[-.87,-46.35],[-2.00,-46.25],[-3.40,-46.25]],crouch:.78},
 {id:'M12_MILO',name:'Milo · rescapé',home:[3.15,-47.08],ward:[3.53,-47.63],escape:[[1.50,-46.96],[-.35,-46.75],[-2.20,-46.74],[-3.94,-46.74]],crouch:.93},
 {id:'M12_SANA',name:'Sana · secouriste',home:[5.54,-46.08],ward:[5.19,-46.98],escape:[[3.48,-46.81],[1.68,-46.49],[-.83,-46.52],[-2.23,-47.08],[-3.62,-47.16]],crouch:.58}
].map(o=>Object.freeze(o)));

function along(points,value){
 const lengths=points.slice(1).map((b,i)=>Math.hypot(b[0]-points[i][0],b[1]-points[i][1]));
 const total=lengths.reduce((a,b)=>a+b,0);let distance=total*clamp(value);
 for(let i=0;i<lengths.length;i++){
  const a=points[i],b=points[i+1],len=lengths[i];
  if(distance<=len||i===lengths.length-1){
   const f=Math.min(1,distance/Math.max(.001,len));return {x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f,yaw:Math.atan2(b[0]-a[0],b[1]-a[1]),distance:total*clamp(value)};
  }
  distance-=len;
 }
}
export function refugeePose(index,mode,seconds,reduced=false){
 const r=REFUGEE_PLAN[index],delay=index*.46,t=Math.max(0,seconds-delay);
 if(mode==='sync'){
  const f=ease(t/1.65),p=along([r.home,r.ward],f),toward=Math.atan2(5-p.x,-43.1-p.z);
  return {...p,y:height,yaw:f>.96?toward:p.yaw,walk:f>0&&f<1?1:0,crouch:ease((t-1.42)/.88)*r.crouch,gesture:.21+ease(t/1.2)*.34};
 }
 if(mode==='assault'||mode==='memory'||mode==='evac'){
  const f=mode==='assault'?ease((t-1.30)/6):1,p=along([r.ward,...r.escape],f),walking=f>0&&f<1;
  return {...p,y:height,walk:walking?1:0,crouch:walking?.22:f===0?r.crouch:.40,gesture:(walking?.42:.20)+(reduced?0:.10*Math.sin(t*1.5))};
 }
 return {x:r.home[0],y:height,z:r.home[1],yaw:.25+index*.47,walk:0,distance:0,crouch:0,gesture:.12};
}
export function createRefugeCivilians(T,parent){
 const root=new T.Group();root.name='N12 / Groupe civil du triage';root.visible=false;parent.add(root);
 let rigs=[],disposed=false,model=null,visibleCount=0;
 const roles=['Pelvis','Chest','Head','UpperL','UpperR','ElbowL','ElbowR','ThighL','ThighR','KneeL','KneeR','FootL','FootR'];
 const disposeModel=scene=>{
  const g=new Set(),m=new Set();
  scene?.traverse(o=>{if(o.isMesh){g.add(o.geometry);m.add(o.material);}});for(const x of g)x.dispose();for(const x of m)x.dispose();
 };
 const ready=import('./vendor/s19-gltf-loader.js').then(({GLTFLoader})=>new GLTFLoader().loadAsync(new URL(URL_MODEL,import.meta.url).href))
 .then(g=>{
  if(disposed){disposeModel(g.scene);return;}
  model=g.scene;root.add(model);
  rigs=REFUGEE_PLAN.map(row=>{
   const body=model.getObjectByName(row.id);
   if(!body)throw Error('M12 modèle absent : '+row.id);
   const bone=Object.fromEntries(roles.map(key=>[key,body.getObjectByName(row.id+'_'+key)]));
   if(Object.values(bone).some(o=>!o))throw Error('M12 pivots absents : '+row.id);
   body.name=row.name;body.userData.shadowActor={scale:.80};return {body,bone,shape:bone.Pelvis.position.y};
  });
 }).catch(e=>console.warn('M12 / groupe civil',e));
 function update({mode='off',stage,age=0,now=0,reduced=false}={}){
  root.visible=['resonance','assaut','relais','extraction','evacuation'].includes(stage);
  visibleCount=root.visible?rigs.length:0;if(!root.visible)return;
  for(let i=0;i<rigs.length;i++){
   const {body,bone:b,shape}=rigs[i];
   const p=refugeePose(i,mode==='off'&&['relais','extraction','evacuation'].includes(stage)?'evac':mode,age,reduced);
   const breath=reduced?0:Math.sin(now*2.08+i*1.84),s=p.distance*6.6+i*.21;
   const movement=p.walk*(reduced?.65:1),flex=.71*p.crouch;
   body.position.set(p.x,p.y,p.z);body.rotation.y=p.yaw;
   b.Pelvis.position.y=shape-.79*(1-Math.cos(flex))+.014*movement*Math.abs(Math.sin(s*2));
   b.Chest.rotation.x=.21*p.crouch+.09*movement+breath*.017;b.Chest.rotation.z=.025*movement*Math.sin(s);
   b.Head.rotation.x=-.14*p.crouch+.05*breath;b.Head.rotation.y=.055*breath+i*.11;
   for(const [side,key] of [[-1,'L'],[1,'R']]){
    const stride=.28*movement*Math.sin(s)*side;
    b['Thigh'+key].rotation.x=-flex+stride;
    b['Knee'+key].rotation.x=2*flex+Math.max(0,-stride)*.52;
    b['Foot'+key].rotation.x=-flex-.48*stride;
    b['Upper'+key].rotation.x=-stride*.54-.16*p.gesture;
    b['Upper'+key].rotation.z=side*.09*(1-p.crouch);
    b['Elbow'+key].rotation.x=-.24-.48*p.gesture;
   }
   if(i===2){b.UpperR.rotation.x=-.08-.12*movement*Math.cos(s);b.ElbowR.rotation.x=-.08;}
  }
 }
 return{ready,update,stats:()=>({loaded:rigs.length,visible:visibleCount}),dispose(){disposed=true;disposeModel(model);root.removeFromParent();}};
}
