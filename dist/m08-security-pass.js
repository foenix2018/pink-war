import {cutJanusRect} from './m08-junctions.js';

export const SEC_LANE=Object.freeze({x1:-43.56,x2:-10.90,z1:-12.25,z2:-7.76});
const lerp=(a,b,t)=>a+(b-a)*t;
const rect=(x1,x2,z1,z2)=>({x1,x2,z1,z2});
const clip=(a,b)=>{const r=rect(Math.max(a.x1,b.x1),Math.min(a.x2,b.x2),Math.max(a.z1,b.z1),Math.min(a.z2,b.z2));return r.x2-r.x1>.002&&r.z2-r.z1>.002?r:null;};
export function partitionJanusSecurityLane(spine){
 const bed=spine.map(r=>clip(r,SEC_LANE)).filter(Boolean),out=spine.flatMap(r=>cutJanusRect(r,SEC_LANE));
 const edges=[-43.56,-39.60,-35.28,-30.66,-26.44,-21.65,-17.38,-13.02,-10.90],deck=[];
 for(let i=1;i<edges.length;i++){
  const x1=edges[i-1]+(i===1?0:.012),x2=edges[i]-(i===edges.length-1?0:.012);
  const c=lerp(-10.56,-9.54,.5+.49*Math.sin(i*2.7));
  for(const [j,z1,z2] of [[0,SEC_LANE.z1,c-.011],[1,c+.011,SEC_LANE.z2]]){
   const tile=rect(x1,x2,z1,z2);
   for(const r of bed){
    const p=clip(tile,r);
    if(p)deck.push({...p,finish:.925+.12*(.5+.5*Math.sin(i*7+j*3)),du:.43*Math.sin(i*4+j),dv:.21*j});
   }
  }
 }
 return {bed,out,deck};
}

const TONES=[['#172f3b','#679da9','#bed4d6'],['#182d37','#75aaba','#ced7da'],['#27333e','#839bb1','#bfc9d0'],['#2c303f','#928aa8','#c9c1d5']];
const LABELS=['QUAI / CAMÉRAS','ACCÈS / SAS','DRONES / TÉLÉMÉTRIE','ARCHIVES / ÉTAT'];
function drawFeed(ctx,i,w,h){
 const [body,accent,light]=TONES[i];
 ctx.fillStyle='#0c161e';ctx.fillRect(0,0,w,h);
 ctx.fillStyle=body;ctx.fillRect(6,23,w-12,h-30);
 ctx.fillStyle=accent;ctx.fillRect(6,7,3,11);ctx.fillRect(11,8,w-18,1);
 ctx.fillStyle=light;ctx.font='bold 11px sans-serif';ctx.fillText(LABELS[i],15,19);
 ctx.strokeStyle=accent;ctx.lineWidth=1.1;
 if(i<2){
  // Fictitious local sector diagrams: no outside imagery or real infrastructure.
  for(let k=0;k<8;k++){
   const x=18+k*26,h=(k%3)*8+12,z=56+5*Math.sin(i+k*2.1);
   ctx.strokeRect(x,z-h,16,h);
   ctx.beginPath();ctx.moveTo(x+8,z);ctx.lineTo(x+8,z+13+(k%2)*5);ctx.stroke();
   if((k+i)%2===0){ctx.fillStyle=accent;ctx.fillRect(x+4,z-h+4,7,2);}
  }
  ctx.beginPath();ctx.moveTo(16,79);ctx.lineTo(w-15,79);ctx.stroke();
 }else{
  for(let k=0;k<4;k++){
   ctx.beginPath();
   for(let j=0;j<52;j++){
    const x=15+j*4.2,z=40+k*15+4.1*Math.sin(j*(.32+k*.16)+i)+2.4*Math.cos(j*.88+k);
    if(j)ctx.lineTo(x,z);else ctx.moveTo(x,z);
   }
   ctx.stroke();
  }
 }
 for(let k=0;k<8;k++){
  ctx.fillStyle=k%3===0?light:accent;
  ctx.fillRect(15+k*29,h-15,14+(k%2)*6,2);
 }
}
export function createJanusSecurityFeeds(T){
 const maps=[],materials=[];
 for(let i=0;i<4;i++){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=112;
  drawFeed(canvas.getContext('2d'),i,256,112);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
  const m=new T.MeshBasicMaterial({name:'JANUS / '+LABELS[i],map,color:0xbbc5c6,toneMapped:false});
  materials.push(m);maps.push(map);
 }
 let dark=false;
 return {materials,setOffline(offline){if(dark===offline)return;dark=offline;for(const m of materials)m.color.setHex(offline?0x434c53:0xbbc5c6);},
 dispose(){for(const m of materials)m.dispose();for(const t of maps)t.dispose();}};
}

