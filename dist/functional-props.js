// Pink Wars — reusable recognizable world props for M02/M03/M04/Ligne 9/Couronne.
// Geometry is built once, merged by physically existing scene material, and never
// changes authored collision envelopes, objective coordinates or interaction IDs.
// Three.js MeshStandardMaterial supports WebGPURenderer and WebGL fallback.
import {Assembly,bevelBox,matrix,limb} from './geo.js';
export const FUNCTIONAL_PROP_REV='world-functional-props-2026-11-aaa-v2';
export const FUNCTIONAL_KINDS=Object.freeze([
 'forklift','railcar','cot','stretcher','bed','bench','desk','workbench',
 'counter','cabinet','rack','servers','batteries','generator','transformer','ticket-machine',
 'vending','scanner','terminal','security-desk','console','kiosk','booth','pump',
 'winch','chair','crate-stack','pipe-rack','jersey-barrier','cable-reel','industrial-press','casting-mould',
 'security-barricade','signal-monolith','stabilizer','crate','container','press','barrier','pod',
 'drill-tower','guardhouse','tank','coolant','antenna','mould','slag','drone',
 'monolith','fountain','piperack','valve','robot-arm','truck'
]);
export function createFunctionalProp(T,kind,{w=2,d=1,h=2,low=false,compact=false,M={},fitEnvelope=false}={}){
 if(!FUNCTIONAL_KINDS.includes(kind))return null;
 const root=new T.Group();root.name='PW / '+kind+' · géométrie fonctionnelle';
 root.userData.visualRevision=FUNCTIONAL_PROP_REV;
 const a=new Assembly(),swapBedAxis=['bed','cot','stretcher'].includes(kind)&&w>d;
 const W=swapBedAxis?Math.max(.35,d):Math.max(.35,w);
 const D=swapBedAxis?Math.max(.3,w):Math.max(.3,d),H=Math.max(.5,h);
 if(swapBedAxis)root.rotation.y=Math.PI/2;
 const material=(...names)=>names.map(n=>M[n]).find(v=>v&&v.isMaterial)||
   Object.values(M).find(v=>v&&v.isMaterial)||
   new T.MeshStandardMaterial({color:0x63707b,metalness:.55,roughness:.65});
 const steel=material('steel','galva','metal','stainless','plate','trim','white');
 const body=material('paintedMetal','white','panel','plate','helixWhite','paint','rust','metal');
 const shadow=material('dark','black','rubber','helixBlack','trim');
 const rubber=material('rubber','black','dark');
 const glass=material('glass','ice','screenOff','screen','helixBlack');
 const led=material('cyan','ledCyan','ledBlue','helix','blue','yellow','amber','neonAmber');
 const warm=material('yellow','amber','ledYellow','rust','wood');
 const textile=material('fabric','sheet','blanket','canvasBlue','tarp','white');
 const light=material('white','ceramic','helixWhite','paper','metal');
 function box(m,s,p,r=[0,0,0],v=.01){
   if(s.some(x=>x<=0))return;
   const g=v&&!(compact&&Math.min(...s)<.18)?bevelBox(...s,Math.min(v,...s.map(x=>x*.18)),low?1:2):new T.BoxGeometry(...s);
   a.add(g,m,matrix(p,r),!low);g.dispose();
 }
 function cyl(m,p,r,height,rot=[0,0,0],segments=low?9:16){
   const g=new T.CylinderGeometry(r,r,height,segments);a.add(g,m,matrix(p,rot),!low);g.dispose();
 }
 function tor(m,p,r,t,rot=[0,0,0],segments=low?12:20){
   const g=new T.TorusGeometry(r,t,4,segments);a.add(g,m,matrix(p,rot),!low);g.dispose();
 }
 function rod(m,u,v,r=.025){
   const g=limb(u,v,r,r,low?6:10);a.add(g,m,null,!low);g.dispose();
 }

 function shipping(){const crate=kind==='crate',t=Math.min(.06,W*.035,D*.06,H*.045);
  box(body,[W*.91,H*.84,D*.88],[0,H*.5,0],[],.022);
  for(const x of [-W*.46,W*.46])for(const z of [-D*.45,D*.45]){box(steel,[t*1.5,H*.94,t*1.5],[x,H*.5,z]);for(const y of [H*.06,H*.94])box(shadow,[t*2,t*2,t*2],[x,y,z]);}
  for(const y of [H*.05,H*.95]){for(const z of [-D*.45,D*.45])box(steel,[W*.94,t*1.5,t*1.5],[0,y,z]);for(const x of [-W*.46,W*.46])box(steel,[t*1.5,t*1.5,D*.92],[x,y,0]);}
  for(const q of [-1,1]){const z=q*D*.46,n=crate?4:Math.min(20,Math.max(5,Math.round(W/.42)));for(let i=0;i<n;i++)box(shadow,[t,H*.79,t*.6],[W*(-.42+.84*i/(n-1)),H*.5,z],[],0);
    if(crate){rod(steel,[-W*.40,H*.16,z],[W*.40,H*.84,z],t*.5);rod(steel,[-W*.40,H*.84,z],[W*.40,H*.16,z],t*.5);}}
  for(const q of [-1,1]){const x=q*W*.47;box(body,[t,H*.80,D*.84],[x,H*.5,0]);for(const z of [-D*.29,D*.29]){rod(steel,[x+q*t*.5,H*.15,z],[x+q*t*.5,H*.85,z],t*.45);for(const y of [H*.23,H*.77])box(steel,[t*1.2,t*2,t*2],[x,y,z]);}}
  for(const x of [-W*.31,W*.31])box(shadow,[W*.15,H*.09,D*.80],[x,H*.05,0]);}
 function press(){const r=Math.min(W,D)*.13;box(shadow,[W*.94,H*.12,D*.91],[0,H*.06,0]);for(const x of [-W*.40,W*.40])for(const z of [-D*.36,D*.36]){box(body,[W*.12,H*.83,D*.13],[x,H*.51,z],[],.022);box(steel,[W*.18,H*.07,D*.18],[x,H*.13,z]);}
  box(steel,[W*.92,H*.12,D*.87],[0,H*.88,0]);box(shadow,[W*.74,H*.10,D*.72],[0,H*.28,0]);cyl(body,[0,H*.72,0],r*1.45,H*.22);cyl(steel,[0,H*.54,0],r*.75,H*.20);box(steel,[W*.66,H*.10,D*.65],[0,H*.43,0]);for(const x of [-W*.31,W*.31])rod(steel,[x,H*.32,-D*.24],[x,H*.78,-D*.24],r*.35);box(body,[W*.14,H*.28,D*.24],[W*.34,H*.56,D*.32]);for(const y of [H*.48,H*.56,H*.64])cyl(led,[W*.34,y,D*.45],Math.min(.045,r*.4),.022,[Math.PI/2,0,0]);}
 function barrier(){const pts=[[-D*.47,0],[D*.47,0],[D*.47,H*.16],[D*.25,H*.51],[D*.13,H*.93],[-D*.13,H*.93],[-D*.25,H*.51],[-D*.47,H*.16]];const sh=new T.Shape();pts.forEach((p,i)=>i?sh.lineTo(...p):sh.moveTo(...p));sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth:W*.94,bevelEnabled:false});g.rotateY(Math.PI/2);g.translate(-W*.47,0,0);a.add(g,body,null,!low);g.dispose();for(const x of [-W*.36,W*.36])box(steel,[W*.10,H*.07,D*.30],[x,H*.93,0]);}
 function pod(){const r=Math.min(W,D)*.43; cyl(shadow,[0,H*.08,0],r*1.05,H*.16);cyl(steel,[0,H*.18,0],r,H*.07);cyl(steel,[0,H*.91,0],r,H*.14);const shell=new T.CylinderGeometry(r*.89,r*.89,H*.75,low?14:28,1,true);a.add(shell,glass,matrix([0,H*.55,0]),!low);shell.dispose();for(let i=0;i<6;i++){const t=i*Math.PI/3,x=Math.cos(t)*r*.95,z=Math.sin(t)*r*.95;rod(steel,[x,H*.17,z],[x,H*.9,z],r*.065);if(i%2===0)rod(led,[x*.89,H*.24,z*.89],[x*.89,H*.83,z*.89],r*.027);}for(const y of [H*.23,H*.85])tor(steel,[0,y,0],r*.92,r*.032,[Math.PI/2,0,0]);box(shadow,[r*.61,H*.18,r*.22],[0,H*.26,r*.84]);box(led,[r*.40,H*.09,.02],[0,H*.27,r*.94]);}

 // Normalized shape families. Open frames, curved shells, recessed openings, and
 // functional subassemblies are authored independently of material.
 function frustum(m,p,r1,r2,hh,rot=[0,0,0],n=low?12:24){const g=new T.CylinderGeometry(r1,r2,hh,n);a.add(g,m,matrix(p,rot),!low);g.dispose();}
 function ellipsoid(m,p,s){const g=new T.SphereGeometry(1,low?12:24,low?8:16);g.scale(...s);a.add(g,m,matrix(p),!low);g.dispose();}
 function profile(m,pts,depth,at){const sh=new T.Shape();pts.forEach((p,i)=>i?sh.lineTo(...p):sh.moveTo(...p));sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false,steps:1});g.translate(0,0,-depth/2);a.add(g,m,matrix(at),!low);g.dispose();}
 function drillTower(){
  const x=W*.43,z=D*.43,r=Math.min(.14,W*.038,D*.038),bottom=H*.06,top=H*.91;
  box(shadow,[W*.92,H*.08,D*.92],[0,H*.04,0]);
  for(const q of [-1,1])for(const k of [-1,1]){
   rod(steel,[q*x,bottom,k*z],[q*x*.70,top,k*z*.70],r);
   const count=Math.max(3,Math.min(10,Math.round(H/2.5)));
   for(let i=0;i<count;i++){const a0=i/count,a1=(i+1)/count,Y0=bottom+(top-bottom)*a0,Y1=bottom+(top-bottom)*a1,X0=x*(1-.30*a0),X1=x*(1-.30*a1),Z0=z*(1-.30*a0),Z1=z*(1-.30*a1);
    rod(body,[q*X0,Y0,k*Z0],[-q*X1,Y1,k*Z1],r*.56);
    rod(body,[q*X0,Y0,k*Z0],[q*X1,Y1,-k*Z1],r*.56);
    if(k===1)rod(steel,[-X1,Y1,q*Z1],[X1,Y1,q*Z1],r*.75);
    if(q===1)rod(steel,[k*X1,Y1,-Z1],[k*X1,Y1,Z1],r*.75);
   }
  }
  const rad=Math.min(W,D)*.15;
  cyl(steel,[0,H*.38,0],rad,H*.61);
  frustum(shadow,[0,H*.11,0],rad*.8,rad*1.6,H*.10);
  box(body,[W*.69,H*.055,D*.69],[0,H*.92,0]);
  cyl(warm,[0,H*.97,0],rad*.5,H*.045);
 }
 function guardhouse(){
  const post=Math.min(.12,W*.055,D*.055),floor=H*.07,sill=H*.41,top=H*.87;
  box(shadow,[W*.95,H*.12,D*.95],[0,H*.06,0]);
  for(const x of [-W*.44,W*.44])for(const z of [-D*.44,D*.44])box(steel,[post,H*.82,post],[x,H*.48,z]);
  for(const q of [-1,1]){
   box(body,[W*.86,H*.29,post],[0,H*.25,q*D*.43]);
   box(glass,[W*.86,H*.40,post*.32],[0,H*.63,q*D*.43]);
   box(steel,[W*.88,post,post],[0,sill,q*D*.43]);
   box(body,[post,H*.29,D*.86],[q*W*.43,H*.25,0]);
   box(glass,[post*.32,H*.40,D*.86],[q*W*.43,H*.63,0]);
  }
  box(body,[W*.96,H*.10,D*.96],[0,H*.92,0],[],.035);
  box(shadow,[W*.56,H*.36,post],[W*.12,H*.27,D*.44]);
  rod(steel,[W*.30,H*.25,D*.46],[W*.30,H*.35,D*.46],post*.17);
  box(steel,[W*.59,H*.07,D*.22],[0,H*.36,-D*.24]);
  box(led,[W*.42,H*.035,post*.4],[0,H*.88,D*.465]);
 }
 function tankShape(){
  const along=W>D,span=along?W:D,cross=along?D:W,r=Math.min(cross*.40,H*.31),len=Math.max(.1,span*.80-2*r),yy=H*.48,rot=along?[0,0,Math.PI/2]:[Math.PI/2,0,0];
  cyl(body,[0,yy,0],r,len,rot,low?16:32);
  for(const q of [-1,1]){
   const p=along?[q*len/2,yy,0]:[0,yy,q*len/2];ellipsoid(body,p,along?[r*.72,r,r]:[r,r,r*.72]);
   const s=along?[q*len*.32,yy,0]:[0,yy,q*len*.32];tor(steel,s,r*1.01,r*.045,along?[0,Math.PI/2,0]:[0,0,0]);
   const pad=along?[q*span*.23,yy-r-.07,0]:[0,yy-r-.07,q*span*.23];
   box(shadow,along?[span*.17,.15,cross*.75]:[cross*.75,.15,span*.17],pad);
  }
  cyl(steel,[0,yy+r+.07,0],r*.22,.14);cyl(shadow,[0,yy+r+.15,0],r*.13,.11);
  tor(warm,[0,yy+r+.18,0],r*.24,r*.035,[Math.PI/2,0,0]);
 }
 function coolantShape(){
  const r=Math.min(W*.27,D*.34,H*.23);
  box(shadow,[W*.86,H*.08,D*.83],[0,H*.04,0]);
  cyl(body,[0,H*.48,0],r,H*.63);
  ellipsoid(steel,[0,H*.80,0],[r,r*.36,r]);
  ellipsoid(steel,[0,H*.16,0],[r,r*.36,r]);
  for(const y of [H*.23,H*.44,H*.72])tor(steel,[0,y,0],r*1.02,r*.045,[Math.PI/2,0,0]);
  for(const q of [-1,1]){
   const x=q*W*.35;
   rod(steel,[x,H*.15,0],[x,H*.83,0],r*.15);
   rod(steel,[x,H*.83,0],[q*r*.54,H*.83,0],r*.15);
   for(const y of [H*.27,H*.63])cyl(warm,[x,y,0],r*.20,H*.045);
   tor(steel,[x,H*.47,r*.16],r*.23,r*.045);
  }
  box(shadow,[W*.28,H*.22,.08],[0,H*.46,r*.98]);
  box(led,[W*.20,H*.12,.025],[0,H*.49,r*1.06]);
 }
 function antennaShape(){
  const r=Math.min(W*.43,D*.43,H*.32);
  frustum(shadow,[0,H*.08,0],r*.38,r*.90,H*.15,[0,0,0],8);
  frustum(steel,[0,H*.35,0],r*.10,r*.18,H*.46);
  const g=new T.SphereGeometry(r,low?16:32,low?8:16,0,Math.PI*2,0,Math.PI*.39);g.scale(1,.42,1);g.rotateX(Math.PI*.69);a.add(g,steel,matrix([0,H*.69,0]),!low);g.dispose();
  const rimR=r*Math.sin(Math.PI*.39);
  tor(body,[0,H*.57,r*.11],rimR,r*.028,[Math.PI*.19,0,0]);
  for(const q of [-1,1])rod(steel,[q*r*.66,H*.62,0],[0,H*.79,r*.55],r*.035);
  rod(shadow,[0,H*.79,r*.45],[0,H*.84,r*.62],r*.11);
 }
 function mouldShape(){
  const n=kind==='slag'?1:Math.max(1,Math.min(4,Math.round(W/1.6))),span=W*.94/n;
  for(let i=0;i<n;i++){
   const x=-W*.47+(i+.5)*span,r=Math.min(span*.39,D*.39);
   frustum(shadow,[x,H*.10,0],r*.9,r*1.05,H*.17,[0,0,0],8);
   const g=new T.CylinderGeometry(r,r*.72,H*.68,low?8:16,1,true);a.add(g,body,matrix([x,H*.49,0]),!low);g.dispose();
   tor(steel,[x,H*.83,0],r*.98,r*.07,[Math.PI/2,0,0]);
   cyl(kind==='slag'?material('molten','moltenHot','amber','yellow'):i===1?material('molten','amber','yellow'):shadow,[x,H*.33,0],r*.77,H*.07);
   for(const q of [-1,1]){rod(steel,[x+q*r*.73,H*.24,0],[x+q*r,H*.80,0],r*.09);tor(shadow,[x+q*r*.87,H*.69,0],r*.15,r*.04);}
  }
 }
 function droneShape(){
  const r=Math.min(W,D)*.14,y=H*.43;
  ellipsoid(body,[0,y,0],[W*.24,H*.31,D*.25]);
  ellipsoid(glass,[0,y,D*.20],[W*.15,H*.13,D*.12]);
  for(const q of [-1,1])for(const k of [-1,1]){
   const x=q*W*.31,z=k*D*.31;
   rod(steel,[q*W*.12,y,k*D*.13],[x,y,z],Math.min(.05,r*.22));
   tor(shadow,[x,y,z],r,r*.18,[Math.PI/2,0,0]);
   cyl(steel,[x,y,z],r*.24,H*.22);
   for(const t of [-1,1])box(body,[r*1.45,.025,r*.24],[x,y+.015,z],[0,t*Math.PI*.25,0]);
   rod(steel,[x*.77,y-H*.10,z*.77],[x*.77,H*.04,z*.77],r*.12);
  }
  box(led,[W*.15,H*.045,.02],[0,y+H*.06,D*.32]);
 }
 function monolithShape(){
  const P=[[-W*.44,0],[W*.44,0],[W*.44,H*.10],[W*.31,H*.76],[W*.19,H*.97],[-W*.19,H*.97],[-W*.31,H*.76],[-W*.44,H*.10]];
  profile(body,P,D*.79,[0,0,0]);
  for(const q of [-1,1]){rod(steel,[q*W*.35,H*.08,D*.405],[q*W*.25,H*.76,D*.405],Math.min(.055,W*.04));rod(led,[q*W*.17,H*.17,D*.415],[q*W*.11,H*.82,D*.415],Math.min(.025,W*.023));}
  box(shadow,[W*.88,H*.10,D*.90],[0,H*.05,0]);
 }
 function fountainShape(){
  const r=Math.min(W,D)*.45;
  frustum(body,[0,H*.14,0],r,r*.85,H*.27,[0,0,0],low?12:28);
  const shell=new T.CylinderGeometry(r,r*.91,H*.47,low?12:28,1,true);a.add(shell,body,matrix([0,H*.47,0]),!low);shell.dispose();
  tor(steel,[0,H*.70,0],r,r*.055,[Math.PI/2,0,0]);cyl(material('water','glass'),[0,H*.42,0],r*.87,.025);
  frustum(steel,[0,H*.58,0],r*.08,r*.23,H*.28);cyl(steel,[0,H*.86,0],r*.06,H*.24);
 }
 function pipeRack(){
  const along=W>=D,span=along?W:D,cross=along?D:W;
  const loc=(u,y,v)=>along?[u,y,v]:[v,y,u],r=Math.min(.13,cross*.09,H*.07);
  const bays=Math.max(2,Math.min(5,Math.ceil(span/2.4)));
  for(let i=0;i<bays;i++){const u=span*(-.45+.90*i/(bays-1));for(const q of [-1,1])rod(shadow,loc(u,0,q*cross*.32),loc(u,H*.95,q*cross*.32),r*.85);for(const y of [H*.28,H*.55,H*.82])rod(steel,loc(u,y,-cross*.40),loc(u,y,cross*.40),r*.7);}
  for(const y of [H*.29,H*.55,H*.81])for(const q of [-1,1])rod(body,loc(-span*.46,y,q*cross*.21),loc(span*.46,y,q*cross*.21),r);
 }


 // Complete physical fallback models for streamed Blender assets.
 function valveShape(){
  const r=Math.min(W,D,H)*.24, y=H*.37;
  box(shadow,[W*.85,H*.07,D*.87],[0,H*.035,0]);
  const along=W>=D,len=along?W:D;
  const rot=along?[0,0,Math.PI/2]:[Math.PI/2,0,0];
  const p=u=>along?[u,y,0]:[0,y,u];
  cyl(body,p(0),r*.80,len*.77,rot);
  for(const q of [-1,1]){
   cyl(steel,p(q*len*.38),r*1.23,len*.07,rot);
   for(let j=0;j<8;j++){const a=j*Math.PI/4,s=r*1.07,pt=along?[q*len*.42,y+Math.cos(a)*s,Math.sin(a)*s]:[Math.sin(a)*s,y+Math.cos(a)*s,q*len*.42];cyl(shadow,pt,r*.10,len*.022,rot,6);}
  }
  ellipsoid(body,[0,y,0],[r*1.18,r*1.18,r*1.18]);
  frustum(steel,[0,H*.58,0],r*.38,r*.76,H*.23);
  cyl(steel,[0,H*.76,0],r*.19,H*.20);
  const wr=Math.min(W,D)*.39;
  tor(warm,[0,H*.90,0],wr,Math.min(.035,wr*.10),[Math.PI/2,0,0]);
  for(let j=0;j<4;j++){const a=j*Math.PI/2;rod(steel,[0,H*.90,0],[Math.cos(a)*wr,H*.90,Math.sin(a)*wr],r*.13);}
  cyl(shadow,[0,H*.90,0],r*.30,H*.05);
 }
 function robotArm(){
  const r=Math.min(W,D)*.31;
  frustum(shadow,[0,H*.06,0],r*.94,r*1.35,H*.12,[0,0,0],12);
  cyl(steel,[0,H*.14,0],r*.90,H*.08);
  const pts=[[0,H*.20,0],[-W*.19,H*.51,-D*.12],[W*.13,H*.80,D*.08],[W*.28,H*.64,D*.19]];
  for(let j=0;j<pts.length-1;j++){
   const A=pts[j],B=pts[j+1],v=new T.Vector3(...B).sub(new T.Vector3(...A)),p=new T.Vector3(...A).addScaledVector(v,.5),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());
   const g=new T.CylinderGeometry(r*(j===2?.28:.55),r*(j===2?.40:.72),v.length(),low?8:16);
   a.add(g,body,new T.Matrix4().compose(p,q,new T.Vector3(1,1,1)),!low);g.dispose();
   ellipsoid(steel,A,[r*.68,r*.68,r*.68]);cyl(shadow,A,r*.52,r*.45,[Math.PI/2,0,0]);
   rod(steel,[A[0],A[1],A[2]-r*.44],[B[0],B[1],B[2]-r*.44],r*.13);
  }
  const E=pts[3];ellipsoid(shadow,E,[r*.40,r*.38,r*.40]);
  for(const q of [-1,1])rod(steel,[E[0]+q*r*.25,E[1]-.06,E[2]],[E[0]+q*r*.43,E[1]-r*.65,E[2]+r*.20],r*.12);
  const A=pts[1],B=pts[2];rod(rubber,[A[0],A[1]+r*.44,A[2]],[B[0],B[1]+r*.40,B[2]],r*.08);
 }
 function freightTruck(){
  // Long axis Z: articulated tractor and trailer, wheels, chassis, cab and windscreen.
  const tw=W*.91,tl=D*.94,r=Math.min(W*.19,H*.15,D*.08),cabZ=-tl*.34,cabD=tl*.25,cabH=H*.74;
  box(shadow,[tw*.80,H*.12,tl],[0,H*.24,0],[],.025);
  for(const z of [-tl*.40,-tl*.17,tl*.28,tl*.40])for(const q of [-1,1]){
   const x=q*tw*.39;cyl(rubber,[x,r,z],r,r*.56,[0,0,Math.PI/2],low?12:24);cyl(steel,[x+q*r*.28,r,z],r*.54,.045,[0,0,Math.PI/2],low?10:18);
  }
  // A contoured cab extruded across its width; the sloping windshield is a separate plane.
  const p=[[-cabD*.48,H*.24],[cabD*.48,H*.24],[cabD*.48,cabH],[-cabD*.14,cabH],[-cabD*.48,H*.50]];
  const sh=new T.Shape();p.forEach((v,i)=>i?sh.lineTo(...v):sh.moveTo(...v));sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth:tw*.91,bevelEnabled:false});g.translate(0,0,-tw*.455);g.rotateY(-Math.PI/2);a.add(g,body,matrix([0,0,cabZ]),!low);g.dispose();
  box(glass,[tw*.78,H*.20,.06],[0,H*.62,cabZ-cabD*.31],[.43,0,0],.008);
  for(const q of [-1,1]){box(glass,[.025,H*.23,cabD*.43],[q*tw*.465,H*.61,cabZ]);rod(steel,[q*tw*.47,H*.52,cabZ-cabD*.31],[q*tw*.50,H*.62,cabZ-cabD*.45],.024);box(shadow,[.08,H*.12,cabD*.10],[q*tw*.51,H*.64,cabZ-cabD*.45]);}
  box(shadow,[tw*.66,H*.19,.06],[0,H*.34,cabZ-cabD*.49]);for(let k=0;k<5;k++)box(steel,[tw*.58,.025,.035],[0,H*.28+k*H*.025,cabZ-cabD*.50]);
  for(const q of [-1,1])box(light,[tw*.19,H*.08,.035],[q*tw*.32,H*.28,cabZ-cabD*.51]);
  const tz=tl*.16,td=tl*.60;
  box(body,[tw*.94,H*.65,td],[0,H*.61,tz],[],.035);
  for(const q of [-1,1])for(let k=0;k<12;k++)box(steel,[.025,H*.58,.045],[q*tw*.475,H*.61,tz+td*(-.45+.90*k/11)]);
  for(const q of [-1,1])for(const y of [H*.34,H*.88])box(steel,[.045,.065,td],[q*tw*.48,y,tz]);
  for(const q of [-1,1]){rod(steel,[q*tw*.27,H*.33,tz+td*.505],[q*tw*.27,H*.88,tz+td*.505],.028);box(warm,[tw*.12,.075,.035],[q*tw*.35,H*.27,tz+td*.51]);}
 }

 const sides=[-1,1],face=D/2-.025,foot=(px,pz)=>box(steel,[.075,H-.18,.075],[px,H*.5,pz]);
 function table(){
   const y=Math.min(H,.93);
   box(shadow,[W,.09,D],[0,y-.04,0],[],.015);
   box(steel,[W-.045,.04,D-.045],[0,y+.02,0],[],.012);
   for(const x of [-W*.45,W*.45])for(const z of [-D*.43,D*.43]){
     box(steel,[.068,y-.13,.068],[x,(y-.13)*.5,z],[],.005);
   }
   for(const z of [-D*.41,D*.41])box(shadow,[W-.16,.046,.035],[0,y*.37,z]);
   if(kind==='workbench'||kind==='counter'){
     box(body,[W*.40,.31,D*.42],[-W*.22,y*.60,-D*.20],[],.012);
     for(let i=0;i<3;i++){
       box(steel,[W*.34,.075,.025],[-W*.22,y*.40+i*.13,-D*.20+D*.21],[],.005);
       box(shadow,[W*.13,.018,.029],[-W*.22,y*.41+i*.13,-D*.20+D*.23]);
     }
     box(shadow,[W*.42,.045,D*.35],[W*.24,y*.54,-D*.19]);
     if(kind==='workbench'){
       box(steel,[W*.14,.22,.18],[W*.22,y+.17,0]);
       cyl(shadow,[W*.22,y+.3,0],.055,.10,[0,0,Math.PI/2]);
     }
   }
 }
 function bench(){
  const y=Math.min(.55,H*.74);
  box(steel,[W,.075,D],[0,y,0],[],.014);
  box(body,[W-.07,.043,D-.07],[0,y+.055,0],[],.013);
  for(const x of [-W*.44,W*.44])for(const z of [-D*.39,D*.39])
    box(shadow,[.07,y-.08,.06],[x,(y-.08)*.5,z],[],.005);
  for(const x of [-W*.44,W*.44])rod(steel,[x,y-.04,-D*.37],[x,y+.45,-D*.37],.025);
  box(steel,[W-.11,.20,.052],[0,y+.35,-D*.37],[-.15,0,0],.009);
 }
 function bed(){
   const y=Math.min(.55,H*.48);
   for(const x of [-W*.43,W*.43])rod(steel,[x,y,-D*.46],[x,y,D*.46],.027);
   for(const z of [-D*.44,D*.44]){
     rod(steel,[-W*.44,y,z],[W*.44,y,z],.023);
     for(const x of [-W*.44,W*.44]){
       rod(steel,[x,.08,z],[x,y,z],.028);
       cyl(rubber,[x,.085,z],.065,.05,[0,0,Math.PI/2]);
     }
   }
   box(shadow,[W-.08,.095,D-.07],[0,y+.016,0],[],.017);
   box(textile,[W-.12,.085,D-.11],[0,y+.103,0],[],.038);
   box(light,[W*.54,.09,D*.22],[0,y+.185,D*.32],[],.034);
   box(textile,[W-.15,.045,D*.46],[0,y+.15,-D*.20],[],.014);
   for(const z of [-D*.39,D*.26])rod(steel,[-W*.46,y+.22,z],[-W*.46,y+.23,z+.045],.024);
   rod(steel,[-W*.46,y+.25,-D*.39],[-W*.46,y+.25,D*.30],.020);
   if(kind==='bed')for(const x of sides){
     rod(steel,[x*W*.43,y,-D*.42],[x*W*.43,y+.30,-D*.42],.018);
     rod(steel,[x*W*.43,y,-D*.25],[x*W*.43,y+.30,-D*.25],.018);
   }
 }
 function storage(){
   const doorType=kind==='cabinet'||kind==='rack'||kind==='servers'||kind==='batteries';
   const columns=Math.max(2,Math.min(5,Math.round(W/.64)));
   box(steel,[W,.09,D],[0,H-.046,0],[],.014);
   box(shadow,[W,.075,D],[0,.045,0],[],.008);
   for(const x of [-W*.47,W*.47])box(steel,[.065,H-.10,D-.05],[x,H*.5,0],[],.008);
   box(shadow,[W-.11,H-.20,.036],[0,H*.5,-D*.46],[],.008);
   for(let i=1;i<columns;i++)box(steel,[.025,H-.14,D-.1],[-W/2+i*W/columns,H*.51,0],[],.003);
   for(let k=0;k<columns;k++){
     const x=-W/2+(k+.5)*W/columns;
     const fw=W/columns-.055;
     if(kind==='servers'||kind==='rack'){
       for(let r=0;r<(low?5:9);r++){
         const y=.23+r*(H-.36)/(low?5:9);
         box(body,[fw,.09,D*.20],[x,y,face-.08],[],.008);
         box(shadow,[fw*.75,.03,.020],[x,y,face+.013]);
         box(led,[.035,.018,.02],[x-fw*.37,y,face+.027]);
       }
     }else if(kind==='batteries'){
       for(let row=0;row<3;row++){
         const y=.39+row*(H-.65)/3;
         box(shadow,[fw*.85,.18,D*.36],[x,y,-D*.04],[],.018);
         cyl(steel,[x,y,face+.015],.040,.035,[Math.PI/2,0,0]);
         box(warm,[fw*.50,.026,.02],[x,y+.09,face+.014]);
       }
     }else{
       box(body,[fw,H-.21,.030],[x,H*.50,face],[],.010);
       box(shadow,[fw*.62,.034,.015],[x,H*.74,face+.025]);
       for(let j=0;j<(low?2:4);j++)box(shadow,[fw*.48,.011,.014],[x,H*.70-j*.043,face+.033],[],0);
       box(steel,[.027,.17,.036],[x+fw*.31,H*.50,face+.036]);
     }
   }
 }
 function cabinetMachine(){
   const machine=kind==='terminal'||kind==='ticket-machine'||kind==='vending'||kind==='console'||kind==='security-desk'||kind==='kiosk'||kind==='booth';
   const tall=kind==='ticket-machine'||kind==='vending'||kind==='terminal';
   if(kind==='security-desk'||kind==='console'){
     table();
     box(shadow,[W*.68,.09,D*.60],[0,H*.91,-D*.12]);
     box(glass,[W*.50,.055,D*.48],[0,H*.94,-D*.12],[-.28,0,0]);
     for(const x of [-W*.3,W*.3])box(steel,[.08,.30,.08],[x,H*.72,-D*.28]);
     return;
   }
   // A shallow kiosk is an open booth, while a vending machine is enclosed.
   if(kind==='booth'||kind==='kiosk'){
     for(const x of [-W*.46,W*.46])for(const z of [-D*.43,D*.43])box(steel,[.08,H,.08],[x,H/2,z]);
     box(steel,[W,.11,D],[0,H-.055,0],[],.015);
     box(body,[W,.42,D*.36],[0,.27,-D*.28],[],.01);
     box(shadow,[W*.60,.075,D*.38],[0,.77,-D*.26],[],.009);
     if(kind==='kiosk'){
       box(steel,[W*.7,.05,.05],[0,H*.65,face]);
       box(led,[W*.38,.12,.022],[0,H*.82,face+.024]);
     }
     return;
   }
   const y=H/2;
   box(body,[W,H,D],[0,y,0],[],.035);
   box(shadow,[W-.16,H-.19,.055],[0,y,face+.017],[],.012);
   if(tall){
     const screenY=kind==='vending'?H*.65:H*.70;
     box(steel,[W*.72,H*.36,.060],[0,screenY,face+.061],[],.012);
     box(glass,[W*.65,H*.29,.022],[0,screenY,face+.102],[],.007);
     if(kind==='vending'){
       for(let row=0;row<3;row++)for(let col=0;col<3;col++){
         const x=(col-1)*W*.18,z=face+.118,yy=screenY+(row-1)*H*.088;
         cyl(warm,[x,yy,z],.050,.020,[Math.PI/2,0,0],8);
       }
     }
     box(shadow,[W*.52,.08,.03],[0,H*.30,face+.075]);
     box(steel,[W*.34,.025,.035],[0,H*.30,face+.099],[],.002);
     for(let j=0;j<4;j++)box(led,[.018,.018,.015],[W*.32,H*.53-j*.058,face+.09],[],0);
   }
 }
 function scanner(){
   // Structurally open portal; collisions are still controlled by stage layout.
   for(const x of [-W*.44,W*.44]){
     box(body,[W*.10,H*.94,D*.67],[x,H*.47,0],[],.035);
     box(shadow,[W*.065,H*.57,D*.30],[x,H*.50,face-.16],[],.009);
     for(const y of [.66,H*.65,H*.78])box(led,[.020,.055,D*.24],[x-Math.sign(x)*W*.057,y,0],[],.003);
   }
   box(body,[W*.97,.18,D*.68],[0,H-.09,0],[],.015);
   box(shadow,[W*.60,.11,D*.42],[0,H-.18,0],[],.007);
   box(led,[W*.50,.022,D*.19],[0,H-.184,0],[],.003);
 }
 function generator(){
   box(shadow,[W,.15,D],[0,.14,0],[],.014);
   box(body,[W*.95,H*.66,D*.89],[0,H*.48,0],[],.045);
   box(shadow,[W*.73,H*.40,.045],[0,H*.46,face],[],.018);
   for(let row=0;row<(low?6:12);row++)box(steel,[W*.65,.022,.035],[0,H*.29+row*H*.025,face+.041],[],.002);
   for(const x of [-W*.32,W*.32]){
     cyl(shadow,[x,H*.82,0],D*.18,.06);
     tor(steel,[x,H*.85,0],D*.165,.016,[Math.PI/2,0,0]);
   }
   box(steel,[W*.32,H*.13,.027],[W*.27,H*.72,face+.055],[],.007);
   for(const x of [-W*.30,-W*.17,-W*.04])cyl(led,[x,H*.72,face+.073],.022,.024,[Math.PI/2,0,0],8);
   cyl(steel,[-W*.36,H*.93,-D*.20],.08,H*.25);
 }
 function transformer(){
   // High-voltage transformer, not a diesel generator with the wrong label.
   box(shadow,[W,.17,D],[0,.14,0],[],.018);
   box(body,[W*.80,H*.57,D*.77],[0,H*.42,0],[],.05);
   for(const side of [-1,1]){
     for(let j=0;j<(low?5:10);j++){
       const x=-W*.32+j*W*.64/(low?4:9);
       box(steel,[.025,H*.39,.045],[x,H*.42,side*D*.395],[],.004);
     }
     box(shadow,[W*.64,.10,.036],[0,H*.62,side*D*.412]);
   }
   for(let k=0;k<3;k++){
     const x=(k-1)*W*.23;
     cyl(shadow,[x,H*.77,0],Math.min(W*.105,.21),.22);
     for(let j=0;j<4;j++)cyl(steel,[x,H*.84+j*.086,0],Math.min(W*.12,.24),.023,[],low?9:14);
     cyl(led,[x,H*.84+4*.086,0],.060,.052);
   }
   for(const x of [-W*.32,W*.32])box(steel,[.08,.24,.085],[x,H*.82,-D*.30]);
 }
 function locomotive(){
   const wheelRadius=Math.min(.36,D*.18);
   box(shadow,[W,.30,D*.91],[0,.52,0]);
   box(body,[W-.18,H*.62,D*.94],[0,H*.45,0],[],.055);
   box(steel,[W-.15,.11,D*.98],[0,H*.78,0],[],.025);
   for(const x of [-W*.45,W*.45]){
     box(shadow,[.07,H*.45,.036],[x,H*.45,face+.008],[],.004);
   }
   for(let i=0;i<Math.max(3,Math.round(W/1.7));i++){
     const x=-W*.39+i*(W*.78)/Math.max(2,Math.round(W/1.7)-1);
     box(glass,[W*.075,H*.21,.030],[x,H*.56,face+.040],[],.012);
     box(glass,[W*.075,H*.21,.030],[x,H*.56,-face-.04],[],.012);
   }
   for(const x of [-W*.33,W*.33])for(const z of [-D*.45,D*.45]){
     cyl(rubber,[x,wheelRadius,z],wheelRadius,.13,[Math.PI/2,0,0]);
     cyl(steel,[x,wheelRadius,z+Math.sign(z)*.08],wheelRadius*.55,.025,[Math.PI/2,0,0]);
   }
   for(const z of [-D*.45,D*.45])box(steel,[W*.9,.10,.10],[0,.76,z],[],.007);
   for(const x of [-W*.39,W*.39])box(led,[.12,.10,.028],[x,H*.52,face+.052]);
 }
 function forklift(){
   const fr=Math.min(.37,D*.27),y=.6;
   box(shadow,[W*.93,.26,D*.74],[0,.53,0],[],.08);
   box(warm,[W*.59,.50,D*.61],[-W*.13,.96,0],[],.085);
   box(shadow,[W*.38,.22,D*.41],[-W*.25,1.22,-D*.04],[],.052);
   box(shadow,[W*.21,.12,D*.22],[-W*.20,1.49,-D*.07],[],.015);
   rod(steel,[-W*.18,1.38,0],[-W*.06,1.83,-D*.13],.032);
   cyl(shadow,[-W*.06,1.86,-D*.13],.16,.035,[0,0,Math.PI/2]);
   for(const x of [-W*.31,W*.30])for(const z of [-D*.39,D*.39]){
     cyl(rubber,[x,fr,z],fr,.18,[Math.PI/2,0,0]);
     cyl(steel,[x,fr,z+Math.sign(z)*.10],fr*.57,.028,[Math.PI/2,0,0]);
   }
   const forkX=W*.42;
   for(const z of [-D*.28,D*.28]){
     box(steel,[.095,Math.min(H*.89,2.8),.13],[forkX,H*.48,z],[],.014);
     box(shadow,[.065,Math.min(H*.77,2.4),.026],[forkX+.07,H*.48,z]);
     box(steel,[W*.52,.075,.12],[forkX-W*.25,.25,z],[],.008);
     box(shadow,[W*.33,.024,.025],[forkX-W*.20,.315,z],[],.003);
   }
   box(steel,[.12,H*.26,D*.73],[forkX,H*.20,0]);
   box(steel,[W*.88,.11,D*.77],[0,Math.min(H-.055,2.45),0],[],.01);
   for(const x of [-W*.38,W*.33])for(const z of [-D*.32,D*.32])
     rod(steel,[x,.94,z],[x,Math.min(H-.14,2.4),z],.025);
 }
 function pumpWinch(){
   const winch=kind==='winch';
   box(shadow,[W,.16,D],[0,.15,0],[],.018);
   box(body,[W*.78,H*.55,D*.66],[0,H*.42,0],[],.039);
   const R=Math.min(H*.24,D*.36);
   if(winch){
     cyl(shadow,[0,H*.72,0],R,W*.70,[0,0,Math.PI/2]);
     cyl(steel,[-W*.36,H*.72,0],R*1.18,.075,[0,0,Math.PI/2]);
     cyl(steel,[W*.36,H*.72,0],R*1.18,.075,[0,0,Math.PI/2]);
     for(let i=0;i<(low?3:6);i++)tor(steel,[0,H*.72,0],R*(.61+i*.048),.012,[0,Math.PI/2,0],12);
     rod(steel,[W*.36,H*.72,0],[W*.47,H*.91,.23],.034);
     cyl(shadow,[W*.47,H*.91,.23],.06,.10);
   }else{
     cyl(shadow,[0,H*.72,0],R,W*.47,[0,0,Math.PI/2]);
     cyl(steel,[W*.25,H*.72,0],R*.78,.07,[0,0,Math.PI/2]);
     tor(steel,[W*.30,H*.72,0],R*.58,.02,[0,Math.PI/2,0]);
     cyl(steel,[-W*.25,H*.72,0],R*.46,.09,[0,0,Math.PI/2]);
     rod(steel,[W*.30,H*.72,0],[W*.48,H*.49,-D*.38],.08);
     rod(steel,[-W*.36,H*.63,D*.33],[-W*.36,H*.37,D*.40],.065);
     for(const z of [-D*.37,D*.37])box(warm,[.12,.045,.10],[W*.40,.48,z]);
   }
 }
 function chair(){
   const y=Math.min(H*.48,.58);
   box(shadow,[W*.73,.14,D*.67],[0,y,0],[],.05);
   box(body,[W*.76,H*.34,.12],[0,y+H*.26,D*.34],[-.16,0,0],.042);
   cyl(steel,[0,y*.52,0],.053,y);
   for(let k=0;k<5;k++){
     const a=k*Math.PI*2/5;
     rod(shadow,[0,.16,0],[Math.sin(a)*W*.45,.13,Math.cos(a)*D*.43],.032);
     cyl(rubber,[Math.sin(a)*W*.45,.10,Math.cos(a)*D*.43],.06,.055,[Math.PI/2,0,0],8);
   }
   for(const x of [-W*.39,W*.39]){
     rod(steel,[x,y-.10,-D*.15],[x,y+.16,D*.12],.027);
     box(shadow,[.07,.065,D*.41],[x,y+.17,D*.02]);
   }
 }
 // Distinct construction, not rounded placeholder volumes. All dimensions fit the collision hull.
 function crateStack(){
   const wood=material('wood','paintedMetal','plate'),count=H>1.05?2:1,hh=H/count;
   for(let i=0;i<count;i++){
    const y=i*hh, cw=W*(i?.85:.96), cd=D*(i?.85:.96),t=Math.min(.065,hh*.11,cw*.09,cd*.09);
    box(shadow,[cw,.08,cd],[0,y+.04,0]);
    box(wood,[cw*.87,hh*.76,cd*.87],[0,y+hh*.48,0],[],t*.55);
    for(const sx of sides)for(const sz of sides)box(steel,[t,hh*.88,t],[sx*(cw/2-t/2),y+hh*.5,sz*(cd/2-t/2)],[],t*.15);
    for(const yy of [y+hh*.13,y+hh*.88]){
     for(const sz of sides)box(steel,[cw,t,t],[0,yy,sz*(cd/2-t/2)]);
     for(const sx of sides)box(steel,[t,t,cd],[sx*(cw/2-t/2),yy,0]);
    }
    for(const sz of sides){
     for(const x of [-cw*.24,0,cw*.24])box(body,[cw*.20,hh*.54,t*.48],[x,y+hh*.48,sz*(cd*.44+t*.24)],[],t*.14);
     for(const x of [-cw*.29,cw*.29])box(shadow,[cw*.12,t*1.3,t],[x,y+hh*.81,sz*(cd/2-t/2)]);
    }
    for(const x of [-cw*.27,cw*.27])box(steel,[cw*.13,.07,cd],[x,y+.035,0]);
    box(body,[cw*.94,t,cd*.94],[0,y+hh-t/2,0]);
   }
 }
 function pipeRack(){
   const r=Math.min(D*.16,H*.08,.17);
   for(const x of [-W*.43,0,W*.43]){
    for(const z of [-D*.35,D*.35]){box(steel,[.10,H*.96,.10],[x,H*.48,z]);box(shadow,[.24,.07,.22],[x,.035,z]);}
    for(const yy of [H*.31,H*.60,H*.87])box(steel,[.14,.10,D*.84],[x,yy-r-.04,0]);
   }
   for(const y of [H*.31,H*.60,H*.87])for(const z of [-D*.20,D*.20]){
    cyl(body,[0,y,z],r,W*.95,[0,0,Math.PI/2]);
    for(const x of [-W*.40,0,W*.40])cyl(steel,[x,y,z],r*1.2,.065,[0,0,Math.PI/2]);
    for(const x of [-W*.46,W*.46])cyl(shadow,[x,y,z],r*.70,.025,[0,0,Math.PI/2]);
   }
 }
 function jerseyBarrier(){
   const profile=[[-D*.5,0],[-D*.5,H*.13],[-D*.34,H*.25],[-D*.20,H*.87],[-D*.14,H],[D*.14,H],[D*.20,H*.87],[D*.34,H*.25],[D*.5,H*.13],[D*.5,0]];
   const shape=new T.Shape();profile.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
   const g=new T.ExtrudeGeometry(shape,{depth:W*.96,bevelEnabled:false,steps:1});g.translate(0,0,-W*.48);g.rotateY(Math.PI/2);a.add(g,body,null,!low);g.dispose();
   for(const x of [-W*.33,W*.33]){box(shadow,[W*.14,H*.10,D*.96],[x,H*.05,0]);box(warm,[W*.13,H*.12,.025],[x,H*.78,D*.24]);}
 }
 function cableReel(){
   const r=Math.min(H*.48,W*.47),len=D*.84,y=r;
   cyl(shadow,[0,y,0],r*.62,len*.78,[Math.PI/2,0,0]);
   for(const z of [-len*.48,len*.48]){
    cyl(body,[0,y,z],r,.085,[Math.PI/2,0,0]);
    cyl(steel,[0,y,z+Math.sign(z)*.047],r*.22,.05,[Math.PI/2,0,0]);
    for(let i=0;i<6;i++){const t=i*Math.PI/3;rod(steel,[Math.cos(t)*r*.25,y+Math.sin(t)*r*.25,z+Math.sign(z)*.05],[Math.cos(t)*r*.86,y+Math.sin(t)*r*.86,z+Math.sign(z)*.05],.018);}
   }
   for(let i=0;i<(low?7:12);i++)tor(rubber,[0,y,-len*.33+i*len*.66/((low?7:12)-1)],r*.67,Math.min(.045,len*.025));
 }
 // Shared mechanical silhouettes; no gameplay collision changes.
 function press(){
   box(shadow,[W*.96,H*.12,D*.94],[0,H*.06,0],[],.035);
   box(steel,[W*.80,H*.08,D*.82],[0,H*.16,0],[],.025);
   for(const x of [-W*.38,W*.38])for(const z of [-D*.34,D*.34]){
     box(body,[W*.13,H*.72,D*.13],[x,H*.51,z],[],.025);
     cyl(steel,[x,H*.22,z],Math.min(W,D)*.085,H*.12);
   }
   box(body,[W*.94,H*.17,D*.88],[0,H*.90,0],[],.035);
   cyl(shadow,[0,H*.72,0],Math.min(W,D)*.19,H*.21);
   cyl(steel,[0,H*.54,0],Math.min(W,D)*.085,H*.20);
   box(steel,[W*.53,H*.07,D*.58],[0,H*.44,0],[],.018);
   box(shadow,[W*.53,H*.055,D*.58],[0,H*.23,0]);
   for(const x of [-W*.28,W*.28])rod(rubber,[x,H*.91,D*.38],[x,H*.56,D*.38],Math.min(.045,D*.025));
   box(shadow,[W*.19,H*.21,D*.07],[W*.36,H*.59,D*.46],[],.018);
   for(const y of [.53,.59,.65])cyl(y===.65?led:warm,[W*.36,H*y,D*.49],Math.min(W,D)*.018,.027,[Math.PI/2,0,0]);
 }
 function mould(){
   const t=Math.min(W,D)*.105;
   box(shadow,[W*.94,H*.17,D*.94],[0,H*.085,0],[],.035);
   // Open casting cavity surrounded by four independent sloping walls.
   for(const sign of sides){
     box(body,[W*.94,H*.78,t],[0,H*.55,sign*(D*.5-t*.55)],[sign*.08,0,0],.022);
     box(body,[t,H*.78,D*.78],[sign*(W*.5-t*.55),H*.55,0],[0,0,-sign*.08],.022);
     for(const x of [-W*.30,0,W*.30])box(steel,[t*.65,H*.64,t*.8],[x,H*.52,sign*(D*.5-t*.35)],[],.008);
     box(steel,[W*.95,H*.07,t*1.35],[0,H*.95,sign*(D*.5-t*.7)]);
     box(steel,[t*1.35,H*.07,D*.80],[sign*(W*.5-t*.7),H*.95,0]);
     tor(steel,[sign*W*.33,H*.56,D*.48],Math.min(H,D)*.09,Math.min(.025,t*.18));
   }
   box(shadow,[W*.66,H*.09,D*.66],[0,H*.20,0]);
 }
 function barricade(){
   const t=Math.min(W,D,H)*.09;
   for(const x of [-W*.4,W*.4]){
     box(steel,[W*.17,H*.085,D*.95],[x,H*.043,0]);
     box(shadow,[t*1.5,H*.84,t*1.5],[x,H*.49,0],[],.012);
     rod(steel,[x,H*.12,-D*.36],[x,H*.73,0],t*.35);
   }
   for(const y of [.22,.79])box(steel,[W*.93,H*.08,D*.20],[0,H*y,0]);
   for(let i=0;i<5;i++){
     const x=W*((i+.5)/5-.5);
     box(body,[W*.174,H*.52,D*.12],[x,H*.50,0],[],.012);
     box(i%2?shadow:warm,[W*.16,H*.065,D*.035],[x,H*.72,D*.08]);
   }
 }
 function monolith(){
   const r=Math.min(W,D);
   box(shadow,[W*.96,H*.065,D*.96],[0,H*.033,0],[],.025);
   cyl(steel,[0,H*.115,0],r*.42,H*.10,[],8);
   const g=new T.CylinderGeometry(.35,.46,H*.70,6,1,false,Math.PI/6);
   g.scale(W,1,D);a.add(g,body,matrix([0,H*.50,0]),!low);g.dispose();
   for(const x of [-W*.25,W*.25])for(const z of [-D*.28,D*.28]){
     rod(steel,[x,H*.18,z],[x*.65,H*.82,z*.65],r*.035);
   }
   for(const z of [-D*.34,D*.34]){
     box(shadow,[W*.42,H*.50,D*.075],[0,H*.51,z],[],.018);
     box(led,[W*.075,H*.40,D*.035],[0,H*.53,z*1.09],[],.008);
   }
   cyl(shadow,[0,H*.90,0],r*.28,H*.08,[],8);
   cyl(led,[0,H*.955,0],r*.17,H*.055,[],12);
 }
 function stabilizer(){
   const r=Math.min(W,D);
   cyl(shadow,[0,H*.07,0],r*.47,H*.14,[],12);
   cyl(steel,[0,H*.18,0],r*.35,H*.12,[],12);
   cyl(body,[0,H*.52,0],r*.22,H*.58,[],10);
   for(const y of [.27,.50,.73,.86]){const g=new T.TorusGeometry(r*.30,r*.045,6,low?14:24);a.add(g,steel,matrix([0,H*y,0],[Math.PI/2,0,0]),!low);g.dispose();}
   for(let i=0;i<4;i++){
     const q=i*Math.PI/2, x=Math.cos(q),z=Math.sin(q);
     rod(steel,[x*r*.40,H*.14,z*r*.40],[x*r*.28,H*.85,z*r*.28],r*.055);
     rod(led,[x*r*.25,H*.31,z*r*.25],[x*r*.25,H*.70,z*r*.25],r*.025);
   }
   cyl(steel,[0,H*.92,0],r*.34,H*.10,[],12);
   cyl(led,[0,H*.98,0],r*.18,H*.04,[],12);
 }
 if(kind==='industrial-press')press();
 else if(kind==='casting-mould')mould();
 else if(kind==='security-barricade')barricade();
 else if(kind==='signal-monolith')monolith();
 else if(kind==='stabilizer')stabilizer();
 else if(kind==='crate-stack')crateStack();
 else if(kind==='pipe-rack')pipeRack();
 else if(kind==='jersey-barrier')jerseyBarrier();
 else if(kind==='cable-reel')cableReel();
 else if(['cot','bed','stretcher'].includes(kind))bed();
 else if(kind==='bench')bench();
 else if(kind==='forklift')forklift();
 else if(kind==='railcar')locomotive();
 else if(['desk','workbench','counter'].includes(kind))table();
 else if(['cabinet','rack','servers','batteries'].includes(kind))storage();
 else if(['ticket-machine','vending','terminal','security-desk','console','kiosk','booth'].includes(kind))cabinetMachine();
 else if(kind==='scanner')scanner();
 else if(kind==='generator')generator();
 else if(kind==='transformer')transformer();
 else if(kind==='pump'||kind==='winch')pumpWinch();
 else if(kind==='chair')chair();
 else if(kind==='crate'||kind==='container')shipping();else if(kind==='press')press();else if(kind==='barrier')barrier();else if(kind==='pod')pod();
 else if(kind==='drill-tower')drillTower();else if(kind==='guardhouse')guardhouse();else if(kind==='tank')tankShape();else if(kind==='coolant')coolantShape();else if(kind==='antenna')antennaShape();else if(kind==='mould'||kind==='slag')mouldShape();else if(kind==='drone')droneShape();else if(kind==='monolith')monolithShape();else if(kind==='fountain')fountainShape();else if(kind==='piperack')pipeRack();else if(kind==='valve')valveShape();else if(kind==='robot-arm')robotArm();else if(kind==='truck')freightTruck();
 if(['cabinet','servers','rack','batteries','generator','transformer','terminal','vending'].includes(kind)){for(const x of [-W*.40,W*.40])for(const y of [H*.17,H*.79])cyl(steel,[x,y,D*.49],Math.min(.025,W*.022,H*.018),.018,[Math.PI/2,0,0],6);if(kind==='cabinet'||kind==='terminal')for(const q of [-1,1])rod(steel,[q*W*.37,H*.34,-D*.42],[q*W*.37,H*.48,-D*.42],Math.min(.019,W*.018));}
 if(kind==='forklift')for(const q of [-1,1]){rod(steel,[W*.36,H*.17,q*D*.25],[W*.36,H*.78,q*D*.25],Math.min(.035,D*.04));cyl(steel,[-W*.31,Math.min(.37,D*.27),q*D*.40],Math.min(.13,D*.11),.035,[Math.PI/2,0,0]);}
 if(kind==='generator'||kind==='pump')for(const q of [-1,1])tor(steel,[q*W*.20,H*.55,-D*.43],Math.min(W*.10,H*.10,D*.16),.018);
 const meshes=a.build(root,{name:'PW / '+kind+' · batches PBR',userData:{visualOnly:true}});
 root.userData.drawCalls=meshes.length;
 if(fitEnvelope){root.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(root),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());if(!bounds.isEmpty()&&size.x>0&&size.y>0&&size.z>0){const wrap=new T.Group();wrap.name=root.name;wrap.userData={...root.userData};wrap.add(root);root.position.sub(center);root.position.y+=size.y/2;wrap.scale.setScalar(Math.min(1,w/size.x,d/size.z,h/size.y));for(const part of a.items)part.geometry.dispose();a.items.length=0;return wrap;}}
 for(const part of a.items)part.geometry.dispose();
 a.items.length=0;
 return root;
}

