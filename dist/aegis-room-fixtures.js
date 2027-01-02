import {createWorkshopGeometry} from './aegis-workshop-tools-authored.js?v=1';
import {workshopBenchPoint,attachWorkshopBench} from './aegis-workshop-placement.js';
import {apartmentPoint,ROOM_MOVES} from './aegis-apartment-v3.js?v=carrelage-1';
import {compactFixedVertices} from './fixed-vertex-packing.js';
import {limb, loft, merge} from './geo.js';

// Room-specific, static objects placed on furniture or wall rails already authored
// in the refuge. Dimensions are metres; no new collision layer or interaction.
const palette={
 ink:0x39464d,steel:0x889da1,ivory:0xe4cfa9,wood:0x957153,salvage:0x52756d,
 ochre:0xd9a262,teal:0x7bcac3,pale:0xe0e7ce,clay:0xb26f5b,wine:0xab707b,blue:0x6da9d1
};
const defs=[
 ['dortoir',0,-8.14,-9.13,'Chevet : réveil à touches, carnets et tasse'],
 ['bain',0,8.7,-10.51,'Vasque : plateau à savon, brosse, serviette et flacons'],
 ['salon',0,0,1,'Table basse : plateau à thé, tasse et revue réparée'],
 ['archives',0,-1.02,-8.06,'Table des archives : boîtes à bandes et fiches'],
 ['recharge',0,-2.16,6.73,'Recharge : raccords de contrôle et retours colorés'],
 ['armurerie',0,-8.46,-3.69,'Armurerie privée : étui de nettoyage et linge'],
 ['tenues',0,-10.13,8.47,'Tenues : trousse textile et fils pour les retouches'],
 ['atelier',0,6.34,-1.11,'Atelier : plateau de tri robotique, bobine et capteur'],
 ['gym',0,4.90,10.38,'Gym : gourde, serviette roulée et support de récupération'],
 ['aegis-command',0,-19,-10.58,'Commandement : classeurs de quart et téléphone filaire'],
 ['aegis-intel',0,-20.4,8.5,'Transmissions : écouteurs et bandes d’enregistrement'],
 ['aegis-medical',0,18.48,-9.78,'Clinique : rail de tête de lit, interface et flexibles'],
 ['aegis-engineering',0,18.55,8.60,'Ingénierie : berceau de diagnostic et connectique'],
 ['district-street',0,-5.7,11.94,'Rue : boîtier de distribution mural et dérivations'],
 ['bibliotheque',0,15,21.8,'Bibliothèque : serre-livres, piles de prêt et loupe'],
 ['briefing',-4.6,-18,22.4,'Forum : dossier d’équipe et volumes tactiles pliés'],
 ['cour',-4.6,0,29.7,'Cour : brides du bac, goutte-à-goutte et robinet'],
 ['lounge',-4.6,-22.8,32.7,'Repos : service de table, boîte de thé et cartes'],
 ['canteen',-4.6,18.2,17.68,'Réfectoire : service émaillé et plateaux à ration'],
 ['stand-access',-9.2,-24.65,34.55,'Sas du stand : casque antibruit et registre'],
 ['arsenal',-9.2,-7.4,26.65,'Armurerie AEGIS : coffret de maintenance et huile'],
 ['equipement',-9.2,4.2,26.65,'Équipement : gabarits textiles, rouleaux et boîte à couture'],
 ['logistique',-9.2,17.6,30.4,'Réserves : sangles de charge et arrimage sur palette'],
 ['depart',-9.2,25.5,23.75,'Départ : module de contrôle de porte et faisceau protégé'],
 ['fret',-9.2,17.65,32.98,'Fret : supports du flexible et boîtier de consignation'],
 ['palier',-9.2,26.65,48.15,'Palier bas : main courante et prise de maintenance']
];
export const AEGIS_ROOM_FIXTURES=Object.freeze(defs.map(([id,y,x,z,description])=>Object.freeze({id,y,x,z,description})));

