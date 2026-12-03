export const FREIGHT_CAR=Object.freeze({x:15.3,y:12,z:-125,length:15.8,width:3.66,height:4.15});
export function freightColliders(){
 const c=FREIGHT_CAR;
 return [{kind:'wagon de fret',x:c.x,z:c.z,y:c.y,hx:c.width/2,hz:c.length/2+.57,height:c.height,navPad:.09}];
}
export function renderFreight(T,kit){
 const {geo,mats,compact}=kit,c=FREIGHT_CAR,x=10,y=c.y,z=-128.6,rotation=-Math.PI/2;
 // Turn the full siding to face the approach and leave the ravine route open.
 const P=(u,h,v)=>[c.x-(v-z),h,c.z+(u-x)];
 const box=(u,h,v,a,b,d,m,ry=0)=>kit.box(...P(u,h,v),a,b,d,m,ry+rotation);
 const cyl=(u,h,v,a,b,m)=>kit.cyl(...P(u,h,v),a,b,m);
 const inst=(g,m,u,h,v,a,b,d,rx=0,ry=0)=>rx?kit.inst(g,m,...P(u,h,v),a,b,d,0,0,rx):kit.inst(g,m,...P(u,h,v),a,b,d,0,ry+rotation,0);
 const beam=(a,b,w,m,g)=>kit.beam(P(...a),P(...b),w,m,g);
 const sign=(t,u,h,v,w,a,c,o)=>kit.sign(t,...P(u,h,v),w,a,c,{...o,yaw:rotation});
 const light=(u,h,v,c,e,r)=>kit.light(...P(u,h,v),c,e,r);
 mats.freightSage=new T.MeshStandardMaterial({color:0x72795e,roughness:.65,metalness:.36});
 mats.freightOchre=new T.MeshStandardMaterial({color:0xb38a51,roughness:.64,metalness:.34});
 mats.freightIron=new T.MeshStandardMaterial({color:0x4a4b4d,roughness:.67,metalness:.66});
 mats.freightGlass=new T.MeshStandardMaterial({color:0x6da393,emissive:0x28514f,emissiveIntensity:.24,roughness:.43,metalness:.20});
 const outline=[[-1.42,.84],[1.42,.84],[1.59,1.08],[1.59,3.54],[1.36,3.82],[.86,4.07],[-.86,4.07],[-1.36,3.82],[-1.59,3.54],[-1.59,1.08]];
 const sh=new T.Shape();
 outline.forEach(([u,v],i)=>i?sh.lineTo(u,v):sh.moveTo(u,v));sh.closePath();
 const body=new T.ExtrudeGeometry(sh,{depth:c.length-.16,steps:1,bevelEnabled:true,bevelThickness:.045,bevelSize:.038,bevelSegments:1});body.translate(0,0,-(c.length-.16)/2);
 geo.freightShell=body;
 inst('freightShell','freightSage',x,y,z,1,1,1,0,Math.PI/2);
 // A shallow ballast inset, separate sleepers and two visibly profiled railheads.
 box(x,y+.017,z,21.9,.032,2.4,'dark');
 for(const q of [-1,1]){
  const rz=z+q*.705;
  box(x,y+.08,rz,21.5,.043,.19,'freightIron');
  box(x,y+.132,rz,21.5,.083,.073,'freightIron');
  box(x,y+.187,rz,21.5,.045,.123,'steel');
 }
 for(let s=-10.3;s<10.5;s+=.67){
  box(x+s,y+.044,z,.20,.09,2.17,'dark');
  if(!compact)for(const q of [-1,1])box(x+s,y+.103,z+q*.705,.126,.041,.19,'gold');
 }
 for(const v of [-10.65,10.65]){
  for(const a of [-1,1])beam([x+v+a*.40,y+.28,z-1.11],[x+v-a*.40,y+.93,z+1.11],.093,'freightIron');
  box(x+v,y+.89,z,1.12,.17,2.31,'freightOchre');
 }
 // Four flanged wheelsets and spring housings.
 for(const s of [-1,1]){
  const bx=x+s*5.45;
  box(bx,y+.64,z,3.17,.23,1.84,'freightIron');
  for(const ax of [-.99,.99]){
   beam([bx+ax,y+.51,z-1],[bx+ax,y+.51,z+1],.10,'freightIron','cyl');
   for(const q of [-1,1]){
    const zz=z+q*.785;
    inst('cyl','freightIron',bx+ax,y+.51,zz,.379,.195,.379,Math.PI/2);
    inst('cyl','steel',bx+ax,y+.51,zz+q*.113,.254,.065,.254,Math.PI/2);
    inst('cyl','dark',bx+ax,y+.51,zz+q*.158,.113,.071,.113,Math.PI/2);
    box(bx+ax,y+.80,zz,.48,.18,.27,'freightIron');
   }
  }
  const nose=x+s*7.26,end=x+s*7.86;
  for(const q of [-1,1]){
   beam([nose,y+3.99,z+q*.84],[nose+s*.33,y+1.11,z+q*1.41],.10,'freightIron');
   for(const shift of [.88,1.3])beam([end,y+1.11,z+q*shift],[end,y+3.60,z+q*shift*.91],.076,'freightIron');
   beam([end,y+.82,z+q*.92],[end+s*.45,y+.82,z+q*.92],.127,'steel','cyl');
   box(end+s*.43,y+.82,z+q*.92,.17,.28,.32,'freightIron');
   box(end+s*.07,y+2.86,z+q*1.17,.085,.24,.31,'freightIron');
   box(end+s*.128,y+2.86,z+q*1.17,.045,.112,.15,'red');
  }
  box(end+s*.12,y+.61,z,.38,.26,.49,'freightIron');
  beam([end+s*.11,y+.61,z],[end+s*.56,y+.65,z],.086,'steel','cyl');
  for(const h of [1.31,1.57,1.83]){
   beam([end+s*.065,y+h,z-.269],[end+s*.065,y+h,z+.269],.053,'freightOchre','cyl');
  }
 }
 for(const q of [-1,1]){
  const side=z+q*1.60;
  box(x,y+1.07,side,15.57,.14,.12,'freightIron');
  box(x,y+3.46,side,15.38,.13,.09,'freightOchre');
  for(let n=-6;n<=6;n++){
   const xx=x+n*1.08;if(Math.abs(n)<2)continue;
   box(xx,y+2.29,side,1.00,2.21,.045,'freightSage');
   box(xx-.51,y+2.29,side+q*.043,.061,2.28,.071,'freightIron');
   for(const h of [1.32,3.22])cyl(xx-.51,y+h,side+q*.086,.044,.035,'steel');
  }
  box(x,y+2.31,side+q*.038,3.27,2.38,.082,'freightIron');
  const doorPanel=xx=>{
   box(xx,y+2.32,side+q*.09,1.53,2.22,.076,'freightSage');
   for(const y0 of [1.36,3.28])box(xx,y+y0,side+q*.148,1.41,.054,.083,'steel');
   for(let j=0;j<7;j++)box(xx,y+1.58+.22*j,side+q*.139,1.32,.044,.047,'freightOchre');
  };
  doorPanel(x-.80);doorPanel(x+.80);
  box(x,y+2.37,side+q*.168,.163,.67,.092,'freightIron');
  beam([x-.20,y+2.52,side+q*.22],[x+.25,y+2.52,side+q*.22],.056,'steel','cyl');
  for(const u of [-5.57,5.57]){
   inst('cyl','freightIron',x+u,y+3.00,side+q*.055,.23,.09,.23,Math.PI/2);
   inst('cyl','freightGlass',x+u,y+3.00,side+q*.108,.17,.036,.17,Math.PI/2);
  }
 }
 box(x-4.28,y+2.36,z+1.62,2.65,.56,.11,'freightIron');
 sign('VESPER / FRET 07',x-4.28,y+2.36,z+1.713,2.38,.42,'#f1d49a',{sub:'WAGON IMMOBILISÉ',family:'industrial',mounted:true});
 box(x,y+5.25,z+2.45,4.85,.78,.28,'freightIron');
 for(const q of [-1,1]){
  box(x+q*1.93,y+6.07,z+2.45,.16,1.68,.22,'steel');
  box(x+q*1.93,y+6.91,z+2.28,.34,.23,.65,'steel');
  sign('QUAI DE FRET',x,y+5.25,z+2.45+q*.178,4.54,.59,'#f6cf8e',{yaw:q===1?0:Math.PI,sub:'GARE VESPER / CHARGEMENT 07',family:'industrial',mounted:true});
 }
 for(const q of [-1,1]){
  box(x+q*4.9,y+5.08,z+2.4,2.9,.18,.32,'freightIron');
  beam([x+q*4.9-1.28,y+4.95,z+2.4],[x+q*4.9+1.28,y+4.95,z+2.4],.072,'warm','cyl');
  beam([x+q*4.9,y+5.13,z+2.4],[x+q*4.9,y+6.97,z+2.4],.066,'steel','cyl');
  light(x+q*4.25,y+3.35,z+4.08,0xffbd78,82,16);
 }
 return {cars:1,wheelsets:4};
}
