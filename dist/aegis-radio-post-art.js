import {Assembly,matrix} from './geo.js';
import {domesticLine} from './aegis-domestic-lines.js';
import {RADIO_DESK,RADIO_CHANNELS,RADIO_TEST_KEY} from './aegis-radio-post.js';

export function createRadioPostArt(T,{low=false}={}){
 const root=new T.Group();root.name='AEGIS / poste de transmissions';root.userData.aegisRadioTerminal=true;
 root.position.set(RADIO_DESK.x,0,RADIO_DESK.z);root.rotation.y=RADIO_DESK.yaw;
 const batch=new Assembly(),owned=[];
 const material=(color,metalness=.35,roughness=.57)=>{
  const m=new T.MeshStandardMaterial({color,metalness,roughness});owned.push(m);return m;
 };
 const dark=material(0x1c252c,.48),edge=material(0x829699,.74),enamel=material(0x374b56,.45),
  grip=material(0x172326,.12,.87),bronze=material(0xba9560,.54),paper=material(0x988a70,.08,.91);
 const box=(m,s,p,r=.017,rot=[0,0,0])=>batch.box(m,s,p,rot,r,false);
 const pipe=(m,a,b,r)=>batch.limb(m,a,b,r,r,false);
 const cyl=(m,x,y,z,r,h,rot=[0,0,0])=>{
  const g=new T.CylinderGeometry(r*.9,r,h,low?10:16,1);
  batch.add(g,m,matrix([x,y,z],rot),false);g.dispose();
 };
 const line=(m,path,r,bellows=0)=>{
  const g=domesticLine(T,path,r,{low,bellows});batch.add(g,m,null,false);g.dispose();
 };
 // Brace the operator's desk against the wall; its middle stays open for legs.
 box(enamel,[2.42,.090,1.02],[0,.824,0],.035);
 box(edge,[2.41,.039,.037],[0,.825,.493],.007);
 box(grip,[2.23,.035,.67],[0,.872,-.013],.027);
 box(dark,[2.38,.13,.11],[0,.747,-.421],.015);
 for(const side of [-1,1]){
  const x=side*1.04;
  box(dark,[.18,.068,.88],[x,.052,-.052],.017);
  box(enamel,[.106,.692,.141],[x,.419,-.348],.02);
  pipe(edge,[x,.244,-.374],[x,.726,.251],.039);
  cyl(bronze,x,.830,.406,.025,.014);
  for(const z of [-.357,.297])cyl(edge,x,.094,z,.025,.036);
 }
 // Monitor on a cast yoke with a recessed display and bolted side caps.
 box(dark,[1.70,.57,.125],[-.20,1.407,-.277],.055);
 box(edge,[1.58,.487,.052],[-.20,1.404,-.201],.029);
 for(const x of [-.866,.466]){
  box(enamel,[.076,.48,.074],[x,1.409,-.22],.011);
  pipe(dark,[x,.917,-.344],[x,1.255,-.305],.046);
  for(const y of [1.207,1.614])cyl(bronze,x,y,-.173,.017,.016,[Math.PI/2,0,0]);
 }
 box(enamel,[1.62,.08,.24],[-.21,.917,-.283],.029);
 // Three radio banks: frequency keys, concentric dials, ventilation and a patch row.
 box(dark,[1.58,.092,.29],[0,.913,.310],.032);
 for(const {keyX:x} of RADIO_CHANNELS){
  box(enamel,[.355,.050,.219],[x,.950,.315],.018);
  cyl(grip,x,.984,.321,.054,.030);
  cyl(edge,x,.997,.321,.039,.018);
  box(bronze,[.014,.009,.038],[x,.999,.329],.003);
  for(let j=0;j<4;j++)box(grip,[.020,.006,.035],[x-.13+.027*j,.978,.382],.002);
  const channelLine=[[x,.940,.169],[x,.900,.092],[x*.86,.900,-.138],[x*.83,1.049,-.343]];
  line(grip,channelLine,.013);
 }
 for(let i=0;i<5;i++){
  const y=1.008+i*.087;
  box(dark,[.347,.060,.24],[.892,y,-.278],.007);
  for(let j=0;j<4;j++)cyl(j===i%4?bronze:edge,.787+j*.063,y,-.151,.013,.024,[Math.PI/2,0,0]);
 }
 const t=RADIO_TEST_KEY;
 box(enamel,[.285,.092,.200],[t.x,t.y-.04,t.z],.021);
 cyl(bronze,t.x,t.y+.010,t.z,.044,.024);
 for(const z of [.018,.212])box(grip,[.11,.041,.093],[.911,.906,z],.017);
 pipe(dark,[.91,.956,-.006],[.909,.962,.240],.037);
 for(const z of [-.020,.259])box(grip,[.141,.088,.093],[.910,.962,z],.022);
 line(grip,[[.922,.928,.261],[1.045,.899,.292],[1.121,.898,.262],[1.131,.898,.105],[1.094,.908,-.216],[1.025,1.015,-.296]],.017,5);
 box(paper,[.265,.008,.123],[-.940,.897,.201],.007);
 for(let i=0;i<3;i++)box(grip,[.155-i*.026,.002,.003],[-.931,.904,.172+i*.024],.001);
 const built=batch.build(root);
 for(const item of batch.items)item.geometry.dispose();
 const LED=new T.MeshBasicMaterial({color:0x9ee2ff,toneMapped:false}),diode=new T.Mesh(new T.BoxGeometry(.061,.019,.032),LED);
 diode.name='AEGIS / voyant du canal actif';root.add(diode);
 let texture=null,screen=null,context=null;
 if(globalThis.document){
  const c=document.createElement('canvas');c.width=640;c.height=198;context=c.getContext('2d');
  if(context){
   texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
   const m=new T.MeshBasicMaterial({map:texture,toneMapped:false});owned.push(m);
   screen=new T.Mesh(new T.PlaneGeometry(1.47,.401),m);screen.position.set(-.20,1.408,-.170);screen.name='AEGIS / écran de veille radio';root.add(screen);
  }
 }
 function update(s){
  const key=RADIO_CHANNELS.find(c=>c.id===s.id);
  diode.position.set(s.code==='BOUCLE LOCALE'?t.x:key?.keyX??0,1.010,.421);
  LED.color.setHex(s.code==='BOUCLE LOCALE'?0xffd184:0x86e5ff);
  if(!context)return;
  const c=context;c.fillStyle='#061725';c.fillRect(0,0,640,198);
  c.fillStyle='#15364b';c.fillRect(9,9,622,180);c.fillStyle='#0a1e2c';c.fillRect(11,11,618,176);
  c.fillStyle='#66dded';c.font='bold 21px monospace';c.fillText('AEGIS / TRANSMISSIONS',28,43);
  c.font='bold 17px monospace';c.fillStyle='#8cc5ed';c.fillText(s.code,29,77);
  c.fillStyle='#e7fafd';c.font='bold 25px system-ui';c.fillText(s.headline,28,119,580);
  c.fillStyle='#387c92';c.fillRect(29,147,580,2);
  for(let i=0;i<12;i++){
   c.fillStyle=i<8?'#62d9dd':'#254a60';const h=5+((i*3)%11);
   c.fillRect(30+i*14,175-h,8,h);
  }
  c.fillStyle='#72bac9';c.font='bold 15px monospace';c.fillText('RÉSEAU INTÉRIEUR',435,174);
  texture.needsUpdate=true;
 }
 return {root,update,stats:()=>({desktop:true,batches:built.length+2,triangles:built.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0)}),
  dispose(){root.removeFromParent();for(const m of built)m.geometry.dispose();diode.geometry.dispose();LED.dispose();screen?.geometry.dispose();texture?.dispose();owned.forEach(m=>m.dispose());}};
}