// Remove only the obsolete globe and stem on GHJU's first nightstand.
// The adjacent bed, table and LYLU's blue lamp are outside these bounds.
// Asset indices are the only edited data; source collisions are retained.
export function retireAegisRoomFixtures(primitives){
 const dims={
  'Néon rose':[-8.24,-8.04,.797,.955,-9.222,-9.038],
  'Métal brossé':[-8.168,-8.115,.630,.861,-9.153,-9.108],
  'Cuivre et outils':[-8.245,-8.038,.580,.650,-9.228,-9.030]
 };
 let removed=0;
 for(const {material,geometry:g} of primitives){
  const b=dims[material],p=g.attributes.position,idx=g.index;
  if(!b||!idx)continue;
  const keep=[],hit=i=>p.getX(i)>=b[0]&&p.getX(i)<=b[1]&&p.getY(i)>=b[2]&&p.getY(i)<=b[3]&&p.getZ(i)>=b[4]&&p.getZ(i)<=b[5];
  for(let n=0;n<idx.count;n+=3){
   const a=idx.getX(n),c=idx.getX(n+1),d=idx.getX(n+2);
   if(hit(a)&&hit(c)&&hit(d))removed++;else keep.push(a,c,d);
  }
  if(keep.length!==idx.count)g.setIndex(keep);
 }
 return removed;
}

