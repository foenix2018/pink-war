import {roomCraft} from './m09-room-craft.js';
import {collectRoomShotPieces} from './room-prop-shot-pieces.js';

const dark=0x323d45, steel=0x7d9499, porcelain=0xb9c7bc, paper=0xd6c6a9, copper=0xb78660, marine=0x436972, teal=0x75b6ad, moss=0x627369, pink=0xb3728c, amber=0xc9a767;
const sectorObjects=Object.freeze({
 access:['v4-access-2','control','Armoire de contrôle côté entrée'],
 bio:['v4-bio-3','diagnostic','Table principale d’analyse'],
 archives:['v4-archives-2','trolley','Chariot de consultation'],
 stase:['v4-stase-0','bed','Berceau de soin du hall de stase'],
 verite:['v4-verite-1','control','Vérification du transfert PINK'],
 noyau:['v4-noyau-0','chiller','Récupérateur du circuit du noyau'],
 evacuation:['v4-evacuation-0','cargo','Coffre arrimé sur le quai'],
 security:['v4-security-1','control','Coffret de relève du poste'],
 research:['v4-research-2','samples','Poste de préparation en terrasse'],
 'stase-west':['v4-stase-west-0','bed','Lit et support du matériel en annexe'],
 'reactor-north':['v4-reactor-north-0','chiller','Circulation de refroidissement au nord']
});
const subtypes={
 's13-access-0':'control','s13-bio-0':'diagnostic','s13-bio-1':'samples',
 's13-archives-0':'catalog','s13-archives-1':'conservation','s13-stase-0':'bed','s13-stase-1':'stock',
 's13-verite-0':'evidence','s13-verite-1':'records','s13-noyau-0':'distribution','s13-noyau-1':'maintenance','s13-evacuation-0':'control'
};
const shops=[
 {id:'alimentation',type:'market',x:-59.23,y:7.8+.775,z:77.226,w:1.04,d:.77,h:.55,yaw:Math.PI},
 {id:'laverie',type:'laundry',x:-48.2,y:7.8+.574,z:80.15,w:1.55,d:.60,h:.59,yaw:Math.PI},
 {id:'reparation',type:'repair',x:-30.34,y:7.8+.966,z:77.90,w:1.26,d:.78,h:.58,yaw:Math.PI}
];
export function planM13EverydayObjects(plan,dress){
 const authored=[...plan.rooms,...plan.shelters].map(room=>{
  const f=plan.furniture.find(k=>k.id===room.id+'-furn');
  const dx=room.door.x-f.x,dz=room.door.z-f.z,yaw=Math.abs(dx)>Math.abs(dz)?Math.sign(dx)*Math.PI/2:dz<0?Math.PI:0;
  return {...f,id:room.id,fixture:f.id,type:subtypes[room.id],title:room.title,yaw};
 });
 const featured=Object.entries(sectorObjects).map(([id,[key,type,title]])=>({...dress.find(b=>b.id===key),id,fixture:key,type,title,yaw:type==='trolley'?Math.PI:0}));
 return [...authored,...featured,...shops];
}

