import {indexStationGeometry} from './m01bis-index-static.js';
import {limb,loft,ball,merge} from './geo.js';
import {ANNEX_CARE_SOLIDS,ANNEX_MONITORS} from './m01bis-annex-care-plan.js';

const color={
 graphite:0x39464d, steel:0x849399, pale:0xb8c3c0, cream:0xbfb8a4,
 teal:0x578281, ink:0x28353d, rust:0x825c50, gasket:0x454746,
 off:0x53646c, linen:0xb2b8a8, clean:0x8e9ba8, red:0x8a4e52,
 dark:0x252d31, cyan:0x9fe0c6, ivory:0xc9bd9f, metal:0xa7b0a7,
 amber:0xc59961, screen:0x12232d, clear:0xa4b8b2
};
function medicalKit(T,name,{x,y=.018,z,yaw=0,low=false}){
 const group=new T.Group();group.name='Annexe 05 · '+name;group.position.set(x,y,z);group.rotation.y=yaw;
 const buckets=[[],[],[],[]];
 let seed=594+name.length;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function add(geo,c,k=0){
  if(geo.index){const non=geo.toNonIndexed();geo.dispose();geo=non;}
  const cp=new T.Color(color[c]).multiplyScalar(.92+random()*.14),p=geo.attributes.position,data=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
   const h=.94+.055*Math.max(0,Math.sin(p.getX(i)*39.1+p.getY(i)*15.9+p.getZ(i)*13.2));
   data.set([cp.r*h,cp.g*h,cp.b*h],i*3);
  }
  buckets[k].push({geo,data});
 }
 const box=(c,x,y,z,w,h,d,k=0,tilt=0)=>{
  const g=new T.BoxGeometry(w,h,d);if(tilt)g.rotateY(tilt);add(g.translate(x,y,z),c,k);
 };
 const bar=(c,a,b,r=.018,k=1,n=10)=>add(limb(a,b,r,r,low?Math.min(n,7):n),c,k);
 const pipe=(c,pts,r=.016,k=1)=>pts.slice(1).forEach((q,i)=>bar(c,pts[i],q,r,k));
 const round=(c,x,y,z,w,h,d,k=0)=>add(ball([x,y,z],[w,h,d],low?[8,5]:[12,7]),c,k);
 const form=(c,x,y,z,rows,k=0)=>add(loft(rows,low?10:16).translate(x,y,z),c,k);
 function ring(c,x,y,z,R,r,k=0){
  const g=new T.TorusGeometry(R,r,low?5:7,low?20:28);g.rotateY(Math.PI/2);add(g.translate(x,y,z),c,k);
 }
 function handle(x,y,z,w=.21){
  pipe('metal',[[x-w/2,y,z],[x-w/2,y,z+.045],[x+w/2,y,z+.045],[x+w/2,y,z]],.014);
 }
 function worksheet(x,y,z){
  box('cream',x,y,z,.29,.008,.23,0,.115);
  box('steel',x+.019,y+.009,z-.089,.224,.010,.047);
  for(let i=0;i<5;i++)box(i%2?'off':'rust',x+.014,y+.006,z+(i-1)*.025,.16+i*.009,.002,.006);
 }
 function bottle(x,y,z,r,c='cream'){
  form(c,x,y,z,[[0,r*.80,r*.80],[.021,r,r],[r*1.65,r,r],[r*1.97,r*.62,r*.62],[r*2.35,r*.44,r*.44]]);
  bar('teal',[x,y+r*2.31,z],[x,y+r*2.71,z],r*.47,0,9);
  box('ivory',x,y+r*.99,z+r,.92*r,1.08*r,.008);
 }
 function wheels(x0,z0){
  for(const z of [-.243,.244])for(const x of [-.227,.227]){
   bar('steel',[x0+x,.049,z0+z],[x0+x,.111,z0+z],.024);
   bar('graphite',[x0+x-.021,.054,z0+z],[x0+x+.021,.054,z0+z],.051,0);
   bar('metal',[x0+x-.024,.053,z0+z],[x0+x+.024,.053,z0+z],.020);
  }
 }
 function trolley(kind){
  for(const x of [-.221,.221])for(const z of [-.244,.247])bar('steel',[x,.092,z],[x,.963,z],.024);
  for(const y of [.191,.577,.963]){
   box('steel',0,y,0,.634,.041,.562,1);
   for(const z of [-.254,.260])box('graphite',0,y+.031,z,.622,.045,.027,1);
  }
  wheels(0,0);
  handle(0,1.01,-.260,.36);
  if(kind==='linen'){
   // Bagged return linen, soft rolled edges inside a washable framed cart.
   form('clean',0,.601,.016,[[0,.211,.207],[.073,.251,.216],[.189,.251,.218],[.300,.220,.185],[.334,.161,.143]]);
   pipe('graphite',[[-.178,.9,.025],[-.070,.93,.055],[.076,.923,.055],[.178,.898,.021]],.014,0);
   for(const x of [-.168,.105]){
    round('linen',x,1.016,-.024,.128,.045,.161);
    round('pale',x,1.065,-.028,.116,.032,.159);
   }
  }else{
   box('graphite',0,.345,-.035,.521,.215,.410);
   box('teal',0,.439,.012,.50,.042,.499);
   handle(.085,.462,.218,.14);
   box('teal',-.12,1.006,-.057,.25,.061,.295);
   bottle(.128,.990,.134,.067,'pale');
   bottle(.169,.990,-.116,.069,'teal');
   worksheet(.023,1.016,-.012);
  }
 }
 function chair(){
  // Folded transport wheelchair, clear rubber tyres and joined frame.
  for(const s of [-1,1]){
   const x=.244*s;
   ring('gasket',x,.296,.113,.258,.025);
   ring('steel',x,.296,.113,.223,.009,1);
   ring('metal',x+s*.033,.296,.113,.178,.009,1);
   for(let j=0;j<(low?6:9);j++){
    const a=j/(low?6:9)*6.28318530718;
    bar('steel',[x,.296,.113],[x,.296+.220*Math.sin(a),.113+.220*Math.cos(a)],.0065);
   }
   pipe('steel',[[x,.12,-.249],[x,.336,-.208],[x,.438,.08],[x,.751,.154],[x,.874,.175],[x,.884,.249]],.023);
   bar('ink',[x,.864,.208],[x,.864,.319],.023,0);
   bar('graphite',[x-.021,.079,-.270],[x+.021,.079,-.270],.073,0);
   pipe('steel',[[x,.442,.15],[x,.247,-.017],[x,.132,-.297]],.016);
   box('graphite',x*.738,.134,-.276,.166,.026,.153);
  }
  round('teal',0,.452,-.016,.226,.048,.173);
  box('teal',0,.681,.158,.442,.324,.039);
  for(const x of [-.121,.121])bar('off',[x,.526,.170],[x,.804,.168],.013,0);
 }
 function monitor(){
  // Wall bracket and articulated arm. Screens are prop art, not medical output.
  box('steel',0,1.631,-.405,.253,.251,.052,1);
  pipe('metal',[[0,1.618,-.392],[0,1.618,-.245],[.127,1.634,-.169],[.136,1.662,-.077]],.037);
  box('pale',.124,1.648,-.014,.598,.438,.149);
  box('graphite',.124,1.678,.064,.529,.349,.017);
  box('screen',.124,1.689,.073,.471,.270,.010);
  for(let i=0;i<4;i++)round('ivory',-.035+i*.095,1.500,.068,.018,.016,.009);
  for(const [row,levels] of [[1.725,[0,0,.018,-.003,.061,-.026,0,0,.016,0,0]],[1.637,[0,.012,.016,.012,.002,-.004,0,.008,.012,.005,0]]]){
   const pts=levels.map((a,i)=>[-.076+i*.040,row+a,.081]);pipe(row>1.7?'cyan':'amber',pts,.0045,3);
  }
  pipe('graphite',[[.165,1.435,.001],[.165,1.310,.003],[.165,1.251,-.093],[.145,1.271,-.223],[.12,1.295,-.395]],.015,0);
 }
 function divider(){
  // Partial screen, away from the readable register and central passage.
  for(const x of [-.474,.464]){
   box('steel',x,.030,0,.119,.039,.155,1);
   bar('steel',[x,.03,0],[x,.836,0],.024);
  }
  for(const y of [.106,.833])box('steel',-.006,y,0,.954,.042,.063,1);
  box('clear',-.006,.471,0,.912,.720,.023,2);
  box('pale',-.006,.272,.017,.879,.032,.009,2);
 }
 function headrail(){
  for(const y of [.894,1.447]){
   box('teal',0,y,-.378,1.05,.112,.046);
   for(const x of [-.403,.398]){
    box('steel',x,y,-.351,.072,.077,.022,1);
    bar('steel',[x,y,-.347],[x,y,-.331],.020);
   }
  }
  for(let i=0;i<3;i++){
   const a=-.277+i*.274;
   box('cream',a,1.446,-.347,.140,.071,.029);
   bar(i===1?'amber':'teal',[a,1.443,-.333],[a,1.443,-.304],.021,0);
  }
 }
 function hatch(){
  for(const side of [-1,1]){
   const x=side*1.388;
   box('metal',x,1.390,0,.108,2.77,.082,1);
   for(const y of [.255,2.362])box('graphite',x,y,.046,.138,.226,.051,1);
   for(const y of [.836,1.782])bar('ivory',[x,y,.076],[x,y,.089],.025,0);
  }
  box('teal',0,2.856,.029,2.768,.081,.099,1);
  box('cyan',.0,2.866,.084,1.55,.026,.010,3);
  for(let i=0;i<8;i++){
   const x=-1.24+i*.355;box('off',x,.010,.73,.265,.008,.079);
  }
 }
 const shaders=[
  new T.MeshStandardMaterial({vertexColors:true,metalness:.12,roughness:.83}),
  new T.MeshStandardMaterial({vertexColors:true,metalness:.54,roughness:.55}),
  new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.23,depthWrite:false,roughness:.31,metalness:.06,side:T.DoubleSide}),
  new T.MeshStandardMaterial({vertexColors:true,emissive:0x79c4ad,emissiveIntensity:.23,roughness:.69})
 ];
 function finish(parent){
  for(const [k,parts] of buckets.entries()){
   if(!parts.length)continue;
   const g=merge(parts.map(({geo})=>geo)),data=new Float32Array(g.getAttribute('position').count*3);
   let i=0;for(const p of parts){data.set(p.data,i);i+=p.data.length;p.geo.dispose();}
   g.setAttribute('color',new T.BufferAttribute(data,3));const packing=indexStationGeometry(T,g);g.computeBoundingSphere();
   const m=new T.Mesh(g,shaders[k]);m.userData.packing=packing;m.castShadow=k<2;m.receiveShadow=k<2;group.add(m);
  }
  parent.add(group);return group;
 }
 return {box,bar,pipe,washer:worksheet,chair,trolley,monitor,headrail,divider,hatch,finish,screen:shaders[3]};
}

