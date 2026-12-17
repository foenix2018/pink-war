// Pink Wars — reusable recognizable world props for M02/M03/M04/Ligne 9/Couronne.
// Geometry is built once, merged by physically existing scene material, and never
// changes authored collision envelopes, objective coordinates or interaction IDs.
// Three.js MeshStandardMaterial supports WebGPURenderer and WebGL fallback.
import {Assembly,bevelBox,matrix,limb} from './geo.js';
export const FUNCTIONAL_PROP_REV='world-functional-props-2026-11-v4';
export const FUNCTIONAL_KINDS=Object.freeze([
 'forklift','railcar','cot','stretcher','bed','bench','desk','workbench','counter',
 'cabinet','rack','servers','batteries','generator','transformer','ticket-machine','vending',
 'scanner','terminal','security-desk','console','kiosk','booth','pump','winch','chair','crate-stack','pipe-rack','jersey-barrier','cable-reel','industrial-press','casting-mould','security-barricade','signal-monolith','stabilizer','station-rescue-cases','greenhouse-irrigation-head'
]);
export function createFunctionalProp(T,kind,{w=2,d=1,h=2,low=false,compact=false,clearTop=false,captureShots=false,railGauge=0,M={}}={}){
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
  const y=Math.min(.55,H*.60),back=Math.max(.08,Math.min(.33,H-y-.08)),wood=material('wood','paintedMetal','plate');
  for(const x of [-W*.38,W*.38]){
   for(const z of [-D*.34,D*.34]){
    rod(steel,[x,.045,z],[x,y-.035,z],.028);
    box(shadow,[.12,.045,.10],[x,.024,z],[],.009);
   }
   rod(steel,[x,y-.04,-D*.37],[x,y+back,-D*.37],.025);
   rod(steel,[x,y-.05,-D*.35],[x,y-.05,D*.35],.028);
  }
  rod(steel,[-W*.44,y-.055,0],[W*.44,y-.055,0],.025);
  const count=4;
  for(let i=0;i<count;i++){
   const z=-D*.39+(i+.5)*D*.78/count;
   box(wood,[W*.97,.055,D*.78/count-.012],[0,y,z],[],.012);
   for(const x of [-W*.38,W*.38])cyl(steel,[x,y+.032,z],.012,.012);
  }
  for(let i=0;i<2;i++)box(wood,[W*.96,back*.42,.055],[0,y+back*(.35+i*.50),-D*.37],[-.12,0,0],.013);
  for(const x of [-W*.44,W*.44]){
   rod(steel,[x,y,D*.22],[x,y+back*.55,D*.12],.022);
   rod(steel,[x,y+back*.55,D*.12],[x,y+back*.55,-D*.33],.022);
  }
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
     if(kind==='console'&&clearTop)return;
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
   // Separate sheet-metal shell, door reveal, service base and side cooling slots.
   const wall=Math.min(.07,W*.055,D*.09),base=Math.min(.11,H*.10);
   box(shadow,[W*.94,base,D*.92],[0,base/2,0],[],.012);
   for(const q of sides){
    box(body,[wall,H-base,D],[q*(W-wall)/2,(H+base)/2,0],[],.012);
    box(steel,[wall*.65,H-base*.80,D*.055],[q*(W-wall)/2,(H+base)/2,face-wall],[],.006);
   }
   box(body,[W-wall*2,wall,D],[0,H-wall/2,0],[],.014);
   box(body,[W-wall*2,H-base-wall,wall],[0,(H+base-wall)/2,-D/2+wall/2],[],.012);
   box(shadow,[W*.91,H-base-wall,.035],[0,(H+base-wall)/2,face-.052],[],.008);
   box(body,[W*.87,H-base-wall-.04,.035],[0,(H+base-wall)/2,face-.028],[],.012);
   for(const v of [.25,.76])box(steel,[wall*.72,Math.min(.11,H*.08),.035],[-W*.43,H*v,face+.003],[],.005);
   box(steel,[Math.min(.04,W*.07),H*.12,.028],[W*.42,H*.47,face+.017],[],.006);
   for(let j=0;j<(low?4:7);j++)box(shadow,[W*.66,.016,.018],[0,H*.13+j*H*.016,face+.002],[],.002);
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
   const halfGauge=railGauge>0?railGauge/2:D*.45;
   const tread=railGauge>0?steel:rubber;
   for(const x of [-W*.33,W*.33])for(const z of [-halfGauge,halfGauge]){
     cyl(tread,[x,wheelRadius,z],wheelRadius,.13,[Math.PI/2,0,0]);
     cyl(steel,[x,wheelRadius,z+Math.sign(z)*.08],wheelRadius*.55,.025,[Math.PI/2,0,0]);
   }
   if(railGauge>0){
     for(const x of [-W*.33,W*.33]){
       cyl(shadow,[x,wheelRadius,0],.062,railGauge,[Math.PI/2,0,0]);
       for(const z of [-halfGauge,halfGauge])box(shadow,[.39,.19,.24],[x,.532,z],[],.02);
     }
     for(const x of [-W*.5,W*.5]){
       box(shadow,[.14,.28,.59],[x,.58,0],[],.018);
       box(steel,[.24,.127,.20],[x,.59,0],[],.013);
     }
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
   const y=Math.min(H*.48,.58),bw=W*.76,bh=Math.min(H*.36,H-y-.05);
   box(shadow,[W*.73,.14,D*.67],[0,y,0],[],.05);
   box(body,[bw,bh,.12],[0,y+bh*.66,D*.34],[-.16,0,0],.042);
   // Upholstery seam, lumbar pad, tilt linkage and independent twin casters.
   box(shadow,[bw*.84,bh*.20,.055],[0,y+bh*.38,D*.27],[-.16,0,0],.024);
   for(const q of [-1,1])rod(steel,[q*bw*.36,y+.06,D*.28],[q*bw*.36,y+bh*.82,D*.37],.016);
   cyl(steel,[0,y*.52,0],.053,y);
   cyl(shadow,[0,y*.33,0],.076,y*.35);
   box(steel,[W*.42,.08,D*.40],[0,y-.10,0],[],.013);
   rod(steel,[0,y-.09,0],[W*.31,y-.08,-D*.12],.018);
   for(let k=0;k<5;k++){
     const a=k*Math.PI*2/5,px=Math.sin(a)*W*.39,pz=Math.cos(a)*D*.37;
     rod(shadow,[0,.16,0],[px,.13,pz],.032);
     for(const q of [-1,1])cyl(rubber,[px+q*.029,.065,pz],.05,.035,[0,0,Math.PI/2],8);
     cyl(steel,[px,.12,pz],.022,.08);
   }
   for(const x of [-W*.39,W*.39]){
     rod(steel,[x,y-.10,-D*.15],[x,y+.16,D*.12],.027);
     box(shadow,[.07,.065,D*.41],[x,y+.17,D*.02],[],.014);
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
 function stationCases(){
  // Sculpted rescue trunks ride on a common skid. The two sides have actual
  // latches, recessed carrying bars and wear strips, not a cabinet's blind back.
  function skin(m,rings){
   const xy=[],idx=[];
   const outline=(w,d,c,x)=>[[-w/2+c+x,-d/2],[w/2-c+x,-d/2],[w/2+x,-d/2+c],[w/2+x,d/2-c],[w/2-c+x,d/2],[-w/2+c+x,d/2],[-w/2+x,d/2-c],[-w/2+x,-d/2+c]];
   for(const [y,w,d,c,x] of rings)for(const [u,v] of outline(w,d,c,x))xy.push(u,y,v);
   for(let j=1;j<rings.length;j++)for(let i=0;i<8;i++){
    const a=8*(j-1)+i,b=8*(j-1)+(i+1)%8;idx.push(a,a+8,b,b,a+8,b+8);
   }
   const a0=(rings.length-1)*8;
   for(let j=1;j<7;j++)idx.push(a0,a0+j+1,a0+j);
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xy,3));g.setIndex(idx);g.computeVertexNormals();
   g.setAttribute('uv',new T.Float32BufferAttribute(xy.flatMap((v,i)=>i%3===0?[v,xy[i+1]+xy[i+2]]:[]),2));
   a.add(g,m,null,!low);g.dispose();
  }
  for(const z of [-D*.33,D*.33])box(shadow,[W*.98,H*.062,D*.122],[0,H*.031,z],[],0);
  for(const x of [-W*.34,0,W*.34])box(steel,[W*.14,H*.060,D*.93],[x,H*.089,0],[],0);
  for(const x of [-W*.253,W*.253]){
   const w=W*.487,d=D*.980,c=Math.min(w,d)*.132;
   skin(body,[[H*.12,w*.87,d*.86,c,x],[H*.23,w,d,c,x],[H*.80,w,d,c,x],[H*.86,w*.93,d*.93,c,x]]);
   skin(steel,[[H*.816,w*.93,d*.93,c,x],[H*.858,w,d,c,x],[H*.91,w,d,c,x],[H,w*.86,d*.87,c,x]]);
   for(const z of [-D*.49,D*.49]){
    const s=Math.sign(z);
    for(const dx of [-w*.22,w*.22]){
     box(shadow,[w*.103,H*.22,D*.018],[x+dx,H*.732,z-s*D*.008],[],0);
     rod(steel,[x+dx-w*.036,H*.784,z-s*D*.004],[x+dx+w*.036,H*.784,z-s*D*.004],D*.012);
    }
    for(const dx of [-w*.34,w*.34])box(shadow,[w*.039,H*.42,D*.018],[x+dx,H*.406,z-s*D*.01],[],0);
    box(steel,[w*.24,H*.056,D*.014],[x,H*.44,z-s*D*.008],[],0);
   }
   box(shadow,[w*.43,H*.015,d*.35],[x,H*.985,0],[],0);
  }
 }
 function irrigationHead(){
  const cx=-W*.10,y=H*.49,r=Math.min(D*.35,H*.42);
  // A rounded horizontal header tank, resting on saddles with clamps and a
  // handwheel at the service end. Supports connect the separate pipe runs.
  const rings=[
   [r*.37,-W*.372],[r*.67,-W*.352],[r*.924,-W*.314],[r,-W*.275],
   [r,W*.247],[r*.945,W*.279],[r*.66,W*.323],[r*.32,W*.339]
  ].map(([rad,x])=>new T.Vector2(rad,x));
  const g=new T.LatheGeometry(rings,low?12:18);
  a.add(g,body,matrix([cx,y,0],[0,0,-Math.PI/2]),!low);g.dispose();
  cyl(steel,[cx-W*.373,y,0],r*.40,W*.013,[0,0,Math.PI/2],low?10:16);
  cyl(steel,[cx+W*.339,y,0],r*.35,W*.013,[0,0,Math.PI/2],low?10:16);
  for(const z of [-D*.36,D*.36])box(shadow,[W*.98,H*.082,D*.19],[0,H*.042,z],[],0);
  for(const x of [-W*.31,W*.07]){
   box(steel,[W*.10,H*.075,D*.92],[x,H*.11,0],[],0);
   for(const s of [-1,1])rod(steel,[x,H*.14,s*D*.318],[x,y-r*.28,s*r*.84],D*.040);
   tor(steel,[x,y,0],r,D*.025,[0,Math.PI/2,0],low?14:20);
  }
  box(shadow,[W*.19,H*.16,D*.63],[W*.357,H*.17,0],[],0);
  rod(steel,[W*.205,y,0],[W*.398,y,0],D*.091);
  rod(steel,[W*.398,y,0],[W*.398,H*.875,0],D*.047);
  cyl(steel,[W*.398,H*.820,0],D*.081,H*.053,[],12);
  tor(steel,[W*.398,H*.899,0],W*.084,D*.016,[Math.PI/2,0,0],low?12:18);
  for(const dz of [-1,1])rod(steel,[W*.316,H*.899,dz*D*.07],[W*.479,H*.899,-dz*D*.07],D*.012);
  for(const s of [-1,1]){
   rod(shadow,[cx-W*.29,H*.17,s*D*.371],[W*.379,H*.17,s*D*.371],D*.044);
   rod(steel,[W*.38,H*.17,s*D*.371],[W*.413,y,s*D*.20],D*.044);
  }
  cyl(steel,[cx-W*.09,y+r+H*.033,0],D*.088,H*.068,[],12);
  cyl(shadow,[cx-W*.09,y+r+H*.08,0],D*.070,H*.035,[],12);
 }
 if(kind==='station-rescue-cases')stationCases();
 else if(kind==='greenhouse-irrigation-head')irrigationHead();
 else if(kind==='industrial-press')press();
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
 if(captureShots)root.userData.shotParts=a.items.flatMap(({geometry})=>{
  geometry.computeBoundingBox();const {min,max}=geometry.boundingBox;
  if(![min.x,max.x,min.y,max.y,min.z,max.z].every(Number.isFinite))return [];
  return [{x:(min.x+max.x)/2,z:(min.z+max.z)/2,y:min.y,hx:(max.x-min.x)/2,hz:(max.z-min.z)/2,height:max.y-min.y,surface:'metal'}];
 });
 const meshes=a.build(root,{name:'PW / '+kind+' · batches PBR',userData:{visualOnly:true}});
 root.userData.drawCalls=meshes.length;
 for(const part of a.items)part.geometry.dispose();
 a.items.length=0;
 return root;
}
