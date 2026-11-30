import * as L from './m15-layout.js';
// One authored interior kit per room, fixed to existing wall segments; no furniture in door gaps.
const THEMES={
 lab:{title:'BIO-RECHERCHE B2',sub:'ANALYSES / CIRCUIT FERMÉ',family:'medical',color:'blue',items:['RÉSEAU FLUIDES','ÉCHANTILLONS']},
 archives:{title:'ARCHIVES PINK',sub:'REGISTRES / ACCÈS RESTREINT',family:'restricted',color:'warm',items:['CONSERVATION','INDEX DES TRANSFERTS']},
 pods:{title:'PHASE ENFANTS',sub:'SURVEILLANCE DE CONSCIENCE',family:'occupation',color:'pink',items:['CIRCUITS DE STASE','CONTRÔLE BIOLOGIQUE']},
 data:{title:'CENTRE DE DONNÉES',sub:'RÉSEAU / TRANSMISSION',family:'industrial',color:'blue',items:['DISTRIBUTION OPTIQUE','BAIES DE DONNÉES']},
 destruct:{title:'DANGER / RÉACTEUR',sub:'EFFACEMENT / ISOLATION',family:'hazard',color:'red',items:['COUPURE D’URGENCE','CONTRÔLE DE PRESSION']}
};
export function interiorPlan(){
 const result=[];
 for(const r of L.ROOMS){
  const theme=THEMES[r.id];
  // Opposite side walls, each split around the existing 10m entrance.
  const walls=L.WALLS.filter(w=>w.id.startsWith(r.id+'-e')&&w.z<r.z);
  walls.forEach((w,i)=>{
   const side=Math.sign(r.x-w.x),yaw=side*Math.PI/2;
   result.push({room:r.id,wallId:w.id,x:w.x+side*.31,y:w.y,z:w.z,yaw,side,span:Math.min(3.2,w.d-.6),theme,label:theme.items[i%2]});
  });
 }
 return result;
}
export function renderInteriorBay(p,{box,beam,sign,light,compact=false}){
 const {x,y,z,side,yaw,span,theme}=p;
 const B=(u,v,d,w,h,t,m)=>box(x+side*d,y+v,z+u,t,h,w,m);
 // Surface-mounted control enclosure in the solid lower wall band; upper label on structural posts.
 B(0,.66,.07,span,.94,.13,'dark');
 B(0,.66,.145,span-.13,.79,.035,'steel');
 for(const q of [-1,1]){
  B(q*(span/2-.16),.66,.19,.045,.68,.045,'dark');
  B(q*(span/2-.10),1.65,.015,.11,1.30,.12,'steel');
  B(q*(span/2-.21),.70,.20,.07,.21,.08,'rubber');
 }
 for(let i=0;i<(compact?5:9);i++)B(-span*.29+i*span*.58/Math.max(1,(compact?4:8)),.42,.19,.07,.035,.035,'dark');
 B(0,.86,.21,span*.48,.18,.035,theme.color);
 B(-span*.33,.85,.21,.15,.13,.06,'green');B(span*.33,.85,.21,.15,.13,.06,'red');
 // Room-specific service instruments fitted to the same wall envelope.
 const pipe=(u,v1,v2,d,r,m='steel')=>beam([x+side*d,y+v1,z+u],[x+side*d,y+v2,z+u],r,m,'cyl');
 const terminal=(u,v,d,w,h,m)=>B(u,v,d,w,h,.03,m);
 if(p.room==='lab'){
  // Two fluid manifold lines, ferrules and graduated sample holders.
  for(const q of [-1,1]){
   const u=q*span*.31;pipe(u,.22,.59,.22,.047,'copper');
   pipe(u,.29,.34,.22,.083,'steel');pipe(u,.49,.54,.22,.083,'steel');
   B(u,.20,.21,.23,.09,.13,'dark');
  }
  for(let i=0;i<4;i++){const u=(i-1.5)*.16;pipe(u,.18,.39,.22,.045,'glass');pipe(u,.16,.20,.22,.055,'steel');}
 }else if(p.room==='archives'){
  // Cartridge drawers and individually labelled pull handles.
  for(let j=0;j<3;j++){
   const v=.27+j*.15;B(0,v,.20,span*.74,.105,.06,'paint');
   B(0,v,.24,.28,.036,.035,'dark');terminal(-span*.25,v,.24,.18,.055,'white');
  }
 }else if(p.room==='pods'){
  // Separate channels for the four consciousness circuits.
  for(let j=0;j<4;j++){const u=(j-1.5)*span*.18;B(u,.43,.21,.22,.30,.055,'dark');terminal(u,.48,.255,.16,.10,j<2?'blue':'pink');pipe(u,.24,.32,.23,.035,'copper');}
 }else if(p.room==='data'){
  // Fibre patch panel, connectors and restrained status LEDs.
  for(let j=0;j<(compact?6:10);j++){const u=-span*.34+j*span*.68/Math.max(1,(compact?5:9));B(u,.34,.23,.095,.105,.065,'dark');terminal(u,.35,.27,.055,.04,'blue');}
  beam([x+side*.22,y+.56,z-span*.35],[x+side*.22,y+.56,z+span*.35],.037,'copper','cyl');
 }else{
  // Lockout disconnects and protected pressure instrument.
  for(const q of [-1,1]){
   const u=q*span*.29;B(u,.38,.20,.35,.34,.08,'yellowPaint');
   beam([x+side*.27,y+.28,z+u],[x+side*.27,y+.48,z+u+.11],.042,'redPaint','cyl');
  }
  beam([x+side*.22,y+.33,z],[x+side*.28,y+.33,z],.145,'steel','cyl');
  beam([x+side*.28,y+.33,z],[x+side*.30,y+.33,z],.118,'white','cyl');
  B(0,.35,.32,.12,.02,.025,'redPaint');
 }
 B(0,2.14,.055,span,.52,.11,'dark');
 sign(p.label,x+side*.13,y+2.14,z,span-.15,.42,'#ffffff',{yaw,faction:'ordre',family:theme.family,sub:theme.title,wear:.31});
 if(!compact)light(x+side*.65,y+1.24,z,theme.color==='red'?0xff4845:theme.color==='pink'?0xff479e:0x84b9dd,4.5,4);
}
export function resonanceFrame(t,strength){
 const s=Math.max(0,Math.min(1,strength)),wave=.5+.5*Math.sin(t*2.7);
 return {pulse:s*(.58+.42*wave),arch:s*(.64+.36*wave),travel:(t*.48)%1,reactorGlow:1-s*.12};
}