export function attachAnnexCare(T,parent,{low=false}={}){
 const root=new T.Group();root.name='Annexe 05 · accueil, soins et service';parent.add(root);
 const displays=[];
 for(const a of ANNEX_CARE_SOLIDS){
  const k=medicalKit(T,a.id,{...a,low});
  if(a.id==='attente')k.chair();else k.trolley(a.id==='linge'?'linen':'supplies');
  k.finish(root);
 }
 for(const [i,p] of ANNEX_MONITORS.entries()){
  const m=medicalKit(T,'poste '+(i+1),{...p,low});m.headrail();m.monitor();m.finish(root);displays.push(m.screen);
 }
 const desk=medicalKit(T,'guichet',{x:23.36,y:1.051,z:-55.50,low});desk.divider();desk.finish(root);
 const exit=medicalKit(T,'seuil technique',{x:28.14,y:.019,z:-63.44,low});exit.hatch();exit.finish(root);displays.push(exit.screen);
 let lastPower,displayWrites=0;
 return {root,update(powered){
  const on=!!powered;
  if(on===lastPower)return;
  lastPower=on;
  for(const m of displays){m.emissiveIntensity=on?.70:.19;displayWrites++;}
 },stats:()=>({displayWrites,displays:displays.length,powered:lastPower})};
}