function builder(T,low){
 const pools=[[],[]],colors=[[],[]],v=new T.Color(),rad=low?8:12;
 function put(color,g,pos=[0,0,0],rotation=0,satin=0){
  if(g.index){const a=g.toNonIndexed();g.dispose();g=a;}
  if(rotation)g.rotateY(rotation);g.translate(...pos);
  const c=v.setHex(palette[color]??color);
  // Very slight, directional panel wear without adding a texture or shader layer.
  const n=g.attributes.normal,p=g.attributes.position;
  for(let i=0;i<n.count;i++){
   const shade=.91+.09*Math.max(n.getY(i),0)+.025*Math.sin(p.getX(i)*27+p.getZ(i)*13);
   colors[satin].push(c.r*shade,c.g*shade,c.b*shade);
  }
  pools[satin].push(g);
 }
 function plate(col,p,pts,d,yaw=0,satin=0){
  const shape=new T.Shape();pts.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});g.translate(0,0,-d*.5);put(col,g,p,yaw,satin);
 }
 function cutRect(w,h,c=Math.min(w,h)*.15){
  const a=w/2,b=h/2;return [[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]];
 }
 const housing=(col,p,w,h,d,yaw=0,satin=0)=>plate(col,p,cutRect(w,h),d,yaw,satin);
 function slab(col,[x,y,z],w,d,h=.012,yaw=0,satin=0){
  const shape=new T.Shape();cutRect(w,d).forEach(([a,b],i)=>i?shape.lineTo(a,b):shape.moveTo(a,b));shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);put(col,g,[x,y,z],yaw,satin);
 }
 function body(col,p,loops,satin=0){put(col,loft(loops,rad),p,0,satin);}
 function tube(col,p,q,r=.022,r2=r,satin=1){put(col,limb(p,q,r,r2,low?5:7),undefined,0,satin);}
 function elbow(col,pts,r=.017,satin=0){
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  put(col,new T.TubeGeometry(path,low?7:10,r,low?4:6,false),undefined,0,satin);
 }
 function puck(col,p,r,h,axis='y',satin=0){
  const g=new T.CylinderGeometry(r*.96,r,h,rad,1);
  if(axis==='x')g.rotateZ(Math.PI/2);if(axis==='z')g.rotateX(Math.PI/2);
  put(col,g,p,0,satin);
 }
 function cup(col,[x,y,z],s=1,handle=1){
  const lip=.087*s, hi=.112*s;
  body(col,[x,y,z],[[0,.057*s,.057*s],[.012*s,.065*s,.065*s],[hi-.012*s,lip,lip],[hi,lip*.97,lip*.97]]);
  puck('ink',[x,y+hi+.0008,z],lip*.80,.003);
  if(handle)elbow(col,[[x+lip*.9,y+hi*.76,z],[x+.129*s,y+hi*.72,z],[x+.135*s,y+hi*.41,z],[x+.092*s,y+hi*.27,z]],.011*s);
 }
 function dish(col,[x,y,z],r=.15){
  body(col,[x,y,z],[[0,r*.53,r*.53],[.009,r*.58,r*.58],[.031,r,r],[.040,r*.97,r*.97]]);
  puck('ivory',[x,y+.041,z],r*.79,.004);
 }
 function flask(col,[x,y,z],r=.07,h=.27){
  body(col,[x,y,z],[[0,r*.82,r*.82],[.014,r,r],[h*.72,r*.99,r*.99],[h*.86,r*.47,r*.47],[h,r*.44,r*.44]]);
  puck('ink',[x,y+h+.0,z],r*.52,.032);
 }
 function folio(col,[x,y,z],w=.29,d=.22,yaw=.2,h=.029){
  slab(col,[x,y,z],w,d,.010,yaw);slab('ivory',[x,y+.010,z],w*.965,d*.965,h,yaw);
  slab(col,[x,y+.010+h,z],w,d,.008,yaw);
 }
 function roll(col,[x,y,z],r=.086,l=.37){
  const g=new T.CylinderGeometry(r,r*.92,l,rad,1);g.rotateZ(Math.PI/2);put(col,g,[x,y+r,z]);
  for(const s of [-1,1]){puck('ink',[x+s*(l*.5+.002),y+r,z],r*.43,.01,'x');puck('ivory',[x+s*(l*.5+.008),y+r,z],r*.22,.009,'x');}
 }
 function caseKit(col,[x,y,z],w=.54,d=.31,yaw=0){
  const q=(u,v)=>[x+Math.cos(yaw)*u+Math.sin(yaw)*v,z-Math.sin(yaw)*u+Math.cos(yaw)*v];
  slab('ink',[x,y,z],w,d,.031,yaw);slab(col,[x,y+.031,z],w*.96,d*.96,.14,yaw);
  slab('ink',[x,y+.177,z],w*1.01,d*1.015,.026,yaw);slab(col,[x,y+.203,z],w*.9,d*.87,.016,yaw);
  for(const side of [-1,1]){
   const [a,b]=q(side*w*.31,d*.49);
   housing('steel',[a,y+.172,b],.067,.095,.026,yaw,1);
   const [u,v]=q(side*w*.29,-d*.18);slab('ink',[u,y+.22,v],.042,d*.43,.004,yaw);
  }
  const [a,b]=q(0,d*.52);housing('ink',[a,y+.106,b],.179,.053,.041,yaw);
  const [u,v]=q(0,d*.18);slab('ivory',[u,y+.22,v],w*.31,.071,.003,yaw);
  for(let i=-1;i<=1;i++){const [c,j]=q(i*.036,d*.18);slab('ink',[c,y+.225,j],.012,.03,.002,yaw);}
 }
 function radio(col,[x,y,z],w=.35,yaw=0){
  housing(col,[x,y+.12,z],w,.24,.14,yaw);
  housing('ink',[x,y+.145,z+.078],w*.69,.111,.022,yaw);
  housing('teal',[x-w*.1,y+.145,z+.089],w*.3,.044,.009,yaw);
  puck('steel',[x+w*.21,y+.138,z+.092],.028,.02,'z',1);
  for(const i of [-1,0,1])housing('ivory',[x+i*.04,y+.067,z+.082],.023,.018,.012,yaw);
 }
 function cableBox([x,y,z],yaw=0){
  housing('ink',[x,y,z],.42,.51,.095,yaw);
  housing('salvage',[x+Math.sin(yaw)*.067,y,z+Math.cos(yaw)*.067],.365,.443,.068,yaw);
  housing('ochre',[x+Math.sin(yaw)*.105,y+.09,z+Math.cos(yaw)*.105],.189,.068,.011,yaw);
  for(const side of [-1,1])puck('steel',[x+Math.cos(yaw)*side*.13+Math.sin(yaw)*.11,y-.135,z-Math.sin(yaw)*side*.13+Math.cos(yaw)*.11],.024,.016,Math.abs(yaw)>.5?'x':'z',1);
 }
 function authored(role,pos,yaw=0,scale=null){
  const g=createWorkshopGeometry(T,role,{low});if(scale)g.scale(...scale);if(yaw)g.rotateY(yaw);g.translate(...pos);
  // Normalize the compact vertex attributes before merging them into the
  // existing FLOAT pools. Preserve the actual Blender material colors.
  const a=g.index?g.toNonIndexed():g;if(a!==g)g.dispose();const normal=a.attributes.normal,c=a.attributes.color,values=new Float32Array(normal.count*3);
  for(let i=0;i<normal.count;i++){values.set([normal.getX(i),normal.getY(i),normal.getZ(i)],i*3);colors[1].push(c.getX(i),c.getY(i),c.getZ(i));}
  a.setAttribute('normal',new T.BufferAttribute(values,3));pools[1].push(a);
 }
 return{pools,colors,put,plate,housing,slab,body,tube,elbow,puck,cup,dish,flask,folio,roll,caseKit,radio,cableBox,authored};
}

