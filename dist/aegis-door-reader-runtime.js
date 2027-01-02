import {createDoorControlGeometry,DOOR_CONTROL_DISPLAY} from './aegis-door-control-kit.js?v=1';
import {DOTO_CANVAS,refreshDoto} from './doto-canvas.js';

// A reader is a visual appliance on the old authored jamb. This module
// does not own interaction, collision, door logic, access or any lighting.
const colors=[0xf4799b,0xffbb60,0x78edba];
const labels=[['FERMÉ','ACTION · ACCÈS'],['EN COURS','CYCLE DE PORTE'],['OUVERT','PASSAGE LIBRE']];
const tris=g=>(g.index?.count??g.attributes.position.count)/3;
function joinHousing(T,a,b){
 // Keep Blender's indexed normals and vertex colors; no modelling in the
 // browser. Two fixed variants keep the direction of their cable routes.
 const gs=[a,b],length=gs.reduce((n,g)=>n+g.attributes.position.count,0),icount=gs.reduce((n,g)=>n+(g.index?.count??g.attributes.position.count),0),out=new T.BufferGeometry();
 for(const field of ['position','normal','color']){
  const data=new Float32Array(length*3);let at=0;for(const g of gs){const arr=g.attributes[field].array;data.set(arr,at);at+=arr.length;}out.setAttribute(field,new T.BufferAttribute(data,3));
 }
 const index=new (length>65535?Uint32Array:Uint16Array)(icount);let off=0,at=0;
 for(const g of gs){const count=g.index?.count??g.attributes.position.count;for(let i=0;i<count;i++)index[at++]=off+(g.index?g.index.getX(i):i);off+=g.attributes.position.count;}
 out.setIndex(new T.BufferAttribute(index,1));out.computeBoundingBox();out.computeBoundingSphere();for(const g of gs)g.dispose();return out;
}
function textureForPhase(T,phase,title){
 const c=document.createElement('canvas');c.width=256;c.height=144;const ctx=c.getContext('2d');
 const hues=['#f4799b','#ffbb60','#78edba'],clr=hues[phase];
 function paint(){
  ctx.fillStyle='#061820';ctx.fillRect(0,0,256,144);
  ctx.fillStyle='#16313b';ctx.fillRect(7,7,242,28);ctx.fillStyle='#c8e2eb';ctx.font='650 16px '+DOTO_CANVAS;ctx.fillText('AEGIS · '+title,14,27);
  ctx.fillStyle=clr;ctx.fillRect(10,48,5,57);ctx.fillStyle='#e6f4f3';ctx.font='bold 31px '+DOTO_CANVAS;ctx.fillText(labels[phase][0],23,78);
  ctx.font='650 17px '+DOTO_CANVAS;ctx.fillStyle=clr;ctx.fillText(labels[phase][1],23,104);
  ctx.strokeStyle=clr;ctx.lineWidth=2;ctx.strokeRect(211,55,31,43);ctx.beginPath();ctx.moveTo(226,55);ctx.lineTo(226,98);ctx.stroke();
  ctx.fillStyle='#65828c';ctx.font='600 11px '+DOTO_CANVAS;ctx.fillText('BUS LOCAL · AEGIS',15,130);
 }
 paint();const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=true;return {tex,paint};
}
export function createDoorReaderBank(T,frames,{low=false,title='ACCÈS'}={}){
 const root=new T.Group();root.name='AEGIS / lecteurs de porte Blender';root.userData.noWorldShadow=true;const owned=[],geometries=[],textures=[],instances=[],mats=[];
 const housing=new T.MeshStandardMaterial({name:'AEGIS / lecteur composite et titane',color:0xffffff,vertexColors:true,metalness:.28,roughness:.72});mats.push(housing);
 const glow=new T.MeshBasicMaterial({name:'AEGIS / témoins d’accès',toneMapped:false});mats.push(glow);
 const dummy=new T.Object3D(),color=new T.Color(),transforms=frames.map(f=>{dummy.position.set(f.x,f.y??0,f.z);dummy.rotation.set(0,f.yaw,0);dummy.updateMatrix();return dummy.matrix.clone();});
 let gone=false;const display=DOOR_CONTROL_DISPLAY;
 function make(g,m,n,name){const mesh=new T.InstancedMesh(g,m,n);mesh.name=name;mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false;mesh.userData.noWorldShadow=true;root.add(mesh);instances.push(mesh);geometries.push(g);return mesh;}
 for(const toward of [-1,1]){
  const ids=[];frames.forEach((f,i)=>{if((f.toward<0?-1:1)===toward)ids.push(i);});if(!ids.length)continue;
  const g=joinHousing(T,createDoorControlGeometry(T,'panel',{low}),createDoorControlGeometry(T,'wiring',{toward,low}));const mesh=make(g,housing,ids.length,'AEGIS / boîtiers et gaines Blender '+toward);
  ids.forEach((id,i)=>mesh.setMatrixAt(i,transforms[id]));mesh.instanceMatrix.needsUpdate=true;
 }
 let states=null,screens=[];if(frames.length){
  states=make(createDoorControlGeometry(T,'led',{low}),glow,frames.length,'AEGIS / voyants de porte');
  frames.forEach((f,i)=>states.setMatrixAt(i,transforms[i]));states.instanceMatrix.needsUpdate=true;
  for(let phase=0;phase<3;phase++){
   const {tex,paint}=textureForPhase(T,phase,title);textures.push(tex);owned.push(paint);
   const mat=new T.MeshBasicMaterial({map:tex,toneMapped:false,name:'AEGIS / écran '+labels[phase][0]});mats.push(mat);
   const g=new T.PlaneGeometry(display.width,display.height).translate(display.x,display.y,display.z);
   const mesh=make(g,mat,frames.length,'AEGIS / écrans '+labels[phase][0]);mesh.count=0;screens.push(mesh);
  }
  void refreshDoto(()=>{if(!gone)for(let i=0;i<owned.length;i++){owned[i]();textures[i].needsUpdate=true;}});
 }
 let last='';function update(){if(gone||!states)return;const phase=frames.map(f=>Math.max(0,Math.min(2,f.phase()|0))).join('');if(phase===last)return;last=phase;const counts=[0,0,0];
  frames.forEach((f,i)=>{const k=+phase[i];states.setColorAt(i,color.setHex(colors[k]));screens[k].setMatrixAt(counts[k]++,transforms[i]);});
  if(states.instanceColor)states.instanceColor.needsUpdate=true;screens.forEach((m,k)=>{m.count=counts[k];m.instanceMatrix.needsUpdate=true;});
 }
 update();return{root,update,snapshot:()=>({panels:frames.length,pipeRuns:frames.length*2,phases:last,triangles:instances.reduce((n,m)=>n+tris(m.geometry)*m.count,0),draws:instances.filter(m=>m.count).length}),dispose(){if(gone)return;gone=true;root.removeFromParent();for(const m of instances)m.dispose();for(const g of geometries)g.dispose();for(const m of mats)m.dispose();for(const t of textures)t.dispose();}};
}
