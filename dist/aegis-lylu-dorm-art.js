import {RESIDENT_BUNKS,RESIDENT_FIXTURES,RESIDENT_DOORS} from './aegis-lylu-dorm-layout.js?v=3';

export function furnishLyluDorm(T,{low,put,box,beam,disc,fixture,sign,mat,geometries,seatG,materials}){
 const y=-4.6,{steel,dark,metal,wood,cloth,warm,neutralWork}=materials;
 const worn=(color,roughness,metalness)=>mat(color,roughness,metalness,{map:metal.map,roughnessMap:metal.roughnessMap,normalMap:metal.normalMap});
 const frame=worn(0x515b5b,.31,.89),bracket=worn(0x848582,.37,.80),tap=worn(0xbfc4c1,.28,.66);
 const enamel=worn(0x454d4a,.58,.43),joint=mat(0x363936,.88);
 const weave=(color)=>mat(color,.94,.01,{map:cloth.map,bumpMap:cloth.map,bumpScale:.012});
 const sheets=weave(0xb3a99a),seam=weave(0x4c4940),roll=weave(0x6a6862),curtain=weave(0x485555);
 const indicator=mat(0x92b2ad,.47,.03,{emissive:0x42665f,emissiveIntensity:.39});
 const linen=mat(0xbdb394,.91,.01,{map:cloth.map}),blankets=[
  mat(0x54675b,.90,.02,{map:cloth.map}),mat(0x4e5e75,.89,.02,{map:cloth.map}),
  mat(0x877254,.91,.01,{map:cloth.map})
 ];
 const jade=mat(0x536e70,.67,.22),ceramic=mat(0xd0d5cf,.31,.035),shadow=mat(0x293f43,.57,.10);
 const mirror=mat(0x9caeb2,.24,.31,{emissive:0x233d43,emissiveIntensity:.23});
 const privacy=mat(0x8aa9ac,.34,.075,{opacity:.43,transparent:true,depthWrite:false,side:T.DoubleSide});
 const lathe=(points,n)=>{const g=new T.LatheGeometry(points.map(a=>new T.Vector2(...a)),n);geometries.push(g);return g;};
 const basin=lathe([[.09,0],[.19,0],[.285,.033],[.37,.11],[.43,.22],[.45,.27],[.44,.284],[.397,.279],[.363,.247],[.302,.162],[.228,.081],[.092,.047],[0,.047]],low?15:24);
 const rollMesh=lathe([[0,0],[.095,0],[.104,.018],[.101,.206],[.090,.225],[0,.225]],low?9:15);
 const seat=lathe([[.15,0],[.236,0],[.245,.02],[.237,.035],[.156,.035],[.15,.016]],low?15:24);
 const shade=lathe([[.19,0],[.19,.028],[.135,.121],[.065,.169],[.039,.182]],low?11:16);
 const B=(m,x,h,z,w,t,d)=>box(m,x,y+h,z,w,t,d);
 const L=(m,a,b,r)=>beam(m,[a[0],y+a[1],a[2]],[b[0],y+b[1],b[2]],r);
 const P=(m,x,h,z,w,t,d)=>put(seatG,m,x,y+h,z,w,t,d);
 const D=(m,x,h,z,r,t)=>disc(m,x,y+h,z,r,t);
 for(const bed of RESIDENT_BUNKS){
  const {x,z,n}=bed;
  for(const a of [-1,1])for(const b of [-1,1]){
   const X=x+a*.463,Z=z+b*1.04;
   B(frame,X,1.022,Z,.054,2.025,.056);
   B(dark,X,.043,Z,.097,.083,.101);
   for(const h of [.455,1.556])B(bracket,X,h,Z,.119,.084,.085);
  }
  for(const h of [.46,1.56]){
   B(frame,x,h-.074,z,1.017,.103,2.15);
   for(const k of [.52,-.52])B(bracket,x,h-.124,z+k,.90,.029,.036);
   for(const t of [-1,1]){
    B(seam,x+t*.464,h+.064,z,.013,.024,1.89);
    B(bracket,x+t*.379,h-.041,z+1.079,.054,.047,.021);
   }
   for(const a of [-1,1])B(metal,x+a*.468,h-.057,z,.043,.107,2.19);
   P(sheets,x,h+.037,z,.925,.137,2.014);
   P(blankets[(n+(h>1?1:0))%blankets.length],x,h+.113,z+.279,.902,.066,1.428);
   P(linen,x,h+.139,z-.762,.624,.153,.342);
   B(seam,x,h+.148,z+.956,.847,.008,.018);
   put(rollMesh,roll,x+(n%2?.24:-.24),y+h+.210,z+.69,.68,.87,.68,[0,0,Math.PI/2]);
   B(bracket,x,h-.03,z+1.093,.165,.062,.015);
   for(let dot=0;dot<n;dot++)B(indicator,x+(dot-(n-1)*.5)*.021,h-.025,z+1.103,.009,.018,.006);
  }
  for(const a of [-1,1]){
   const X=x+a*.449;
   L(metal,[X,1.81,z+.986],[X,1.81,z-.90],.024);
   L(steel,[X,1.66,z+.851],[X,1.98,z+.851],.025);
   L(steel,[X,1.68,z-.83],[X,1.98,z-.83],.026);
  }
  for(const a of [-.235,.235])L(metal,[x+a,.071,z+1.084],[x+a,1.92,z+1.057],.025);
  for(let i=0;i<5;i++)L(steel,[x-.233,.30+i*.278,z+1.079],[x+.233,.30+i*.278,z+1.079],.022);
  // Folded privacy screens remain inside bed footprints and off the aisle.
  if(n%2===0){
   const X=x-.447;
   L(bracket,[X,1.462,z-.994],[X,1.462,z+.901],.016);
   for(let i=0;i<5;i++)B(curtain,X+(i%2?.017:0),1.005,z-.918+i*.077,.038,.884,.091);
   B(seam,X+.034,1.009,z-.760,.020,.051,.365);
  }
  B(dark,x,1.92,z-1.10,.47,.091,.102);B(bracket,x,1.885,z-1.058,.29,.027,.039);
 }
 for(const a of RESIDENT_FIXTURES){
  const {x,z,w,d,h,id}=a;
  if(id==='vestiaire-banc'){
   for(const k of [-d*.345,d*.345]){
    B(frame,x,.214,z+k,.29,.421,.077);
    B(bracket,x,.038,z+k,.39,.066,.108);
   }
   for(const k of [-.135,0,.135])B(wood,x+k,.449,z,.118,.074,d-.04);
   continue;
  }
  if(id.includes('armoires')||id.includes('casiers')){
   const along=w>d,span=Math.max(w,d),n=Math.floor(span/.49),pitch=span/n;
   B(dark,x,h*.49,z,w-.016,h*.96,d-.016);
   for(let i=0;i<n;i++){
    const u=(i+.5-n*.5)*pitch,X=x+(along?u:w*.5),Z=z+(along?-d*.5:u);
    if(id==='vestiaire-casiers'){
     B(frame,X,.262,Z-.038,pitch-.055,.283,.046);
     B(bracket,X,.316,Z-.064,.174,.018,.041);
    }
    B(i%2?jade:enamel,X,h*(id==='vestiaire-casiers'?.585:.53),Z,along?pitch-.055:.044,h*(id==='vestiaire-casiers'?.73:.84),along?.044:pitch-.055);
    B(metal,X+(along?.16:.032),h*.46,Z+(along?-.028:.172),along?.026:.027,.15,.023);
    B(bracket,X+(along?0:.027),h*.627,Z-(along?.03:0),along?.125:.018,.046,along?.018:.125);
    B(indicator,X+(along?0:.038),h*.627,Z-(along?.041:0),along?.050:.008,.014,along?.008:.050);
    for(let j=0;j<3;j++)B(dark,X+(along?0:.03),h*.77+j*.052,Z-(along?.03:0),along?.229:.015,.022,along?.015:.229);
   }
   B(steel,x,.115,z,w,.071,d);
  }else if(id==='dortoir-banc'){
   for(const X of [x-.81,x+.81])B(metal,X,.23,z,.117,.459,.37);
   P(wood,x,.495,z,w,.085,d);
  }else if(id==='sanitaires-vasques'){
   B(enamel,x-.15,.42,z,.73,.77,d-.05);
   for(const G of [-.54,.54]){
    B(jade,x+.222,.435,z+G,.039,.614,.99);
    B(tap,x+.246,.607,z+G,.030,.024,.281);
   }
   B(ceramic,x-.545,.981,z,.048,.155,d);
   B(ceramic,x,.867,z,w,.087,d);
   for(const g of [-.57,.57]){
    const Z=z+g;
    put(basin,ceramic,x+.035,y+.895,Z,.80,.62,.80);
    D(tap,x+.035,.929,Z,.048,.014);
    B(dark,x+.035,.937,Z,.060,.005,.012);
    L(tap,[x-.362,.918,Z],[x-.362,1.211,Z],.026);
    L(tap,[x-.362,1.211,Z],[x-.174,1.211,Z],.025);
    L(tap,[x-.174,1.211,Z],[x-.143,1.147,Z],.020);
    B(enamel,x-.612,1.62,Z,.039,.78,.825);
    B(tap,x-.587,2.018,Z,.021,.027,.805);
    B(mirror,x-.583,1.62,Z,.016,.727,.774);
   }
  }else if(id.includes('sanitaires-wc')){
   if(id.includes('cloison')){
    B(jade,x,1.043,z,w,h-.15,d);
    for(const Z of [z-d*.483,z+d*.483])B(steel,x,1.05,Z,.128,h,.062);
    continue;
   }
   put(basin,ceramic,x,y+.282,z+.11,.82,.75,.91);
   P(ceramic,x,.212,z+.10,.396,.384,.425);
   P(ceramic,x,.654,z-.265,.459,.375,.235);
   put(seat,shadow,x,y+.50,z+.11,.96,1,1.05);
   D(tap,x+.12,.848,z-.276,.033,.021);
   B(enamel,x+.281,.66,z+.16,.094,.111,.154);
   P(sheets,x+.304,.619,z+.167,.072,.054,.082);
  }else if(id.includes('douche')){
   const along=w>d;
   B(jade,x,.234,z,w,.44,d);
   B(privacy,x,1.28,z,w*.54,1.62,d*.54);
   B(shadow,x,.71,z,along?w*.94:w+.016,.13,along?d+.016:d*.94);
   B(tap,x,2.07,z,along?w+.06:w+.04,.024,along?d+.04:d+.06);
   for(const side of [-1,1])B(metal,x+(along?side*(w*.5-.041):0),1.144,z+(along?0:side*(d*.5-.041)),.064,2.05,.064);
   B(steel,x,2.083,z,w+.023,.063,d+.024);
  }
 }
 for(const [x,z] of [[-8.94,9.74],[-10.28,9.96]]){
  L(metal,[x,.73,z],[x,1.98,z],.024);
  L(metal,[x,1.98,z],[x,2.04,z-.224],.023);
  D(tap,x,2.027,z-.23,.128,.045);
  D(shadow,x,2.003,z-.23,.110,.011);
  for(const s of [-1,1])B(tap,x+s*.065,1.028,z-.102,.045,.054,.041);
  L(tap,[x+.112,1.02,z-.10],[x+.151,.758,z-.099],.014);
  L(tap,[x+.151,.758,z-.099],[x+.245,.705,z-.101],.014);
  L(tap,[x+.245,.705,z-.101],[x+.315,1.405,z-.10],.014);
  B(jade,x+.315,1.385,z-.097,.051,.26,.067);
  B(steel,x,1.01,z-.052,.169,.145,.073);
  B(shadow,x,.025,z-.496,.212,.018,.213);
  for(let k=-2;k<=2;k++)B(metal,x+k*.031,.035,z-.496,.012,.008,.181);
  for(const s of [-1,1])B(jade,x+s*.527,.045,z-.037,.055,.067,.916);
 }
 // Wall splashbacks with narrow joints, concentrated behind the real plumbing.
 for(const band of [
  {along:true,x:-12.61,z:8.55,n:7,p:.405},
  {along:false,x:-9.80,z:10.016,n:6,p:.416},
  {along:false,x:-11.12,z:4.71,n:7,p:.414}
 ]){
  const {along,x,z,n,p}=band;
  B(joint,x,1.249,z,along?.045:n*p,2.02,along?n*p:.025);
  for(let row=0;row<5;row++)for(let col=0;col<n;col++){
   const shift=(col-(n-1)*.5)*p;
   B(row===0||row===4?jade:ceramic,x+(along?.038:shift),.45+row*.40,z+(along?shift:(z>8?-.026:.026)),along?.020:p-.018,.384,along?p-.018:.017);
  }
 }
 // Power distribution anchored to the rear wall, clear of the aisle.
 for(const x of [-10.49,-5.75]){
  B(enamel,x,2.28,-4.65,.24,.28,.144);
  B(indicator,x,2.31,-4.563,.056,.031,.026);
  for(const d of [-.074,.042])L(frame,[x+d,2.427,-4.57],[x+d,3.54,-4.57],.016);
 }
 for(const h of [2.77,2.92])L(frame,[-11.97,h,-4.565],[-4.34,h,-4.565],.024);
 for(const x of [-11.64,-9.45,-7.10,-4.82])B(bracket,x,2.855,-4.601,.07,.28,.064);
 // Shallow corridor cladding, mounted entirely on the side wall.
 for(const z of [5.26,6.53,7.80,9.07,10.34,11.61,12.58]){
  const d=z===12.58?.66:1.24;
  B(enamel,-3.613,.49,z,.055,.83,d);
  B(frame,-3.653,.878,z,.044,.065,d);
 }
 for(const h of [3.04,3.21])L(frame,[-3.70,h,4.92],[-3.70,h,12.73],.039);
 for(const z of [5.10,6.70,8.35,10.00,11.58,12.56]){
  B(bracket,-3.662,3.124,z,.135,.257,.069);
 }
 for(const z of [5.42,11.75]){
  B(enamel,-3.665,2.38,z,.155,.38,.30);
  B(indicator,-3.755,2.446,z,.021,.039,.096);
  for(const u of [-.072,.072])L(frame,[-3.70,2.57,z+u],[-3.70,3.04,z+u],.024);
 }
 // One indexed grille mesh shared by three cabinets, instead of separate boxes
 // for the continuous slats. A slat uses four vertices per visible facet.
 const grilleN=low?7:11;
 const pos=[],indices=[];
 for(let i=0;i<grilleN;i++){
  const h=-.45+(i+.5)*.90/grilleN;
  const b=pos.length/3, e=.018;
  pos.push(-e,h,-.5,-e,h,.5,0,h-.039,.5,0,h-.039,-.5,
    0,h-.065,-.5,0,h-.065,.5);
  indices.push(b,b+2,b+1,b,b+3,b+2, b+3,b+5,b+2,b+3,b+4,b+5);
 }
 const grille=new T.BufferGeometry();
 grille.name='Resident return grille';
 grille.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 grille.setIndex(indices);grille.computeVertexNormals();geometries.push(grille);
 for(const z of [6.9,9.7,12.12]){
  B(shadow,-3.638,2.55,z,.088,.43,.915);
  B(bracket,-3.688,2.774,z,.055,.040,.948);
  B(bracket,-3.688,2.335,z,.055,.040,.948);
  for(const k of [-.459,.459])B(bracket,-3.688,2.556,z+k,.055,.413,.041);
  put(grille,frame,-3.694,y+2.55,z,1,.43,.87);
 }
 sign('VESTIAIRE','CASIERS DU REFUGE',-12.546,y+2.78,11.25,{w:1.86,h:.38,yaw:Math.PI/2});
 for(const z of [10.40,10.70,11.00]){
  B(frame,-12.583,1.66,z,.055,.084,.093);
  L(bracket,[-12.56,1.67,z],[-12.48,1.73,z],.017);
 }
 // Utility ceiling and conduits. Their brackets end at the edges of the
 // concrete and the four local lamps use the shared refuge pool.
 for(const [x,z,L0] of [[-7.98,1.10,3.98],[-6.14,8.52,2.93],[-10.36,8.18,2.31]]){
  L(steel,[x,3.66,z-L0*.5],[x,3.66,z+L0*.5],.066);
  L(metal,[x+.22,3.59,z-L0*.5],[x+.22,3.59,z+L0*.5],.035);
  for(const t of [-.43,0,.43])B(dark,x+.091,3.741,z+t*L0,.35,.17,.13);
 }
 for(const [x,z,label] of [[-10.36,-.18,'DORTOIR'],[-5.58,-.18,'DORTOIR'],[-6.15,10.75,'PASSAGE'],[-10.60,7.77,'SANITAIRES']]){
  fixture(x,y+3.41,z,label==='PASSAGE'?1.29:1.75,label==='SANITAIRES'?0xbddff3:0xffd5a5,label==='DORTOIR'?joint:label==='SANITAIRES'?neutralWork:warm,label!=='DORTOIR');
 }
 for(const [idx,d] of RESIDENT_DOORS.entries()){
  const across=d.axis==='z',w=d.width;
  B(dark,d.x,2.67,d.z,across?w+.37:.20,.16,across?.22:w+.37);
  for(const dir of [-1,1]){
   const u=dir*(w*.5+.114),X=d.x+(across?u:0),Z=d.z+(across?0:u);
   B(steel,X,1.277,Z,across?.146:.216,2.47,across?.216:.146);
   B(warm,X,2.05,Z,across?.038:.017,.096,across?.017:.038);
  }
  if(idx===0)sign('REFUGE','DORTOIR ET SANITAIRES',d.x,y+3.05,d.z+.178,{w:2.55,h:.37});
  if(idx===1)sign('DORTOIR','8 COUCHAGES',d.x,y+3.04,d.z+.172,{w:1.91,h:.34});
  if(idx===2)sign('SANITAIRES','DOUCHES ET LAVABOS',d.x+.178,y+3.04,d.z,{w:2.01,h:.35,yaw:Math.PI/2});
 }
 fixture(-10.65,y+3.41,11.62,1.41,0xffdbac,warm,true);
 // Short hooded reading lights for the sleeping bays, not ambient billboards.
 for(const x of [-10.37,-5.95]){
  put(shade,steel,x,y+2.848,-2.36,1,.95,1);D(joint,x,2.858,-2.36,.121,.026);
  L(steel,[x,3.00,-2.36],[x,3.64,-2.36],.021);
 }
}
