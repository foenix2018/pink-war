import {merge} from './geo.js';
import {indexStationGeometry} from './m01bis-index-static.js';

export const ANNEX_PORTAL=Object.freeze({
 openAt:.97, stage:9, x:27.93, z:-49.655, clearX:Object.freeze([25.22,30.60]),
 title:'SAS 05 · ANNEXE',
 states:Object.freeze([
  Object.freeze({id:'verrouille',lines:['OUVRIR LES PORTES','COMMANDE DU SAS'],color:0xb38559}),
  Object.freeze({id:'chargement',lines:['LIAISON EN COURS','PRÉPARATION DE L’ANNEXE'],color:0x9ca5c3}),
  Object.freeze({id:'ouverture',lines:['ANNEXE PRÊTE','OUVERTURE DU SAS'],color:0x9bd5ed}),
  Object.freeze({id:'ouvert',lines:['PASSAGE LIBRE','ANNEXE 05'],color:0xa7e3d8}),
  Object.freeze({id:'indisponible',lines:['ANNEXE INDISPONIBLE','RECHARGER LA PARTIE'],color:0xc9746b}),
  Object.freeze({id:'verrouille',lines:['ACCÈS VERROUILLÉ','SÉCURISER L’AVENUE'],color:0xb38559})
 ])
});
export function annexPortalPhase({stage=0,ready=false,failed=false,door=0,blocked=false}={}){
 if(failed)return 4;
 if(stage<ANNEX_PORTAL.stage)return stage<8||blocked?5:0;
 if(!ready)return 1;
 return door>=ANNEX_PORTAL.openAt?3:2;
}
export function seesAnnexPortal(x,z){
 return x>17.8&&x<37.8&&z<-40.4&&z>-61.0;
}
function makeAtlas(T,makeCanvas){
 const canvas=makeCanvas?.()??(typeof document!=='undefined'?document.createElement('canvas'):null);
 if(!canvas)return null;
 canvas.width=256;canvas.height=64*ANNEX_PORTAL.states.length;const ctx=canvas.getContext('2d');
 for(const [i,s] of ANNEX_PORTAL.states.entries()){
  const y=i*64;
  ctx.fillStyle='#19242c';ctx.fillRect(0,y,256,64);
  ctx.strokeStyle='#637b84';ctx.strokeRect(4.5,y+4.5,247,55);
  const c='#'+s.color.toString(16).padStart(6,'0');
  ctx.fillStyle=c;ctx.fillRect(13,y+13,3,38);
  ctx.font='600 13px sans-serif';ctx.fillStyle='#c9dce1';ctx.fillText(ANNEX_PORTAL.title,22,y+21);
  ctx.font='700 18px sans-serif';ctx.fillStyle=c;ctx.fillText(s.lines[0],22,y+42);
  ctx.font='600 9px sans-serif';ctx.fillStyle='#9eafb7';ctx.fillText(s.lines[1],23,y+54);
 }
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=false;
 return t;
}
export function mountAnnexPortalV75(T,{source,makeCanvas}={}){
 const root=new T.Group();root.name='SAS 05 · portail de transition de l’annexe';
 const frameMaterial=new T.MeshStandardMaterial({name:'Cadre du sas · peinture et acier',vertexColors:true,metalness:.45,roughness:.65});
 const strips=new T.MeshStandardMaterial({name:'Lignes de guidage du sas',color:0xffffff,emissive:0xffffff,emissiveIntensity:.3,roughness:.48,metalness:.12});
 const center=ANNEX_PORTAL.x,z=ANNEX_PORTAL.z,parts=[],lightParts=[];
 const box=(list,color,x,y,z,w,h,d)=>{const a=new T.BoxGeometry(w,h,d).translate(x,y,z),g=a.toNonIndexed();a.dispose();list.push({g,color});};
 const zinc=0x94a6ad,steel=0x586773,dark=0x303b43,base=0x42515d;
 for(const [x,side] of [[25.119,-1],[30.741,1]]){
  // Slim receivers remain outside the specified playable opening.
  box(parts,base,x,1.56,z,.14,2.93,.106);
  box(parts,dark,x-side*.05,1.59,z+.065,.061,2.71,.031);
  box(parts,steel,x,.115,z,.162,.178,.134);
  for(const yy of [.40,1.22,2.21,2.83]){
   box(parts,dark,x+side*.030,yy,z+.070,.119,.130,.036);
   for(const d of [-.034,.034])box(parts,zinc,x+d,yy,z+.092,.024,.038,.019);
  }
  box(parts,base,x,.39,z+.116,.188,.18,.079);
  box(parts,base,x,2.833,z+.099,.155,.14,.065);
  for(const yy of [1.01,1.61,2.21])
   box(lightParts,0xffffff,x-side*.046,yy,z+.085,.020,.49,.011);
 }
 // Overhead identifier and linked status strip, above the old door head.
 box(parts,dark,center,3.456,z,.3+5.25,.126,.112);
 box(parts,steel,center,3.51,z+.036,1.066,.341,.097);
 box(parts,dark,center,3.514,z+.100,.973,.278,.059);
 for(const x of [25.28,30.58])
  box(parts,zinc,x,3.455,z+.069,.245,.173,.035);
 for(const x of [25.78,26.45,29.42,30.08])
  box(lightParts,0xffffff,x,3.439,z+.102,.39,.022,.010);
 // Low route markers hug the existing ribs; no collider in the central path.
 for(const x of [25.13,30.73])box(lightParts,0xffffff,x,.106,z+.137,.122,.021,.036);
 function finish(list,material,paint){
  const g=merge(list.map(e=>e.g));
  if(paint){
   const data=new Float32Array(g.attributes.position.count*3);let at=0;
   for(const {g,color} of list){const c=new T.Color(color);for(let i=0;i<g.attributes.position.count;i++)data.set([c.r,c.g,c.b],at+i*3);at+=g.attributes.position.count*3;}
   g.setAttribute('color',new T.BufferAttribute(data,3));
  }
  const bytes=indexStationGeometry(T,g);
  for(const {g} of list)g.dispose();
  const mesh=new T.Mesh(g,material);mesh.castShadow=false;mesh.receiveShadow=paint;root.add(mesh);return bytes;
 }
 const packing=[finish(parts,frameMaterial,true),finish(lightParts,strips,false)];
 const atlas=makeAtlas(T,makeCanvas);
 const display=new T.PlaneGeometry(.936,.232);
 const status=new T.Mesh(display,new T.MeshBasicMaterial({map:atlas,color:atlas?0xffffff:0x607a82,toneMapped:false}));
 status.name=ANNEX_PORTAL.title;status.position.set(center,3.513,z+.133);root.add(status);
 const displayUV=display.attributes.uv,originalV=Array.from({length:displayUV.count},(_,i)=>displayUV.getY(i));
 let phase=-1,updates=0,maps=false;
 function update(state){
  root.visible=seesAnnexPortal(state.x,state.z);
  const next=annexPortalPhase(state);
  if(next===phase)return;
  phase=next;updates++;
  const s=ANNEX_PORTAL.states[phase];
  strips.color.setHex(s.color);strips.emissive.setHex(s.color);
  strips.emissiveIntensity=phase===3?.65:phase===2?.82:.35;
  for(let i=0;i<displayUV.count;i++){
   const textureV=1-(phase*64+62-60*originalV[i])/(64*ANNEX_PORTAL.states.length);
   displayUV.setY(i,textureV);
  }
  displayUV.needsUpdate=true;
 }
 const ready=source?.ready?.then(ok=>{
  const a=source.materials?.[2];
  if(a){frameMaterial.map=a.map;frameMaterial.normalMap=a.normalMap;frameMaterial.normalScale.setScalar(.43);frameMaterial.needsUpdate=true;}
  return maps=!!ok&&!!frameMaterial.map;
 })??Promise.resolve(false);
 return {root,ready,update,stats:()=>({phase:ANNEX_PORTAL.states[phase]?.id,updates,visible:root.visible,atlasBytes:atlas?256*64*ANNEX_PORTAL.states.length*4:0,draws:root.children.length,maps,packing})};
}
