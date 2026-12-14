// Local N07 props, in metres. Not a change to the shared RLH ambulance.
export const M07_AMBULANCE=Object.freeze({
 x:64,z:26,yaw:.30,length:5.68,width:2.24,height:2.75,
 tyreDiameter:.74,tyreWidth:.235,
});
export const M07_STRETCHER=Object.freeze({length:2.06,width:.60,height:1.04});
export function m07AmbulanceCollider(terrain){
 const p=M07_AMBULANCE,y=terrain(p.x,p.z)+.023;
 return {id:'m07-ambulance-cour',kind:'ambulance',x:p.x,z:p.z,y,height:p.height,top:y+p.height,
  hx:p.length*.5,hz:p.width*.5,yaw:p.yaw,ry:-p.yaw,collisionYaw:p.yaw,surface:'metal',shadowTerrain:true};
}
// Align the measurable envelope to the same metre values as the collider.
// Origin becomes footprint center at tyre contact, before the world yaw.
export function fitM07MetricModel(T,object,dims){
 object.updateWorldMatrix(true,true);
 const box=new T.Box3().setFromObject(object,true),size=box.getSize(new T.Vector3());
 if(Math.min(size.x,size.y,size.z)<.001)throw new Error('Modèle VEILLE sans emprise mesurable');
 object.scale.multiply(new T.Vector3(dims.length/size.x,dims.height/size.y,dims.width/size.z));
 object.updateWorldMatrix(true,true);
 box.setFromObject(object,true);
 object.position.add(new T.Vector3(-(box.min.x+box.max.x)*.5,-box.min.y,-(box.min.z+box.max.z)*.5));
 object.updateWorldMatrix(true,true);
 return object;
}
export function fitM07Ambulance(T,wreck){
 fitM07MetricModel(T,wreck,M07_AMBULANCE);
 const wheels=[];
 wreck.traverse(o=>{if(/^ROUE_(ARRIERE|AVANT_DIRECTION)$/.test(o.name))wheels.push(o);});
 // The shell fit must not turn round tyres into ellipses or leave the
 // smaller tyre mesh hanging. Keep its parent axle, with exact contact.
 const p=M07_AMBULANCE,b=new T.Box3(),s=new T.Vector3(),parentScale=new T.Vector3();
 for(const wheel of wheels){
  wheel.updateWorldMatrix(true,true);b.setFromObject(wheel,true);b.getSize(s);
  wheel.scale.multiply(new T.Vector3(p.tyreDiameter/s.x,p.tyreDiameter/s.y,p.tyreWidth/s.z));
  wheel.updateWorldMatrix(true,true);b.setFromObject(wheel,true);
  wheel.parent.getWorldScale(parentScale);
  wheel.position.y-=b.min.y/parentScale.y;
  wheel.updateWorldMatrix(true,true);
 }
 wreck.name='VEILLE · ambulance à l’échelle';
 return wreck;
}
