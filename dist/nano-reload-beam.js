export function createNanoReloadBeam(T,scene,color){
 const root=new T.Group();root.name='Recharge / transfert de nanoparticules';root.visible=false;scene.add(root);
 const beamGeometry=new T.CylinderGeometry(1,1,1,12,1,true);
 const material=(tint,opacity)=>new T.MeshBasicMaterial({color:tint,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 const halo=new T.Mesh(beamGeometry,material(color,.24)),core=new T.Mesh(beamGeometry,material(0xffffff,.82));
 const impact=new T.Mesh(new T.IcosahedronGeometry(.025,1),material(color,.66));
 const count=22,vertices=new Float32Array(count*3),geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage));
 const particles=new T.Points(geometry,new T.PointsMaterial({color,size:.019,transparent:true,opacity:.91,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
 particles.frustumCulled=false;root.add(halo,core,impact,particles);
 const axis=new T.Vector3(),up=new T.Vector3(0,1,0),side=new T.Vector3(),normal=new T.Vector3(),mid=new T.Vector3();
 function update(source,target,time,progress,gain=1){
  root.visible=true;
  const length=axis.subVectors(target,source).length();
  if(length<.015){root.visible=false;return;}
  axis.divideScalar(length);side.crossVectors(axis,up);
  if(side.lengthSq()<.001)side.set(1,0,0);else side.normalize();
  normal.crossVectors(axis,side);mid.copy(source).lerp(target,.5);
  const energy=Math.min(1,Math.min(progress,1-progress)*14+.15)*gain,flicker=.9+.1*Math.sin(time*91);
  for(const [mesh,width,opacity] of [[halo,.019,.24],[core,.004,.86]]){
   mesh.position.copy(mid);mesh.quaternion.setFromUnitVectors(up,axis);mesh.scale.set(width*flicker,length,width*flicker);mesh.material.opacity=opacity*energy;
  }
  impact.position.copy(target);impact.scale.setScalar((.54+.70*progress)*flicker);impact.material.opacity=.8*energy;
  for(let i=0;i<count;i++){
   const k=i*3,travel=(time*(1.9+(i%3)*.14)+i*.6180339887)%1;
   const phase=time*11+i*2.39996,radius=(.012+.027*Math.sin(Math.PI*travel))*(.5+(i%5)*.13);
   const a=Math.cos(phase)*radius,b=Math.sin(phase)*radius;
   vertices[k]=source.x+axis.x*length*travel+side.x*a+normal.x*b;
   vertices[k+1]=source.y+axis.y*length*travel+side.y*a+normal.y*b;
   vertices[k+2]=source.z+axis.z*length*travel+side.z*a+normal.z*b;
  }
  geometry.attributes.position.needsUpdate=true;
 }
 return {update,hide(){root.visible=false;},get visible(){return root.visible;},dispose(){
  root.removeFromParent();beamGeometry.dispose();impact.geometry.dispose();geometry.dispose();
  for(const mesh of [halo,core,impact,particles])mesh.material.dispose();
 }};
}