export const SECURITY_CORRIDOR_LAMPS=Object.freeze([-39.4,-30.2,-21.4,-12.1].map((x,i)=>Object.freeze({x,z:i%2?-7.45:-11.34,y:4.63})));
export const SECURITY_ROOM_LAMPS=Object.freeze([[-79.65,-30.45],[-69.1,-15.60],[-81.35,-35.1]].map(([x,z])=>Object.freeze({x,z,y:5.76})));
export function janusSecurityLights(){
 return [
  ...SECURITY_CORRIDOR_LAMPS.map(l=>({...l,aim:[l.x,.14,-10],angle:.70,color:0xd9e8f4,range:12,intensity:102})),
  ...SECURITY_ROOM_LAMPS.map((l,i)=>({...l,aim:i===2?[l.x-.55,2.13,-39.55]:[l.x-.66,.80,l.z+1.55],angle:.69,color:0xdce9f3,range:15,intensity:i===2?105:132}))
 ];
}
export function renderJanusSecurity({M,piece,floorRect,obstacles,low}){
 for(const l of [...SECURITY_CORRIDOR_LAMPS,...SECURITY_ROOM_LAMPS]){
  const y=l.y,roof=y<5?5:8;
  for(const s of [-1,1]){
   piece(M.agedSteel,l.x+s*.61,y+.17,l.z,.079,roof-y-.16,.084);
   piece(M.steel,l.x+s*.61,roof-.044,l.z,.275,.052,.23);
  }
  piece(M.bayBacking,l.x,y+.018,l.z,2.18,.16,.41);
  piece(M.steel,l.x,y-.012,l.z,2.21,.034,.43);
  piece(M.coolOpal,l.x,y-.020,l.z,1.92,.023,.24);
 }
 // Continuous elevated conduit on the corridor's existing wall. Panel segments
 // stop at x=-45/+5 junctions, completely outside both door sweeps.
 for(const sign of [-1,1]){
  const z=sign<0?-19.66:-.34;
  piece(M.agedSteel,-25,2.12,z,37.42,.115,.115);
  piece(M.bayLiner,-25,.20,z,37.42,.146,.114);
  for(let x=-42.6;x<-7.4;x+=4.68){
   piece(M.steel,x,2.07,z,.087,.211,.162);
   piece(M.bayBacking,x+.27,.347,z,3.83,.72,.106);
   piece(M.agedSteel,x+.27,1.076,z,3.83,.051,.109);
  }
 }
 const obs=obstacles.filter(x=>['console-row','desk'].includes(x.kind));
 for(const o of obs){
  const count=o.kind==='desk'?3:Math.max(1,Math.round(o.hx*2/2.4)),span=o.hx*2/count;
  for(let i=0;i<count;i++){
   const x=o.x-o.hx+(i+.5)*span,z=o.z+o.hz*.47;
   floorRect(M.joinSeal,x-span*.29,x+span*.29,z-.225,z+.225,.016);
   floorRect(M.serviceDeck,x-span*.27,x+span*.27,z-.193,z+.193,.019);
   if(i%2===0)for(const d of [-.135,.135])floorRect(M.agedSteel,x-.19,x+.19,z+d-.018,z+d+.018,.021);
  }
 }
 for(const z of [-12.22,-7.79])for(let x=-42.88;x<=-11.42;x+=5.71){
  floorRect(M.joinSeal,x,x+.90,z-.028,z+.028,.014);
  floorRect(M.routeCool,x+.06,x+.84,z-.014,z+.014,.016);
 }
 return {fixtures:SECURITY_CORRIDOR_LAMPS.length+SECURITY_ROOM_LAMPS.length,wallRuns:2,consoleRows:obs.length};
}
