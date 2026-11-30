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
 B(0,2.14,.055,span,.52,.11,'dark');
 sign(p.label,x+side*.13,y+2.14,z,span-.15,.42,'#ffffff',{yaw,faction:'ordre',family:theme.family,sub:theme.title,wear:.31});
 if(!compact)light(x+side*.65,y+1.24,z,theme.color==='red'?0xff4845:theme.color==='pink'?0xff479e:0x84b9dd,4.5,4);
}
export function resonanceFrame(t,strength){
 const s=Math.max(0,Math.min(1,strength)),wave=.5+.5*Math.sin(t*2.7);
 return {pulse:s*(.58+.42*wave),arch:s*(.64+.36*wave),travel:(t*.48)%1,reactorGlow:1};
}
