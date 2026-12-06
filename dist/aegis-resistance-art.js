import {RESISTANCE_BANK,RESISTANCE_ROOMS} from './aegis-resistance-layout.js';

export function furnishResistanceBank({y,box,slab,beam,disc,fixture,sign,mat,materials}){
 const {steel,dark,metal,concrete,wood,paper,rubber,warm,neutralWork}=materials;
 const orange=mat(0x986346,.78,.08),green=mat(0x314939,.86),blue=mat(0x455b67,.71,.16);
 const linen=mat(0xb69b77,.92),seat=mat(0x553843,.68),brass=mat(0x987251,.46,.54);
 const task=mat(0x98b9aa,.65,.02,{emissive:0x38584e,emissiveIntensity:.52});
 const labels=[
  ['ÉCOLE DU REFUGE','CLASSE • SECOURS • LECTURE'],
  ['BUREAU AEGIS','VEILLE ET REGISTRE DES SORTIES'],
  ['ARCHIVES','FONDS DE LA RÉSISTANCE'],
  ['ATELIER DE SURVIE','EAU • AIR • RÉPARATION']
 ];
 const {front,back}=RESISTANCE_BANK;
 const leg=(x,z,h=.71,m=steel)=>beam(m,[x,y+.035,z],[x,y+h,z],.031);
 function table(x,z,w,d,h,kind){
  const deskDepth=kind==='student'?d*.60:d,deskZ=kind==='student'?z+d*.20:z;
  box(wood,x,y+h-.07,deskZ,w,.10,deskDepth);
  for(const a of [-1,1])for(const b of [-1,1])leg(x+a*w*.43,deskZ+b*deskDepth*.40,h-.10);
  box(steel,x,y+h-.15,deskZ+deskDepth*.37,w*.85,.083,.045);
  if(kind==='student'){
   const at=z-d*.34;
   for(const a of [-1,1]){
    leg(x+a*.17,at,.46);leg(x+a*.17,at+.24,.43);
    beam(metal,[x+a*.17,y+.39,at],[x+a*.17,y+h-.085,at-.075],.021);
   }
   box(seat,x,y+.435,at+.103,.43,.064,.43);
   box(seat,x,y+h-.15,at-.105,.45,.205,.068,.07);
  }
  box(paper,x-w*.23,y+h-.011,deskZ,.30,.015,.22,.11);
  box(orange,x-w*.23+.14,y+h,deskZ-.12,.15,.014,.025,-.20);
  box(blue,x+w*.25,y+h-.008,deskZ-.07,.24,.028,.19,-.09);
 }
 function drawers(x,z,w,d,h){
  box(steel,x,y+h*.515,z,w,h*.90,d);
  for(const at of [-1,1])box(dark,x,y+.05,z+at*d*.39,w*.88,.10,.08);
  const bay=d/4;
  for(let i=0;i<4;i++)for(let row=0;row<5;row++){
   const zz=z+(i-1.5)*bay,yy=y+.28+row*.36;
   box(row%2?blue:dark,x+w*.512,yy,zz,.037,.31,bay-.024);
   beam(brass,[x+w*.549,yy+.065,zz-.088],[x+w*.549,yy+.065,zz+.088],.014);
   box(linen,x+w*.545,yy-.019,zz+.084,.012,.046,.069);
  }
 }
 function rack(x,z,w,d,h){
  for(const a of [-1,1])for(const b of [-1,1]){
   const xx=x+a*(w*.5-.035),zz=z+b*(d*.5-.036);
   beam(steel,[xx,y+.075,zz],[xx,y+h,zz],.034);
   box(metal,xx,y+.03,zz,.126,.055,.116);
  }
  for(let row=0;row<4;row++){
   const yy=y+.21+row*.59;
   box(steel,x,yy,z,w,.071,d);
   for(let i=0;i<6;i++){
    const xx=x+(i-2.5)*w/6,hh=.32+.025*((i+row)%3);
    box((i+row)%2?linen:oliveTone,xx,yy+.037+hh*.5,z+.02,w/6-.064,hh,d*.78);
    box(wood,xx,yy+hh+.042,z+.02,w/6-.051,.028,d*.81);
    box(dark,xx,yy+hh*.82,z-d*.38,w*.063,.038,.019);
    box(paper,xx+w*.037,yy+.14,z-d*.38,w*.032,.064,.016);
   }
  }
 }
 const oliveTone=mat(0x645f4d,.93);
 for(const [i,room] of RESISTANCE_ROOMS.entries()){
  const {left,right,x,props}=room,mid=(left+right)*.5,w=right-left;
  // Low concrete capping, metal lintels and cable trays carry the room fronts
  // into the rock. The terrace itself stays open to the courtyard cavern.
  slab(concrete,mid,y+3.99,(front+back)*.5,w,.22,back-front,true);
  box(dark,mid,y+3.68,front-.22,w-.035,.33,.41);
  box(steel,mid,y+3.51,front-.34,w-.045,.095,.46);
  beam(metal,[left+.13,y+3.41,front-.43],[right-.13,y+3.41,front-.43],.047);
  for(const xx of [left+.33,right-.33]){
   box(dark,xx,y+.24,front-.32,.39,.45,.47);
   beam(steel,[xx,y+.40,front-.34],[xx,y+3.43,front-.35],.107);
   beam(metal,[xx,y+2.85,front-.36],[xx,y+3.66,front-.72],.041);
   for(const at of [.53,1.71,2.77])box(metal,xx,y+at,front-.35,.27,.11,.21);
  }
  const lamp=[warm,warm,neutralWork,neutralWork][i];
  fixture(x,y+3.21,front-.34,1.91,i<2?0xffd0a0:0xc2e0fe,lamp,true);
  for(const xx of [mid-2.65,mid+2.65]){
   fixture(xx,y+2.98,back-2.68,1.82,i<2?0xffd0a0:0xc2e0fe,lamp,true);
   beam(steel,[xx,y+3.10,back-2.68],[xx,y+3.70,back-2.68],.031);
  }
  sign(...labels[i],x,y+3.01,front-.30,{w:3.58,h:.38,yaw:Math.PI});
  for(const xx of [mid-2.1,mid+2.1])for(let n=0;n<5;n++){
   const z=front-2.81+n*.105;
   box(dark,xx,y+.012,z,.49,.024,.029);
  }
  for(const [kind,x,z,w,d,h] of props){
   if(['student','reading','teacher'].includes(kind)){
    table(x,z,w,d,h,kind);
   }else if(kind==='files'){
    drawers(x,z,w,d,h);
   }else if(kind==='rack'){
    rack(x,z,w,d,h);
   }else if(kind==='blackboard'){
    box(wood,x,y+1.93,z,w,1.58,d);
    box(green,x,y+1.93,z-.095,w-.095,1.47,.026);
    box(wood,x,y+1.15,z-.16,w,.071,.21);
    sign('EXERCICE D’ÉVACUATION','COUR → FORUM → SAS • COMPTER LES PRÉSENTS',x,y+1.98,z-.129,{w:4.34,h:.46,yaw:Math.PI});
    for(const a of [-1,1])box(paper,x+a*.69,y+1.198,z-.19,.105,.021,.022,.14*a);
   }else if(kind==='map'){
    box(steel,x,y+1.86,z,w,1.69,d);
    box(linen,x,y+1.84,z-.089,w-.19,1.49,.045);
    sign('SECTEURS DE VESPER','POSTES DE SECOURS • AXES D’ÉVACUATION',x,y+2.20,z-.137,{w:4.31,h:.44,yaw:Math.PI});
    for(let n=0;n<9;n++){
     const xx=x+(n%5-2)*.75,yy=y+1.43+Math.floor(n/5)*.37;
     box(paper,xx,yy,z-.126,.29,.26,.014,(n%3-1)*.075);
     disc(orange,xx,yy+.112,z-.139,.017,.025);
    }
   }else if(kind==='dispatch'){
    table(x,z,w,d,1.08,kind);
    for(const a of [-1,1]){
     const xx=x+a*.91;
     box(metal,xx,y+1.10,z+.13,.34,.045,.30);
     beam(steel,[xx,y+1.11,z+.13],[xx,y+1.36,z+.22],.038);
     box(dark,xx,y+1.36,z+.11,.60,.34,.073);
     box(task,xx,y+1.36,z+.067,.539,.282,.014);
     for(let row=0;row<3;row++)box(green,xx-.049,y+1.31+row*.052,z+.058,.26+row*.035,.010,.008);
     box(rubber,xx,y+1.09,z-.24,.47,.040,.159);
     for(let j=0;j<7;j++)box(metal,xx+(j-3)*.06,y+1.114,z-.24,.039,.008,.082);
    }
   }else if(kind==='repair'){
    table(x,z,w,d,1.02,kind);
    box(steel,x,y+1.43,z+d*.33,w*.92,.66,.088);
    for(let n=0;n<9;n++){
     const xx=x+(n-4)*.31;
     beam(n%2?metal:brass,[xx,y+1.22,z+d*.25],[xx+.041,y+1.61,z+d*.25],.021);
     disc(rubber,xx,y+1.26,z+d*.25,.043,.115);
    }
    box(blue,x+w*.34,y+1.085,z-.23,.22,.176,.21);
    beam(steel,[x+w*.34-.17,y+1.16,z-.34],[x+w*.34+.17,y+1.16,z-.34],.021);
   }else if(kind==='water'){
    for(const a of [-1,1]){
     const xx=x+a*.76;
     box(steel,xx,y+.10,z+.34,1.10,.19,1.46);
     disc(blue,xx,y+1.071,z+.34,.47,1.78);
     disc(metal,xx,y+2.01,z+.34,.415,.13);
     disc(dark,xx,y+.44,z+.34,.485,.090);
     disc(steel,xx,y+1.48,z+.34,.483,.14);
     beam(brass,[xx,y+2.05,z+.34],[xx,y+2.65,z+.34],.079);
     beam(steel,[xx,y+2.65,z+.38],[xx,y+2.65,z-.92],.070);
     beam(brass,[xx,y+2.64,z-.90],[xx,y+1.64,z-.90],.068);
     box(dark,xx,y+1.27,z-.89,.62,.75,.45);
     box(task,xx,y+1.41,z-1.126,.31,.11,.026);
     for(const b of [-1,1])disc(dark,xx+b*.16,y+1.10,z-1.111,.055,.12);
    }
    beam(steel,[x-1.23,y+2.64,z-.916],[x+1.33,y+2.64,z-.916],.081);
   }
  }
 }
}
