import {indexStationGeometry} from './m01bis-index-static.js';
import {makeM01BayServices} from './m01bis-bay-services.js?v=67';
import {makeM01Dorm,addM01ShiftDetails} from './m01bis-dorm.js?v=1';
import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {mountStationBreathingGear,makeStationExhaust,addPvoMonitors} from './m01bis-station-equipment.js';
import {limb,loft,ball,merge} from './geo.js';
import {STATION_ROOM_ITEMS} from './m01bis-station-rooms-plan.js';

const palette={
 steel:0x606d71,metal:0x8c9695,dark:0x3e474b,black:0x272e31,brick:0x80514a,
 red:0x8f4e4b,warm:0x9b7856,fabric:0x696963,beige:0xaaa18d,silver:0xb1b5b2,
 grey:0x8d9597,yellow:0xd9ab62,ochre:0x9d7752,blue:0x617983,teal:0x698582,navy:0x323d49,rubber:0x4e5143,
 olive:0x626e53,paper:0xbfb5a0,off:0x644d34,ivory:0xb4ad9a,oxide:0x7d5342,chrome:0x969da0,cyan:0x9cc8ce,lamp:0xffe6c6,
 live:0xcebc78,screen:0x354e53
};
function buildRoom(T,low,parent,def,controller){
 const {id,x,z,a}=def,g=new T.Group();g.name='Caserne · '+id;
 g.position.set(x,.012,z);g.rotation.y=a;parent.add(g);
 let seed=381+id.length,lights=[];
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const batches=[[],[],[]];
 const standard=(metalness,roughness,other={})=>new T.MeshStandardMaterial({vertexColors:true,metalness,roughness,...other});
 const materials=[standard(.14,.83),standard(.59,.53),standard(.09,.66,{emissive:0xffe0b0,emissiveIntensity:.67})];
 function put(geo,paint,kind=0){
  if(geo.index){const clean=geo.toNonIndexed();geo.dispose();geo=clean;}
  const c=new T.Color(palette[paint]).multiplyScalar(.92+.14*rand()),p=geo.attributes.position,data=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
   const h=.94+.055*Math.max(0,Math.sin(p.getX(i)*27.3+p.getZ(i)*21.6+p.getY(i)*4.8));
   data[i*3]=c.r*h;data[i*3+1]=c.g*h;data[i*3+2]=c.b*h;
  }
  batches[kind].push({geo,data});
 }
 function box(c,x,y,z,w,h,d,m=0,tilt=0){
  const ge=new T.BoxGeometry(w,h,d);if(tilt)ge.rotateY(tilt);
  put(ge.translate(x,y,z),c,m);
 }
 function bar(c,p,q,r=.023,k=1,n=9){put(limb(p,q,r,r,low?Math.min(n,7):n),c,k);}
 function round(c,x,y,z,w,h,d,kind=0,tilt=0){
  const ge=ball([0,0,0],[w,h,d],low?[8,5]:[12,7]);if(tilt)ge.rotateX(tilt);put(ge.translate(x,y,z),c,kind);
 }
 function line(c,pts,r=.017,k=1){pts.slice(1).forEach((q,i)=>bar(c,pts[i],q,r,k));}
 function handle(x,y,z,w=.18){
  line('silver',[[x-w/2,y,z],[x-w/2,y,z+.039],[x+w/2,y,z+.039],[x+w/2,y,z]],.013);
 }
 function casement(x,w,h,coat='steel',open=false,stock=true){
  const back=-.18,front=.26;
  for(const a of [-w/2+.025,w/2-.025])box('dark',x+a,h/2,.037,.049,h,.454,1);
  box(coat,x,h-.025,.045,w,.05,.472,1);
  box('dark',x,h/2,back,w,h,.052,1);
  box('steel',x,.115,.045,w,.09,.478,1);
  if(open){
   for(const y of [.35,.73,1.24,1.73].filter(v=>v<h-.13)){
    box('grey',x,y,.043,w-.07,.041,.396,1);
    if(stock){handle(x+.21,y+.089,.19,.075);
     box(y>1?'blue':'ochre',x-.09,y+.087,.037,w*.42,.129,.232);}
   }
  }else{
   box(coat,x,h*.53,front-.037,w-.079,h*.89,.027,1);
   box('dark',x,h*.83,front-.019,w*.68,.18,.018,1);
   for(let i=0;i<5;i++)box('steel',x,h*.83+(i-2)*.028,front-.006,w*.62,.015,.017,1);
   handle(x,h*.55,front-.015,w*.38);
   box('ivory',x-w*.25,h*.69,front-.018,w*.21,.05,.015);
   for(const y of [.21,h-.17])box('metal',x-w*.43,y,front-.016,.028,.083,.035,1);
  }
 }
 function shelfTape(x,y,z,s=.75){
  box('paper',x,y,z,.27*s,.012,.34*s,0,.11);
  box('warm',x-.02,y+.009,z-.01,.265*s,.009,.336*s,0,-.16);
  box('paper',x-.023,y+.018,z-.015,.22*s,.008,.279*s,0,-.16);
  for(let i=0;i<4;i++)box('grey',x-.027,y+.024,z+(i-1.6)*.036*s,(i===3?.12:.17)*s,.002,.006*s);
 }
 function thermos(x,y,z,c='teal',r=.073){
  bar(c,[x,y+r*.1,z],[x,y+r*2.7,z],r,0,12);
  bar('metal',[x,y+r*2.68,z],[x,y+r*2.91,z],r*.85,1,12);
  line('dark',[[x+r*.75,y+r*2.2,z],[x+r*1.52,y+r*1.86,z],[x+r*1.51,y+r*1.18,z],[x+r*.78,y+r*.93,z]],.013);
 }
 function seat(simple=false){
  const paint=simple?'blue':'fabric';
  for(const x of [-.23,.23]){
   line('steel',[[x,.019,-.235],[x,.13,-.218],[x,.446,-.16],[x,.49,.198],[x,.132,.247],[x,.019,.26]],.027);
   box('black',x,.02,-.23,.062,.032,.06);
   box('black',x,.021,.261,.063,.029,.06);
   line('steel',[[x,.44,.177],[x,.62,.22],[x*.87,.87,.254]],.023);
  }
  pipeCushion(paint,0,.476,-.013,.248,.055,.226);
  round('dark',0,.739,.224,.247,.133,.046,0,.15);
  round(paint,0,.738,.186,.235,.120,.042,0,.15);
  for(const xx of [-.186,.186])bar('metal',[xx,.51,.22],[xx,.624,.253],.018);
 }
 const pipeCushion=(c,x,y,z,w,h,d)=>round(c,x,y,z,w,h,d);
 function helmet(x,y,z){
  const h=low?11:16;
  put(loft([[0,.155,.171],[.016,.161,.181],[.045,.144,.158],[.095,.128,.147],[.132,.102,.127],[.156,.027,.039]],h).translate(x,y,z),'red');
  put(loft([[0,.172,.177],[.010,.182,.197],[.030,.154,.170]],h).translate(x,y,z),'dark');
  line('ochre',[[x-.121,y+.070,z+.099],[x-.12,y+.109,z+.087],[x-.091,y+.132,z+.071]],.009,0);
  box('silver',x+.087,y+.044,z+.152,.028,.033,.011,1);
 }
 function coat(x,z,shade){
  put(loft([[.88,.313,.151],[1.04,.283,.133],[1.32,.292,.143],[1.61,.274,.125],[1.72,.204,.106],[1.78,.106,.086]],low?11:17).translate(x,0,z),shade);
  for(const q of [-1,1]){
   const b=x+q*.244;
   const folds=[[[b,1.66,z],[x+q*.359,1.45,z+.023]],[[x+q*.359,1.45,z+.023],[x+q*.374,1.19,z+.052]],[[x+q*.374,1.19,z+.052],[x+q*.34,.985,z+.053]]];
   for(const [a,b] of folds)bar(shade,a,b,.083,0,12);
   box('ochre',x+q*.353,1.056,z+.126,.142,.046,.026);
   line('warm',[[x+q*.20,1.49,z+.126],[x+q*.192,1.28,z+.135],[x+q*.209,1.057,z+.137]],.012,0);
   box('black',x+q*.126,1.155,z+.133,.136,.14,.044);
  }
  box('yellow',x,.999,z+.147,.51,.043,.018);
  box('silver',x,.946,z+.151,.49,.029,.016);
  box('black',x,1.337,z+.145,.034,.515,.019);
  bar('metal',[x,1.76,z],[x,1.84,z],.017);
 }
 function safetyWall(){
  for(const [j,y] of [1.32,1.75,2.26].entries()){
   const r=.021+j*.017;
   line(j===1?'oxide':'steel',[[-1.28,y,-.235],[-1.04,y,-.235],[-.91,y+.14,-.226],[.23,y+.14,-.226],[.35,y+.235,-.211],[1.26,y+.235,-.211]],r);
  }
  for(const x of [-1.21,.26,1.21]){
   box('dark',x,2.44,-.337,.23,.55,.073,1);
   bar('metal',[x,2.34,-.279],[x,2.59,-.279],.025);
  }
 }
 if(id==='reception'){
  for(const x of [-1.62,1.62]){
   box('dark',x,.51,0,.16,.99,.66,1);
   box('grey',x,.063,0,.218,.12,.64,1);
  }
  box('warm',0,1.022,.028,3.48,.105,.72);
  box('metal',0,.96,.353,3.41,.046,.051,1);
  for(let i=0;i<11;i++)box(i%3?'grey':'steel',(i-5)*.298,.564,-.289,.26,.705,.151,1);
  for(const y of [.212,.901])box('dark',0,y,-.25,3.42,.09,.19,1);
  box('steel',-.96,1.183,.029,.50,.23,.126,1);
  for(let i=0;i<5;i++)box('dark',-.96,1.135+i*.026,.10,.41,.010,.020);
  handle(-.96,1.277,.10,.19);
  shelfTape(.26,1.08,-.096,1.29);thermos(1.11,1.076,-.073);
  // An anchored key-and-log rack behind the intake counter; its slotted
  // face reads as station furniture, not a directional sign.
  box('dark',-.02,1.93,1.16,3.32,1.20,.098,1);
  box('warm',-.02,1.94,1.089,3.18,1.115,.071);
  for(const yy of [1.50,1.85,2.18,2.47])box('grey',-.02,yy,.985,3.18,.042,.247,1);
  for(const xx of [-1.57,-.58,.46,1.54])box('dark',xx,1.99,1.006,.047,.98,.249,1);
  for(let i=0;i<9;i++){
   const h=.211+(i%3)*.022,xx=-1.38+i*.207;
   box(['teal','warm','grey','blue'][i%4],xx,1.876+h/2,.987,.128,h,.158);
   box('paper',xx,1.918,.899,.085,.039,.012);
  }
  for(const xx of [.73,.94,1.15,1.36]){
   bar('metal',[xx,2.34,1.076],[xx,2.34,1.01],.014);
   box('ochre',xx,2.268,1.008,.070,.103,.015);
   bar('metal',[xx,2.219,1.015],[xx,2.172,1.009],.013);
  }
  box('dark',-.02,2.52,1.018,3.18,.084,.093,1);
  box('lamp',-.02,2.468,.984,2.73,.024,.044,2);
  // A low-output task light is active only at the counter, untied to the
  // playable generator circuit (emergency / battery feed).
  const fill=new T.PointLight(0xffdfbb,22,6,2);fill.position.set(-.05,2.40,.56);g.add(fill);
  fill.visible=false;g.userData.taskLight=fill;

 }else if(id==='waiting'){
  for(const x of [-1.2,0,1.2]){
   line('steel',[[x,.015,-.189],[x,.443,-.182],[x,.46,.184],[x,.022,.21]],.03);
  }
  box('warm',0,.477,-.004,2.73,.085,.524);
  for(let i=0;i<4;i++)box('warm',0,.647+i*.074,-.241,2.73,.053,.076);
  for(const x of [-1.2,1.2])bar('steel',[x,.392,-.201],[x,.905,-.247],.031);
  shelfTape(.68,.526,.027,1.01);
 }else if(id==='radio-bay'){
  for(const [i,x] of [-1.07,0,1.07].entries()){
   casement(x,1.03,2.21,i===2?'blue':'steel',i===1);
   for(const y of [2.26,2.31])box('steel',x,y,.084,1.03,.026,.441,1);
   if(i!==1){
    box('screen',x,1.52,.234,.59,.22,.043,1);
    for(let k=0;k<8;k++)box(k%3?'cyan':'teal',x-.228+k*.065,1.53+k%3*.009,.262,.041,.013,.008,k%3?2:0);
   }
  }
  line('dark',[[-1.49,2.13,-.24],[-1.36,2.34,-.24],[-1.13,2.47,-.23],[1.50,2.47,-.23]],.039);
  safetyWall();
 }else if(id.startsWith('radio-seat')||id==='work-seat'){
  seat(id==='work-seat');
 }else if(id==='kit'){
  for(const x of [-1.20,1.20]){
   box('metal',x,.043,0,.18,.085,.59,1);
   box('steel',x,1.12,-.214,.073,2.09,.088,1);
  }
  for(const y of [.21,1.86,2.04])box(y===1.86?'steel':'dark',0,y,.031,2.56,.069,.551,1);
  for(const x of [-1.19,1.19])line('metal',[[x,.21,-.202],[x,1.61,-.200],[x,1.86,.284]],.026);
  for(const [i,x] of [-.77,0,.77].entries()){
   coat(x,.04,i===1?'olive':'navy');helmet(x+.042,1.90,.033);
   for(const dx of [-.095,.095]){
    round('dark',x+dx,.287,.098,.091,.039,.159);
    round('black',x+dx,.386,.017,.089,.15,.082);
    line('grey',[[x+dx-.06,.352,.121],[x+dx+.065,.352,.121]],.007);
   }
  }
 }else if(id==='wash'){
  for(const x of [-1.24,1.24]){
   box('dark',x,.49,.07,.155,.91,.586,1);
   box('grey',x,.064,.071,.213,.12,.663,1);
  }
  box('metal',0,.853,0,2.62,.12,.76,1);
  for(const x of [-.72,.72]){
   for(const s of [-1,1]){
    box('silver',x+s*.378,.997,-.039,.044,.023,.55,1);
    box('silver',x,.997,-.039+s*.272,.79,.023,.045,1);
   }
   box('dark',x,.924,-.039,.703,.023,.448,1);
   box('metal',x,.966,.208,.68,.069,.039,1);
   box('metal',x,.968,-.284,.68,.066,.038,1);
   for(const s of [-1,1])box('metal',x+s*.348,.967,-.04,.04,.068,.488,1);
   line('chrome',[[x,1.016,-.307],[x,1.196,-.307],[x,1.254,-.263],[x,1.250,-.19],[x,1.232,-.14]],.028);
   bar('metal',[x-.16,1.005,-.289],[x-.16,1.072,-.289],.034);
   line('steel',[[x,.836,-.024],[x,.677,-.024],[x,.642,-.115],[x,.716,-.244],[x,.716,-.345]],.039);
  }
  box('blue',0,1.20,-.362,2.66,.402,.085);
  box('paper',.024,1.051,.004,.119,.052,.086);
 }else if(id==='electrical'){
  for(const [i,x] of [-.88,0,.88].entries()){
   casement(x,.823,2.36,i%2?'grey':'steel',false);
   box('black',x,1.71,.240,.54,.161,.035);
   for(const off of [-.111,0,.111])box('live',x+off,1.715,.265,.040,.049,.016,2);
  }
  safetyWall();
  for(let i=0;i<5;i++)line(i%2?'dark':'oxide',[[-1.21+i*.024,.16,.114],[-1.26+i*.024,.064,.165],[1.151+i*.021,.064,.165],[1.168+i*.019,.14,.105]],.019);
  lights.push(materials[2]);
 }else if(id==='rolling'){
  casement(0,.72,.90,'red',false);
  box('metal',0,.97,.033,.784,.061,.559,1);
  for(const x of [-.28,.28])for(const z of [-.187,.187]){
   bar('black',[x-.043,.056,z],[x+.043,.056,z],.056,0,12);
   bar('metal',[x-.046,.056,z],[x+.046,.056,z],.025,1,12);
  }
  thermos(.235,.999,-.109,'red',.061);shelfTape(-.09,1.002,.08,1.0);
 }else if(id==='spares'){
  for(const [i,x] of [-.92,0,.92].entries())casement(x,.855,2.09,i===0?'blue':'steel',i>0,false);
  mountStationBreathingGear(T,g,{low});
  for(const x of [-1.17,0,.92]){
   const z=.286;bar('metal',[x,1.96,z],[x,2.32,z],.016);
   line('oxide',[[x-.22,2.17,z],[x+.22,2.17,z],[x+.22,2.22,z]],.023);
  }
  box('dark',0,2.13,.052,2.73,.066,.535,1);
  box('lamp',0,2.101,.287,2.37,.024,.094,2);
 }else if(id==='washdown'){
  g.scale.x=.55;
  // Returned kit stops here: deep service basin, glove rack, sealed bin
  // with foot pedal and retained return hose. This is not the clean EPI shelf.
  for(const x of [-1.69,-.29]){
   box('dark',x,.414,-.043,.089,.77,.864,1);
   box('metal',x,.059,-.042,.157,.111,.808,1);
  }
  box('steel',-.99,.746,-.061,1.48,.085,.815,1);
  for(const x of [-1.705,-.269]){
   box('silver',x,.937,-.060,.095,.147,.872,1);
   box('metal',x,.811,-.063,.073,.12,.799,1);
  }
  for(const z of [-.474,.355]){
   box('silver',-.986,.937,z,1.435,.146,.069,1);
   box('metal',-.986,.818,z,1.392,.103,.059,1);
  }
  box('dark',-.986,.803,-.059,1.386,.040,.752,1);
  for(let i=0;i<15;i++)box('steel',-1.602+i*.088,.820,-.063,.041,.013,.686,1);
  box('grey',-.983,1.126,-.445,1.50,.39,.066,1);
  line('chrome',[[-1.28,1.28,-.43],[-1.28,1.40,-.42],[-1.24,1.46,-.32],[-1.15,1.47,-.15],[-1.09,1.40,-.121]],.032);
  for(const x of [-1.48,-1.05])bar('metal',[x,1.261,-.402],[x,1.261,-.327],.046);
  box('dark',1.09,.49,-.072,1.33,.81,.875,1);
  box('olive',1.09,.523,-.071,1.24,.806,.81);
  box('grey',1.09,.946,-.094,1.38,.059,.878,1);
  box('dark',1.09,.964,.25,1.18,.018,.138,1);
  for(const x of [.713,1.437]){
   handle(x,1.003,.16,.28);
   round('black',x,.072,.235,.087,.071,.074);
  }
  box('yellow',1.09,.48,.366,.45,.18,.014);
  bar('metal',[1.04,.081,.37],[1.04,.078,.49],.032);
  box('black',1.04,.078,.495,.163,.032,.069);
  box('steel',-.86,1.874,-.462,1.58,.088,.085,1);
  for(const x of [-1.37,-.92,-.49]){
   bar('metal',[x,1.868,-.435],[x,1.868,-.289],.019);
   round('rubber',x,1.70,-.31,.102,.164,.049);
   for(let j=0;j<4;j++)bar('ochre',[x-.071+j*.043,1.69,-.273],[x-.071+j*.043,1.49+(j%2)*.018,-.255],.018,0);
  }
  for(let i=0;i<17;i++){
   const x=-1.85+i*.225;
   box('yellow',x,.005,.524,.151,.008,.040);
  }
 }else if(id==='worktop'){
  const wedges=[[-.90,.11],[-.48,-.17],[.48,.18],[.77,-.22]];
  for(const [x,z] of wedges){
   line('metal',[[x-.12,.039,z],[x+.142,.039,z],[x+.18,.042,z+.04]],.016);
   bar('dark',[x-.073,.042,z],[x+.095,.042,z],.022,0);
  }
  box('grey',-.31,.12,.256,.52,.181,.137,1);
  bar('metal',[-.39,.214,.256],[-.07,.214,.256],.024);
  for(const x of [.21,.32,.43]){
   bar('chrome',[x,.024,-.31],[x,.042,-.13],.023);
   bar('red',[x,.031,-.125],[x,.04,.061],.024,0);
  }
 }
 for(const [i,parts] of batches.entries()){
  if(!parts.length)continue;
  const geo=merge(parts.map(({geo})=>geo)),color=new Float32Array(geo.attributes.position.count*3);
  let off=0;for(const e of parts){color.set(e.data,off);off+=e.data.length;e.geo.dispose();}
  geo.setAttribute('color',new T.BufferAttribute(color,3));const packing=indexStationGeometry(T,geo);geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,materials[i]);mesh.userData.packing=packing;mesh.castShadow=i<2;mesh.receiveShadow=i<2;g.add(mesh);
 }
 if(lights.length)controller.push(...lights);
 return g;
}

