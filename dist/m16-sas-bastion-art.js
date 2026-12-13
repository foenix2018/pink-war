import {bastionModules} from './m16-sas-bastion-plan.js';

export function dressSasBastion(T,g,{box,mesh,beam,light,inst,mats,compact=false}){
 const {x,y,z}=g,modules=bastionModules(g);
 // Full-depth side volumes carry a raised gallery. World collision boxes come
 // from the very same plan, not from an inferred silhouette.
 for(const p of modules){
  const front=p.z+p.d*.5;
  box(p.x,p.y+p.h*.5,p.z,p.w,p.h,p.d,'entryConcrete');
  box(p.x,p.y+p.h-.09,p.z,p.w+.13,.18,p.d+.13,'dark');
  if(p.overhead){for(let i=1;i<Math.floor(p.w/2.5);i++){const xx=p.x-p.w*.5+i*2.5;box(xx,p.y+p.h*.47,front+.013,.037,p.h*.88,.028,'dark');}continue;}
  const side=Math.sign(p.x-x);
  for(const yy of [y+.58,y+3.08,y+5.33])box(p.x,yy,front+.011,p.w-.055,.035,.026,'dark');
  for(const a of [-1,0,1]){
   const u=p.x+a*p.w*.32;
   box(u,y+4.23,front+.018,.035,3.54,.034,'dark');
   box(u,y+2.35,front+.016,.034,1.92,.025,'dark');
  }
  const rackX=p.x+side*.96;
  box(rackX,y+4.23,front+.057,1.70,1.10,.125,'dark');
  box(rackX,y+4.23,front+.133,1.44,.89,.052,'steel');
  for(let i=0;i<(compact?5:8);i++)box(rackX,y+3.86+i*(compact?.177:.103),front+.169,1.35,.043,.039,'dark');
  const wireX=p.x+side*2.12;
  beam([wireX,y+.37,front+.17],[wireX,y+6.12,front+.17],.073,'dark');
  for(const yy of [1.12,2.77,4.52,5.83])box(wireX,y+yy,front+.107,.175,.094,.22,'steel');
  // One shell-mounted projector per bay, with body, lens and electrical feed.
  const sourceX=x+side*5.31;
  box(sourceX,y+5.27,front+.096,.26,.41,.22,'dark');
  beam([sourceX,y+5.20,front+.094],[sourceX,y+5.04,front+.55],.089,'steel');
  box(sourceX,y+5.01,front+.57,.84,.22,.33,'dark');
  box(sourceX,y+4.895,front+.64,.66,.041,.18,side<0?'blue':'warm');
  beam([wireX,y+5.83,front+.17],[sourceX,y+5.31,front+.16],.042,'dark');
  light(sourceX,y+4.78,front+.73,side<0?0xc0d7ed:0xffba87,side<0?225:176,15);
  for(let i=0;i<(compact?4:8);i++){
   const d=(i/(compact?3:7)-.5)*p.w*.91;
   const length=.28+(Math.sin(i*2.42+side)*.5+.5)*1.76;
   beam([p.x+d,y+p.h-2.42,front+.062],[p.x+d+.115,y+p.h-2.42-length,front+.085],.022,'rust');
   for(let j=0;j<3;j++)inst('leaf',(i+j)%3?'leaf':'leaf2',p.x+d+Math.sin(j*2.33+i)*.16,y+p.h-2.44-length*(j+.22)/3,front+.098,.18,.15,.10,i*.44,j*.66,0);
  }
 }
 // Upper narrow glazing with jambs, not an illuminated full-wall panel.
 const roof=modules.at(-1),front=roof.z+roof.d*.5;
 for(let i=0;i<(compact?3:4);i++){
  const u=roof.x+(i-(compact?1:1.5))*1.76;
  box(u,roof.y+.82,front+.016,1.28,.61,.077,'dark');
  box(u,roof.y+.82,front+.062,1.14,.42,.032,'glass');
  box(u,roof.y+.82,front+.086,.052,.44,.037,'dark');
  box(u,roof.y+.53,front+.111,1.31,.064,.148,'steel');
 }
 // Grated drains are outside the central walking line. Nothing overlaps the doors.
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const u=x+side*3.94, zz=z+4.15+i*3.7;
  box(u,y+.041,zz,.42,.018,1.92,'dark');
  for(let j=0;j<(compact?5:8);j++)box(u,y+.053,zz+(j-(compact?2:3.5))*(compact?.31:.21),.36,.018,.036,'steel');
 }
 return {modules:modules.length,upperLevel:roof.id,drains:6};
}

