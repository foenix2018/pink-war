import { Assembly, bevelBox, limb, matrix } from './geo.js';
import { JANUS_ORDERS as P,janusOrdersReadout } from './m18-janus-orders-plan.js';

export function renderJanusOrders(T,parent,mats,station,{compact=false}={}){
 const root=new T.Group();root.name='M18 / poste des ordres initiaux';root.userData.objectiveId=station.id;root.position.set(station.x,station.y,station.z);parent.add(root);
 const a=new Assembly(),dz=P.supportZ-P.z;
 const shape=(k,g,m=null)=>{a.add(g,mats[k],m,!compact);g.dispose();};
 const box=(k,x,y,z,w,h,d,r=.023,rx=0)=>shape(k,r?bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)/3),1):new T.BoxGeometry(w,h,d),matrix([x,y,z],[rx,0,0]));
 const bar=(k,p,q,r,r0=r,count=compact?6:9)=>shape(k,limb(p,q,r,r0,count));
 for(const [i,u] of P.units.entries()){
   const x=u.offset,z=dz,face=z-u.d/2+.134;
   box('dark',x,.090,z,u.w,.18,u.d,.036);
   box('paint',x,1.391,z,u.w-.074,2.50,u.d-.041,.051);
   box('polymer',x,1.43,face-.007,u.w-.18,2.31,.063,.029);
   for(const j of [0,1,2,3]){
    const h=.425+j*.366;
    box('dark',x,h,face-.061,u.w-.269,.319,.081,.023);
    box('steel',x,h+.044,face-.117,.43,.045,.086,.013);
    box(j%2?'ceramic':'copper',x+.397,h+.011,face-.112,.181,.074,.025,.009);
   }
   if(i===0){
    // Flat formats and dispatch cases, on an actual shelf.
    box('paint',x,1.886,face-.051,1.14,.074,.192,.019);
    for(let n=0;n<3;n++)box(n===0?'ceramic':'dark',x-.28+n*.283,2.042,face-.059,.242,.232,.16,.016);
   }else{
    box('paint',x,1.891,face-.053,1.15,.079,.186,.018);
    for(let n=0;n<7;n++)box(n%3===0?'copper':n%3===1?'polymer':'rust',x+(n-3)*.131,2.075,face-.049,.103,.288,.126,.012);
   }
   box('steel',x,2.555,z,u.w-.09,.147,u.d-.088,.021);
   for(const s of [-1,1])bar('dark',[x+s*.37,2.62,z+.16],[x+s*.37,2.745,z+.16],.059);
 }
 // The archive bench has a closed service back, with both ends open to
 // the surrounding hall. The back is solid and never clips either aisle.
 const rear=P.backZ-P.z;
 box('concrete',0,P.backHeight/2,rear,P.backWidth,P.backHeight,P.backDepth,.071);
 box('dark',0,.19,rear-.16,5.19,.36,.15,.035);
 box('steel',0,3.16,rear-.18,5.13,.14,.12,.028);
 for(const d of [-1,0,1]){
   const x=d*1.72;
   box('dark',x,1.58,rear-.181,1.49,2.52,.10,.040);
   box('concrete',x,1.59,rear-.237,1.31,2.34,.073,.028);
   for(const k of [-1,1])box('paint',x+k*.6,2.45,rear-.27,.06,.134,.044,.009);
 }
 for(const i of [-1,1]){
   bar('dark',[i*1.73,2.76,dz+.16],[i*1.73,2.76,rear-.287],.041);
   bar('copper',[i*1.73,2.76,rear-.287],[i*1.73,2.43,rear-.287],.037);
 }
 // Work lighting and conduit sit on top of the casework, not in the approaches.
 box('dark',0,2.771,dz+.16,3.98,.146,.24,.036);
 box('steel',0,2.751,dz-.11,2.08,.126,.185,.021);
 for(const d of [-1,1]){
    box('warm',d*.54,2.679,dz-.12,.92,.032,.13,.011);
    bar('copper',[d*.98,2.771,dz-.11],[d*1.73,2.78,dz+.14],.032);
 }
 // The central assembly occupies the original objective collider (.62×.68).
 box('dark',0,.085,0,.61,.17,.65,.045);
 for(const s of [-1,1]){
   box('paint',s*.202,.461,.096,.14,.735,.42,.043);
   bar('steel',[s*.205,.091,-.177],[s*.205,.170,-.177],.048,.043,6);
 }
 box('polymer',0,.485,.127,.308,.693,.28,.036);
 box('dark',0,.795,-.038,.534,.132,.467,.026);
 box('steel',0,1.102,.015,.581,.495,.209,.043,.27);
 box('polymer',0,1.102,-.090,.503,.391,.033,.020,.27);
 for(let j=0;j<5;j++)box(j===2?'copper':'paint',(j-2)*.082,.869,-.185,.065,.028,.060,.006);
 box('ceramic',-.098,.874,-.254,.127,.029,.057,.006);
 for(const k of [-1,1]){
   bar(k<0?'dark':'copper',[k*.14,.80,.256],[k*.14,.68,.283],.018);
   bar(k<0?'dark':'copper',[k*.14,.68,.283],[k*.14,.139,.275],.018);
 }
 a.build(root);for(const q of a.items)q.geometry.dispose();a.items.length=0;
 const status=new T.MeshBasicMaterial({color:0x384c62,toneMapped:false});
 const lamp=new T.Mesh(new T.BoxGeometry(.046,.070,.028),status);
 lamp.position.set(.248,1.232,-.068);root.add(lamp);
 let screen=null,label=null,stamp=null;
 function update(state){
   const info=janusOrdersReadout(state),key=[info.label,info.second].join('|');
   if(stamp===key)return;
   if(!screen){
     const cv=globalThis.document?.createElement('canvas'),ctx=cv?.getContext('2d');
     if(!ctx)return;
     cv.width=288;cv.height=208;
     const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
     const m=new T.Mesh(new T.PlaneGeometry(.452,.329),new T.MeshBasicMaterial({map:tex,toneMapped:false}));
     m.rotation.set(-.27,Math.PI,0,'YXZ');m.position.set(0,1.107,-.113);root.add(m);screen={ctx,tex,m};
   }
   stamp=key;label=info.label;
   const {ctx,tex}=screen;
   ctx.fillStyle='#102332';ctx.fillRect(0,0,288,208);
   ctx.font='600 20px monospace';ctx.fillStyle='#8fd0df';ctx.fillText('JANUS / ARCHIVES',14,31);
   ctx.fillStyle='#334e56';ctx.fillRect(15,48,259,2);
   ctx.fillStyle=info.tone==='done'?'#9df4c8':'#f1e0a4';ctx.font='bold 22px sans-serif';ctx.fillText(label,15,85);
   ctx.font='600 28px monospace';
   if(info.second!==null)ctx.fillText('00:'+String(info.second).padStart(2,'0'),15,135);
   else{ctx.font='600 16px monospace';ctx.fillText('REGISTRE DE SERVICE',15,130);}
   ctx.fillStyle='#597485';ctx.fillRect(15,158,105,4);ctx.fillRect(15,174,154,4);
   tex.needsUpdate=true;
 }
 return {lamp,update,stats:()=>({label,units:2,batches:a.meshes.length,model:'janus-ordres-v1'}),dispose(){
  root.removeFromParent();for(const m of a.meshes)m.geometry.dispose();
  lamp.geometry.dispose();status.dispose();
  if(screen){screen.tex.dispose();screen.m.geometry.dispose();screen.m.material.dispose();}
 }};
}
