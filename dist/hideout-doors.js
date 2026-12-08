import * as T from './vendor/three.webgpu.min.js';
import {bevelBox,merge,matrix} from './geo.js';
import {createDoorPanelArt,doorPanelTarget} from './aegis-door-controls.js?v=nano-docks-v1';

// Navigation can plan through a doorway. The real player still meets these
// moving, solid leaves until their geometry has physically cleared the passage.
export function createHideoutDoorState(layout){
 const states=layout.doors.map(d=>({y:0,...d,open:0,hold:0})),colliders=[];
 for(const d of states){d.leaves=[-1,1].map(side=>{const b={kind:'Porte dépolie · '+d.name,x:d.x,z:d.z,hx:d.axis==='x'?.07:d.width/4,hz:d.axis==='x'?d.width/4:.07,y:d.y,height:2.6,noCollision:false,side};colliders.push(b);return b;});}
 function update(dt,player,{moving=false}={}){
  dt=Math.max(0,Math.min(.125,dt));
  for(const d of states){
   const normal=d.axis==='x'?Math.abs(player.x-d.x):Math.abs(player.z-d.z),along=d.axis==='x'?Math.abs(player.z-d.z):Math.abs(player.x-d.x);
   const sameFloor=Math.abs((player.elevation||0)-d.y)<.80;
   const occupied=sameFloor&&normal<.95&&along<d.width/2+.55&&(!d.manual||d.open>.05);
   if(occupied||!d.manual&&sameFloor&&moving&&normal<2.25&&along<d.width/2+.45)d.hold=Math.max(d.hold,1.1);
   else d.hold=Math.max(0,d.hold-dt);
   const target=d.hold>0?1:0;d.open=Math.max(0,Math.min(1,d.open+Math.sign(target-d.open)*dt*(target?2.7:1.45)));
   const ease=d.open*d.open*(3-2*d.open);
   const rises=d.retract==='up';
   const travel=rises?0:ease*(d.width/2+.07);
   for(const b of d.leaves){
    b.x=d.x+(d.axis==='z'?b.side*(d.width/4+travel):0);
    b.z=d.z+(d.axis==='x'?b.side*(d.width/4+travel):0);
    if(rises){
     // Only the portion still below the lintel occupies the doorway.
     b.y=d.y+2.6*ease;b.height=2.6*(1-ease);b.noCollision=b.height<.015;
    }
   }
  }
 }
 update(0,{x:0,z:9});
 return{states,colliders,update,snapshot:()=>states.map(d=>({id:d.id,name:d.name,open:d.open,hold:d.hold})),open(id){const d=states.find(d=>d.id===id);if(d)d.hold=3;}};
}