export const sasGlintSources=g=>[
 {x:g.x-.88,y:g.y+.96,z:g.z+.30,c:0xe74677,w:.82},
 {x:g.x+.88,y:g.y+.96,z:g.z+.30,c:0xed557f,w:.82},
 {x:g.x-3.59,y:g.y+2.935,z:g.z+3.369,c:0xe2a971,w:.64},
 {x:g.x+3.59,y:g.y+2.935,z:g.z+3.369,c:0xe5b78c,w:.65},
 {x:g.x-5.31,y:g.y+4.895,z:g.z+3.91,c:0x9dbddd,w:1.05},
 {x:g.x+5.31,y:g.y+4.895,z:g.z+3.71,c:0xeeb18c,w:1.08},
];
export function glintPoint(eye,l,waterY){
 const above=eye.y-waterY,h=l.y-waterY;if(above<=.08||h<=.06)return null;
 const t=above/(above+h);
 return {x:eye.x+(l.x-eye.x)*t,z:eye.z+(l.z-eye.z)*t,t};
}
export function attachSasGlints(T,root,g,{compact=false}={}){
 const canvas=document.createElement('canvas');canvas.width=96;canvas.height=192;
 const c=canvas.getContext('2d');
 for(let i=0;i<28;i++){
  const y=8+i*6.6,d=.30+Math.sin(i*2.04)*.108,yy=(y-96)/96;
  const x=48+Math.sin(i*1.73)*5,w=15+11*Math.cos(i*.79)**2;
  c.save();c.translate(x,y);c.scale(w,4.4);
  const a=c.createRadialGradient(0,0,0,0,0,1);a.addColorStop(0,'rgba(255,255,255,'+Math.max(0,d*(1-yy*yy)) +')');a.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=a;c.fillRect(-1,-1,2,2);c.restore();
 }
 const tex=new T.CanvasTexture(canvas),geo=new T.PlaneGeometry(1,1);
 const mat=new T.MeshBasicMaterial({map:tex,color:0xffffff,transparent:true,opacity:.83,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,toneMapped:false});
 const src=sasGlintSources(g).slice(0,compact?4:6),mesh=new T.InstancedMesh(geo,mat,src.length);
 mesh.name='Sas / lueurs du parvis';mesh.frustumCulled=false;mesh.renderOrder=10;root.add(mesh);
 const eye=new T.Vector3(),tmp=new T.Object3D(),color=new T.Color(),waterY=g.y+.074;
 tmp.rotation.x=-Math.PI*.5;let shown=0;
 return {update(cam,opened){
  if(!cam){mesh.visible=false;shown=0;return;}
  cam.getWorldPosition(eye);mesh.visible=Math.abs(eye.x-g.x)<23&&eye.z>g.z+.6&&eye.z<g.z+42;shown=0;
  if(!mesh.visible)return;
  src.forEach((s,i)=>{
   const p=glintPoint(eye,s,waterY);
   const live=p&&!(opened&&i<2)&&Math.abs(p.x-g.x)<6.6&&p.z>=g.z+1.53&&p.z<g.z+20.0;
   if(live){shown++;tmp.position.set(p.x,waterY,p.z);tmp.scale.set(s.w,1.26+s.w*1.13,1);}
   else{tmp.position.set(0,-100,0);tmp.scale.set(0,0,0);}
   tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);mesh.setColorAt(i,color.setHex(s.c));
  });
  mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 },stats:()=>({budget:src.length,shown}),dispose(){root.remove(mesh);geo.dispose();mat.dispose();tex.dispose();}};
}
