import * as T from './vendor/three.core.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
export function createView(canvas,quality){
 const renderer=new WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 const camera=new T.PerspectiveCamera(73,1,.045,126);
 function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,quality==='low'?1:1.55,Math.sqrt(1900000/(innerWidth*innerHeight))));
  renderer.setSize(innerWidth,innerHeight,false);
 }
 resize();addEventListener('resize',resize);
 const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,16),ball=new T.SphereGeometry(1,16,10);
 const materials=new Map(),pal=['#5f777d','#b04922','#27373e','#817769','#34343a','#24333d'];
 function paint(index){
  if(materials.has(index))return materials.get(index);
  const c=document.createElement('canvas');c.width=c.height=256;
  const g=c.getContext('2d');g.fillStyle=pal[index];g.fillRect(0,0,256,256);
  for(let i=0;i<6200;i++){g.fillStyle=i%2?'#ffffff10':'#0002';g.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*6,1+Math.random()*2)}
  g.strokeStyle='#10141d';g.lineWidth=4;g.strokeRect(0,0,256,256);g.lineWidth=2;g.strokeStyle='#ffffff38';g.strokeRect(5,5,246,246);
  if(index===1||index===2)for(let i=0;i<9;i++){g.fillStyle='#0004';g.fillRect(11+27*i,7,9,242);g.fillStyle='#fff2';g.fillRect(20+27*i,7,3,242)}
  if(index===3){g.fillStyle='#b3946b';g.fillRect(118,0,20,256);g.fillStyle='#ded7bd';g.fillRect(153,35,74,45);g.fillStyle='#232b30';for(let i=0;i<18;i++)g.fillRect(158+i*3.5,41,1+i%3,25)}
  if(index===4)for(let i=0;i<12;i++){g.fillStyle='#151a1c';g.fillRect(0,i*21,256,4)}
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const m=new T.MeshPhongMaterial({map:tex,shininess:16,specular:0x26373e});materials.set(index,m);return m
 }
 function mat(color){if(typeof color!=='string')return paint(color);if(!materials.has(color))materials.set(color,new T.MeshBasicMaterial({color}));return materials.get(color)}
 let scene,staticParts,bulbs,train,dust,labels,objects,lights,beacon;
 const amber='#ffc577',blue='#6cf9ff',red='#ff384f';
 function part(parent,g,m,x,y,z,w,h,d){
  const o=new T.Mesh(g,mat(m));o.position.set(x,y,z);o.scale.set(w,h,d);
  if(!parent){if(!staticParts.has(o.material))staticParts.set(o.material,[]);o.updateMatrix();staticParts.get(o.material).push(o.matrix)}
  else parent.add(o);return o
 }
 function box(...a){return part(null,cube,...a)}
 function label(s,x,y,z,color,size){
  const c=document.createElement('canvas');c.width=512;c.height=100;const g=c.getContext('2d');
  g.fillStyle='#0c191f';g.fillRect(0,0,512,100);g.fillStyle=color;g.fillRect(0,95,512,5);g.font='bold 54px monospace';g.textAlign='center';g.fillText(s,256,69,485);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const o=new T.Sprite(new T.SpriteMaterial({map:tex}));o.scale.set(size,size/5,1);o.position.set(x,y,z);scene.add(o);labels.push(o);return o
 }
 function build(grid,sector,drones,items){
  if(scene){for(const o of labels){o.material.map.dispose();o.material.dispose()}scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()});dust.geometry.dispose();dust.material.dispose();for(const d of objects){d.cone.geometry.dispose();d.cone.material.dispose()}}
  scene=new T.Scene();scene.background=new T.Color(sector===0?0x344c61:0x11232a);scene.fog=new T.FogExp2(scene.background,sector===0?.033:.046);
  scene.add(new T.HemisphereLight(0xc3ebff,0x829bad,1.22));
  const key=new T.DirectionalLight(0xffdfad,1.67);key.position.set(-5,12,4);scene.add(key);
  staticParts=new Map();bulbs=[];objects=[];labels=[];train=null;lights=[];
  const h=sector===2?3.7:8;
  const halls=['QUAI   07','TRI   02','MOTEURS','ARCHIVES','SORTIE'];
  label(halls[sector],21,sector===2?2.54:4.7,1.56,amber,6);
  for(let i=0;i<5;i++){
   for(const direction of [-1,1]){
    let x=21+direction*(sector===0?2.35:16.5),z=5+i*7;
    box(1,x,.026,z,.12,.02,6.2);
    if(!sector){
     box(2,x,8.05,z,.19,5.9,.19);box(2,x-direction*.63,5.7,z,1.46,.24,.33);
     box(amber,x-direction*1.17,5.53,z,.36,.15,.3);
     bulbs.push([x,4,z,0xff9d3e]);
    }
   }
  }
  for(let j=0;j<grid.length;j++)for(let i=0;i<grid[j].length;i++){
   const k=grid[j][i],x=i*3,z=j*3,r=(i*17+j*13)%7,edge=!i||i===14||!j||j===grid.length-1;
   box(5,x,-.09,z,3,.18,3);
   if(sector!==0){box(2,x,h,z,3,.11,3);if(!(j%3)){box(4,x,h-.39,z,3,.65,.32);box(1,x,h-.78,z+.35,3,.12,.12)}}
   if(edge&&!(sector===0&&i===7)){
    box(0,x,h*.5,z,3,h,3);
    box(2,x,1,z,3.04,2,3.04);
    box(r%2?amber:blue,x,2.4,z,3.06,.05,3.06);
    if(!i||i===14)box(2,x,3,z,3.24,6,.22);
    if(sector===0){box(5,x,7+r,z,3.1,10+r*2,3.1);for(let n=0;n<r+1;n++)box(n%2?amber:0,x,9+n*1.6,z,3.18,.34,3.18)}
   }else if(k==='#'){
    if(sector===3){
     box(2,x,2.5,z,2.98,5,2.98);
     for(let q=0;q<5;q++){box(4,x,q+.13,z,3,.12,3);
      for(let d of [-1,1])for(let n=-1;n<2;n++)box(3,x+n*.91,q+.56,z+1.3*d,.82,.71,.4)}
    }else{
     let high=1+(r%3);
     for(let n=0;n<high;n++){box((r+n)%3===0?1:3,x,.92+n*1.86,z,2.99,1.82,2.99);box(2,x,.09+n*1.86,z,3,.15,3)}
    }
    box(4,x,.035,z,3.35,.07,3.35);
   }else{
    if(k==='T'){box(4,x,1.47,z,3,.42,3);box(1,x,1.31,z,3,.09,3.08);box(amber,x,1.22,z,2.9,.05,3.1);label('↓  FURTIF',x,1.78,z,2===sector?amber:blue,2.1)}
    if(k==='D'||(!(i%4)&&!(j%4))){
     const ly=sector===0?6:h-.84;box(4,x,ly,z,2.7,.26,.56);box(r%2?amber:blue,x,ly-.15,z,2.36,.06,.33);
     if(sector===0){box(2,x,ly+1.18,z,.09,2.2,.09);box(2,x,7.3,z,42,.1,.1)}
     bulbs.push([x,ly-1,z,r%2?0xff963b:0x40ddff]);
     box(r%2?amber:blue,x,.008,z,1.6,.01,.04)
    }
    if(i===7&&sector===0)for(let d of [-1,1])box(0,x+d*.98,.03,z,.11,.08,3);
   }
  }
  if(sector===0){
   train=new T.Group();scene.add(train);
   for(let n=0;n<3;n++){part(train,cube,1,0,1.75,n*5.2,2.6,2.9,5);for(let a of [-1,1]){part(train,cube,red,a,1,n*5.2+2.55,.28,.18,.06);part(train,cube,2,0,.33,n*5.2+a*1.65,2.4,.62,.65)}}
  }
  for(const [m,ms] of staticParts){let inst=new T.InstancedMesh(cube,m,ms.length);ms.forEach((v,i)=>inst.setMatrixAt(i,v));scene.add(inst)}
  for(const item of items){
   const o=item.o=new T.Group();o.position.set(item.x,0,item.z);scene.add(o);
   const c=item.k==='P'?amber:item.k==='L'?blue:'#f1e2bb';
   part(o,cube,2,0,.51,0,.82,1,.71);part(o,cube,c,0,1.03,0,.86,.06,.76);
   part(o,cube,0,0,1.24,0,.7,.39,.48);part(o,cube,c,0,1.23,0,.72,.24,.51);
   item.mark=label(({A:'01',B:'02',P:'DOSSIER',X:'SAS',L:'LUMIÈRE'})[item.k],item.x,1.9,item.z,c,1.55)
  }
  for(let n=0;n<3;n++){let l=new T.PointLight(0xff9842,40,11,1.6);lights.push(l);scene.add(l)}
  beacon=new T.PointLight(0xffc573,12,4);scene.add(beacon);
  for(const d of drones){
   const o=d.o=new T.Group();scene.add(o);objects.push(d);
   part(o,ball,2,0,0,0,.55,.3,.49);part(o,ball,red,0,0,.39,.21,.17,.16);
   for(let a of [-1,1]){
    part(o,cube,4,a*.54,.06,0,.45,.18,.22);part(o,tube,2,a*.8,.02,0,.38,.28,.38);part(o,tube,red,a*.8,-.12,0,.34,.05,.34)}
   const geom=new T.BufferGeometry(),verts=[];
   for(let i=0;i<22;i++)verts.push(0,0,0,0,0,0,0,0,0);
   geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));
   d.cone=new T.Mesh(geom,new T.MeshBasicMaterial({color:0xff3547,transparent:true,opacity:.235,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));d.cone.frustumCulled=false;scene.add(d.cone)
  }
  const geo=new T.BufferGeometry(),arr=[];
  for(let i=0;i<1650;i++){const x=Math.random()*45,y=Math.random()*10,z=Math.random()*45;arr.push(x,y,z,x+.018,y+(sector?.018:.33),z)}
  geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));
  dust=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xb8e6ff,transparent:true,opacity:sector?.34:.53}));scene.add(dust);
 }
 function draw(p,t,off,drones,items,ray,trainZ){
  camera.position.set(p.x,p.height,p.z);camera.rotation.set(p.pitch,-p.yaw,0,'YXZ');
  if(train)train.position.set(21,0,trainZ);
  dust.position.y=train?-(t*7%3):.45*Math.sin(t*.4);
  bulbs.sort((a,b)=>Math.hypot(a[0]-p.x,a[2]-p.z)-Math.hypot(b[0]-p.x,b[2]-p.z));
  lights.forEach((l,i)=>{const a=bulbs[i];l.visible=!!a&&!off;if(a){l.position.set(a[0],a[1],a[2]);l.color.setHex(a[3])}});
  scene.children[0].intensity=off?.39:1.22;scene.children[1].intensity=off?.55:1.67;
  beacon.position.set(p.x,p.height+.45,p.z);beacon.intensity=off?3:9;
  for(const item of items){
   item.o.visible=item.mark.visible=!item.used;
   if(item.used)continue;
   const now=item.k==='ABX'.split('').find(k=>items.some(j=>j.k===k&&!j.used));
   item.mark.position.y=1.9+(now?.09*Math.sin(t*3):0);
   item.o.children[1].material=mat(now?amber:item.k==='L'?blue:'#85959e');
  }
  for(const d of drones){
   d.o.position.set(d.x,1.84+.12*Math.sin(t*3),d.z);d.o.rotation.y=d.angle;d.cone.visible=d.o.visible=!d.down;
   const a=d.cone.geometry.attributes.position;
   for(let j=0;j<22;j++){a.setXYZ(j*3,d.x,d.o.position.y,d.z);for(let n=0;n<2;n++){
    const angle=d.angle+((j+n)/11-1)*.52,D=ray(d,angle,off?5:10);
    a.setXYZ(j*3+1+n,d.x+Math.sin(angle)*D,.08,d.z+Math.cos(angle)*D)
   }}a.needsUpdate=true
  }
  renderer.render(scene,camera)
 }
 return {build,draw}
}
