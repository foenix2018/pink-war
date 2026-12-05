const profiles={
 lab:{outer:[[-8.75,.03],[-8.75,6.42],[-6.51,8.48],[-4.7,9.12],[4.30,9.12],[6.58,8.63],[8.65,5.94],[8.65,.03]],inner:[[-7.17,.03],[-7.17,5.75],[-5.33,6.25],[-3.97,6.45],[3.75,6.45],[5.16,6.25],[7.07,5.45],[7.07,.03]],depth:.86},
 archives:{outer:[[-8.44,.03],[-8.44,7.16],[-6.65,8.49],[-3.46,8.89],[3.46,8.89],[6.65,8.49],[8.44,7.16],[8.44,.03]],inner:[[-6.56,.03],[-6.56,6.08],[-5.24,6.12],[-3.46,6.34],[3.46,6.34],[5.24,6.12],[6.56,6.08],[6.56,.03]],depth:.73}
};
export function planM15EntryPortals(rooms){
 return rooms.flatMap(room=>{
  const p=profiles[room.id];
  if(!p)return [];
  const z=room.z+room.d/2+.299;
  return [{...p,room,z}];
 });
}
export function attachM15EntryPortals(T,root,rooms,mats){
 const plans=planM15EntryPortals(rooms),buffers=new Map();
 function quad(mat,a,b,c,d){if(!buffers.has(mat))buffers.set(mat,[]);buffers.get(mat).push(...a,...b,...c,...a,...c,...d);}
 for(const p of plans){
  const pt=([x,y],z)=>[p.room.x+x,p.room.height+y,p.z+z*(y<.04?.22:1)];
  for(let i=1;i<p.outer.length;i++){
   const j=i-1, a=pt(p.outer[j],p.depth*.74),b=pt(p.outer[i],p.depth*.74),c=pt(p.inner[i],p.depth),d=pt(p.inner[j],p.depth);
   const A=pt(p.outer[j],0),B=pt(p.outer[i],0),C=pt(p.inner[i],-.64),D=pt(p.inner[j],-.64);
   quad(p.room.id==='lab'?'paint':'concrete',a,d,c,b);
   quad('dark',a,b,B,A);quad('steel',d,D,C,c);
   quad('concrete',A,B,C,D);
   if(i>=3&&i<=5){
    const d0=[d[0],d[1]+.16,d[2]+.01],c0=[c[0],c[1]+.16,c[2]+.01];
    quad(p.room.id==='lab'?'blue':'pink',d0,c0,[c0[0],c0[1]+.045,c0[2]],[d0[0],d0[1]+.045,d0[2]]);
   }
   if(i===1)quad('dark',a,A,D,d);
   if(i===p.outer.length-1)quad('dark',b,c,C,B);
  }
 }
 const parts=[];
 for(const [key,p] of buffers){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[(p[i]+p[i+2]*.4)*.5,p[i+1]*.5]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,mats[key]);
  o.name='M15 / portails en relief du B2 et des archives';o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);parts.push(o);
 }
 return {stats:{portals:plans.length,triangles:[...buffers.values()].reduce((s,p)=>s+p.length/9,0),batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}}};
}