export function drawM13Fixture(p,s){
  const sideways=Math.abs(Math.sin(s.yaw))>.5,w=sideways?s.d:s.w,d=sideways?s.w:s.d,h=s.h;
  const put=(x,y,z)=>[x*w,y*h,z*d];
  const B=(x,y,z,a,b,c,color,opt)=>p.box(put(x,y,z),[a*w,b*h,c*d],color,opt);
  const S=(x,y,z,a,b,c,color,opt)=>p.shell(put(x,y,z),[a*w,b*h,c*d],color,opt);
  const C=(x,y,z,a,b,c,color,opt)=>p.cyl(put(x,y,z),[a,b,c],color,opt);
  const rail=(x,y,z,length,col=steel,axis='x')=>C(x,y,z,.021,.022,length,col,axis==='x'?{rz:Math.PI/2}:{rx:Math.PI/2});
  const handle=(x,y,z,l=.24)=>{
   B(x-.09,y,z,.05,.058,.07,dark);B(x+.09,y,z,.05,.058,.07,dark);rail(x,y,z+.035,l);
  };
  const page=(x,y,z,col=paper)=>{S(x,y,z,.34,.045,.36,col);B(x-.07,y+.028,z-.033,.095,.011,.16,porcelain);for(let i=0;i<3;i++)B(x+.07,y+.027,z-.07+i*.061,.094,.009,.012,marine);};
  const slate=(x,y,z,col=teal)=>{S(x,y,z,.41,.13,.29,dark,{rx:.12});S(x,y+.075,z,.31,.035,.224,col,{rx:.12});};
  const cap=(x,y,z,r=.056,col=teal)=>{C(x,y,z,r*.79,r,.123,col);C(x,y+.062/h,z,r*.60,r*.62,.034,porcelain);};
  const foot=(x,z)=>B(x,.037,z,.13,.073,.15,dark);
  const table=(color=steel)=>{
   for(const a of [-1,1])for(const b of [-1,1]){foot(a*.401,b*.38);B(a*.402,.32,b*.38,.073,.58,.074,steel);}
   S(0,.625,0,.98,.14,.95,color);
   B(0,.294,-.32,.82,.055,.09,dark);
  };
  const cupboard=(color=marine)=>{
   for(const a of [-1,1])for(const b of [-1,1])foot(a*.36,b*.36);
   S(0,.485,-.014,.94,.843,.89,color);
   S(0,.912,-.010,.97,.105,.94,steel);
   B(0,.49,.445,.805,.775,.046,dark);
  };
  const cabinetTray=(y,color,x=0)=>{
   S(x,y,.435,.774,.125,.11,color);
   handle(x-.10,y,.489,.16);
   B(x+.23,y+.013,.491,.161,.040,.010,paper);
  };
  switch(s.type){
   case 'diagnostic':case 'samples':{
    table(s.type==='samples'?porcelain:steel);
    B(-.13,.718,.02,.57,.040,.57,dark);
    if(s.type==='diagnostic'){
     S(-.11,.77,-.085,.47,.12,.49,marine);
     B(-.23,.843,-.08,.100,.102,.31,steel);B(.02,.843,-.08,.10,.10,.31,steel);
     C(-.106,.868,-.075,.061,.084,w*.29,teal,{rz:Math.PI/2});rail(-.12,.876,-.075,w*.33,porcelain);
     slate(.28,.745,.19,teal);
    }else{
     S(-.12,.754,.04,.64,.12,.40,moss);
     for(const x of [-.35,-.19,-.035,.13])cap(x,.853,.035,.054,x<0?teal:copper);
     page(.25,.742,-.20);
    }
    break;
   }
   case 'bed':{
    for(const a of [-1,1])for(const b of [-1,1]){
     C(a*.33,.079,b*.35,.088,.088,.052,dark,{rz:Math.PI/2});B(a*.33,.26,b*.35,.066,.32,.060,steel);
    }
    S(0,.421,0,.91,.20,.91,steel);
    S(0,.582,-.025,.78,.143,.82,moss);
    S(0,.676,-.291,.64,.12,.24,porcelain,{rx:.12});
    for(const sign of [-1,1]){
     B(sign*.411,.72,.19,.055,.20,.05,marine);B(sign*.411,.72,-.16,.055,.20,.05,marine);
     rail(sign*.413,.813,.016,d*.415,steel,'z');
    }
    page(0,.675,.268,paper);B(0,.580,.466,.37,.09,.062,porcelain);
    break;
   }
   case 'stock':{
    cupboard(moss);
    for(const [i,y] of [.23,.43,.63].entries())cabinetTray(y,i===1?teal:porcelain);
    S(-.22,.930,.02,.34,.106,.54,marine);B(.25,.948,.03,.24,.064,.30,paper);
    break;
   }
   case 'catalog':case 'conservation':case 'records':case 'evidence':{
    const filed=s.type==='catalog'||s.type==='records',crime=s.type==='evidence';
    cupboard(crime?marine:filed?moss:steel);
    if(filed){
     for(const [i,y] of [.245,.403,.561,.719].entries()){cabinetTray(y,i===3?paper:marine);}
     for(const x of [-.25,-.08,.09])page(x,.923,.008,x<-.2?pink:paper);
    }else{
     cabinetTray(.22,steel);cabinetTray(.395,marine);
     B(0,.716,.438,.798,.269,.06,dark);
     S(crime?-.18:0,.721,.479,crime?.37:.64,.194,.083,crime?copper:porcelain);
     if(crime)S(.22,.72,.478,.283,.174,.075,pink);
     handle(crime?.19:0,.681,.507,.20);B(.20,.794,.52,.13,.030,.010,paper);
    }
    break;
   }
   case 'maintenance':case 'distribution':case 'control':{
    const relay=s.type!=='control',service=s.type==='maintenance';
    cupboard(relay?dark:marine);
    if(relay){
     for(const [i,y] of [.25,.375,.50,.625,.75].entries()){
      S(0,y,.443,.824,.103,.08,service&&i===2?copper:steel);
      B(.173,y+.01,.488,.393,.042,.022,dark);
      for(const x of [-.29,-.20,-.11])B(x,y+.003,.502,.041,.018,.012,i%2?teal:pink);
     }
     if(service){rail(.29,.50,.516,h*.28,copper);B(.31,.603,.499,.16,.026,.016,paper);}
    }else{
     S(0,.748,.435,.78,.286,.103,steel);
     S(-.091,.764,.495,.49,.160,.037,marine);S(-.099,.768,.52,.368,.104,.018,teal);
     C(.256,.747,.516,.063,.071,.044,amber,{rx:Math.PI/2});
     for(const y of [.23,.36,.48])B(0,y,.475,.696,.033,.044,porcelain);
    }
    break;
   }
   case 'chiller':{
    S(0,.065,0,.946,.125,.94,dark);
    C(-.079,.46,0,w*.309,w*.322,h*.71,marine);
    for(const j of [.16,.73,.85])C(-.079,j,0,w*.33,w*.336,h*.06,steel);
    for(const x of [-.37,.31])C(x,.422,.219,.055,.061,h*.738,copper);
    C(-.082,.872,0,w*.151,w*.164,h*.102,steel);
    S(.28,.58,.313,.353,.20,.161,dark);
    S(.29,.604,.399,.243,.12,.037,teal);
    for(const y of [.36,.24])B(.279,y,.386,.30,.05,.033,porcelain);
    break;
   }
   case 'trolley':{
    for(const a of [-1,1])for(const b of [-1,1]){
     C(a*.36,.085,b*.34,.075,.075,.059,dark,{rz:Math.PI/2});
     B(a*.37,.39,b*.35,.056,.61,.082,steel);
    }
    for(const y of [.214,.476,.676])S(0,y,0,.94,.078,.91,steel);
    S(-.19,.780,.03,.43,.156,.60,moss);page(.22,.762,-.06,paper);
    handle(0,.818,.43,w*.65);
    break;
   }
   case 'cargo':{
    S(0,.063,0,.98,.125,.95,dark);S(0,.448,0,.91,.657,.885,moss);
    S(0,.819,0,.97,.138,.925,steel);
    for(const x of [-.335,.335]){B(x,.47,.456,.067,.666,.047,amber);B(x,.896,0,.067,.035,.92,amber);S(x,.673,.492,.102,.127,.016,steel);}
    handle(0,.462,.478,w*.22);B(0,.696,.48,.305,.083,.012,paper);
    break;
   }
   case 'market':
    S(0,.084,0,.94,.162,.93,marine);
    for(const x of [-.27,0,.27]){cap(x,.334,0,.079,x===0?pink:teal);cap(x,.334,-.31,.074,x===0?amber:porcelain);}
    break;
   case 'laundry':
    for(const [i,x] of [-.28,.25].entries()){
     S(x,.105,0,.43,.202,.86,i===0?paper:porcelain);
     S(x-.011,.3,.03,.415,.179,.79,teal);
     B(x,.39,.353,.36,.007,.13,paper);
    }
    break;
   case 'repair':
    S(.13,.129,0,.62,.249,.78,moss);
    S(.13,.284,0,.68,.054,.83,steel);
    handle(.13,.169,.458,.27);rail(-.25,.236,-.02,.36,copper);
    break;
  }
}

