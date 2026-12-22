// Yard truck uses the owner’s authentic Red Line Heat FPTL; the other vehicles are CC0 Tevy. Scaling is uniform.
// Spatial footprint expressed as [centre X, centre Z, half X, half Z].
export const CC0_VEHICLES=Object.freeze({
 yard:Object.freeze({asset:'fptl-rlh-aegis',file:'fptl-rlh-aegis.glb',footprint:[-12.25,12.4,1.66,3.98],yaw:0,y:.012}),
 apron:Object.freeze({asset:'forklift',footprint:[5.84,-42.08,.66,1.89],yaw:0,y:.012}),
 ambulance:Object.freeze({asset:'ambulance',footprint:[34.42,-45.98,3.04,1.10],yaw:-Math.PI/2,y:.016}),
 wreck:Object.freeze({asset:'wrecked-sedan',footprint:[23.55,-36.22,2.13,1.32],yaw:-Math.PI/2,y:.028}),
});
export async function mountLicensedVehicle(T,loader,spec){
 const glb=await loader.loadAsync('./assets/m01bis/'+(spec.file??spec.asset+'-cc0.glb')+(spec.file?'?v=rlh-fptl-v66':'?v=tevy-patine-1'));
 const model=glb.scene;model.name=spec.file?'FPTL Red Line Heat / AEGIS 07':'Véhicule CC0 / '+spec.asset;model.rotation.y=spec.yaw;
 model.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(model,true),v=b.getSize(new T.Vector3());
 if(!Number.isFinite(v.x)||!Number.isFinite(v.z)||v.x<=0||v.z<=0)throw Error('Modèle CC0 vide');
 const [x,z,hx,hz]=spec.footprint,scale=.99*Math.min(2*hx/v.x,2*hz/v.z);
 const c=b.getCenter(new T.Vector3());
 model.scale.setScalar(scale);model.position.set(x-c.x*scale,spec.y-b.min.y*scale,z-c.z*scale);
 model.updateMatrixWorld(true);
 return model;
}
