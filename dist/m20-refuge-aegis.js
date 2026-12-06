// Final chapter, sector 0. Keep the existing volumes and interactive radio;
// the new modules occupy existing authored prop envelopes, not the aisle.
export function renderM20RefugeProp(p,{box,cyl,beam,light,compact=false}){
 const {x,y,z,w,d,h}=p,k=p.kind||p.material;
 if(!p.id.startsWith('story-0-')&&!p.id.startsWith('detail-0-')&&!p.id.startsWith('prop-0-'))return false;
 const B=(u,v,s,ww,hh,dd,m='steel')=>box(x+u,y+v,z+s,ww,hh,dd,m);
 const C=(u,v,s,r,hh,m='steel')=>cyl(x+u,y+v,z+s,r,hh,m);
 const P=(u,v,r,m='steel')=>beam(u.map((n,i)=>n+[x,y,z][i]),v.map((n,i)=>n+[x,y,z][i]),r,m,'cyl');
 if(k==='fielddesk'){
   const t=d*.37;
   for(const a of [-1,1]){
    for(const b of [-1,1]){
     B(a*w*.39,.10,b*t,.29,.12,.27,'rubber');
     P([a*w*.40,.12,b*t],[a*w*.35,1.02,b*t*.83],.092);
    }
    P([a*w*.39,.12,-t],[a*w*.34,1.02,t*.78],.055,'dark');
   }
   B(0,.98,0,w*.87,.145,d*.76,'wood');B(0,.94,d*.392,w*.88,.11,.08,'steel');
   B(-.91,.73,-.03,.86,.27,.68,'aegis');B(-.92,.74,.34,.69,.19,.076,'dark');
   P([-1.12,.77,.395],[-.72,.77,.395],.039,'steel');
   B(-.65,1.063,.31,1.04,.034,.69,'paper');B(-.69,1.09,.34,.73,.02,.43,'paint');
   for(let j=0;j<5;j++)B(-.66+j*.11,1.110,.25,.033,.016,.29,j%2?'steel':'dark');
   B(.45,1.326,-.51,1.04,.45,.21,'dark');B(.45,1.329,-.386,.9,.28,.036,'glass');
   for(let j=0;j<7;j++)B(.10+j*.115,1.09,.124,.091,.029,.175,'rubber');
   for(let j=0;j<3;j++)B(.14+j*.13,1.48,-.38,.05,.032,.02,j===1?'warm':'green');
   C(w*.36,1.078,-.43,.235,.08,'dark');P([w*.36,1.10,-.43],[w*.31,1.78,-.60],.067);
   P([w*.31,1.78,-.60],[w*.22,1.90,-.38],.061);
   B(w*.20,1.89,-.29,.49,.18,.33,'dark');B(w*.20,1.795,-.29,.365,.035,.23,'warm');
   light(x+w*.2,y+1.76,z-.24,0xffc991,18,4.2);
 } else if(k==='bunk'||k==='medbed'){
   const medical=k==='medbed',len=w*.89,width=d*.62,floor=medical?.81:.52;
   for(const b of [-1,1]){
    P([-len*.48,floor,b*width*.47],[len*.48,floor,b*width*.47],.085);
    P([-len*.36,.12,-.72],[len*.30,floor-.02,.72],.055,'aegis');
    P([len*.35,.12,-.73],[-len*.29,floor-.02,.71],.055,'dark');
    for(const u of [-1,1]){
     B(u*len*.35,.09,b*width*.47,.25,.15,.25,'rubber');
     P([u*len*.35,.12,b*width*.47],[u*len*.31,floor,b*width*.47],.07);
    }
   }
   B(0,floor+.09,0,len,.18,width,medical?'ivory':'fabric');
   B(len*.31,floor+.236,0,len*.25,.13,width*.78,'fabric');
   B(-len*.15,floor+.206,0,len*.56,.078,width*.92,'blanket');
   for(let j=0;j<4;j++)B(-len*.34+j*.16,floor+.252,.03,.046,.017,width*.8,'aegis');
   B(-len*.21,.28,.04,.68,.38,.55,'aegis');B(-len*.22,.48,.04,.71,.075,.57,'dark');
   if(medical){
    for(const b of [-1,1])P([-len*.37,floor+.33,b*width*.54],[len*.16,floor+.33,b*width*.54],.053);
    C(len*.38,.86,-width*.30,.055,1.56,'steel');
    P([len*.38,1.64,-width*.30],[len*.31,1.69,-width*.51],.037);
    B(len*.3,1.37,-width*.49,.24,.46,.24,'ivory');B(len*.3,1.57,-width*.49,.257,.08,.251,'steel');
   }
 } else if(k==='radio'){
   for(const a of [-1,1]){
    B(a*.91,.14,0,.31,.24,1.61,'steel');
    B(a*.89,.48,0,.25,.61,1.40,'dark');
   }
   B(0,.89,0,2.24,.15,1.61,'steel');B(0,1.16,-.31,1.94,.39,.83,'aegis');
   B(0,1.17,.126,1.86,.28,.076,'dark');
   B(-.44,1.204,.174,.67,.15,.031,'green');
   for(let j=0;j<8;j++)C(.023+j*.102,1.21,.171,.033,.053,j%3?'rubber':'steel');
   B(.58,1.445,-.36,.70,.19,.64,'dark');
   for(let j=0;j<4;j++)B(.34+j*.16,1.554,-.36,.06,.025,.5,'steel');
   for(const a of [-1,1]){
     C(a*.935,1.44,-.64,.077,.11,'steel');
     P([a*.935,1.494,-.64],[a*(.98+(a+1)*.07),2.65-.15*a,-.78],.038,'dark');
     P([a*.91,1.29,-.68],[a*.91,1.21,-.91],.044,'copper');
   }
 } else if(k==='cover'){
   // Logistics stack: hardened rescue chests on feet. It preserves the
   // original cover envelope rather than leaving a tall invisible blocker.
   const ww=w*.96,dd=d*.94;
   for(const a of [-1,1])for(const b of [-1,1])B(a*ww*.368,.10,b*dd*.36,.38,.20,.43,'rubber');
   for(let j=0;j<2;j++){
    const H=.15+j*1.25,dx=j*.12,dz=j*.06;
    B(dx,H+.58,dz,ww-j*.29,1.10,dd-j*.32,j?'aegis':'dark');
    B(dx,H+1.12,dz,ww*.992-j*.29,.16,dd*.99-j*.32,'steel');
    B(dx,H+1.03,dz,ww-j*.28,.08,dd-j*.32,'rubber');
    for(const a of [-1,1])for(const b of [-1,1]){
     const xx=dx+a*(ww*.44-j*.12),zz=dz+b*(dd*.44-j*.14);
     B(xx,H+.59,zz,.24,1.14,.24,'steel');
     B(xx,H+.83,zz+b*.14,.21,.23,.049,'dark');
     B(xx,H+.86,zz+b*.17,.114,.14,.030,'yellowPaint');
    }
    for(const a of [-1,1])B(dx,H+.49,dz+a*(dd*.493-j*.16),ww*.78-j*.24,.16,.037,'steel');
   }
   B(.12,2.52,.055,ww*.85,.105,dd*.81,'aegis');
 } else if(k==='cargo'||k==='utility'){
   const ww=w*.84,dd=d*.79;
   for(const a of [-1,1])B(a*ww*.35,.09,0,.31,.14,dd,'steel');
   B(0,.55,0,ww,.93,dd,k==='cargo'?'aegis':'dark');
   B(0,1.076,0,ww*1.03,.17,dd*1.02,'steel');
   B(0,.935,0,ww*1.034,.074,dd*1.027,'rubber');
   for(const a of [-1,1])for(const b of [-1,1]){
    B(a*ww*.45,.57,b*dd*.44,.20,.89,.23,'steel');
    B(a*ww*.43,.87,b*dd*.516,.18,.28,.048,'dark');
    B(a*ww*.43,.90,b*dd*.539,.09,.19,.033,'yellowPaint');
   }
   for(let j=0;j<(compact?3:6);j++)for(const a of [-1,1]){
    const u=(j/((compact?3:6)-1)-.5)*ww*.61;
    B(u,.54,a*dd*.506,.096,.61,.039,'steel');
   }
   if(k==='utility'){
    B(.16,1.34,.04,ww*.72,.37,dd*.75,'paint');B(.16,1.32,dd*.395,ww*.67,.263,.077,'dark');
    P([-.47,1.34,dd*.44],[.77,1.34,dd*.44],.052,'steel');
   }else{
    B(.36,1.273,-.13,ww*.46,.28,dd*.62,'fabric');
    for(const a of [-1,1])B(.36+a*.29,1.424,-.13,.052,.02,dd*.609,'aegis');
    // A removable battery lantern mounts directly to this case's lid.
    if(p.id==='detail-0-0'||p.id==='detail-0-3'){
     const u=-ww*.31,v=dd*.19;
     B(u,1.25,v,.36,.19,.41,'steel');
     B(u,1.46,v,.31,.36,.32,'dark');
     B(u,1.46,v+.174,.21,.23,.041,'warm');
     for(const i of [-1,1])P([u+i*.104,1.58,v+.203],[u+i*.104,1.34,v+.203],.018,'steel');
     light(x+u,y+1.50,z+v+.23,0xffcb95,29,6.6);
    }
   }
 } else return false;
 return true;
}

