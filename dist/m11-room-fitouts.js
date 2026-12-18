import {batchStaticGeometry} from './static-geometry-batch.js';
/** A traversal art pass: fittings have the same gameplay envelopes as the
 * four authored service-room props. Cabinet faces look west, towards the
 * existing door and the working aisle. No collision/interaction is created. */
export const M11_ROOM_FITOUTS=Object.freeze({
 helix:'Téléphone de service et registre de sortie',
 civils:'Table de soins et plateau de pansements',
 controle:'Baie de surveillance et tiroir de diagnostic',
 barrage:'Pupitre hydraulique de secteur et manomètres'
});
const WET_STATIONS=Object.freeze([
 {id:'acces',x:-30.9,y:25,z:-38.7,title:'Raccord de drainage du palier'},
 {id:'aegis',x:99.1,y:32.001,z:-64.53,title:'Encastrement électrique de l’aire de service'}
]);
export const M11_EXTERNAL_FITOUTS=WET_STATIONS;
function profile(T,w,h,d,c){
 const points=[[-w/2+c,-h/2],[w/2-c,-h/2],[w/2,-h/2+c],[w/2,h/2-c],[w/2-c,h/2],[-w/2+c,h/2],[-w/2,h/2-c],[-w/2,-h/2+c]];
 const s=new T.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
 return new T.ExtrudeGeometry(s,{steps:1,depth:d,bevelEnabled:false}).translate(0,0,-d/2);
}
export function attachM11RoomFitouts(T,k,plan,{low=false,wetDetails=true}={}){
 const completed=[];
 for(const p of plan.furniture){
  if(!Object.hasOwn(M11_ROOM_FITOUTS,p.room))continue;
  const {x,y,z,w,d,h}=p, a=Math.PI/2;
  k.sector('Mobilier aménagé / '+p.room);
  // u is measured across the bench, n is depth (+ east), b is height from finished floor.
  const at=(u,b,n)=>[x+n,y+b,z-u], B=(u,b,n,ww,hh,dd,m)=>k.box(at(u,b,n),[ww,hh,dd],m,a);
  const F=(u,b,n,ww,hh,dd,c,m)=>k.add(profile(T,ww,hh,dd,c),m,at(u,b,n),[0,a,0]);
  const top=(u,b,n,ww,hh,dd,c,m)=>k.add(profile(T,ww,dd,hh,c),m,at(u,b,n),[Math.PI/2,0,-a]);
  const R=(u,b,n,r,l,m)=>k.cylinder(at(u,b,n),r,l,m,[0,0,Math.PI/2]);
  const rod=(u,b,n,v,q,s,r,mat='steel')=>k.rod(at(u,b,n),at(v,q,s),r,mat);
  const legs=(U,N,height)=>{for(const u of [-U,U])for(const n of [-N,N]){
   rod(u,.08,n,u,height,n,.035);
   B(u,.034,n,.16,.068,.14,'rubber');
  }};
  if(p.room==='helix'){
   const U=d*.5,N=w*.5;
   legs(U*.81,N*.75,.90);
   top(0,.94,0,.98,.088,1.58,.073,'edge');
   F(-.22,.58,.22,.46,.54,.67,.055,'paint');
   for(let i=0;i<2;i++){F(-.22,.47+.19*i,-.126,.40,.16,.028,.025,'dark'); B(-.22,.49+.19*i,-.151,.18,.019,.02,'white');}
   // A mechanical intercom and a half-open handwritten shift register.
   F(.24,1.06,.40,.36,.19,.33,.041,'dark');
   F(.24,1.09,.220,.297,.14,.026,.024,'edge');
   R(.24,1.10,.196,.059,.028,'coldglass');
   const button=(u,b)=>R(u,b,.171,.013,.012,'white');
   for(let r=0;r<2;r++)for(let c=0;c<3;c++)button(.295+c*.035,1.05+r*.026);
   rod(.08,1.14,.47,.12,1.16,.65,.025,'rubber');
   rod(.12,1.16,.65,.30,1.16,.65,.026,'rubber');
   rod(.30,1.16,.65,.34,1.14,.51,.025,'rubber');
   top(-.22,1.012,-.24,.42,.045,.36,.035,'gold');
   top(-.22,1.037,-.244,.385,.012,.345,.015,'white');
   for(let i=0;i<5;i++)B(-.22,1.044,-.34+i*.039,.25,.003,.006,'edge');
   rod(-.390,1.058,-.400,-.395,1.055,-.159,.008,'paintRed');
  }else if(p.room==='civils'){
   const D=d*.42,N=w*.36;
   legs(D*.83,N,.68);
   for(const u of [-D*.83,D*.83])rod(u,.37,-N,u,.69,N,.031);
   top(0,.722,0,d*.96,.125,w*.87,.116,'edge');
   top(0,.824,0,d*.93,.132,w*.82,.115,'olive');
   top(.656,.911,0,.51,.107,w*.62,.088,'white');
   for(const side of [-1,1]){
    rod(-D,.73,side*.634,-D,.855,side*.644,.032);
    rod(-D,.855,side*.644,D,.855,side*.644,.030);
    rod(D,.855,side*.644,D,.73,side*.634,.032);
   }
   // Winding and recessed centre make these rolled dressings, not round tokens.
   top(-.62,.914,.06,.42,.038,.60,.056,'steel');
   for(let i=0;i<(low?2:3);i++){
    R(-.72+i*.102,.978,.06,.045,.118,'white');
    R(-.72+i*.102,.978,-.004,.020,.011,'rubber');
   }
   F(-.38,.966,.256,.14,.09,.15,.02,'paintRed');
   B(-.38,1.014,.256,.075,.005,.017,'white');
  }else if(p.room==='controle'){
   const N=w*.5;
   F(0,.10,0,d*.91,.20,w*.94,.04,'dark');
   F(0,1.065,.047,d*.92,1.80,w*.81,.095,'edge');
   // Rack's west side is open towards the entrance: shoulders, modules,
   // connected patch ports with short loops, and an offset service grip.
   F(0,1.064,-.467,d*.79,1.63,.045,.049,'dark');
   for(const u of [-.40,.40])rod(u,.25,-.495,u,1.85,-.495,.021);
   for(let i=0;i<5;i++){
    const yy=.36+i*.287;
    F(-.045,yy,-.503,.64,.20,.052,.025,i===1?'rust':'paint');
    for(let j=0;j<(low?3:5);j++)B(-.245+j*.045,yy+.018,-.533,.016,.079,.006,'dark');
    R(.185,yy+.047,-.535,.023,.014,i===1?'warm':'blue');
    for(const u of [-.293,.30])R(u,yy-.045,-.535,.027,.014,'dark');
   }
   for(const u of [-.256,-.154]){
    rod(u,.648,-.538,u,.611,-.593,.011,'rubber');
    rod(u,.611,-.593,u+.025,.437,-.592,.011,'rubber');
    rod(u+.025,.437,-.592,u+.038,.418,-.538,.011,'rubber');
   }
   rod(.316,1.54,-.543,.316,1.72,-.543,.023,'white');
   F(0,1.974,.025,d*.95,.052,w*.89,.021,'dark');
  }else{
   const N=w*.5;
   // Lectern tied visibly to conduit: service bay with analogue readouts,
   // usable lever and moisture skirt rather than a second HELIX office desk.
   F(-.22,.41,.13,.43,.72,1.10,.078,'paint');
   F(.22,.41,.13,.43,.72,1.10,.078,'paint');
   for(const u of [-.29,.29])for(const n of [-.31,.53])B(u,.032,n,.23,.064,.186,'rubber');
   F(0,.945,.14,.94,.33,1.28,.071,'edge');
   top(0,1.117,.12,.90,.056,1.26,.084,'dark');
   for(const u of [-.246,.037,.27]){
    R(u,1.118,-.406,.104,.041,'steel');
    R(u,1.118,-.430,.081,.017,'warmglass');
    rod(u-.034,1.083,-.441,u+.026,1.154,-.441,.007,'warm');
    R(u,1.118,-.444,.014,.006,'edge');
   }
   for(const u of [-.347,.347])rod(u,.42,-.49,u,.60,-.49,.018,'white');
   rod(.32,1.14,.45,.32,1.20,.47,.021,'steel');
   R(.32,1.211,.468,.036,.091,'paintRed');
   for(const u of [-.26,.26])rod(u,.119,.68,u,.447,.80,.037,'rubber');
  }
  completed.push({id:p.room,title:M11_ROOM_FITOUTS[p.room]});
 }
 // The back wall is not a storage bay floating in the player aisle:
 // these are shallow utilities laminated to its actual inside face.
 for(const room of plan.shelters){
  if(!Object.hasOwn(M11_ROOM_FITOUTS,room.room))continue;
  const {x,z,y,w}=room,wall=x+w/2-.155;
  const kB=(n,v,u,depth,height,span,mat)=>k.box([wall-n,y+v,z+u],[depth,height,span],mat);
  const c=(n,v,u)=>[wall-n,y+v,z+u];
  k.sector('Implantation murale / mur-'+room.room);
  const light=room.room==='civils'?'blue':'warm';
  // Hooded light at eye-work height, and an installation rail with legible sockets.
  for(const u of [-.90,.90])kB(.012,2.53,u,.14,.225,.13,'dark');
  kB(.08,2.50,0,.18,.135,2.18,'edge');
  kB(.14,2.42,0,.13,.025,1.98,light);
  kB(.015,.84,0,.07,.124,3.54,'dark');
  kB(.059,.855,0,.018,.036,3.38,'white');
  for(const u of [-1.52,1.52]){
   kB(.068,.84,u,.054,.21,.18,'edge');
   kB(.102,.84,u,.026,.13,.11,'rubber');
   k.cylinder(c(.121,.841,u),.025,.016,'white',[0,0,Math.PI/2]);
  }
  if(room.room==='helix'){
   // Slim document rack and retained logs just above the power channel.
   for(const [u,m] of [[-.96,'gold'],[-.65,'edge'],[-.34,'paintRed']]){
    kB(.09,1.345,u,.14,.38,.27,'dark');
    kB(.166,1.35,u,.019,.405,.21,m);
    kB(.178,1.475,u,.009,.063,.151,'white');
   }
   kB(.114,1.132,-.65,.30,.043,.95,'white');
  }else if(room.room==='civils'){
   // Clean supply rail, tube holder and color-coded dressing dispensers.
   kB(.045,1.56,0,.095,.64,1.75,'white');
   for(const u of [-.54,0,.54]){
    kB(.128,1.52,u,.09,.44,.42,'edge');
    kB(.186,1.45,u,.026,.23,.32,u?'olive':'coldglass');
    kB(.209,1.63,u,.02,.055,.27,'line');
   }
   k.rod(c(.12,1.04,-.78),c(.12,1.04,.78),.018,'white');
  }else if(room.room==='controle'){
   // Separate data and supply paths with bent ends seated on the patch strip.
   for(const v of [1.32,1.48,1.63]){
    k.rod(c(.083,v,-1.7),c(.083,v,.99),.024,'dark');
    k.rod(c(.083,v,.99),c(.083,v-.13,1.15),.023,'steel');
    k.rod(c(.083,v-.13,1.15),c(.083,.923,1.15),.024,'steel');
   }
   for(const u of [-1.48,-.75,0,.75])kB(.060,1.48,u,.18,.40,.078,'edge');
  }else{
   // Pipework rests in saddles on the wall; only the real gauges are on the desk.
   for(const [v,m] of [[1.63,'steel'],[1.36,'paintRed']]){
    k.rod(c(.10,v,-1.6),c(.10,v,1.49),.042,m);
    k.rod(c(.10,v,1.49),c(.10,v-.16,1.65),.042,m);
    k.rod(c(.10,v-.16,1.65),c(.10,.945,1.65),.042,m);
    for(const u of [-1.16,0,1.12])kB(.078,v,u,.204,.155,.091,'edge');
   }
  }
 }
 // Flush with the deck, on the maintenance flank rather than in the route.
 // The service doors expose real flange fastenings and sit on an inset gasket.
 for(const p of wetDetails?WET_STATIONS:[]){
  const {x,y,z,id}=p,at=(u,b,n)=>[x+u,y+b,z+n];
  const B=(u,b,n,w,h,d,m)=>k.box(at(u,b,n),[w,h,d],m);
  k.sector('Détails au sol / '+id);
  if(id==='acces'){
   k.add(profile(T,1.70,.47,.07,.07),'edge',at(0,.028,0),[-Math.PI/2,0,0]);
   B(0,.066,0,1.54,.014,.342,'dark');
   for(let i=0;i<11;i++)B(-.69+.138*i,.075,0,.055,.014,.326,'steel');
   for(const u of [-.77,.77])for(const n of [-.16,.16])k.cylinder(at(u,.075,n),.025,.015,'white');
  }else{
   k.add(profile(T,1.15,.62,.053,.10),'paint',at(0,.020,0),[-Math.PI/2,0,0]);
   for(const u of [-.295,.295]){
    k.add(profile(T,.52,.52,.022,.066),'dark',at(u,.049,0),[-Math.PI/2,0,0]);
    k.add(profile(T,.43,.44,.022,.063),'edge',at(u,.062,0),[-Math.PI/2,0,0]);
    k.rod(at(u-.095,.079,.09),at(u+.095,.079,.09),.019,'white');
    for(const side of [-1,1])k.cylinder(at(u+side*.147,.080,-.137),.026,.018,'gold');
   }
  }
  completed.push({id,title:p.title});
 }
 return completed;
}

