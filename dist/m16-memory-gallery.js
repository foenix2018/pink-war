export const MEMORY_REELS=Object.freeze([
 {id:'gab',x:-54.15,z:-6.85,bottom:12,width:5.25,color:0xff69ac,sub:'GABRIELLE / TRACE AFFECTIVE',name:'GAB-1'},
 {id:'car',x:-35.8,z:-6.85,bottom:12,width:5.15,color:0x65cfff,sub:'CARLA / TRACE AFFECTIVE',name:'CAR-14'},
].map(Object.freeze));
export function memoryGalleryColliders(){
 return MEMORY_REELS.map(r=>({kind:'écran de mémoire',x:r.x,z:r.z,y:r.bottom,hx:r.width*.49,hz:.43,height:4.48,navPad:.08}));
}
export function renderMemoryGallery(T,{root,mats,geo,inst,cyl,box,beam,sign,light,compact}){
 mats.m16Graphite=new T.MeshStandardMaterial({color:0x333943,metalness:.54,roughness:.48});
 mats.m16Ceramic=new T.MeshStandardMaterial({color:0x98a0a9,metalness:.32,roughness:.42});
 // Open mounting frame, built from an asymmetric bevel toward the upper glass.
 const outer=[[-1.85,.46],[-2.08,.72],[-2.43,2.13],[-2.16,3.8],[-1.59,4.36],[1.59,4.36],[2.16,3.8],[2.43,2.13],[2.08,.72],[1.85,.46]];
 const inner=[[-1.61,.71],[-1.83,.94],[-2.15,2.12],[-1.89,3.66],[-1.49,4.07],[1.49,4.07],[1.89,3.66],[2.15,2.12],[1.83,.94],[1.61,.71]];
 const fill=(p,points)=>{points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p;};
 const frame=fill(new T.Shape(),outer);frame.holes.push(fill(new T.Path(),[...inner].reverse()));
 const portal=new T.ExtrudeGeometry(frame,{depth:.30,steps:1,bevelEnabled:true,bevelThickness:.045,bevelSize:.038,bevelSegments:1});portal.translate(0,0,-.15);
 geo.m16MemoryFrame=portal;
 const glass=new T.ShapeGeometry(fill(new T.Shape(),inner));
 const unit=new T.OctahedronGeometry(1,0),tmp=new T.Object3D();
 const screens=new Map();
 for(const r of MEMORY_REELS){
  const y=r.bottom,x=r.x,z=r.z,sx=r.width/5.05,notes=[];
  const accent=r.id==='gab'?'pink':'blue';
  inst('m16MemoryFrame','m16Ceramic',x,y,z,sx,1,1);
  for(const u of [-1.4,0,1.4]){
   cyl(x+u,y+.22,z,.23,.44,'m16Graphite');cyl(x+u,y+.46,z,.18,.13,'steel');
   cyl(x+u,y+.56,z,.108,.073,accent);
   beam([x+u,y+.15,z-.41],[x+u,y+.38,z-.43],.052,'copper','cyl');
  }
  for(const q of [-1,1]){
   const u=x+q*1.72;
   box(u,y+.19,z,.88,.38,.84,'m16Graphite');
   for(const a of [-1,1])cyl(u+a*.27,y+.401,z+.22,.053,.041,'steel');
   for(const [a,b] of [[1,2],[2,3],[3,4]]){
    const p=q<0?outer[a]:outer[9-a],s=q<0?outer[b]:outer[9-b];
    beam([x+p[0]*sx*.965,y+p[1]-.02,z+.205],[x+s[0]*sx*.965,y+s[1]-.02,z+.205],.033,accent,'cyl');
   }
  }
  const layer=new T.Mesh(glass,new T.MeshStandardMaterial({color:r.color,transparent:true,opacity:.10,roughness:.46,metalness:.19,side:T.DoubleSide,depthWrite:false}));
  layer.position.set(x,y,z+.065);layer.scale.x=sx;root.add(layer);
  const iridescent=new T.MeshBasicMaterial({color:r.color,transparent:true,opacity:.56,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending});
  const particles=new T.InstancedMesh(unit,iridescent,compact?42:66);particles.name=r.name+' / fragments';particles.boundingSphere=new T.Sphere(new T.Vector3(x,y+2.43,z),3.4);root.add(particles);
  const ribbonGeo=new T.BufferGeometry(),nn=compact?33:47;
  ribbonGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(nn*3),3));
  const trace=new T.Line(ribbonGeo, new T.LineBasicMaterial({color:r.color,transparent:true,opacity:.57,depthWrite:false,toneMapped:false}));ribbonGeo.boundingSphere=new T.Sphere(new T.Vector3(x,y+2.43,z),2.6);root.add(trace);
  for(let i=0;i<particles.count;i++){
   const h=i*Math.PI*(3-Math.sqrt(5)),dy=2.83*((i+.5)/particles.count-.5);
   notes.push({dy,h,radius:Math.sqrt(Math.max(0,1-(dy/1.53)**2)),size:i%7===0?.077:.042});
  }
  const l=light(x,y+2.8,z+1.65,r.color,42,12);
  box(x,y+4.49,z+.06,3.37,.46,.24,'m16Graphite');
  sign(r.name,x,y+4.49,z+.21,3.18,.43,'#e1e9fa',{faction:'ordre',sub:r.sub});
  screens.set(r.id,{r,l,trace,particles,notes,active:false});
 }
 function setDone(id,val){const s=screens.get(id);if(s)s.active=val;}
 function update(t,player){
  if(player&&Math.hypot(player.x+45,player.z+7)>48)return;
  for(const s of screens.values()){
   const {r,l,trace,particles,notes,active}=s;
   const amp=active?1.12:.94,period=(r.id==='gab'?1:-1)*t*.42;
   for(let i=0;i<notes.length;i++){
    const n=notes[i],a=n.h+period,v=n.radius*amp;
    tmp.position.set(r.x+Math.cos(a)*1.22*v,r.bottom+2.43+n.dy+(active?.12*Math.sin(a):0),r.z+.20+Math.sin(a)*.28*v);
    tmp.rotation.set(t*.41+i,n.h,a*.5);
    const size=n.size*(active?1.22:1);tmp.scale.set(size,size*.73,size);tmp.updateMatrix();particles.setMatrixAt(i,tmp.matrix);
   }
   particles.instanceMatrix.needsUpdate=true;
   particles.material.opacity=active?.94:.54;l.intensity=active?72:42;
   const attr=trace.geometry.attributes.position;
   for(let i=0;i<attr.count;i++){
    const u=i/(attr.count-1),y=1.48+u*1.08+(active?.38:.23)*Math.sin(u*19+period)*Math.sin(u*Math.PI);
    attr.setXYZ(i,r.x+(u-.5)*3.05,r.bottom+y,r.z+.52);
   }attr.needsUpdate=true;
  }
 }
 update(0);
 return {update,setDone,stats:()=>({screens:screens.size,active:[...screens.values()].filter(s=>s.active).length})};
}