// The structure uses the actual transportable shelter. Its corner elements
// are restricted to the footprint of existing walls (no invisible poles).
export function dressM20RefugeShelter(spaces,{box,beam,light}){
 const a=spaces.shelters.find(s=>s.room==='sector-0');
 if(!a)return null;
 const {x,y,z,w,d}=a,door=a.door.x;
 for(const s of [-1,1]){
  const rz=z+s*(d/2-.078);
  for(const u of [-1,1]){
   const xx=x+u*(w/2-.10);
   box(xx,y+1.69,rz,.16,3.38,.137,'dark');
   box(xx,y+.206,rz,.235,.41,.208,'steel');
   for(const add of [.32,2.93]) box(xx,y+add,rz,.219,.20,.201,'steel');
  }
  beam([x-w*.46,y+3.19,rz],[door-.11,y+3.19,rz],.115,'steel');
  const stretch=[x+w*.48,y+3.41,rz];
  beam(stretch,[door+.31,y+3.35,z+s*(d*.36)],.079,'steel');
  beam([door-.112,y+2.99,z+s*.82],[door-.112,y+3.20,z+s*.22],.091,'steel');
  box(door-.066,y+3.282,z+s*.81,.254,.117,.463,'dark');
  box(door-.060,y+3.214,z+s*.81,.169,.039,.368,'warm');
  light(door+.045,y+3.15,z+s*.81,0xffba77,41,9);
  // Panel joints and tied canvas gussets live above/within the structural shell.
  for(let i=0;i<5;i++){
   const pos=x-w*.38+i*w*.19;
   box(pos,y+2.89,rz-.071*s,.049,.46,.028,'steel');
   box(pos,y+2.62,rz-.071*s,.090,.079,.049,'rubber');
  }
 }
 return {id:a.id,lights:2};
}

// Back the two ruby status markers with visible caged guide luminaires on
// the stationary door jambs. No change to the original leaf, animation or switch.
export function dressM20RefugeGate(p,{box,beam,light}){
 if(p.id!=='gate-refuge')return false;
 for(const s of [-1,1]){
  const x=p.x+s*4.50,y=12,z=p.z+.40;
  box(x,y+3.99,z,.36,.83,.18,'dark');
  box(x,y+3.99,z+.108,.24,.63,.057,'warm');
  for(const a of [-1,1])for(const b of [-1,1])
   beam([x+a*.124,y+4.30,z+.143],[x+b*.124,y+3.68,z+.143],.024,'steel');
  light(x,y+4.04,z+.24,0xffbb78,23,7);
 }
 return true;
}