function makeFixtures(T,id,b,low,clinicBlender,sasBlender,planterBlender){
 const {housing,slab,body,tube,elbow,puck,cup,dish,flask,folio,roll,caseKit,radio,cableBox,authored}=b;
 switch(id){
 case 'dortoir': {
  // On the existing first nightstand, between the two beds.
  const x=-8.145,z=-9.15;
  folio('clay',[x,.579,z-.04],.245,.205,-.13,.027);
  radio('salvage',[x,.634,z-.025],.218);
  puck('steel',[x+.024,.868,z-.048],.028,.01);
  break;
 }
 case 'bain': {
  const x=8.56,z=-10.48;
  slab('wood',[9.00,.916,z-.044],.36,.27,.030,.08);
  flask('salvage',[9.03,.944,z-.055],.055,.186);
  elbow('steel',[[9.03,1.116,z-.055],[9.055,1.154,z-.055],[9.102,1.150,z-.055]],.008,1);
  dish('pale',[8.89,.946,z-.044],.064);
  roll('teal',[x,1.033,-11.01],.059,.305);
  // Two screw-fastened ends of the narrow splashback towel rail.
  for(const i of [-1,1])tube('steel',[x+i*.20,1.033,-11.14],[x+i*.20,1.033,-11.015],.016);
  tube('steel',[x-.20,1.033,-11.011],[x+.20,1.033,-11.011],.012);
  break;
 }
 case 'salon':
  slab('wood',[.01,.463,1.135],.57,.49,.032,-.12);
  for(const v of [-1,1])tube('steel',[-.17,.515,1.135+v*.214],[.19,.515,1.135+v*.214],.012);
  dish('pale',[-.112,.499,1.137],.106);cup('salvage',[-.112,.540,1.137],.72);
  flask('ivory',[.148,.503,1.08],.066,.209);
  folio('clay',[.10,.469,.595],.247,.173,-.12,.021);
  break;
 case 'archives':
  folio('salvage',[-.97,.865,-8.043],.54,.37,-.16,.031);
  folio('clay',[-.93,.915,-8.065],.46,.30,.15,.021);
  caseKit('salvage',[-1.60,.865,-8.238],.56,.36,-.07);
  break;
 case 'recharge':
  for(const [x,col] of [[-2.15,'wine'],[2.15,'blue']]){
   const u=x-Math.sign(x)*.68;
   housing('ink',[u,1.58,7.029],.256,.393,.175);
   housing(col,[u,1.60,7.129],.198,.309,.059);
   // Front service panel, clear of the coils and existing cartridge.
   for(const s of [-1,1]){
    puck('steel',[u+s*.052,1.646,7.17],.026,.028,'z',1);
    elbow(col,[[u+s*.052,1.641,7.183],[u+s*.058,1.529,7.207],[u+s*.073,1.399,7.171],[u+s*.059,1.379,7.072]],.014);
   }
   housing('ivory',[u,1.700,7.168],.128,.040,.012);
  }
  break;
 case 'armurerie':
  caseKit('ochre',[-9.37,.504,-3.695],.57,.43,.09);
  roll('salvage',[-8.75,.508,-3.64],.074,.34);
  flask('ink',[-9.09,.508,-3.91],.044,.194);
  break;
 case 'tenues':
  caseKit('wine',[-10.15,.894,8.35],.45,.29,Math.PI/2);
  roll('clay',[-10.14,.904,8.9],.073,.28);
  roll('ivory',[-10.13,.906,7.72],.072,.28);
  folio('salvage',[-10.10,1.57,8.08],.36,.36,Math.PI/2,.020);
  break;
 case 'atelier':
  // Plateau de tri : tôle à rebord et cloisons, deux moteurs bobinés, un capteur, visserie et pince.
  slab('ink',[6.26,.949,-.84],.56,.38,.006);
  for(const s of [-1,1]){
   tube('steel',[5.985,.966,-.84+s*.187],[6.535,.966,-.84+s*.187],.005,.005,1);tube('steel',[6.26+s*.277,.966,-1.022],[6.26+s*.277,.966,-.658],.005,.005,1);
   housing('ink',[6.26,.959,-.84+s*.187],.55,.016,.006);housing('ink',[6.26+s*.277,.959,-.84],.37,.016,.006,Math.PI/2);
  }
  housing('steel',[6.26,.962,-.84],.004,.018,.366,0,1);housing('steel',[6.40,.962,-.84],.27,.018,.004,0,1);
  for(const [x,z] of [[6.06,-.92],[6.17,-.76]]){
   // Stator à encoches, bobinage de cuivre, axe et trois fils.
   body('steel',[x,.956,z],[[0,.040,.040],[.004,.043,.043],[.012,.043,.043],[.014,.039,.039]],1);
   for(let k=0;k<9;k++){const a=k*Math.PI*2/9;housing('ink',[x+Math.sin(a)*.031,.985,z+Math.cos(a)*.031],.010,.030,.012,a);tube('ochre',[x+Math.sin(a+.35)*.030,.972,z+Math.cos(a+.35)*.030],[x+Math.sin(a+.35)*.030,.999,z+Math.cos(a+.35)*.030],.0058,.0058,1);}
   body('steel',[x,.970,z],[[0,.019,.019],[.036,.019,.019],[.039,.015,.015],[.040,.006,.006],[.060,.006,.006]],1);
   for(const [k,c] of ['wine','ochre','ink'].entries())elbow(c,[[x+.036,.963,z+.008*k-.008],[x+.060,.968,z+.010*k-.004],[x+.082,.958,z+.022*k+.006]],.0022);
  }
  // Capteur optique sur sa carte.
  slab('salvage',[6.46,.957,-.75],.085,.075,.003,.2);body('ink',[6.46,.960,-.75],[[0,.021,.021],[.018,.021,.021],[.020,.017,.017],[.026,.017,.017]]);puck('teal',[6.46,.9865,-.75],.012,.001);
  for(const a of [-1,1])for(const c of [-1,1])puck('steel',[6.46+a*.034,.962,-.75+c*.028],.0045,.004,'y',1);
  for(let k=0;k<14;k++){const x=6.30+((k*37)%19)/19*.21,z=-1.0+((k*23)%13)/13*.13;puck(k%3?'steel':'ochre',[x,.9585,z],.0055+.002*(k%2),.006,'y',1);if(k%2)tube('steel',[x,.959,z],[x+.013*Math.cos(k),.959,z+.013*Math.sin(k)],.0024,.0024,1);}
  for(const s of [-1,1])elbow('steel',[[6.335,.961,-.70],[6.385,.963,-.70+s*.009],[6.43,.960,-.684+s*.0015]],.0022,1);
  roll('ochre',[6.72,.954,-.98],.075,.23);
  break;
 case 'gym':
  flask('teal',[4.98,.554,10.05],.08,.281);
  roll('ivory',[4.98,.555,10.51],.092,.32);
  caseKit('salvage',[4.98,.552,10.32],.39,.18,Math.PI/2);
  break;
 case 'aegis-command':
  // The added quarter material goes on the end of the briefing table,
  // away from the mapped sector volumes and old command console.
  folio('wine',[-17.45,1.207,-7.50],.54,.35,-.10,.067);
  folio('salvage',[-17.49,1.294,-7.50],.50,.32,.08,.048);
  slab('ink',[-18.15,1.207,-6.85],.49,.31,.033,.1);
  housing('salvage',[-18.15,1.302,-6.85],.442,.145,.265,.1);
  for(const s of [-1,1])housing('ink',[-18.15+s*.149,1.391,-6.88],.12,.09,.135);
  tube('ink',[-18.28,1.403,-6.88],[-18.02,1.403,-6.88],.039);
  elbow('ink',[[-17.99,1.326,-6.77],[-17.83,1.289,-6.731],[-17.93,1.220,-6.705],[-18.08,1.217,-6.717]],.014);
  break;
 case 'aegis-intel':
  // Front faces the seated operator in the transmissions room.
  authored('case',[-21.08,.783,8.46],.13,[.43,.22,.41]);
  puck('ink',[-20.26,.859,8.36],.075,.092,'x');
  puck('ink',[-20.04,.859,8.36],.075,.092,'x');
  elbow('steel',[[-20.26,.895,8.36],[-20.22,.993,8.29],[-20.15,1.028,8.266],[-20.08,.993,8.29],[-20.04,.895,8.36]],.025,1);
  elbow('ink',[[-20.27,.823,8.36],[-20.46,.811,8.28],[-20.62,.790,8.31],[-20.75,.831,8.38]],.008);
  break;
 case 'aegis-medical':
  for(const [i,x] of (low?[18.50]:[14.2,18.5,22.8]).entries()){
   if(!clinicBlender){
    slab('ivory',[x,.717,-9.43],.84,.70,.059);
    slab('pale',[x,.777,-9.43],.79,.65,.082);
   }
   housing('salvage',[x,1.02,-9.98],1.13,.39,.09);
   for(const u of [-.40,.40])tube('steel',[x+u,.59,-9.949],[x+u,1.177,-9.948],.034);
   housing('pale',[x,1.031,-9.913],.72,.14,.026);
   for(const u of [-.19,0,.19])puck('teal',[x+u,1.025,-9.891],.030,.018,'z');
   for(const s of [-1,1])elbow(s>0?'salvage':'blue',[[x+s*.43,1.07,-9.91],[x+s*.54,.90,-9.809],[x+s*.515,.69,-9.67],[x+s*.445,.56,-9.69]],.021);
  }
  break;
 case 'aegis-engineering':
  slab('ochre',[18.55,.987,8.56],1.28,.70,.045,.02);
  for(const s of [-1,1]){
   housing('ink',[18.55+s*.525,1.161,8.56],.19,.327,.43);
   puck('steel',[18.55+s*.42,1.249,8.52],.124,.077,'x',1);
  }
  tube('teal',[18.14,1.25,8.52],[18.97,1.25,8.52],.107,.10);
  for(const u of [-.24,0,.24])puck('steel',[18.55+u,1.25,8.52],.112,.039,'x',1);
  authored('instrument',[19.50,.987,8.61]);
  elbow('ink',[[19.38,1.035,8.69],[19.27,1.011,8.77],[19.06,1.02,8.70],[19.041,1.138,8.60]],.017);
  break;
 case 'district-street':
  // Out of the doors: anchored to the flanking fascia, conduit up the column.
  cableBox([-4.83,1.38,12.075]);
  for(const s of [-1,1]){
   const x=-4.83+s*.104;
   elbow('steel',[[x,1.604,12.127],[x,1.802,12.105],[x-.13-s*.016,2.139,12.097],[x-.13-s*.016,2.57,12.096]],.021,1);
  }
  housing('ink',[-4.82,2.182,12.103],.38,.058,.04);
  break;
 case 'bibliotheque':
  for(const x of [14.03,15.92]){
   folio('salvage',[x,.825,21.73],.52,.41,-.09,.038);
   folio('clay',[x+.028,.884,21.725],.45,.34,.18,.045);
  }
  tube('wood',[14.73,.887,21.91],[14.93,.887,21.91],.030);
  puck('steel',[14.99,.893,21.91],.105,.026,'y',1);
  puck('blue',[14.99,.911,21.91],.081,.017);
  break;
 case 'briefing':
  folio('salvage',[-17.0,1.026,21.70],.67,.53,.16,.070);
  folio('clay',[-17.01,1.116,21.72],.53,.39,-.04,.034);
  flask('ivory',[-18.93,1.024,21.67],.071,.24);
  break;
 case 'cour':
  if(planterBlender)break;
  // Hoses clipped to inner planter edge, never across a circulation axis.
  for(const [x,z] of [[-1.6,28.10],[-.72,27.47],[.72,27.47],[1.6,28.10]]){
   housing('ochre',[x,.563,z],.161,.159,.037,Math.sign(x)*.63);
   puck('steel',[x,.634,z+.083],.041,.033,'y',1);
   elbow('salvage',[[x,.634,z+.06],[x,.651,z+.15],[x*.86,.657,z+.32],[x*.63,.665,z+.46]],.020);
  }
  tube('steel',[-1.63,.66,28.07],[-1.63,.93,28.07],.041);
  elbow('steel',[[-1.63,.932,28.07],[-1.63,1.037,28.08],[-1.63,1.073,28.18],[-1.63,1.020,28.24]],.035,1);
  tube('clay',[-1.753,.972,28.07],[-1.507,.972,28.07],.035);
  break;
 case 'lounge':
  slab('wood',[-22.89,.521,32.78],.74,.51,.025,.13);
  dish('pale',[-23.08,.55,32.73],.122);cup('wine',[-23.09,.596,32.73],.78);
  dish('ivory',[-22.76,.55,32.88],.113);cup('salvage',[-22.76,.595,32.88],.74);
  flask('ochre',[-22.76,.551,32.68],.063,.227);
  folio('clay',[-22.43,.524,32.76],.26,.16,.20,.019);
  break;
 case 'canteen':
  for(const [i,x] of [17.68,19.22,20.36,21.19].entries()){
   dish(i%2?'salvage':'clay',[x,1.048,18.04],.189);
   if(i%2===0)dish('salvage',[x,1.086,18.04],.176);
  }
  for(const x of [19.25,20.40]){
   flask('pale',[x,1.047,17.74],.087,.391);
   puck('ochre',[x,1.246,17.741],.089,.066);
  }
  break;
 case 'stand-access':
  folio('ivory',[-24.22,.991,34.71],.51,.39,Math.PI+.24,.032);
  puck('ink',[-24.98,1.08,34.51],.098,.16,'x');
  puck('ink',[-25.37,1.08,34.51],.098,.16,'x');
  puck('ochre',[-25.43,1.09,34.51],.082,.041,'x');
  puck('ochre',[-24.92,1.09,34.51],.082,.041,'x');
  elbow('steel',[[-25.37,1.116,34.51],[-25.32,1.25,34.51],[-25.17,1.298,34.51],[-25.015,1.25,34.51],[-24.98,1.116,34.51]],.033,1);
  break;
 case 'arsenal':
  caseKit('ochre',[-7.85,1.048,26.86],.86,.52,.11);
  flask('salvage',[-7.11,1.047,26.88],.080,.293);
  roll('ivory',[-7.45,1.048,26.47],.067,.42);
  break;
 case 'equipement':
  for(const [x,z,c,r] of [[3.89,26.65,'ochre',.106],[4.47,26.74,'wine',.11],[4.08,26.98,'salvage',.085]]){
   roll(c,[x,.946,z],r,.45);
  }
  caseKit('salvage',[3.08,.946,26.68],.59,.40,-.12);
  folio('ivory',[5.03,.947,26.69],.54,.42,.18,.020);
  elbow('ivory',[[4.60,.989,26.64],[4.79,.968,26.66],[4.88,.97,26.79],[5.16,.972,26.89]],.017);
  break;
 case 'logistique':
  // The salvage is lashed to the existing pallet blocks.
  for(const x of [17.24,17.51]){
   slab('ochre',[x,1.164,30.59],.060,.715,.010);
   housing('ochre',[x,.925,30.231],.060,.47,.008);
   housing('ink',[x,.920,30.222],.11,.117,.020);
   housing('steel',[x,.930,30.205],.075,.057,.014,0,1);
  }
  slab('ochre',[17.85,.704,30.397],.088,1.284,.010);
  housing('ochre',[17.85,.432,29.75],.088,.546,.011);
  break;
 case 'depart': {
  radio('salvage',[25.5,1.231,23.75],.61,0);
  if(!sasBlender)housing('ivory',[25.5,1.117,23.955],.385,.145,.024);
  elbow('ink',[[25.74,1.322,23.69],[25.86,1.14,23.695],[25.81,.744,23.702],[25.81,.17,23.746]],.022);
  break;
 }
 case 'fret':
  // Anchored to the loading wall, clear of the tug's body and parking aisle.
  cableBox([16.90,1.492,33.027]);
  for(const s of [-1,1])tube('steel',[16.9+s*.136,1.25,33.035],[16.9+s*.136,1.085,33.075],.037);
  elbow('ochre',[[16.77,1.08,33.08],[16.82,.76,33.10],[17.04,.66,33.09],[17.21,.82,33.10],[17.27,1.13,33.09]],.029);
  break;
 case 'palier':
  cableBox([26.64,1.52,47.84],-Math.PI/2);
  for(const z of [46.85,47.84,48.82]){
   housing('salvage',[26.70,.96,z],.15,.223,.071,-Math.PI/2);
   tube('steel',[26.70,.955,z],[26.582,.955,z],.027);
  }
  elbow('ochre',[[26.65,.91,46.55],[26.57,.96,46.66],[26.56,.96,47.85],[26.56,.96,48.95],[26.65,.91,49.12]],.037,1);
  break;
 }
}

