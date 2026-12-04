import {Assembly} from './geo.js';

export function centreRoofSections(kind,w,d){
 const y0=.29;
 // The older hospital and modern technical annex have different roof
 // sections. The archive crown remains above its existing walk-in bay.
 if(kind==='main')return [
  {z1:d/2-3.42,z2:d/2-.62,profile:[[-w*.36,y0],[-w*.32,1.08],[-w*.18,1.34],[-w*.06,1.28],[w*.055,2.64],[w*.15,2.64],[w*.21,1.38],[w*.33,1.19],[w*.37,y0]]},
 ];
 if(kind==='servers')return [
  {z1:-d/2+1.6,z2:d/2-1.6,profile:[[-w*.37,y0],[-w*.28,1.15],[-w*.12,2.25],[0,2.39],[w*.15,1.98],[w*.32,.75],[w*.37,y0]]}
 ];
 if(kind==='archive')return [
  {z1:-d/2+.78,z2:d/2-.48,profile:[[-w*.43,y0],[-w*.34,.93],[-w*.185,1.63],[w*.07,1.97],[w*.21,1.18],[w*.34,.73],[w*.43,y0]]}
 ];
 if(kind==='store')return [
  {z1:-d/2+.24,z2:d/2-.11,profile:[[-w*.46,y0],[-w*.37,.74],[-w*.23,1.24],[w*.37,.63],[w*.46,y0]]}
 ];
 return [];
}
export function addCentreRoof(T,{kind,w,d,x,y,z,materials,parts,low}){
 const section=centreRoofSections(kind,w,d);if(!section.length)return;
 const {metal,dark,concrete,rust}=materials;
 const assembly=new Assembly();
 const bake=(geometry,material)=>{
  geometry.translate(x,y,z);assembly.add(geometry,material,undefined,false);geometry.dispose();
 };
 const panel=(m,points,flip=false)=>{
  const geometry=new T.BufferGeometry(),p=[],uv=[];
  for(const i of (flip?[0,2,1,0,3,2]:[0,1,2,0,2,3])){
   const P=points[i];p.push(...P);uv.push((P[0]+P[2])/2.3,P[1]/1.8);
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.computeVertexNormals();bake(geometry,m);
 };
 for(const {z1,z2,profile} of section){
  const skin=kind==='main'?concrete:kind==='servers'?metal:rust;
  const outline=new T.Shape();
  outline.moveTo(...profile[0]);for(const p of profile.slice(1))outline.lineTo(...p);outline.closePath();
  const g=new T.ExtrudeGeometry(outline,{depth:z2-z1,bevelEnabled:false});
  // Flat front panels and rear weather skin, continuous with the roof base.
  const faceUvs=g.attributes.uv;for(let i=0;i<faceUvs.count;i++)faceUvs.setXY(i,faceUvs.getX(i)/2.8,faceUvs.getY(i)/2.1);
  bake(g.translate(0,0,z1),skin);
  for(let n=0;n<profile.length-1;n++){
   const [a,A]=profile[n],[b,B]=profile[n+1],height=Math.min(A,B);
   if(height<1.04||kind==='store')continue;
   const length=b-a,h=kind==='main'?.27:.34,top=height-.11,gap=.11;
   for(const front of [-1,1]){
    const f=front>0?z2:z1;
    panel(dark,[[a+gap,top-h,f+front*.016],[b-gap,top-h,f+front*.016],[b-gap,top,f+front*.016],[a+gap,top,f+front*.016]],front<0);
    for(let i=0;i<(low?2:3);i++){
     const v=top-.068-i*h/(low?2:3);
     panel(rust,[[a+gap+.011,v,f+front*.024],[b-gap-.011,v,f+front*.024],[b-gap-.011,v+.034,f+front*.083],[a+gap+.011,v+.034,f+front*.083]],front<0);
    }
   }
   for(const f of [z1,z2]){
    const dx=b-a,dy=B-A,length=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
    const edge=new T.BoxGeometry(length,.11,.14).rotateZ(angle).translate((a+b)/2,(A+B)/2+.021,f);
    bake(edge,metal);
   }
  }
 }
 const root=new T.Group();root.name='Centre de la Cascade / couronnements '+kind;
 assembly.build(root,{name:root.name});for(const item of assembly.items)item.geometry.dispose();
 root.updateMatrixWorld(true);
 root.traverse(m=>{if(m.isMesh){m.receiveShadow=true;parts.push(m);}});
}
