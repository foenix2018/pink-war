import {createDoorSealGeometry} from './aegis-door-seal-kit.js?v=1';

// Additive Blender-authored fittings only. The existing animated GLB nodes,
// collision bounds, switches, access schedules and interlock retain ownership.
// This shared path never introduces a light or a texture.
function material(T){return new T.MeshStandardMaterial({name:'AEGIS / élastomère graphite mat',color:0x242e34,metalness:.10,roughness:.92});}
function part(T,parent,mat,role,d,name){
 const mesh=new T.Mesh(createDoorSealGeometry(T,role,{width:d.width,height:d.height,depthScale:d.depthScale??1}),mat);
 mesh.name='AEGIS / joint Blender / '+name;
 mesh.position.set(d.x??0,d.y??0,d.z??0);mesh.rotation.y=d.yaw??0;mesh.scale.set(d.sx??1,d.sy??1,1);
 mesh.castShadow=false;mesh.receiveShadow=false;mesh.userData.noWorldShadow=true;parent.add(mesh);return mesh;
}
function showHead(T,root,mat,z,name){return part(T,root,mat,'head',{width:3.84,y:3.429,z,depthScale:2},name);}
// Attach the two static rails directly to the permanently visible A/B entry
// after separating the deep lab GPU budget; not a new independent scene.
export function installRDAirlockSeals(T,entry){
 if(!entry||entry.getObjectByName('AEGIS / joint Blender / sas A'))return [];
 const mat=material(T);return [showHead(T,entry,mat,2.4,'sas A'),showHead(T,entry,mat,7.6,'sas B')];
}
export function installZoneCSasSeal(T,root,{inner=false}={}){
 if(!root)return [];
 const name=inner?'sas C intérieur':'sas C extérieur';
 if(root.getObjectByName('AEGIS / joint Blender / '+name))return [];
 return [showHead(T,root,material(T),inner?8.5:0,name)];
}
export function installNanoDoorSeals(T,room,right){
 if(!room||!right||room.getObjectByName('AEGIS / joint Blender / N07 tête'))return [];
 const mat=material(T),common={x:18.05,z:47,yaw:Math.PI/2,depthScale:2.1};
 const head=part(T,room,mat,'head',{...common,width:3.56,y:4.265,sy:2.1},'N07 tête');
 const sill=part(T,room,mat,'threshold',{...common,width:3.44},'N07 seuil');
 const overlap=part(T,room,mat,'leading',{...common,height:4.12,depthScale:3.8},'N07 rencontre mobile');
 room.updateMatrixWorld(true);right.attach(overlap);return [head,sill,overlap];
}
export function nativeSealTriangleCount(parts){return parts.reduce((n,p)=>n+(p.geometry.index?.count??p.geometry.attributes.position.count)/3,0);}
