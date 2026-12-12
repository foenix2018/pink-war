import {THRESHOLD_BEACON_MESH} from './m19bis-threshold-beacon-mesh.js';
import {bridgeApproachSpan} from './m19bis-bridge-landing.js';

export function thresholdBeaconSites(p,low=false){
 const ids=low?[4,6,8,10,12,13,14,15]:[4,5,6,7,8,9,10,11,12,13,14,15];
 return ids.flatMap(i=>[-1,1].map(side=>({
  x:bridgeApproachSpan(p,i).x,z:p.z+side*(p.halfWidth-.19),y:p.y+.46,side
 })));
}

function softMap(T){
 const cv=document.createElement('canvas');cv.width=cv.height=64;
 const c=cv.getContext('2d'),g=c.createRadialGradient(32,32,1,32,32,30);
 g.addColorStop(0,'rgba(255,255,255,.82)');g.addColorStop(.32,'rgba(255,255,255,.44)');
 g.addColorStop(.67,'rgba(255,255,255,.14)');g.addColorStop(1,'rgba(255,255,255,0)');
 c.fillStyle=g;c.fillRect(0,0,64,64);return new T.CanvasTexture(cv);
}
export function addThresholdBeaconFinish(T,group,p,{part,block,bar,low}){
 const sites=thresholdBeaconSites(p,low),soft=softMap(T),pts=[],uv=[],rgb=[];
 const asset=Object.fromEntries(Object.entries(THRESHOLD_BEACON_MESH).map(([key,[v,t]])=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(v.length/3*2,2));
  g.setIndex(t);g.computeVertexNormals();return [key,g];
 }));
 for(const [i,s] of sites.entries()){
  const {x,y,z,side}=s;
  for(const [key,g] of Object.entries(asset)){
   const rotated=g.clone();
   if(side>0)rotated.rotateY(Math.PI);
   rotated.translate(x,y,z);part(key,rotated);rotated.dispose();
  }
  block('brushed',[x,y-.195,z+side*.135],[.68,.22,.11],.024);
  bar('iron',[x+.30,y-.096,z+side*.09],[x+.30,y-.09,z+side*.199],.026);
  for(const [kind,hz,hx,shift,h] of [[0,1.56,1.16,.91,.021],[1,.74,.66,.54,.022]]){
   const color=new T.Color(kind?0xf96159:0xd43a4b).multiplyScalar((kind?.33:.31)+.046*Math.sin(i*.61));
   for(const [u,v] of [[0,0],[1,1],[1,0],[0,0],[0,1],[1,1]]){
    pts.push(x+(2*u-1)*hx,p.y+h,z-side*shift+(2*v-1)*hz);
    uv.push(u,v);rgb.push(color.r,color.g,color.b);
   }
  }
 }
 Object.values(asset).forEach(g=>g.dispose());
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 const spill=new T.Mesh(geo,new T.MeshBasicMaterial({map:soft,vertexColors:true,
  transparent:true,blending:T.AdditiveBlending,opacity:.75,depthWrite:false,side:T.DoubleSide,toneMapped:false}));
 spill.name='10 / lueurs rasantes du tablier';group.add(spill);
 // Recessed lintel sits behind the full rise of the moving leaf.
 const {gate,y,z}=p;
 for(const side of [-1,1]){
  for(const [i,[zOff,py]] of [[5.38,1.18],[6.45,3.54],[7.87,5.92],[9.28,8.48]].entries()){
   const rz=z+side*zOff,x=gate-2.95;
   block('coal',[x+.33,y+py,rz],[1.04,2.1,.62],.083);
   block('brushed',[x-.24,y+py,rz],[.15,1.91,.54],.057);
   block('beaconLens',[x-.329,y+py+.01,rz],[.034,1.23,.20],.011);
   block('beaconHot',[x-.353,y+py+.05,rz],[.023,.97,.069],.009);
   bar('iron',[x+.30,y+py+.92,rz],[x+1.31,y+py+1.05,rz+side*.23],.072);
   if(i%2===0)block('black',[x-.34,y+py-.73,rz],[.032,.085,.31],.016);
  }
  block('brushed',[gate+1.52,y+15.0,z+side*4.68],[.79,11.63,.43],.04);
 }
 for(const v of [13.32,15.2,17.1,19.02]){
  block('archSteel',[gate+2.22,y+v,z],[.34,1.62,10.06],.08);
  block('brushed',[gate+1.97,y+v+.58,z],[.20,.22,9.81],.036);
  for(const s of [-1,1]){
   block('iron',[gate+1.87,y+v,z+s*4.68],[.58,.82,.59],.092);
   bar('brushed',[gate+1.53,y+v-.20,z+s*4.68],[gate+1.66,y+v-.20,z+s*4.68],.064);
  }
 }
 return sites.length;
}
