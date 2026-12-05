import {DEPOT} from './m03-layout.js';

export function m03BackOfHouse(meta,extra){
 const annexe=meta.colliders.find(o=>o.label==='structure'&&o.x1===-46&&o.x2===-12&&o.z2>52&&o.y2>=8.4);
 const stock=extra.find(o=>o.kind==='wall'&&o.look==='depot'&&Math.abs(o.z+o.hz-DEPOT.z2)<1e-6&&Math.abs(o.x-38)<1&&o.hx>14);
 if(!annexe||!stock)return [];
 const skins=[];
 // Rear ventilation consoles on two uninterrupted wall runs. No new
 // openings are claimed: the intake is recessed into the projecting shell.
 for(const cfg of [
  {kind:'Annexe médicale / prises d’air',host:annexe,z:annexe.z2,
   sections:[[-37.8,5.25],[-25.85,4.35],[-17.85,3.55]],bottom:4.54,height:2.20,depth:.91,finish:'paint',web:'concrete',steps:5},
  {kind:'Dépôt / capotages d’extraction',host:stock,z:stock.z+stock.hz+.005,
   sections:[[30.3,4.80],[41.4,4.54],[50.25,2.56]],bottom:5.72,height:2.41,depth:.73,finish:'galva',web:'dark',steps:4}
 ]){
  const faces=[],d=cfg.depth,h=cfg.height,b=cfg.bottom,wall=cfg.z;
  const F=(mat,pts)=>faces.push({mat,pts});
  for(const [x,w] of cfg.sections){
   // Concave cross section: its lower return shelters an oblique recess.
   const clean=cfg.finish==='paint';
   const section=clean
    ?[[0,0],[.24,.13],[.61,.39],[.49,.53],[d,.88],[d,h*.68],[d*.63,h],[0,h]]
    :[[0,0],[d*.28,.08],[d*.93,.24],[d*.72,.41],[d,h*.58],[d*.81,h*.82],[d*.25,h],[0,h]];
   const at=(x,[depth,y])=>[x,b+y,wall+depth-.011];
   const A=section.map(p=>at(x-w,p)),B=section.map(p=>at(x+w,p));
   for(let i=0;i<section.length-1;i++){
    const j=i+1,material=i===2||i===3?cfg.web:cfg.finish;
    F(material,[A[i],B[i],B[j],A[j]]);
   }
   F(cfg.web,A);F(cfg.web,B.toReversed());
   // Blades sit inside the face recess, clipped in span to the shell.
   const t1=section[3],t2=section[4];
   for(let j=1;j<=cfg.steps;j++){
    const t=j/(cfg.steps+1),y=t1[1]+(t2[1]-t1[1])*t,dd=t1[0]+(t2[0]-t1[0])*t+.018;
    const left=x-w+.23,right=x+w-.23;
    F(clean?'dark':'paint',[[left,b+y,wall+dd],[right,b+y,wall+dd],[right,b+y+.036,wall+dd+.05],[left,b+y+.036,wall+dd+.05]]);
   }
  }
  skins.push({name:'M03 / '+cfg.kind,faces});
 }
 return skins;
}
export function attachM03BackOfHouse(T,parent,meta,extra,M){
 const surfaces=m03BackOfHouse(meta,extra);let triangles=0,batches=0;
 for(const {name,faces} of surfaces)for(const tag of new Set(faces.map(f=>f.mat))){
  const p=[],uv=[];
  for(const {pts} of faces.filter(f=>f.mat===tag)){
   let indices;
   if(pts.length>4){
    const plane=pts.map(([,y,z])=>new T.Vector2(z,y));
    const cw=T.ShapeUtils.isClockWise(plane);
    indices=T.ShapeUtils.triangulateShape(plane,[]);
    for(const t of indices)if(T.ShapeUtils.isClockWise(t.map(i=>plane[i]))!==cw)t.reverse();
   }else indices=[[0,1,2],[0,2,3]];
   for(const tri of indices)for(const i of tri){
    const v=pts[i];p.push(...v);uv.push((v[0]+v[2])/2,v[1]/2);
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();geo.computeBoundingSphere();
  const o=new T.Mesh(geo,M[tag]);o.name=name;o.receiveShadow=true;o.userData.noWorldShadow=true;parent.add(o);batches++;triangles+=p.length/9;
 }
 return {surfaces:surfaces.length,batches,triangles};
}
