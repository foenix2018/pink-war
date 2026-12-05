import {CLINIC_BEDS} from './aegis-clinic-posts.js';
import {createClinicPostArt} from './aegis-clinic-post-art.js';
import {bevelBox,limb,merge} from './geo.js';
import {domesticLine} from './aegis-domestic-lines.js';
import {createMapInfoPanel} from './world-info-panel.js';

export const PLAN_TABLE=Object.freeze({x:-19,z:-7.5,w:3.85,d:1.75,h:.91});
export {CLINIC_BEDS};
export const OFFICE_DESKS=Object.freeze([
 ...[-24.5,-21.7,-18.9,-16.1,-13.3].map(x=>({x,z:-10.55,w:1.62,d:.72,seatZ:-9.75})),
 ...[-20.62,-19,-17.38].map(x=>({x,z:8.48,w:1.43,d:.73,seatZ:9.26}))
].map(Object.freeze));
export const CLINIC_PARTITIONS=Object.freeze([
 {id:'clinique-ecran-01',x:16.35,z:-9.40,w:.10,d:1.55,h:1.79},
 {id:'clinique-ecran-02',x:20.65,z:-9.40,w:.10,d:1.55,h:1.79},
 {id:'clinique-lavage',x:24.51,z:-10.78,w:1.03,d:.67,h:1.075}
].map(Object.freeze));

