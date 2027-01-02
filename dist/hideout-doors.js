import {installEntryLaps} from './aegis-apartment-door-laps.js';
import {createDoorSealGeometry} from './aegis-door-seal-kit.js?v=1';
import * as T from './vendor/three.webgpu.min.js';
import {bevelBox,merge,matrix} from './geo.js';
import {createDoorPanelArt,doorPanelTarget} from './aegis-door-controls.js?v=lecteurs-blender-2';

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
   const rises=d.retract==='up',pocket=d.retract==='pocket',half=d.width/2;
   const travel=rises?0:ease*(half+(pocket?0:.07));
   // Within a pocket only the exposed portion of a leaf is solid. Fully
   // open leaves vanish into the jamb, even against a narrow shared pier.
   const exposed=pocket?Math.max(0,half-travel):half;
   const centre=pocket?half-exposed/2:half/2+travel;
   for(const b of d.leaves){
    b.x=d.x+(d.axis==='z'?b.side*centre:0);
    b.z=d.z+(d.axis==='x'?b.side*centre:0);
    if(rises){
     // Only the portion still below the lintel occupies the doorway.
     b.y=d.y+2.6*ease;b.height=2.6*(1-ease);b.noCollision=b.height<.015;
    }else if(pocket){
     b.hx=d.axis==='x'?.07:exposed/2;b.hz=d.axis==='x'?exposed/2:.07;
     b.noCollision=exposed<.002;
    }
   }
  }
 }
 update(0,{x:0,z:9});
 return{states,colliders,update,snapshot:()=>states.map(d=>({id:d.id,name:d.name,open:d.open,hold:d.hold})),open(id){const d=states.find(d=>d.id===id);if(d)d.hold=3;}};
}

// Planar projection on the existing sliding panes. The ceramic frit stays
// bonded to the glass as the shared door instances retract in either axis.
function frittedGlass(geometry,material){
 const width=128,height=256,data=new Uint8Array(width*height*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const u=Math.abs(x-63.5),v=Math.abs(y-127.5);
  const grain=((x*43+y*17+x*y*9)%21)-10;
  let value=107+Math.sin(y*.014)*48+Math.sin(.034*(x+y*.6))*9+grain;
  if(u>59||v>121||u+v>171)value=50+grain;
  else if(u>57||v>119||Math.abs(u+v-169)<1)value=203;
  else if(y>=139&&y<=161)value=(x+y)%18<5?197:76;
  else if(y===135||y===165||y===35||y===39)value=204;
  else if(y<34&&((x+y)%8)<1)value*=.61;
  const i=(y*width+x)*4;
  data[i]=value*.86;data[i+1]=value*.97;data[i+2]=value*1.07;data[i+3]=255;
 }
 const map=new T.DataTexture(data,width,height,T.RGBAFormat);
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;
 map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
 const p=geometry.getAttribute('position'),uv=new T.BufferAttribute(new Float32Array(p.count*2),2);
 for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/.92,.5+p.getY(i)/2.4);
 geometry.setAttribute('uv',uv);
 const m=material.clone();m.map=map;m.roughness=.43;m.emissiveIntensity=.047;
 return m;
}