/** Static vertex colors retain separate material families without a separate
 * draw per handle, tube or indicator. Unique authored rooms cull separately. */
export function createM11FitoutKit(T,root,M,{low=false}={}){
 const group=new T.Group();group.name='M11 / mobilier des locaux';root.add(group);
 const palette={
  finish:new T.MeshStandardMaterial({vertexColors:true,metalness:.26,roughness:.65}),
  lining:new T.MeshStandardMaterial({vertexColors:true,metalness:.01,roughness:.88}),
  light:new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 };
 const matte=new Set(['rubber','olive','line','coldglass','warmglass']);
 const rooms=new Map();let section;
 const sector=label=>{
  const id=label.split(' / ').at(-1).replace(/^mur-/,'');
  if(!rooms.has(id)){const g=new T.Group();g.name='Mobilier / '+id;group.add(g);rooms.set(id,g);}
  section=rooms.get(id);
 };
 const add=(g,name,at=[0,0,0],rotation=[0,0,0])=>{
  const src=M[name],family=src.isMeshBasicMaterial?'light':matte.has(name)?'lining':'finish';
  const attribute=new Float32Array(g.attributes.position.count*3);
  const c=src.color;for(let i=0;i<attribute.length;i+=3){attribute[i]=c.r;attribute[i+1]=c.g;attribute[i+2]=c.b;}
  g.setAttribute('color',new T.BufferAttribute(attribute,3));
  const o=new T.Mesh(g,palette[family]);section.add(o);o.position.set(...at);o.rotation.set(...rotation);
 };
 const round=low?8:12;
 const box=(at,size,m,yaw=0)=>add(new T.BoxGeometry(...size),m,at,[0,yaw,0]);
 const cylinder=(at,r,h,m,rot=[0,0,0])=>add(new T.CylinderGeometry(r,r,h,round),m,at,rot);
 const rod=(a,b,r,m)=>{
  const p=new T.Vector3(...a),q=new T.Vector3(...b),dir=q.clone().sub(p);
  const o=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().normalize());
  add(new T.CylinderGeometry(r,r,dir.length(),round),m,p.add(q).multiplyScalar(.5).toArray(),new T.Euler().setFromQuaternion(o).toArray().slice(0,3));
 };
 const info={batchCount:0,triangles:0};
 return {sector,add,box,cylinder,rod,finish(){
  for(const g of rooms.values()){
   batchStaticGeometry(T,g,{sector:2048,onMerge:o=>o.geometry.dispose(),name:g.name});
   for(const o of g.children){
    o.userData.noWorldShadow=true;o.castShadow=false;o.receiveShadow=false;
    info.batchCount++;info.triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
   }
  }
 },stats:()=>({...info}),update(){},dispose(){
  group.traverse(o=>o.geometry?.dispose());Object.values(palette).forEach(m=>m.dispose());group.removeFromParent();
 }};
}
