export function m02bisRadioPower(stage){
 if(stage>=6)return {receiver:1,work:1,station:true};
 if(stage>=5)return {receiver:.24,work:.62,station:false};
 return {receiver:.01,work:0,station:false};
}
// A single batch of flexible sleeve sections follows the moving plug.
// Same 20 cm travel as the existing connector, with one fixed wall-side end.
export function radioPigtailPoints(progress){
 const v=Math.max(0,Math.min(1,Number(progress)||0));
 return [[31.17,.77,87.68],[31.27-.03*v,.78,87.64],[31.44-.13*v,.84,87.57],[31.510-.20*v,.96,87.50],[31.505-.20*v,1.015,87.44]];
}
export function attachRadioPigtail(T,room){
 const tube=new T.InstancedMesh(new T.CylinderGeometry(.021,.021,1,8,1,false),new T.MeshStandardMaterial({color:0x432523,roughness:.82}),4);
 tube.name='Local radio · flexible solidaire de la fiche';tube.frustumCulled=false;room.add(tube);
 const a=new T.Vector3(),b=new T.Vector3(),up=new T.Vector3(0,1,0),temp=new T.Object3D();
 return {
  update(t){
   const points=radioPigtailPoints(t);
   for(let i=0;i<points.length-1;i++){
    a.fromArray(points[i]);b.fromArray(points[i+1]);
    temp.position.copy(a).lerp(b,.5);temp.scale.set(1,a.distanceTo(b)+.011,1);
    temp.quaternion.setFromUnitVectors(up,b.sub(a).normalize());temp.updateMatrix();
    tube.setMatrixAt(i,temp.matrix);
   }
   tube.instanceMatrix.needsUpdate=true;
  }
 };
}