// Scene-scoped instancing for repeated objects. Uses the exact authored solid envelope;
// no new gameplay obstacles and no geometry baked into a non-matching collider.
export function buildDetailedProps(T,parent,items,{M={},low=false,compact=false,chapter=0}={}){
 const templates=new Map(),stats={objects:0,drawCalls:0,triangles:0};
 const kinds={gate:'cabinet',cover:'barrier',rack:'servers',terminal:'terminal',desk:'console',medbed:'bed',pod:'pod',cargo:'crate',generator:'generator',transformer:'transformer',utility:'cabinet',coolant:'coolant',antenna:'antenna',barrier:'barrier'};
 for(const p of items){const kind=kinds[p.material]||p.material;if(!FUNCTIONAL_KINDS.includes(kind))throw Error('Unknown physical prop '+kind);
 const {w,d,h}=p;if(!(w>0&&d>0&&h>0))throw Error('Invalid prop envelope '+p.id);
 const paint=kind==='barrier'?M.concrete:kind==='bed'||kind==='pod'?(M.ceramic||M.white):chapter===17?(M.rust||M.steel):chapter===19?(M.dark||M.steel):M.steel;
 const key=[kind,w,d,h,paint?.uuid].join(':');let entry=templates.get(key);
 if(!entry){const model=createFunctionalProp(T,kind,{w,d,h,low,compact,M:{...M,paintedMetal:paint,screenOff:M.glass,cyan:chapter===19?M.pink:M.blue,amber:M.warm},fitEnvelope:true});model.updateMatrixWorld(true);const parts=[];model.traverse(o=>{if(o.isMesh)parts.push({geometry:o.geometry,material:o.material,matrix:o.matrixWorld.clone()});});entry={parts,items:[]};templates.set(key,entry);}
 entry.items.push(p);stats.objects++;}
 const mat=new T.Matrix4(),pos=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3(1,1,1);
 for(const e of templates.values())for(const part of e.parts){const batch=new T.InstancedMesh(part.geometry,part.material,e.items.length);batch.name='PW / '+e.items[0].material+' · '+e.items.length+' modèles';for(let i=0;i<e.items.length;i++){const p=e.items[i];mat.compose(pos.set(p.x,p.y,p.z),q,scale).multiply(part.matrix);batch.setMatrixAt(i,mat);}batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();batch.receiveShadow=true;parent.add(batch);stats.drawCalls++;stats.triangles+=(part.geometry.index?.count||part.geometry.attributes.position.count)/3*e.items.length;}
 return stats;
}

