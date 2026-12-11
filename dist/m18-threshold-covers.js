import {MACHINES,groundSample} from './m18-layout.js';

export const HELIX_ENTRY_MOUNT=Object.freeze({x:-137,z:133});
export function m18ThresholdCoverPlan(){
 const a=HELIX_ENTRY_MOUNT,b=MACHINES.find(p=>p.id==='final-feature');
 const entry=groundSample(a.x,a.z),profiles=[
  {id:'entrée HELIX',x:a.x,z:a.z,base:entry+2.175,back:.362,front:.733,skin:'ceramic',wall:'steel',
   top:[[-1.59,2.29],[-1.34,2.56],[-.54,2.93],[.42,3.04],[1.37,2.62],[1.59,2.29]].map(([u,h])=>[u,entry+h])},
  {id:'accès au cœur',x:b.x,z:b.z,base:b.y+4.674,back:1.55,front:1.55,skin:'steel',wall:'dark',
   top:[[-1.89,4.78],[-1.54,5.08],[-.98,5.58],[-.30,5.79],[.23,5.71],[.55,5.36],[.81,5.50],[1.41,5.25],[1.89,4.78]].map(([u,h])=>[u,b.y+h])}
 ];
 return profiles;
}

export function renderM18ThresholdCovers(T,root,mats,{entry=true}={}){
 const meshes=[];
 for(const p of m18ThresholdCoverPlan()){
  if(!entry&&p.id==='entrée HELIX')continue;
  const {x,z,base,back,front,top}=p,a=top[0][0],b=top.at(-1)[0];
  const shape=new T.Shape([[a,base],[b,base],...top.slice().reverse()].map(pt=>new T.Vector2(...pt)));
  const g=new T.ExtrudeGeometry(shape,{depth:back+front,steps:1,bevelEnabled:false});
  g.translate(x,0,z-back);
  const aUV=g.attributes.uv;
  for(let i=0;i<aUV.count;i++)aUV.setXY(i,aUV.getX(i)/2.3,aUV.getY(i)/2.3);
  const o=new T.Mesh(g,[mats[p.wall],mats[p.skin]]);
  o.name='N18 / couverture fixe / '+p.id;o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);meshes.push(o);
 }
 return {stats:{covers:meshes.length,triangles:meshes.reduce((a,m)=>a+m.geometry.attributes.position.count/3,0)},
  dispose(){for(const o of meshes){o.removeFromParent();o.geometry.dispose();}}};
}
