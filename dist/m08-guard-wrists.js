// A single textile sleeve from the upper arm to the palm. All rings follow
// the same live skeleton as the glove, rather than a detached wrist prop.
const section=[
 [.052,.048,1],[.052,.044,.99],[.046,.042,.97],[.043,.041,.96],
 [.043,.040,.93],[.042,.035,.97],[.039,.031,.98],[.034,.028,.95],
 [.030,.025,.92],[.026,.022,.89],[.027,.023,1],[.024,.020,.88],[.021,.017,.84]
];
const sides=16, last=section.length-1;
export function makeGuardWristBridge(T,rig,fore,wrist,glove,material,scale=1,arm=fore.parent){
 const geo=new T.BufferGeometry(),pts=new Float32Array(section.length*sides*3),color=pts.slice(),indices=[];
 for(let j=0;j<section.length;j++)for(let k=0;k<sides;k++){
  const q=(j*sides+k)*3, shade=section[j][2]*(k===4||k===12?.86:1);
  color[q]=shade;color[q+1]=shade;color[q+2]=shade;
 }
 for(let j=0;j<last;j++)for(let k=0;k<sides;k++){
  const a=j*sides+k,b=j*sides+(k+1)%sides,c=b+sides,d=a+sides;
  indices.push(a,b,d,b,c,d);
 }
 const pos=new T.BufferAttribute(pts,3);pos.setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',pos);geo.setAttribute('color',new T.BufferAttribute(color,3));geo.setIndex(indices);
 const mesh=new T.Mesh(geo,material);mesh.name='Avant-bras textile continu ORDRE';mesh.frustumCulled=false;mesh.receiveShadow=true;
 rig.add(mesh);
 const inverse=new T.Matrix4(),s=new T.Vector3(),e=new T.Vector3(),w=new T.Vector3(),gOrigin=new T.Vector3(),roll=new T.Vector3();
 const tangent=new T.Vector3(),palmDir=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3();
 const centers=section.map(()=>new T.Vector3()),gloveModel=glove.userData.rlh;
 const get=(o,p)=>o.getWorldPosition(p).applyMatrix4(inverse);
 const axis=new T.Vector3(),end=new T.Vector3();
 function update(){
  rig.updateWorldMatrix(true,false);inverse.copy(rig.matrixWorld).invert();
  if(arm)get(arm,s);else{get(fore,e);s.copy(e).add(new T.Vector3(0,.21,0));}
  get(fore,e);get(wrist,w);
  gloveModel.localToWorld(gOrigin.set(0,0,0)).applyMatrix4(inverse);
  gloveModel.localToWorld(palmDir.set(0,.1,0)).applyMatrix4(inverse).sub(gOrigin).normalize();
  gloveModel.localToWorld(roll.set(.1,0,0)).applyMatrix4(inverse).sub(gOrigin).normalize();
  axis.copy(w).sub(e).normalize();
  end.copy(gOrigin).addScaledVector(palmDir,.020*scale);
  centers[0].copy(s).lerp(e,-.055);
  centers[0].x*=.93; // rear of the cap is buried under the jacket shoulder
  centers[1].copy(s).lerp(e,.26);centers[2].copy(s).lerp(e,.64);
  centers[3].copy(s).lerp(e,.88).addScaledVector(axis,.007);
  centers[4].copy(e).addScaledVector(axis,.018);centers[5].copy(e).lerp(w,.28);
  centers[6].copy(e).lerp(w,.47);centers[7].copy(e).lerp(w,.66);
  centers[8].copy(e).lerp(w,.82);centers[9].copy(w).lerp(gOrigin,.33).addScaledVector(axis,-.012);
  centers[10].copy(w).lerp(gOrigin,.65).addScaledVector(axis,-.003);
  centers[11].copy(gOrigin).addScaledVector(palmDir,.007);centers[12].copy(end);
  for(let j=0;j<=last;j++){
   const [rx,rz]=section[j],c=centers[j];
   tangent.copy(centers[Math.min(j+1,last)]).sub(centers[Math.max(0,j-1)]).normalize();
   if(tangent.lengthSq()<.001)tangent.copy(axis);
   u.copy(roll).addScaledVector(tangent,-roll.dot(tangent));
   if(u.lengthSq()<.006){u.set(0,1,0).addScaledVector(tangent,-tangent.y);if(u.lengthSq()<.006)u.set(1,0,0).addScaledVector(tangent,-tangent.x);}
   u.normalize();
   // Transport the ellipse without a half-turn where the elbow flexes.
   if(j===0)end.copy(u);else if(u.dot(end)<0)u.negate();
   end.copy(u);v.crossVectors(tangent,u).normalize();
   for(let k=0;k<sides;k++){
    const a=2*Math.PI*k/sides,x=Math.cos(a)*rx*scale,z=Math.sin(a)*rz*scale;
    pos.setXYZ(j*sides+k,c.x+x*u.x+z*v.x,c.y+x*u.y+z*v.y,c.z+x*u.z+z*v.z);
   }
  }
  pos.needsUpdate=true;geo.computeVertexNormals();
 }
 return {mesh,update};
}