// Single source of truth for all procedural replacements used when streamed Blender files fail.
// Deliberately no generic box fallback: unknown kinds fail visibly in diagnostics.
export const STREAMED_FALLBACK_KINDS=Object.freeze({pump:'pump',valve:'valve',relay:'cabinet',transformer:'transformer','drone-rack':'rack',rack:'rack',truck:'truck','robot-arm':'robot-arm',cooling:'coolant',dish:'antenna'});
export function createStreamedFallback(T,o,{M={},low=false}={}){
 const kind=STREAMED_FALLBACK_KINDS[o.kind];if(!kind)throw new Error('PW geometry missing: '+o.kind);
 const model=createFunctionalProp(T,kind,{w:o.hx*2,d:o.hz*2,h:o.height,low,compact:low,M,fitEnvelope:true});
 model.position.set(o.x,o.y||0,o.z);model.name='PW / secours détaillé '+o.kind;
 if(o.yaw){ // authored axis remains authoritative; rotate only square footprints
  if(Math.abs(o.hx-o.hz)<.01)model.rotation.y=o.yaw;
 }
 return model;
}

// The airborne scenic drone retains a compact authored shell and real rotor geometry.
// Its visible bounding volume stays centred on the historical animation anchor.
export function createScenicDrone(T,M,low=false){
 const body=createFunctionalProp(T,'drone',{w:3.35,d:2.15,h:.84,low,compact:true,fitEnvelope:true,M:{...M,paintedMetal:M.dark,cyan:M.red}});
 body.position.y=-.42;const root=new T.Group();root.name='PW / drone atmosphérique détaillé';root.add(body);return root;
}
