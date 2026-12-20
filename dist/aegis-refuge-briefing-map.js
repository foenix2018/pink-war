import {STORY_MAPS} from './story-map-data.js';
import {projector} from './story-map-model.js';

import {REFUGE_CURRENT_LAYOUTS} from './refuge-briefing-current-data.js';
import {m03PreviewMaps} from './m03-reconstruction-campaign.js?v=canonique-2';

export const REFUGE_BRIEFING_MAPS=Object.freeze(m03PreviewMaps(STORY_MAPS).map(entry=>{
 const map={...entry,...REFUGE_CURRENT_LAYOUTS[entry.n]};
 return Object.freeze({...map,id:map.n,label:'NIVEAU '+String(map.n).padStart(2,'0')+' · '+map.t,
  url:map.photo===false?null:new URL('./art/story-map/chapter-'+String(map.n).padStart(2,'0')+'.webp',import.meta.url).href});
}));


const WIDTH=640,HEIGHT=360;
export function briefingUnderlayFits(source,image){
 const {W,H}=projector(source),ratio=(image.naturalWidth||image.width)/(image.naturalHeight||image.height);
 return Number.isFinite(ratio)&&Math.abs(ratio/(W/H)-1)<=.05;
}
function fit(w,h,sx,sy){
 if(!(sx>0&&sy>0))return [0,0];
 const k=Math.min(w/sx,h/sy);return [sx*k,sy*k];
}
// The display uses the very same map images as the campaign's map viewer.
// No level is booted from the Refuge, and no chapter data is changed.
export function makeRefugeBriefingDisplay(T,root,{x,y,z,sources=REFUGE_BRIEFING_MAPS,loadImage=null}){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=WIDTH;canvas.height=HEIGHT;
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 texture.anisotropy=4;texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;
 const material=new T.MeshBasicMaterial({map:texture,toneMapped:false,name:'Cartographie du refuge'});
 const geometry=new T.PlaneGeometry(3.21,1.71);
 const mesh=new T.Mesh(geometry,material);
 mesh.name='Briefing · plans des niveaux';mesh.position.set(x,y,z);
 // The front of the table faces the existing briefing station at lower z.
 mesh.rotation.set(-Math.PI*.5,0,Math.PI);mesh.renderOrder=3;mesh.userData.noWorldShadow=true;root.add(mesh);
 const byID=new Map(sources.map(m=>[String(m.id),m]));
 const loader=loadImage||(src=>new Promise((resolve,reject)=>{
  const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=src;
 }));
 const cache=new Map();let ticket=0,current=null,mode='idle',paints=0,loads=0,dead=false,preview=null;
 function syncPreview(){
  if(!preview?.isConnected){preview=null;return;}
  preview.getContext('2d')?.drawImage(canvas,0,0);
 }
 function frame(source,image=null,state='chargement'){
  ctx.fillStyle='#061820';ctx.fillRect(0,0,WIDTH,HEIGHT);
  ctx.strokeStyle='#35616b';ctx.lineWidth=1.5;ctx.strokeRect(4,4,632,352);
  ctx.fillStyle='#c9edf1';ctx.textAlign='left';ctx.textBaseline='middle';
  ctx.font='600 18px system-ui, sans-serif';ctx.fillText('AEGIS  /  TABLE DE BRIEFING',19,21);
  ctx.fillStyle='#7faeb5';ctx.textAlign='right';ctx.font='500 13px system-ui, sans-serif';
  ctx.fillText(source.label,619,21,355);
  if(image||state==='plan'){
   const P=projector(source);
   const [w,h]=fit(418,298,P.W,P.H);
   const dx=16+(418-w)/2,dy=41+(298-h)/2,k=w/P.W;
   const X=x=>dx+P.X(x)*k,Y=z=>dy+P.Y(z)*k;
   if(image){
    ctx.drawImage(image,dx,dy,w,h);ctx.fillStyle='rgba(4,26,34,.24)';ctx.fillRect(dx,dy,w,h);
   }else{
    ctx.fillStyle='#10272e';ctx.fillRect(dx,dy,w,h);
    ctx.strokeStyle='#224551';ctx.lineWidth=.6;
    for(let i=11;i<w;i+=11){ctx.beginPath();ctx.moveTo(dx+i,dy);ctx.lineTo(dx+i,dy+h);ctx.stroke();}
    for(let i=11;i<h;i+=11){ctx.beginPath();ctx.moveTo(dx,dy+i);ctx.lineTo(dx+w,dy+i);ctx.stroke();}
   }
   ctx.lineWidth=.85;ctx.strokeStyle='rgba(148,230,224,.42)';
   for(const [a,b,c,d,kind] of source.r)if(kind==='a'||kind==='r'||kind==='f'){
    ctx.strokeRect(Math.min(X(a),X(c)),Math.min(Y(b),Y(d)),Math.abs(X(a)-X(c)),Math.abs(Y(b)-Y(d)));
   }
   ctx.lineWidth=1.65;ctx.strokeStyle='#55c6c5';
   for(const line of source.p){ctx.beginPath();for(let i=0;i<line.length;i+=2){if(i)ctx.lineTo(X(line[i]),Y(line[i+1]));else ctx.moveTo(X(line[i]),Y(line[i+1]));}ctx.stroke();}
   ctx.font='600 10px system-ui, sans-serif';ctx.textAlign='center';
   for(const [i,d] of source.d.entries()){
    const x=X(d.x),y=Y(d.z);ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);
    ctx.fillStyle='#15373e';ctx.fill();ctx.strokeStyle='#b9efeb';ctx.lineWidth=1.25;ctx.stroke();
    ctx.fillStyle='#edfffb';ctx.fillText(String(i+1),x,y+.5);
   }
   ctx.strokeStyle='#2d5260';ctx.beginPath();ctx.moveTo(447,48);ctx.lineTo(447,335);ctx.stroke();
   ctx.textAlign='left';ctx.font='650 13px system-ui, sans-serif';ctx.fillStyle='#99c4cb';ctx.fillText('ZONES DU NIVEAU',459,56);
   const n=source.d.length,step=Math.min(23,254/Math.max(1,n));
   for(const [i,d] of source.d.entries()){
    ctx.font='650 11px system-ui, sans-serif';ctx.fillStyle='#b8e4e6';ctx.fillText(String(i+1).padStart(2,'0'),461,77+i*step);
    ctx.font='500 12px system-ui, sans-serif';ctx.fillStyle='#eef4f1';ctx.fillText(d.n,484,77+i*step,134);
   }
  }else{
   ctx.fillStyle='#7faeb5';ctx.textAlign='center';ctx.font='500 20px system-ui, sans-serif';
   ctx.fillText(state==='erreur'?'Plan indisponible':'Chargement du plan…',WIDTH/2,179);
  }
  texture.needsUpdate=true;paints++;syncPreview();
 }
 async function select(id){
  const source=byID.get(String(id));
  if(!source||dead)return false;
  if(current===source.id&&mode!=='erreur')return true;
  current=source.id;mode='chargement';const version=++ticket;
  if(!source.url){mode='affiché';frame(source,null,'plan');return true;}
  if(cache.has(current)){mode='affiché';frame(source,cache.get(current),'plan');return true;}
  frame(source);
  loads++;
  try{
   const img=await loader(source.url);
   if(dead||ticket!==version)return false;
   const usable=briefingUnderlayFits(source,img)?img:null;
   cache.set(current,usable);
   if(cache.size>3)cache.delete(cache.keys().next().value);
   mode='affiché';frame(source,usable,'plan');return true;
  }catch{
   if(!dead&&ticket===version){mode='affiché';cache.set(current,null);if(cache.size>3)cache.delete(cache.keys().next().value);frame(source,null,'plan');}
   return false;
  }
 }
 return {mesh,select,attachPreview(node){preview=node;node.width=WIDTH;node.height=HEIGHT;syncPreview();},snapshot:()=>({id:current,mode,paints,loads,cached:cache.size,width:WIDTH,height:HEIGHT}),dispose(){dead=true;ticket++;preview=null;cache.clear();mesh.removeFromParent();geometry.dispose();material.dispose();texture.dispose();}};
}
