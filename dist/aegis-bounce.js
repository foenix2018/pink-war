// Three independent 32/64 m decks on one UV channel. Indirect irradiance
// and occlusion are baked once at load time, including on shadowless phones.
import {REFUGE_STRUCTURE,REFUGE_DINING_CHAIRS,REFUGE_DOORS} from './aegis-refuge-layout.js?v=refuge-versant-v1';
import {APARTMENT_V3_FIXTURES} from './aegis-apartment-v3.js?v=carrelage-1';

export function deckUV(x,y,z){
 return [(x+32)/64,(z+12+64*Math.round(-y/4.6))/192];
}
export function bakeDecks(T,low,objects=[]){
 const size=low?256:512,scale=size/64;
 function surface(base){
  const c=document.createElement('canvas');c.width=size;c.height=size*3;
  const ctx=c.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,size,size*3);
  const texture=new T.CanvasTexture(c);texture.channel=1;texture.flipY=false;
  return {texture,ctx};
 }
 const ao=surface('#fff'),light=surface('#050708');
 light.texture.colorSpace=T.SRGBColorSpace;
 function pool(x,y,z,w,d,color){
  const [u,v]=deckUV(x,y,z),c=light.ctx;
  c.setTransform(w*scale,0,0,d*scale,u*size,v*size*3);
  const grad=c.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,color);grad.addColorStop(.52,color+'78');grad.addColorStop(1,color+'00');
  c.globalCompositeOperation='lighter';c.fillStyle=grad;c.fillRect(-1,-1,2,2);
 }
 function shadow(x,y,z,w,d,round=false){
  const [u,v]=deckUV(x,y,z),c=ao.ctx;
  c.setTransform(scale,0,0,scale,u*size,v*size*3);
  for(const pad of [.68,.34,.15,.035]){
   c.fillStyle='rgba(0,0,0,.32)';c.beginPath();
   if(round)c.ellipse(0,0,w/2+pad,d/2+pad,0,0,Math.PI*2);
   else c.roundRect(-w/2-pad,-d/2-pad,w+2*pad,d+2*pad,pad);
   c.fill();
  }
 }
 for(const a of [...REFUGE_STRUCTURE,...REFUGE_DINING_CHAIRS]){
  if(a.kind==='rail'||a.h<.15||Math.abs(a.y/4.6-Math.round(a.y/4.6))>.01)continue;
  shadow(a.x,a.y,a.z,a.w,a.d,a.id==='arbre-bac');
 }
 for(const a of objects)shadow(a.x,a.y,a.z,a.hx*2,a.hz*2);
 for(const {x,z,w,d,turn} of APARTMENT_V3_FIXTURES)shadow(x,0,z,turn?d:w,turn?w:d);
 for(const {x,y,z,width} of REFUGE_DOORS)pool(x,y,z,width*1.1,3.8,y===-9.2?'#669ac8':'#da9162');
 for(const {x,y,z,kind} of REFUGE_STRUCTURE)if(kind==='dining')pool(x,y,z,3.4,2.4,'#ffb66d');
 for(const x of [-23,-14,-5,4,13,22]){
  pool(x,0,13.4,4,2.7,'#eeb377');pool(x,-9.2,39,4,3,'#488eb2');
  pool(x,-4.6,14.4,4,3.4,'#f8b071');
 }
 for(const [x,z] of [[-18,22.4],[-22,33],[-15,33],[-20,48],[-9,48],[3,48],[14,48],[18,18]])pool(x,-4.6,z,6,5,'#dcac83');
 for(const z of [-10.65,-2.8]){
  pool(-6.4,0,z,2.7,4.6,'#ef9868');pool(-5,0,z+3.8,1.4,3.8,'#945539');
 }
 pool(7.7,0,7.3,4,4,'#61b0dc');pool(0,0,-8.5,4,6,'#eb9283');
 pool(0,-4.6,29.7,6,6,'#f2d8af');
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12;pool(2.6*Math.cos(a),-4.6,29.7+2.6*Math.sin(a),.83,.83,'#b52e4f');
 }
 return {ao:ao.texture,light:light.texture};
}
