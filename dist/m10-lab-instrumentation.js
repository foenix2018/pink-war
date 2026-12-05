import {DOTO_CANVAS,refreshDoto} from './doto-canvas.js';
import {Assembly,bevelBox,limb,matrix} from './geo.js';

export const HELIX_LAB_INSTRUMENTS=Object.freeze([
 {id:'B01',label:'PRÉLÈVEMENT',mode:'BOUCLE STABLE',z:-76,accent:'#a6e2d0',cap:2.50,sample:[.13,.22,.52,.73,.60,.55,.57,.60,.59]},
 {id:'B02',label:'FILTRATION',mode:'PRESSION DIFF.',z:-72,accent:'#e9b5b4',cap:2.71,sample:[.71,.69,.66,.55,.38,.32,.28,.27,.25]},
 {id:'B03',label:'CULTURE',mode:'CYCLE FERMÉ',z:-68,accent:'#e8c699',cap:2.31,sample:[.28,.27,.51,.53,.74,.72,.74,.77,.76]}
].map(row=>Object.freeze({...row,sample:Object.freeze(row.sample)})));

// Start each lift at the authored short return hose, and
// join the overhead collector behind the shared line of existing vessels.
export const HELIX_LAB_MANIFOLD=Object.freeze({x:-26.95,y:15.237,zNear:-66.47,zFar:-77.46});
export function helixLabConnections(){
 return HELIX_LAB_INSTRUMENTS.map(({id,z,cap})=>({
  id,z,tap:[-26.75,13.17,z-1.05],
  elbows:[[-26.90,13.24,z-1.05],[-26.95,13.43,z-1.05],[-26.95,14.1+cap*.02,z-1.05]],
  outlet:[HELIX_LAB_MANIFOLD.x,HELIX_LAB_MANIFOLD.y,z-1.05]
 }));
}
function paintInstrument(ctx,w,h,station){
 const {id,label,mode,accent,sample}=station;
 ctx.fillStyle='#0c191d';ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#1d3236';ctx.fillRect(9,8,w-18,47);
 ctx.fillStyle=accent;ctx.fillRect(10,9,6,45);
 ctx.font='800 22px '+DOTO_CANVAS;ctx.fillText(id+'  '+label,24,39);
 const x=20,y=70,l=w-40,b=64;
 ctx.strokeStyle='#294149';ctx.lineWidth=1;
 ctx.beginPath();
 for(let i=0;i<5;i++){const u=x+i*l/4;ctx.moveTo(u,y);ctx.lineTo(u,y+b);}
 for(let i=0;i<4;i++){const v=y+i*b/3;ctx.moveTo(x,v);ctx.lineTo(x+l,v);}ctx.stroke();
 ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.beginPath();
 sample.forEach((value,i)=>ctx[i?'lineTo':'moveTo'](x+i*l/(sample.length-1),y+b*(1-value)));
 ctx.stroke();
 ctx.fillStyle='#182a2d';ctx.fillRect(10,144,w-20,25);
 ctx.fillStyle='#cbd5d3';ctx.font='750 13px '+DOTO_CANVAS;ctx.fillText(mode,20,161);
 ctx.fillStyle=accent;ctx.fillRect(w-27,153,7,7);
}
function defaultCanvas(w,h){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas;}

