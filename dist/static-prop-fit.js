// Fit a locally authored prop to a previously authored collision envelope.
export function fitStaticProp(T,model,{x,y=0,z,w,d,h},name){
 const b=new T.Box3().setFromObject(model),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
 if(s.x<=0||s.y<=0||s.z<=0)throw new Error('Empty static prop: '+name);
 const root=new T.Group();root.name=name;
 model.scale.set(w/s.x,h/s.y,d/s.z);
 model.position.set(-c.x*model.scale.x,-b.min.y*model.scale.y,-c.z*model.scale.z);
 root.add(model);root.position.set(x,y,z);return root;
}