export function createHideoutDoors(layout,materials,{low=false,doorKit}={}){
 const state=createHideoutDoorState(layout),root=new T.Group();root.name='Portes coulissantes en verre dépoli';root.userData.blender=!!doorKit;
 // These compact instance buffers are rebuilt for each camera. The static
 // room-visibility cache must not classify their changing contents by the
 // first set of leaves: it can set all six shared batches' layers to zero
 // while their colliders remain solid. Keep their own per-leaf frustum test.
 root.userData.toujoursVu=true;root.userData.planqueVivant=true;
 const entryLaps=installEntryLaps(T,root,state.states);
 // The apparent white lines were actual unfilled joints: the Blender leaves
 // were 2.53 m high in a 2.65 m masonry opening. Match the collider envelope
 // and add the authored opaque rebates on all affected doors, including the
 // compact fallback. The already approved apartment remains unchanged.
 const otherDoors=state.states.filter(d=>d.id!=='aegis-apartment');
 const jointMaterial=new T.MeshStandardMaterial({color:0x242e34,metalness:.10,roughness:.92});
 const frameParts=otherDoors.map(d=>createDoorSealGeometry(T,'frame',{width:d.width,height:2.65})
  .rotateY(d.axis==='x'?Math.PI/2:0).translate(d.x,d.y,d.z));
 let jointFrames=null,jointMeeting=null;
 if(frameParts.length){
  const g=merge(frameParts);frameParts.forEach(g=>g.dispose());
  jointFrames=new T.Mesh(g,jointMaterial);jointFrames.name='AEGIS / dormants étanches Blender';root.add(jointFrames);
  jointMeeting=new T.InstancedMesh(createDoorSealGeometry(T,'leading',{height:2.6}),jointMaterial,otherDoors.length);jointMeeting.name='AEGIS / battues mobiles Blender';jointMeeting.frustumCulled=false;root.add(jointMeeting);
  for(const m of [jointFrames,jointMeeting]){m.castShadow=false;m.receiveShadow=false;m.userData.noWorldShadow=true;}
 }

 const box=(size,position)=>bevelBox(...size,.012,low?1:2).applyMatrix4(matrix(position));
 // A one-metre-wide leaf; instances scale to each doorway. Four shared draws
 // cover all leaves, rather than one draw for every rail, seal and glazing.
 const glass=doorKit?.DoorPane??bevelBox(.91,2.38,.042,.022,low?1:3),frame=doorKit?.DoorFrame??merge([
  box([.045,2.52,.075],[-.4875,0,0]),box([.045,2.52,.075],[.4875,0,0]),
  box([.93,.065,.075],[0,1.23,0]),box([.93,.065,.075],[0,-1.23,0])
 ]),seal=doorKit?.DoorSeal??merge([box([.018,2.4,.056],[-.46,0,0]),box([.018,2.4,.056],[.46,0,0])]),light=doorKit?.DoorLight??merge([-1,1].map(side=>new T.CylinderGeometry(.004,.004,.42,10).applyMatrix4(matrix([side*.445,.68,.047]))));
 const lightMaterial=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),tint=new T.Color(),closedTint=new T.Color(0xff4e9d),openTint=new T.Color(0x63d7ff);
 // Le rail métallique poli de l'appartement devenait une ligne blanche continue
 // en cel shading, même une fois le jour obturé. Patine le rail, sans toucher
 // au verre, aux poignées ni aux voyants des vantaux et des autres portes.
 const satinRail=new T.Color(0x38444a);
 const pane=frittedGlass(glass,materials.get('Verre dépoli des portes'));
 const count=state.states.length*2,parts=[
  [glass,pane],
  [frame,materials.get('Métal brossé')],
  [seal,materials.get('Cuir et joints')],
  [light,lightMaterial]
 ].map(([geometry,material])=>{const mesh=new T.InstancedMesh(geometry,material,count);mesh.frustumCulled=false;mesh.castShadow=!material.isMeshBasicMaterial;mesh.receiveShadow=true;root.add(mesh);return mesh;});
 const handleFrame=doorKit?.DoorGrip??merge([box([.10,.023,.025],[0,.098,0]),box([.10,.023,.025],[0,-.098,0]),box([.018,.17,.025],[-.041,0,0]),box([.018,.17,.025],[.041,0,0])]);
 const handles=[[handleFrame,materials.get('Métal brossé')],[doorKit?.DoorGripInlay??box([.066,.17,.012],[0,0,0]),materials.get('Cuir et joints')]].map(([g,m])=>{const mesh=new T.InstancedMesh(g,m,count*2);mesh.frustumCulled=false;root.add(mesh);return mesh;});
 // A Blender-authored lip closes the rounded bead where this particular entrance's leaves meet.
 const entranceSeal=doorKit?.DoorEntryHeadSeal?new T.InstancedMesh(doorKit.DoorEntryHeadSeal,materials.get('Cuir et joints'),2):null;
 if(entranceSeal){entranceSeal.frustumCulled=false;entranceSeal.receiveShadow=true;root.add(entranceSeal);}
 // Fix the side rails to the wall, not to the sliding leaves. These
 // housings occupy at most 43 mm of the 110 mm shared bathroom/WC pier.
 const pockets=state.states.filter(d=>d.retract==='pocket');
 let pocketRails=null;
 if(pockets.length){
  const housing=merge(pockets.flatMap(d=>{
   const yaw=d.axis==='x'?Math.PI/2:0,hw=d.width/2;
   return [
    ...[-1,1].map(side=>box([.041,2.595,.206],[side*(hw+.0215),1.2975,0])),
    box([d.width+.084,.052,.203],[0,2.625,0]),
    box([d.width,.012,.160],[0,.028,0])
   ].map(g=>g.rotateY(yaw).translate(d.x,d.y,d.z));
  }));
  pocketRails=new T.Mesh(housing,materials.get('Métal brossé'));pocketRails.name='Rails latéraux / suites privées';pocketRails.receiveShadow=true;root.add(pocketRails);
 }
 const transform=new T.Object3D(),frustum=new T.Frustum(),clip=new T.Matrix4(),bounds=new T.Box3();
 let previous=[];const shown=[],keys=[];
 function sync(camera=null){
  entryLaps?.sync();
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
  let i=0,handleIndex=0,entryIndex=0,jointIndex=0;
  for(let j=0;j<shown.length;j+=2){
   const d=shown[j],leaf=shown[j+1];
   const exposed=Math.max(.0001,leaf.height/2.6),isPocket=d.retract==='pocket';
   const width=isPocket?2*(d.axis==='x'?leaf.hz:leaf.hx):d.width/2;
   const entrance=d.id==='aegis-apartment';
   transform.position.set(leaf.x,leaf.y+1.30*exposed,leaf.z);transform.rotation.y=d.axis==='x'?Math.PI/2:0;transform.scale.set(width,exposed*2.60/2.53,1);transform.updateMatrix();
   for(const mesh of parts)mesh.setMatrixAt(i,transform.matrix);parts[1].setColorAt(i,satinRail);if(entrance&&entranceSeal)entranceSeal.setMatrixAt(entryIndex++,transform.matrix);parts[3].setColorAt(i,tint.copy(closedTint).lerp(openTint,d.open));
   // One flexible overlap per pair. Its leading edge follows the *exposed*
   // leaf, even in a short pocket; it cannot remain in the open doorway.
   if(!entrance&&jointMeeting&&leaf.side===1){
    const along=-width/2;
    transform.position.set(leaf.x+(d.axis==='x'?0:along),leaf.y,leaf.z+(d.axis==='x'?along:0));
    transform.rotation.y=d.axis==='x'?-Math.PI/2:0;transform.scale.set(1,exposed,1);transform.updateMatrix();jointMeeting.setMatrixAt(jointIndex++,transform.matrix);
   }

   // The grip travels with the leading edge and disappears behind the
   // fixed side channel; no shrinking grip or residual floating handles.
   const inset=d.width*.075;
   if(!isPocket||width>inset+.055)for(const face of [-1,1]){
    for(let j=0;j<handles.length;j++){
     const along=-leaf.side*(isPocket?width/2-inset:d.width*.175),depth=face*(j===0?.060:.050);transform.position.set(leaf.x+(d.axis==='x'?depth:along),leaf.y+1.16*exposed,leaf.z+(d.axis==='x'?along:depth));
     transform.rotation.y=(d.axis==='x'?Math.PI/2:0)+(face<0?Math.PI:0);
     transform.scale.set(1,exposed,1);transform.updateMatrix();handles[j].setMatrixAt(handleIndex,transform.matrix);
    }
    handleIndex++;
   }
   i++;
  }
  for(const mesh of parts){mesh.count=i;mesh.instanceMatrix.needsUpdate=true;}
  if(entranceSeal){entranceSeal.count=entryIndex;entranceSeal.instanceMatrix.needsUpdate=true;}
  if(jointMeeting){jointMeeting.count=jointIndex;jointMeeting.instanceMatrix.needsUpdate=true;}
  for(const mesh of handles){mesh.count=handleIndex;mesh.instanceMatrix.needsUpdate=true;}
  if(parts[1].instanceColor)parts[1].instanceColor.needsUpdate=true;
 if(parts[3].instanceColor)parts[3].instanceColor.needsUpdate=true;
 }
 const panelArt=createDoorPanelArt(T,state.states,{low});root.add(panelArt.root);
 sync();
 return{...state,root,panels:panelArt.snapshot,panelTarget:(p,yaw)=>doorPanelTarget(state.states,p,yaw),applyDoorCamera:low?sync:null,update(dt,player,options){state.update(dt,player,options);if(!low)sync();panelArt.update();},dispose(){entryLaps?.dispose();root.removeFromParent();panelArt.dispose();pocketRails?.geometry.dispose();jointFrames?.geometry.dispose();jointMeeting?.geometry.dispose();jointMeeting?.dispose();jointMaterial.dispose();for(const mesh of [...parts,...handles,...(entranceSeal?[entranceSeal]:[])]){mesh.dispose();mesh.geometry.dispose();}pane.map.dispose();pane.dispose();lightMaterial.dispose();}};
}