export function m13FurnitureShotCollisions(plan,dress,colliders){
 const models=new Map();
 for(const s of planM13EverydayObjects(plan,dress)){
  if(!s.fixture)continue; // shop decorations have no retired movement body
  const shape=collectRoomShotPieces([s.x,s.y,s.z],s.yaw,p=>drawM13Fixture(p,s));
  if(shape.shotParts.length)models.set(s.fixture,shape);
 }
 const used=new Set();
 return colliders.map(c=>{
  const id=c.id?.replace(/-part-\d+$/,'')??c.kind;
  if(!models.has(id))return c;
  if(used.has(id))return {...c,ballistic:false};
  used.add(id);
  return {...c,...models.get(id)};
 });
}

export function attachM13EverydayObjects(T,root,plan,dress,{compact=false,exclude=[]}={}){
 const sites=planM13EverydayObjects(plan,dress).filter(s=>!exclude.includes(s.fixture)),kit=roomCraft(T,root,'M13 · mobilier des vies contrôlées',{span:21});
 for(const s of sites)drawM13Fixture(kit.mk(s.id,[s.x,s.y,s.z],s.yaw),s);

 const packed=kit.finish();
 const sceneNode=root.getObjectByName('M13 · mobilier des vies contrôlées');
 return {...packed,audit(){
  // roomCraft bakes world-local coordinates. Audit actual authored triangles,
  // not just the furniture manifest or removed primitive instances.
  return plan.furniture.map(f=>{
   let count=0;const hit=(x,y,z)=>Math.abs(x-f.x)<=f.w*.5+.005&&Math.abs(z-f.z)<=f.d*.5+.005&&y>=f.y-.005&&y<=f.y+f.h+.005;
   for(const mesh of sceneNode.children){
    if(!mesh.visible||!mesh.geometry.boundingSphere)continue;
    const c=mesh.geometry.boundingSphere.center,r=mesh.geometry.boundingSphere.radius;
    if(Math.hypot(c.x-f.x,c.z-f.z)>r+Math.hypot(f.w,f.d)*.5)continue;
    const a=mesh.geometry.attributes.position,indices=mesh.geometry.index;
    for(let i=0,n=indices?.count??a.count;i<n;i+=3){
     const x=indices?indices.getX(i):i,y=indices?indices.getX(i+1):i+1,z=indices?indices.getX(i+2):i+2;
     if(hit((a.getX(x)+a.getX(y)+a.getX(z))/3,(a.getY(x)+a.getY(y)+a.getY(z))/3,(a.getZ(x)+a.getZ(y)+a.getZ(z))/3))count++;
    }
   }
   return {id:f.id,triangles:count};
  });
 }};
}
