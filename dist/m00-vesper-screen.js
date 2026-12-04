import {DOTO_CANVAS} from './doto-canvas.js';
import {VESPER_AVENUE as V} from './m00-vesper-plan.js';
const header='LA CONTINUITÉ DE L’HUMANITÉ';
const tail='SUSPENSION TEMPORAIRE DE SON AUTORITÉ DÉCISIONNELLE';
export function createVesperScreens(T,root){
 const records=[];
 const frame=new T.MeshStandardMaterial({color:0x435361,roughness:.43,metalness:.71});
 const steel=new T.MeshStandardMaterial({color:0x7d8b8d,roughness:.46,metalness:.67});
 const owned=new Set();
 const box=(g,x,y,z,w,h,d,m)=>{const a=new T.BoxGeometry(w,h,d);owned.add(a);const o=new T.Mesh(a,m);o.position.set(x,y,z);g.add(o);return o;};
 for(const s of V.screens){
  const g=new T.Group();g.name='Vesper / affichage public '+s.id;g.position.set(s.x,s.y,s.z);g.rotation.y=s.yaw;root.add(g);
  box(g,0,0,-.22,s.w+.44,s.h+.41,.26,frame);
  for(const x of [-1,1])box(g,x*s.w*.516,.018,-.024,.12,s.h+.36,.235,steel);
  for(const y of [-1,1])box(g,0,y*s.h*.52,-.028,s.w+.32,.106,.183,steel);
  for(const x of [-s.w*.29,s.w*.29]){
   box(g,x,0,-.5,.18,s.h*.91,.38,frame);
   box(g,x,-s.h*.402,-.76,.27,.25,.49,steel);
  }
  const stem=s.id==='avenue'?s.w*.36:s.w*.45;
  box(g,stem,-s.y*.51,-.82,s.id==='avenue'?.31:.21,s.y-.21,.36,frame);
  box(g,stem,-s.y+.20,-.82,.82,.39,.66,steel);
  box(g,stem,-s.h*.15,-.77,1.58,.24,.34,steel);
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=352;
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const surface=new T.MeshBasicMaterial({map:texture,toneMapped:false,side:T.DoubleSide});
  const geo=new T.PlaneGeometry(s.w,s.h);owned.add(geo);const p=new T.Mesh(geo,surface);p.position.z=.051;g.add(p);
  records.push({s,g,surface,texture,canvas,key:''});
 }
 function textFit(ctx,label,px,x,y,width){ctx.font='800 '+px+'px '+DOTO_CANVAS;ctx.fillText(label,x,y,width);}
 function draw(r,index,f,t){
  const c=r.canvas.getContext('2d'),msg=f.message,loss=index>=2||f.worldCut>.16;
  c.fillStyle=msg?'#180d1e':loss?'#11171d':'#0e2930';c.fillRect(0,0,768,352);
  for(let i=0;i<352;i+=8){c.fillStyle=i%16===0?'#58657326':'#b0e8ed12';c.fillRect(0,i,768,1);}
  c.strokeStyle=msg?'#ff3e86':'#94e8dc';c.lineWidth=2;c.strokeRect(21,19,726,313);
  c.fillStyle=c.strokeStyle;c.fillRect(37,34,32,5);c.fillRect(694,34,36,5);
  if(msg){
   c.fillStyle='#ff5a9e';textFit(c,'ORDRE / DIFFUSION MONDIALE',34,48,93,676);
   c.fillStyle='#ffe2f0';textFit(c,header,34,48,158,675);
   textFit(c,'EXIGE LA',31,48,202,675);textFit(c,tail,28,48,252,673);
   c.fillStyle='#fa92be';textFit(c,'VESPER     •     DERNIER MESSAGE',24,48,300,676);
  }else if(loss){
   c.fillStyle='#ecc4bc';textFit(c,'DIFFUSION EN ATTENTE',45,47,146,682);
   c.fillStyle='#b98179';textFit(c,'CANAL MUNICIPAL / SIGNAL INSTABLE',24,47,248,682);
   c.fillRect(46,195,169+Math.round(f.worldCut*170),3);
  }else{
   c.fillStyle='#75e6d2';textFit(c,'RÉSEAU CIVIL / VESPER',31,48,96,650);
   c.fillStyle='#e3f7ed';textFit(c,r.s.id==='hopital'?'ACCUEIL MÉDICAL':'GARE CENTRALE',53,46,177,679);
   c.fillStyle='#97ddcf';textFit(c,r.s.id==='hopital'?'ACCUEIL • SOINS • SERVICES':'QUAIS • CORRESPONDANCES • ACCÈS PUBLIC',28,49,278,677);
  }
  r.texture.needsUpdate=true;
 }
 function update(index,frame,t){
  for(const r of records){
   const key=String(index)+'/'+String(frame.message)+'/'+(index===2?Math.floor(frame.worldCut*6):0);
   if(r.key!==key){r.key=key;draw(r,index,frame,t);}
  }
 }
 return{update,count:records.length,dispose(){for(const r of records){r.g.removeFromParent();r.texture.dispose();r.surface.dispose();}frame.dispose();steel.dispose();for(const g of owned)g.dispose();}};
}