export function createOperationsArt(T,materials,{low=false}={}){
 const root=new T.Group();root.name='AEGIS / commandement et clinique';
 const byRoom=new Map(),parts=[],owned=[],panels=[];
 const standard=(color,roughness=.69,metalness=.1,emissive=0)=>{
  const m=new T.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:emissive?.52:0});owned.push(m);return m;
 };
 const dark=materials.get('Cadres anthracite')||standard(0x272b2c);
 const steel=materials.get('Métal brossé')||standard(0x6e797e,.51,.51);
 const rubber=materials.get('Cuir et joints')||standard(0x272b2b,.91);
 const body=standard(0x2d3d44,.58,.32),cyan=standard(0x72bdbe,.45,.04,0x458f92),warm=standard(0xc8a16b,.65,.11,0x986725);
 const porcelain=standard(0xd0d8c8,.38,.20),hygiene=standard(0x638d87,.55,.09),fabric=standard(0x527b76,.97,.01);
 const lamp=standard(0xd2e6df,.45,0,0xacc7c0);
 const slate=standard(0x45535e,.65,.08);
 let room='commandement';
 function put(m,g,x=0,y=0,z=0){
  if(g.index){const h=g.toNonIndexed();g.dispose();g=h;}g.translate(x,y,z);
  if(!byRoom.has(room))byRoom.set(room,new Map());
  const bin=byRoom.get(room);if(!bin.has(m))bin.set(m,[]);bin.get(m).push(g);
 }
 function box(m,x,y,z,w,h,d){
  put(m,Math.min(w,h,d)<.072||low&&Math.min(w,h,d)<.13?new T.BoxGeometry(w,h,d):bevelBox(w,h,d,.028,1),x,y,z);
 }
 function cylinder(m,x,y,z,r,h,axis='y',s=low?8:14){
  const g=new T.CylinderGeometry(r,r,h,s);
  if(axis==='z')g.rotateX(Math.PI/2);if(axis==='x')g.rotateZ(Math.PI/2);put(m,g,x,y,z);
 }
 const rod=(m,a,b,r)=>put(m,limb(a,b,r,r,low?5:8));
 const lead=(m,p,r,bellows=0)=>put(m,domesticLine(T,p,r,{low,bellows}));
 function plate(title,subtitle,x,y,z,w,h){
  if(!globalThis.document)return;
  const panel=createMapInfoPanel(T,{title,subtitle,sector:'REFUGE AEGIS',width:w,height:h,style:'physical',wear:.12,low});
  panel.position.set(x,y,z);root.add(panel);panels.push(panel);
 }
 // The table is a scale relief of the fictional refuge map, not a glowing slab.
 room='plan-relief';
 const X=PLAN_TABLE.x,Z=PLAN_TABLE.z;
 box(slate,X,1.173,Z,4.27,.064,1.75);
 for(const side of [-1,1]){
  box(steel,X+side*2.08,1.213,Z,.05,.025,1.68);
  box(dark,X,1.207,Z+side*.82,4.11,.032,.06);
  for(const x of [-1.76,-.88,0,.88,1.76])cylinder(steel,X+x,1.229,Z+side*.81,.017,.013);
 }
 // Relief structures use recognizable roof profiles instead of identical blocks.
 for(let i=0;i<15;i++){
  const x=X-1.48+(i%5)*.51,z=Z-.51+Math.floor(i/5)*.47,h=.07+(i*7%5)*.047;
  const w=.23+(i%2)*.08,d=.15+(i%4)*.04,y=1.208;
  box(i%3===0?porcelain:i%3===1?body:steel,x,y+h*.32,z,w,h*.64,d);
  if(i%5===0){
   const cap=new T.SphereGeometry(w*.44,low?8:12,low?3:5,0,Math.PI*2,0,Math.PI/2);
   cap.scale(1,.80,.83);put(hygiene,cap,x,y+h*.63,z);
   cylinder(steel,x,y+h*.64,z,w*.437,.019,'y',8);
  }else if(i%5===2){
   const g=new T.CylinderGeometry(.70,1,.088,4).rotateY(Math.PI*.25);
   g.scale(w*.75,1,d*.75);put(steel,g,x,y+h*.64+.044,z);
  }else{
   box(dark,x,y+h*.68,z,w+.016,.023,d+.016);
   box(hygiene,x-w*.18,y+h*.79,z,w*.39,.039,d*.66);
   if(i%4===0)box(cyan,x+.049,y+h*.53,z+d*.52,.056,.022,.005);
  }
 }
 for(const s of [-1,1]){
  rod(cyan,[X-1.70,1.226,Z+s*.266],[X+.61,1.226,Z+s*.266],.012);
  for(const x of [-1.69,-1.15,-.61,-.07,.47])cylinder(warm,X+x,1.231,Z+s*.266,.023,.013);
 }
 for(const z of [-7.93,-7.10]){
  box(dark,-17.35,1.235,z,.71,.075,.34);
  box(cyan,-17.42,1.278,z,.44,.015,.207);
  for(let i=0;i<3;i++)cylinder(steel,-17.12,1.284,z+.073-i*.073,.018,.02);
 }
 room='commandement';
 // Worktops use a seated 0.75 m datum, not the height of the monitors.
 for(const d of OFFICE_DESKS){
  const {x,z,w,seatZ}=d,dir=Math.sign(seatZ-z);
  box(body,x,.746,z,w,.071,d.d);
  for(const s of [-1,1]){
   const X=x+s*(w/2-.078);
   box(dark,X,.389,z,.078,.706,.574);
   box(rubber,X,.054,z,.125,.043,.66);
   rod(steel,[X,.446,z-dir*.23],[X,.705,z+dir*.192],.025);
  }
  box(dark,x,.655,z-dir*.275,w-.17,.073,.064);
  box(steel,x,.806,z-dir*.247,.295,.073,.079);
  rod(steel,[x,.838,z-dir*.268],[x,.955,z-dir*.261],.038);
  box(dark,x,1.027,z-dir*.265,.59,.264,.063);
  box(cyan,x,1.029,z-dir*.227,.53,.215,.014);
  box(body,x,1.047,z-dir*.217,.467,.151,.012);
  for(let l=0;l<3;l++)box(cyan,x-.125+l*.13,1.072-l*.022,z-dir*.209,.085,.011,.007);
  box(dark,x,.795,z+dir*.034,.42,.028,.125);
  for(let k=0;k<8;k++)box(steel,x-.171+k*.048,.814,z+dir*.035,.019,.009,.071);
  box(dark,x+.339,.8,z+dir*.069,.056,.034,.086);
  box(rubber,x,.470,seatZ,.49,.098,.50);
  box(body,x,.705,seatZ+dir*.215,.463,.363,.075);
  rod(steel,[x,.085,seatZ],[x,.415,seatZ],.044);
  for(const a of [0,2.1,4.2]){
   const px=x+.22*Math.cos(a),pz=seatZ+.22*Math.sin(a);
   rod(steel,[x,.126,seatZ],[px,.074,pz],.024);cylinder(rubber,px,.056,pz,.030,.046);
  }
 }
 // Three grounded status displays above the existing row of console desks.
 plate('SITUATION DU REFUGE','PASSERELLES  /  LIAISONS  /  SECOURS',-19,2.38,-11.295,3.8,.75);
 plate('LIAISONS','RELAIS 01  ·  VEILLE',-22.14,2.25,-11.295,2.05,.51);
 plate('ÉTAT DES SERVICES','EAU  ·  ÉNERGIE  ·  ABRIS',-15.67,2.25,-11.295,2.05,.51);
 box(dark,-19,1.84,-11.361,10.48,.14,.08);
 for(const x of [-23.12,-20.4,-17.6,-14.89]){
  box(steel,x,1.843,-11.289,.16,.17,.061);
  lead(rubber,[[x,1.825,-11.253],[x+.014,1.64,-11.251],[x+.04,1.37,-11.24],
   [x+.04,1.23,-11.18],[x+.091,.782,-10.90]],.020,.046);
  box(body,x+.09,.782,-10.895,.088,.070,.075);
 }
 // Clinical curtains are backed by colliders using the same dimensions.
 room='clinique';
 for(const p of CLINIC_PARTITIONS.slice(0,2)){
  const {x,z,d}=p;
  for(const s of [-1,1]){
   const zz=z+s*(d/2-.048);
   box(dark,x,.057,zz,.096,.105,.097);
   cylinder(steel,x,.922,zz,.027,1.72);
   cylinder(steel,x,1.76,zz,.035,.057);
  }
  rod(steel,[x,1.745,z-d/2+.033],[x,1.745,z+d/2-.033],.027);
  for(let i=0;i<(low?9:13);i++){
   const n=low?9:13,zz=z+((i+.5)/n-.5)*(d-.097);
   box(fabric,x+(i%2?.014:-.014),.939,zz,.033,1.49,(d-.097)/n+.007);
   rod(hygiene,[x-.009,1.669,zz],[x-.009,1.734,zz],.013);
  }
 }
 for(const [i,{x,z:bz}] of CLINIC_BEDS.entries()){
  // Real bed frame: casters in forks, scissor lift, separate mattress sections.
  for(const a of [-1,1])for(const b of [-1,1]){
   const bx=x+a*.415,zz=bz+b*.898;
   cylinder(rubber,bx,.086,zz,.061,.045,'x',low?8:12);
   cylinder(steel,bx+.026,.087,zz,.027,.02,'x',8);
   box(body,bx,.156,zz,.076,.085,.082);
  }
  for(const a of [-1,1]){
   box(steel,x+a*.413,.215,bz,.055,.092,1.88);
   rod(steel,[x+a*.35,.267,bz-.63],[x+a*.35,.55,bz+.48],.029);
   rod(body,[x+a*.32,.268,bz+.57],[x+a*.32,.55,bz-.55],.024);
   cylinder(steel,x+a*.372,.412,bz-.025,.040,.021,'x',8);
  }
  box(body,x,.565,bz,1.04,.115,2.24);
  box(fabric,x,.674,bz+.38,1.03,.134,1.45);
  box(porcelain,x,.690,bz-.71,1.02,.165,.67);
  box(porcelain,x,.788,bz-.79,.68,.102,.41);
  box(hygiene,x,.744,bz+.60,.946,.015,.90);
  for(const a of [-1,1]){
   const xx=x+a*.508;
   rod(steel,[xx,.60,bz-.82],[xx,.765,bz-.71],.019);
   rod(steel,[xx,.60,bz-.18],[xx,.765,bz-.28],.019);
   rod(steel,[xx,.765,bz-.71],[xx,.765,bz-.28],.020);
  }
  // Bed fixtures are mounted above the head with visible connectors.
  box(dark,x,1.55,-10.39,1.11,.30,.15);
  box(porcelain,x,1.563,-10.296,1.025,.218,.048);
  for(const dx of [-.32,-.13,.09]){
   cylinder(steel,x+dx,1.533,-10.257,.037,.045,'z');
   cylinder(dx<0?cyan:dark,x+dx,1.534,-10.23,.020,.019,'z');
  }
  box(cyan,x+.36,1.583,-10.264,.081,.036,.027);
  for(const s of [-1,1])rod(steel,[x+s*.43,1.59,-11.396],[x+s*.43,1.59,-10.47],.044);
  rod(dark,[x,1.752,-11.40],[x,1.752,-10.39],.034);
  const xx=x-.34;
  lead(rubber,[[xx,1.543,-10.22],[xx-.042,1.34,-10.16],[xx-.078,1.08,-10.014],
    [xx-.102,.93,-9.93],[xx-.132,.904,-9.90]],.019,.051);
  box(steel,xx-.132,.879,-9.90,.071,.075,.08);
  const mx=x+.80;
  box(body,mx,1.44,-11.383,.19,.28,.09);
  for(const h of [1.357,1.521])cylinder(steel,mx,h,-11.330,.027,.032,'z',8);
  rod(steel,[mx,1.515,-11.33],[mx+.12,1.51,-10.51],.028);
  rod(steel,[mx+.12,1.51,-10.51],[mx,1.44,-9.54],.029);
  cylinder(body,mx+.12,1.51,-10.51,.051,.056,'y',8);
  box(steel,mx,1.442,-9.511,.321,.302,.044);
  box(dark,mx,1.442,-9.480,.277,.248,.028);
  for(let k=0;k<8;k++){
   const h=[0,.006,.000,.057,-.039,.014,0,0][k];
   const q=[0,.006,.000,.057,-.039,.014,0,0][k+1]??0;
   rod(cyan,[mx-.109+.031*k,1.455+h,-9.462],[mx-.078+.031*k,1.455+q,-9.462],.009);
  }
  plate(String(i+1).padStart(2,'0'),'POSTE DE SOINS',x,2.114,-10.286,.84,.224);
  // Light head and arm point at the bed; no loose stand in the aisle.
  rod(steel,[x+.41,2.53,-11.4],[x+.41,2.57,-10.14],.039);
  rod(steel,[x+.41,2.57,-10.14],[x+.08,2.49,-9.79],.033);
  cylinder(body,x+.08,2.456,-9.79,.179,.088);
 }
 const q=CLINIC_PARTITIONS[2],{x,z}=q;
 // An actual recessed basin, with visible trap, quarter-turn valves and tap.
 for(const a of [-1,1]){
  const bx=x+a*.438;
  box(body,bx,.481,z,.076,.742,.574);
  box(rubber,bx,.07,z+.21,.083,.086,.090);
  box(rubber,bx,.07,z-.22,.083,.086,.090);
 }
 box(hygiene,x,.253,z,.88,.056,.57);
 box(body,x,.404,z-.273,.88,.655,.065);
 const worktop=new T.Shape();
 worktop.moveTo(-.47,-.327);worktop.lineTo(.47,-.327);worktop.quadraticCurveTo(.51,-.327,.51,-.287);
 worktop.lineTo(.51,.287);worktop.quadraticCurveTo(.51,.327,.47,.327);
 worktop.lineTo(-.47,.327);worktop.quadraticCurveTo(-.51,.327,-.51,.287);
 worktop.lineTo(-.51,-.287);worktop.quadraticCurveTo(-.51,-.327,-.47,-.327);
 const hole=new T.Path();hole.absellipse(0,0,.33,.204,0,Math.PI*2,true);worktop.holes.push(hole);
 put(porcelain,new T.ExtrudeGeometry(worktop,{depth:.052,bevelEnabled:false,curveSegments:low?5:9}).rotateX(-Math.PI/2),x,.843,z);
 const basin=new T.LatheGeometry([[.00,.020],[.074,.020],[.13,.027],[.218,.069],[.265,.142],[.335,.163],[.348,.178],[.332,.188],[.295,.184],[.25,.134],[.185,.073],[.104,.050],[0,.050]].map(p=>new T.Vector2(...p)),low?18:30);
 basin.scale(1,1,.63);put(porcelain,basin,x,.711,z);
 cylinder(steel,x,.765,z,.044,.008,'y',low?8:12);
 for(const a of [-1,1]){
  box(dark,x+a*.21,.641,z-.278,.12,.126,.041);
  cylinder(hygiene,x+a*.21,.639,z-.224,.040,.035,'z',8);
  rod(steel,[x+a*.21,.624,z-.204],[x+a*.21,.477,z-.19],.012);
 }
 lead(steel,[[x,.735,z],[x,.53,z],[x,.455,z-.027],[x,.462,z-.114],[x,.536,z-.159],[x,.536,z-.287]],.025);
 box(dark,x,.536,z-.289,.117,.102,.063);
 cylinder(steel,x+.23,.925,z-.188,.042,.065);
 lead(steel,[[x+.23,.946,z-.188],[x+.22,1.038,z-.17],[x+.116,1.066,z-.128],
  [x+.057,1.037,z-.082]],.018);
 box(steel,x+.327,.889,z-.207,.112,.025,.052);
 box(hygiene,x-.29,.302,z+.128,.22,.036,.189);
 plate('HYGIÈNE','POINT D’EAU  /  FOURNITURES',x,1.53,-11.36,1.03,.30);
 let triangles=0,batches=0;
 for(const [name,map] of byRoom){
  const group=new T.Group();group.name='AEGIS / '+name;root.add(group);
  for(const [m,list] of map){
   const g=merge(list);for(const q of list)q.dispose();
   if(name==='plan-relief')g.translate(19,-1.13,7.5).scale(.78,1,.76).translate(-19,.97,-7.5);
   parts.push(g);triangles+=g.attributes.position.count/3;batches++;
   const mesh=new T.Mesh(g,m);mesh.receiveShadow=!low;group.add(mesh);
  }
 }
 // One light budget shared by the two upper-deck rooms.
 const clinicPosts=createClinicPostArt(T,{low});root.add(clinicPosts.root);
 const taskLight=new T.PointLight(0xffdfb8,0,7,2);taskLight.visible=false;root.add(taskLight);
 function update(player){
  const valid=player&&Math.abs(player.elevation??99)<.6&&player.z< -2.35&&player.z> -11.4;
  const command=valid&&player.x<-11.15&&player.x>-26.8,clinic=valid&&player.x>11.15&&player.x<26.8;
  taskLight.visible=!!(command||clinic);
  if(taskLight.visible){
   taskLight.position.set(command?-19:18.5,2.65,command?-7.5:-8.8);
   taskLight.color.setHex(command?0xffd5aa:0xd9f4e8);taskLight.intensity=command?17:24;
  }
 }
 return{root,update,clinicPosts,snapshot:()=>({batches,triangles,clinicControls:clinicPosts.stats(),clinicalStations:CLINIC_BEDS.length,privacyScreens:2,handwash:1,commandRelief:true,officeDesks:OFFICE_DESKS.length}),
 dispose(){clinicPosts.dispose();root.removeFromParent();for(const panel of panels)panel.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose();}});parts.forEach(g=>g.dispose());owned.forEach(m=>m.dispose());}};
}
