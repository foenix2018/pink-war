import {Assembly,matrix,limb,bevelBox} from './geo.js';
import {FREIGHT_GANTRY as G} from './m03bis-coherence.js';

// Static handling fit-out; the four moving train cars, hoist and ambulance
// remain the original functional assets with their original collision hulls.
export function createM03bisFreight(T,parent,{low=false}={}){
 const root=new T.Group();root.name='M03bis / Gare de fret · aiguillage et desserte';parent.add(root);
 const M={
  steel:new T.MeshStandardMaterial({color:0x788591,metalness:.65,roughness:.48}),
  dark:new T.MeshStandardMaterial({color:0x212932,metalness:.34,roughness:.76}),
  ochre:new T.MeshStandardMaterial({color:0x9a7043,metalness:.34,roughness:.72}),
  lens:new T.MeshBasicMaterial({color:0xe9a367,toneMapped:false})
 };
 let pieces=0,triangles=0,draws=0;
 function block(name,fn){
  const section=new T.Group();section.name=name;root.add(section);
  const a=new Assembly();
  function piece(m,dim,p,edge=0){
   const g=edge?bevelBox(...dim,edge,1):new T.BoxGeometry(...dim);
   a.add(g,M[m],matrix(p),false);g.dispose();pieces++;
  }
  function rod(m,a0,b0,r=.025,r1=r){
   const g=limb(a0,b0,r,r1,low?5:8);a.add(g,M[m],null,false);g.dispose();pieces++;
  }
  fn(piece,rod);
  for(const node of a.build(section)){
   node.geometry.computeBoundingSphere();node.receiveShadow=true;
   triangles+=node.geometry.getAttribute('position').count/3;draws++;
  }
  for(const {geometry} of a.items)geometry.dispose();
 }
 block('Aiguillage / voie nord',(b,r)=>{
  const z=-98.25;
  for(const x of [83,84.6,86.2,87.8,89.4,91,92.6,94.2,95.8])b('dark',[.21,.09,1.18],[x,.048,z]);
  r('steel',[82.8,.12,z-.41],[95.96,.12,z-.41],.035);
  r('steel',[82.8,.12,z+.39],[89.4,.12,z+.39],.035);
  r('steel',[89.4,.12,z+.39],[95.96,.12,z+.49],.035);
  r('steel',[88.3,.12,z-.29],[95.96,.12,z-.03],.031,.020);
  b('dark',[1.21,.10,.46],[92.3,.103,-99.10]);
  b('ochre',[.83,.29,.39],[92.12,.279,-99.10],.024);
  b('steel',[.34,.20,.31],[92.69,.251,-99.10],.021);
  r('steel',[92.69,.23,-98.92],[92.69,.17,z+.41],.034);
  r('dark',[91.4,.12,-99.10],[83.4,.12,-99.10],.029);
  for(const x of [84,86.2,88.4,90.6])b('steel',[.068,.06,.22],[x,.10,-99.1]);
 });
 block('Desserte / paroi est',(b,r)=>{
  for(const z of [-90.9,-88.3,-85.7]){
   b('steel',[.17,1.13,1.33],[96.52,1.12,z]);
   b('ochre',[.16,.77,.94],[96.40,1.19,z],.024);
   b('dark',[.048,.59,.79],[96.302,1.16,z]);
   b('steel',[.048,.072,.69],[96.27,.91,z]);
   for(const v of [-1,1]){
    r('steel',[96.24,1.03,z+v*.28],[96.24,1.31,z+v*.28],.022);
    b('lens',[.011,.036,.13],[96.265,1.39,z+v*.19]);
   }
   r('dark',[96.41,.03,z],[96.41,.81,z],.045);
  }
  r('steel',[96.44,.071,-93.75],[96.44,.071,-84.62],.046);
  for(const z of [-93.2,-91.3,-89.4,-87.5,-85.6])b('dark',[.18,.06,.075],[96.44,.063,z]);
 });
 block('Portique / chemin de câbles',(b,r)=>{
  const z=G.z+.83,y=G.height+.46;
  r('dark',[G.x1+.6,y,z],[G.x2-.6,y,z],.035);
  r('steel',[G.x1+.6,y+.16,z],[G.x2-.6,y+.16,z],.023);
  for(let i=1;i<10;i++){
   const x=G.x1+(G.x2-G.x1)*i/10;
   b('steel',[.055,.33,.15],[x,y+.07,z]);
   if(i%3!==0)continue;
   b('dark',[.61,.39,.27],[x,y+.03,z+.07],.045);
   b('ochre',[.5,.28,.053],[x,y+.03,z+.222]);
   b('lens',[.2,.043,.018],[x,y+.04,z+.264]);
  }
 });
 return {root,stats:()=>({pieces,triangles,draws,groups:3}),dispose(){
  root.removeFromParent();root.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
  for(const m of Object.values(M))m.dispose();
 }};
}
