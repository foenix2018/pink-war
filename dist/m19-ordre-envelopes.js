import {Assembly} from './geo.js';
// Custom bands on each side-wing of the citadel. The cap stays fixed
// and the building does not extend into the central nave.
export function citadelWingProfile(i,h,s){
 const v=[
 [[-4.8,0],[4.8,0],[4.56,.52],[3.62,.77],[2.65,1],[-3.70,1],[-4.63,.65]],
 [[-4.8,0],[4.8,0],[4.43,.57],[3.61,.91],[2.65,1],[-3.70,1],[-3.98,.82],[-4.70,.47]],
 [[-4.8,0],[4.8,0],[4.72,.44],[4.10,.65],[2.65,1],[-3.70,1],[-4.66,.47]],
 [[-4.8,0],[4.8,0],[4.78,.41],[3.40,.73],[2.65,1],[-3.70,1],[-4.35,.67],[-4.52,.40]],
 [[-4.8,0],[4.8,0],[4.48,.76],[3.41,.84],[2.65,1],[-3.70,1],[-4.43,.86],[-4.8,.61]],
 [[-4.8,0],[4.8,0],[4.70,.28],[4.49,.62],[2.65,1],[-3.70,1],[-4.46,.83],[-4.61,.56]],
 ][i];
 return v.map(([x,y])=>[x*s,y*h]);
}
const heights=[2.5,4.1,3.8,5.25,4.76,6.53,3.7,2.88];
export function ordreRoofProfile(room,i){
 const {x,z,w,d,height,h}=room,base=height+h+.355,rise=heights[i];
 const start=i%2?-1:1,depth=d*.36,zShift=start*d*.064;
 // Offset spines in the middle of the slab. The two diagonal HVAC
 // blocks on its outer bands remain accessible and don't intersect.
 const yz=[
  [-.214,0],[-.186,.57],[-.104,.87],[.035,1], [.129,.89],[.205,.34],[.214,0],
 ].map(([a,b])=>[x+a*w,base+rise*b]);
 return {yz,base,z1:z+zShift-depth,z2:z+zShift+depth,skin:i%3===0?'concrete':i%3===1?'dark':'steel'};
}
export function attachOrdreRoofs(T,root,rooms,mats,{compact=false}={}){
 const group=new T.Group();group.name='M19 / crêtes des bâtiments d’ORDRE';root.add(group);
 const model=new Assembly(),parts=new Map();
 function poly(mat,Q){
  if(!parts.has(mat))parts.set(mat,[]);
  for(const i of Q.length===3?[0,1,2]:[0,1,2,0,2,3])parts.get(mat).push(...Q[i]);
 }
 for(const [k,r] of rooms.entries()){
  const {yz,z1,z2,base,skin}=ordreRoofProfile(r,k);
  for(let i=0;i<yz.length-1;i++){
   const [[a,A],[b,B]]=yz.slice(i,i+2),front=[[a,base,z2],[b,base,z2],[b,B,z2],[a,A,z2]];
   poly(i===2||i===3?'steel':skin,[[a,A,z1],[a,A,z2],[b,B,z2],[b,B,z1]]);
   if(A===base)front.pop();else if(B===base)front.splice(2,1);
   poly('dark',front);poly('dark',front.map(([x,y])=>[x,y,z1]).reverse());
   if(Math.min(A,B)-base>2.65){
    const Y=Math.min(A,B)-.67;
    for(const s of [-1,1]){
     const z=s>0?z2:z1;
     const band=[[a+.18,Y,z+s*.017],[b-.18,Y,z+s*.017],[b-.18,Y+.184,z+s*.048],[a+.18,Y+.184,z+s*.048]];
     poly(k%2?'warm':'steel',s>0?band:band.reverse());
    }
   }
   if(!compact&&i%2===0){
    const g=new T.BoxGeometry(.088,.09,z2-z1+.085).translate(a,A+.042,(z1+z2)/2);
    model.add(g,mats.steel,undefined,false);g.dispose();
   }
  }
 }
 for(const [m,p] of parts){
  const u=[],g=new T.BufferGeometry();
  for(let i=0;i<p.length;i+=3)u.push((p[i]+p[i+2])/2.3,p[i+1]/2.2);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();
  model.add(g,mats[m],undefined,false);g.dispose();
 }
 model.build(group,{name:group.name});for(const item of model.items)item.geometry.dispose();model.items.length=0;
 return {stats:{sectors:rooms.length,batches:group.children.length},
  dispose(){for(const m of group.children)m.geometry.dispose();group.removeFromParent();}};
}