export function createHideoutDoors(layout,materials,{low=false,doorKit}={}){
 const state=createHideoutDoorState(layout),root=new T.Group();root.name='Portes coulissantes en verre dépoli';root.userData.blender=!!doorKit;
 const box=(size,position)=>bevelBox(...size,.012,low?1:2).applyMatrix4(matrix(position));
 // A one-metre-wide leaf; instances scale to each doorway. Four shared draws
 // cover all leaves, rather than one draw for every rail, seal and glazing.
 const glass=doorKit?.DoorPane??bevelBox(.91,2.38,.042,.022,low?1:3),frame=doorKit?.DoorFrame??merge([
  box([.045,2.52,.075],[-.4875,0,0]),box([.045,2.52,.075],[.4875,0,0]),
  box([.93,.065,.075],[0,1.23,0]),box([.93,.065,.075],[0,-1.23,0])
 ]),seal=doorKit?.DoorSeal??merge([box([.018,2.4,.056],[-.46,0,0]),box([.018,2.4,.056],[.46,0,0])]),light=doorKit?.DoorLight??merge([-1,1].map(side=>new T.CylinderGeometry(.004,.004,.42,10).applyMatrix4(matrix([side*.445,.68,.047]))));
 const lightMaterial=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),tint=new T.Color(),closedTint=new T.Color(0xff4e9d),openTint=new T.Color(0x63d7ff);
 const count=state.states.length*2,parts=[
  [glass,materials.get('Verre dépoli des portes')],
  [frame,materials.get('Métal brossé')],
  [seal,materials.get('Cuir et joints')],
  [light,lightMaterial]
 ].map(([geometry,material])=>{const mesh=new T.InstancedMesh(geometry,material,count);mesh.frustumCulled=false;mesh.castShadow=!material.isMeshBasicMaterial;mesh.receiveShadow=true;root.add(mesh);return mesh;});
 const handleFrame=doorKit?.DoorGrip??merge([box([.10,.023,.025],[0,.098,0]),box([.10,.023,.025],[0,-.098,0]),box([.018,.17,.025],[-.041,0,0]),box([.018,.17,.025],[.041,0,0])]);
 const handles=[[handleFrame,materials.get('Métal brossé')],[doorKit?.DoorGripInlay??box([.066,.17,.012],[0,0,0]),materials.get('Cuir et joints')]].map(([g,m])=>{const mesh=new T.InstancedMesh(g,m,count*2);mesh.frustumCulled=false;root.add(mesh);return mesh;});
 const transform=new T.Object3D(),frustum=new T.Frustum(),clip=new T.Matrix4(),bounds=new T.Box3();
 let previous=[];const shown=[],keys=[];
 function sync(camera=null){
  const limited=low&&camera?.isCamera&&!camera.isArrayCamera;
  if(limited){camera.updateMatrixWorld();clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth);}
  shown.length=keys.length=0;
  let index=0;
  for(const d of state.states)for(const leaf of d.leaves){
   const id=index++;
   // Display filtering never changes physics leaves or panel controls.
   if(leaf.noCollision)continue;
   if(limited){
    const x=(d.axis==='x'?leaf.hx:leaf.hx+.035)+.06,z=(d.axis==='x'?leaf.hz+.035:leaf.hz)+.06;
    bounds.min.set(leaf.x-x,leaf.y-.04,leaf.z-z);bounds.max.set(leaf.x+x,leaf.y+leaf.height,leaf.z+z);
    if(!frustum.intersectsBox(bounds))continue;
   }
   shown.push(d,leaf);keys.push(id,d.open,leaf.x,leaf.z,leaf.y,leaf.height);
  }
  if(previous.length===keys.length&&keys.every((v,i)=>v===previous[i]))return;
  previous=keys.slice();
  let i=0;
  for(let j=0;j<shown.length;j+=2){
   const d=shown[j],leaf=shown[j+1];
   const exposed=Math.max(.0001,leaf.height/2.6);
   transform.position.set(leaf.x,leaf.y+1.29*exposed,leaf.z);transform.rotation.y=d.axis==='x'?Math.PI/2:0;transform.scale.set(d.width/2,exposed,1);transform.updateMatrix();
   for(const mesh of parts)mesh.setMatrixAt(i,transform.matrix);parts[3].setColorAt(i,tint.copy(closedTint).lerp(openTint,d.open));
   for(const [faceIndex,face]of [-1,1].entries())for(let j=0;j<handles.length;j++){
    const along=-leaf.side*d.width*.175,depth=face*(j===0?.060:.050);transform.position.set(leaf.x+(d.axis==='x'?depth:along),leaf.y+1.16*exposed,leaf.z+(d.axis==='x'?along:depth));
    transform.rotation.y=(d.axis==='x'?Math.PI/2:0)+(face<0?Math.PI:0);
    transform.scale.set(1,exposed,1);transform.updateMatrix();handles[j].setMatrixAt(i*2+faceIndex,transform.matrix);
   }
   i++;
  }
  for(const mesh of parts){mesh.count=i;mesh.instanceMatrix.needsUpdate=true;}
  for(const mesh of handles){mesh.count=i*2;mesh.instanceMatrix.needsUpdate=true;}
  if(parts[3].instanceColor)parts[3].instanceColor.needsUpdate=true;
 }
 const panelArt=createDoorPanelArt(T,state.states,{low});root.add(panelArt.root);
 sync();
 return{...state,root,panels:panelArt.snapshot,panelTarget:(p,yaw)=>doorPanelTarget(state.states,p,yaw),applyDoorCamera:low?sync:null,update(dt,player,options){state.update(dt,player,options);if(!low)sync();panelArt.update();},dispose(){root.removeFromParent();panelArt.dispose();for(const mesh of [...parts,...handles]){mesh.dispose();mesh.geometry.dispose();}lightMaterial.dispose();}};
}
