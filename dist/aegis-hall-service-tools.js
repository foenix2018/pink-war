import {createWorkshopGeometry,createWorkshopMaterial} from './aegis-workshop-tools-authored.js?v=1';
// Actual grand hall worktop: x[17,20.2], z[72.43,73.27], y=.950.
// This is an inert service/diagnostic bench. The existing vice, red case,
// vehicle, consoles, interactive triggers and colliders are not edited.
export const HALL_SERVICE_TOOLS=Object.freeze([
 Object.freeze({role:'instrument',x:19.50,y:.950,z:72.88}),
 Object.freeze({role:'handTray',x:18.91,y:.950,z:72.69}),
 Object.freeze({role:'toolStand',x:19.97,y:.950,z:73.02})
]);
export function installHallServiceTools(T,root,{low=false}={}){
 if(!root||root.getObjectByName('AEGIS / outillage de service Blender'))return null;
 const group=new T.Group();group.name='AEGIS / outillage de service Blender';
 const material=createWorkshopMaterial(T);let triangles=0;
 for(const a of HALL_SERVICE_TOOLS){
  const g=createWorkshopGeometry(T,a.role,{low}),mesh=new T.Mesh(g,material);mesh.name='AEGIS / outil de service '+a.role;
  mesh.position.set(a.x,a.y,a.z);mesh.rotation.y=Math.PI;mesh.updateMatrix();mesh.matrixAutoUpdate=false;
  mesh.castShadow=false;mesh.receiveShadow=false;mesh.userData.noWorldShadow=true;group.add(mesh);triangles+=(g.index?.count??g.attributes.position.count)/3;
 }
 root.add(group);return{root:group,triangles,dispose(){group.removeFromParent();for(const m of group.children)m.geometry.dispose();material.dispose();}};
}