export function createHelixLabInstrumentation(T,parent,{low=false,makeCanvas=defaultCanvas}={}){
 const group=new T.Group();group.name='HELIX / circuit fermé des cuves biotiques';parent.add(group);
 const frames=new Assembly(),ribs=low?6:9;
 const steel=new T.MeshStandardMaterial({color:0x798c8c,roughness:.57,metalness:.67});
 const polymer=new T.MeshStandardMaterial({color:0x27343a,roughness:.79,metalness:.28});
 const ceramic=new T.MeshStandardMaterial({color:0x727d7b,roughness:.54,metalness:.17});
 const put=(g,m,pos=null,yaw=0)=>{frames.add(g,m,pos?matrix(pos,[0,yaw,0]):null,false);g.dispose();};
 const box=(m,s,pos,r=.014)=>put(bevelBox(...s,r,1),m,pos);
 const tube=(m,a,b,r)=>put(limb(a,b,r,r,ribs),m);
 const head=HELIX_LAB_MANIFOLD;
 const display=new T.BufferGeometry(),verts=[],uv=[],faces=[];
 const tileH=176,tileW=320,canvas=makeCanvas(tileW,tileH*HELIX_LAB_INSTRUMENTS.length),ctx=canvas.getContext('2d');
 function paintAtlas(){
  for(const [i,p] of HELIX_LAB_INSTRUMENTS.entries()){
   ctx.save();ctx.translate(0,tileH*i);paintInstrument(ctx,tileW,tileH,p);ctx.restore();
  }
 }
 paintAtlas();
 for(const [i,p] of HELIX_LAB_INSTRUMENTS.entries()){
  const screenZ=p.z+.92,faceX=-24.59,centreY=13.36,width=.70,height=.335;
  box(steel,[.24,.055,.59],[-24.76,13.17,screenZ],.020);
  box(polymer,[.105,.18,.40],[-24.745,13.25,screenZ],.024);
  box(ceramic,[.127,height+.065,width+.065],[faceX-.070,centreY,screenZ],.028);
  box(polymer,[.034,height+.018,width+.022],[faceX-.011,centreY,screenZ],.020);
  const x=faceX+.017,z0=screenZ-width/2,z1=screenZ+width/2,y0=centreY-height/2,y1=centreY+height/2;
  verts.push(x,y0,z1,x,y0,z0,x,y1,z0,x,y1,z1);
  const t=1-(i*tileH+2)/canvas.height,b=1-((i+1)*tileH-2)/canvas.height,off=4*i;
  uv.push(.004,b,.996,b,.996,t,.004,t);faces.push(off,off+1,off+2,off,off+2,off+3);
 }
 tube(polymer,[head.x,head.y,head.zFar],[head.x,head.y,head.zNear],.052);
 for(const {tap,elbows,outlet} of helixLabConnections()){
  const points=[tap,...elbows,outlet];
  for(let i=1;i<points.length;i++)tube(i<3?polymer:steel,points[i-1],points[i],.032);
  const [x,y,z]=outlet;
  tube(steel,[x,y,z-.11],[x,y,z+.11],.073);
  tube(ceramic,[x,y-.125,z],[x,y-.012,z],.057);
  tube(steel,[x,y+.01,z],[x,y+.862,z],.020);
  box(polymer,[.20,.046,.16],[x,y+.863,z],.011);
 }
 tube(steel,[head.x,head.y,head.zNear-.10],[head.x,head.y,head.zNear+.006],.070);
 tube(steel,[head.x,head.y,head.zFar-.006],[head.x,head.y,head.zFar+.105],.070);
 const meshes=frames.build(group);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 let disposed=false;
 void refreshDoto(()=>{if(!disposed){paintAtlas();texture.needsUpdate=true;}});
 texture.minFilter=T.LinearFilter;texture.magFilter=T.LinearFilter;texture.generateMipmaps=false;
 display.setAttribute('position',new T.Float32BufferAttribute(verts,3));display.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 display.setIndex(faces);display.computeVertexNormals();
 const ui=new T.MeshBasicMaterial({map:texture,toneMapped:false});
 const readouts=new T.Mesh(display,ui);readouts.name='HELIX / relevés prélèvement, filtration, culture';group.add(readouts);
 return {stats:()=>({instruments:HELIX_LAB_INSTRUMENTS.length,hoses:helixLabConnections().length,
   triangles:[...meshes,readouts].reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0)}),
  dispose(){disposed=true;group.removeFromParent();for(const m of [...meshes,readouts])m.geometry.dispose();for(const m of [steel,polymer,ceramic,ui])m.dispose();texture.dispose();}};
}