export function createAegisRoomFixtures(T,{low=false,apartmentV3=false,clinicBlender=false,sasBlender=false,planterBlender=false}={}){
 const root=new T.Group();root.name='AEGIS / objets quotidiens par pièce';
 const shared=[
  new T.MeshStandardMaterial({name:'AEGIS / matières mates',vertexColors:true,roughness:.80,metalness:.06}),
  new T.MeshStandardMaterial({name:'AEGIS / ferrures',vertexColors:true,roughness:.44,metalness:.42})
 ];
 const rendered=new Map();
 function build(def){
  const b=builder(T,low),group=new T.Group();group.position.y=def.y;const move=apartmentV3&&ROOM_MOVES[def.id];if(move){group.position.x=move.x+(def.id==='tenues'?4.95:0);group.position.z=move.z;group.scale.z=move.sz;}if(apartmentV3&&def.id==='atelier')attachWorkshopBench(group);group.name='Objets / '+def.id;
  makeFixtures(T,def.id,b,low,clinicBlender,sasBlender,planterBlender);
  let triangles=0;
  b.pools.forEach((g,i)=>{
   if(!g.length)return;
   const geo=merge(g);g.forEach(p=>p.dispose());
   geo.setAttribute('color',new T.Float32BufferAttribute(b.colors[i],3));
   triangles+=(geo.index?.count??geo.attributes.position.count)/3;compactFixedVertices(T,geo);geo.computeBoundingSphere();
   const mesh=new T.Mesh(geo,shared[i]);const name=def.description;
   mesh.name=name;group.add(mesh);
  });
  rendered.set(def.id,{group,triangles});root.add(group);return group;
 }
 function update(player,visible=true){
  // Defer all mesh work until the normal player update and create only the
  // nearby two sets per frame, on the same deck. No render-target allocation.
  const nearby=[];
  for(const def of AEGIS_ROOM_FIXTURES){
   if(apartmentV3&&['dortoir','bain'].includes(def.id))continue;
   const place=apartmentV3?(def.id==='atelier'?workshopBenchPoint(def):apartmentPoint(def.id,def)):def;if(apartmentV3&&def.id==='tenues')place.x+=4.95;
   const distance=visible&&player&&Math.abs((player.elevation??0)-def.y)<1.55?Math.hypot(player.x-place.x,player.z-place.z):Infinity;
   const item=rendered.get(def.id);
   if(item)item.group.visible=distance<8.6;
   else if(distance<8.6)nearby.push({def,distance});
  }
  nearby.sort((a,b)=>a.distance-b.distance).slice(0,2).forEach(({def})=>build(def));
 }
 return{root,update,snapshot(){
  const live=[...rendered].filter(([,v])=>v.group.visible);
  return{rooms:AEGIS_ROOM_FIXTURES.length,built:rendered.size,visible:live.map(([id])=>id),triangles:live.reduce((s,[,v])=>s+v.triangles,0),batches:live.reduce((s,[,v])=>s+v.group.children.length,0)};
 },dispose(){root.removeFromParent();for(const {group} of rendered.values())for(const mesh of group.children)mesh.geometry.dispose();shared.forEach(m=>m.dispose());rendered.clear();}};
}