export function attachM01StationRooms(T,parent,{low=false,technicalFloor=true}={}){
 const root=new T.Group();root.name='M01 · Pièces de la caserne';
 const groups=Object.fromEntries(['hall','watch','lockers','technical','maintenance'].map(id=>{
  const g=new T.Group();g.name='Caserne / '+id;root.add(g);return [id,g];
 }));
 for(const [id,b] of Object.entries({
  technical:{x1:-12.85,x2:-9.40,z1:-19.54,z2:-14.33},
  maintenance:{x1:7.81,x2:12.85,z1:-25.32,z2:-18.40}
 }))if(id!=='technical'||technicalFloor)createTechnicalFloorKit(T,groups[id],{low}).add(id,b,{y:.021,details:false});
 const dorm=makeM01Dorm(T,{low});root.add(dorm.root);
 addM01ShiftDetails(T,{watch:groups.watch,lockers:groups.lockers,low});
 const controlled=[];
 for(const def of STATION_ROOM_ITEMS)buildRoom(T,low,groups[def.room],def,controlled);
 const exhaust=makeStationExhaust(T,{low});groups.maintenance.add(exhaust);
 const bayServices=makeM01BayServices(T,{low});groups.maintenance.add(bayServices);
 if(typeof document!=='undefined')addPvoMonitors(T,groups.watch,{low});
 const worktop=buildRoom(T,low,groups.maintenance,{id:'worktop',x:8.39,z:-20.99,a:0},controlled);worktop.position.y=1.006;
 parent.add(root);
 return {root,update(x,z,powered){
  dorm.update(x,z);
  groups.hall.visible=z> -6.8&&z<10;
  groups.watch.visible=x<2.1&&z<1.3&&z>-14.1;
  groups.lockers.visible=x>-2.1&&z<2.65&&z>-14.1;
  groups.technical.visible=x<6.4&&z< -11.1&&z>-28;
  groups.maintenance.visible=z< -12&&z>-42;
  bayServices.visible=x>-12&&x<15&&z>-41&&z< -16;
  const fixture=groups.hall.getObjectByName('Caserne · reception')?.userData.taskLight;
  if(fixture)fixture.visible=groups.hall.visible&&x<-2.62&&x>-12.1;
  for(const material of controlled)material.emissiveIntensity=powered?.65:.0;
 }};
}
