import {YARD_EVAC,STREET_EVAC,HANGAR_EVAC} from './m01bis-lived-in-plan.js';
import {limb,ball,loft} from './geo.js';
import {indexStationGeometry} from './m01bis-index-static.js';

// Traces of the same evacuation, from AEGIS 07 to the service lift. Large new
// props are limited to authored side strips. Everything else sits on existing
// furniture, inside an existing obstacle, or is a thin trace of floor wear.
const tone={frame:0x44484a,zinc:0x8c9393,rust:0x785241,red:0x88473e,ivory:0xbdb9a3,
 olive:0x687053,khaki:0x948363,black:0x303235,teal:0x658383,paper:0xc2b7a0,
 soil:0x5e493a,leaf:0x526540,grass:0x829260,amber:0xa07644};
const box=(T,w,h,d)=>new T.BoxGeometry(w,h,d);
const mat=(T,metalness=0,roughness=.84,side=T.FrontSide)=>new T.MeshStandardMaterial({vertexColors:true,metalness,roughness,side});

function atelier(T,root,yaw,x,y,z,seed,materials,low){
 let state=seed;
 const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const rot=new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z);
 const groups=[[],[],[]];
 function put(g,c,px=0,py=0,pz=0,a=0,kind=0){
  g.rotateY(a).translate(px,py,pz).applyMatrix4(rot);
  groups[kind].push([g,new T.Color(tone[c]).multiplyScalar(.87+.25*rand())]);
 }
 const slab=(c,x,y,z,w,h,d,a=0,k=0)=>put(box(T,w,h,d),c,x,y,z,a,k);
 const pipe=(c,a,b,r,r2=r,n=8,k=1)=>put(limb(a,b,r,r2,low?Math.min(n,8):n),c,0,0,0,0,k);
 const round=(c,x,y,z,w,h,d,k=0)=>put(ball([x,y,z],[w,h,d],low?[6,4]:[8,5]),c,0,0,0,0,k);
 function bottle(px,py,pz,r,h,c='teal'){
  put(loft([[0,r*.78,r*.78],[.03,r,r],[h*.76,r,r],[h*.89,r*.57,r*.57],[h,r*.36,r*.36]],10),c,px,py,pz);
  pipe('zinc',[px,py+h,pz],[px,py+h+.025,pz],r*.43);
  slab('paper',px,py+h*.43,pz+r*.985,r*1.12,h*.21,.003);
 }
 function caseAt(px,py,pz,s,c,a=0){
  // Molded shell, lipped lid, impact ribs, two latches, folding handle.
  put(loft([[0,.32*s,.194*s],[.023*s,.36*s,.225*s],[.19*s,.365*s,.225*s],[.22*s,.338*s,.21*s]],8),c,px,py,pz,a);
  slab('black',px,py+.164*s,pz,.70*s,.021*s,.412*s,a);
  for(const d of [-.21,.21])slab('zinc',px+d*s,py+.149*s,pz+.212*s,.077*s,.099*s,.033*s,a,1);
  for(const d of [-.084,.084])pipe('black',[px+d*s,py+.067*s,pz+.208*s],[px+d*s,py+.067*s,pz+.256*s],.017*s);
  pipe('black',[px-.084*s,py+.067*s,pz+.256*s],[px+.084*s,py+.067*s,pz+.256*s],.017*s);
  slab('ivory',px+.10*s,py+.217*s,pz+.019*s,.21*s,.006,.12*s,a);
 }
 function roll(px,py,pz,r,w,c){
  const axis=[px-w/2,py,pz],end=[px+w/2,py,pz];
  pipe(c,axis,end,r,r,14,0);
  for(const d of [-.46,.46])pipe('khaki',[px+d*w-.025,py,pz],[px+d*w+.025,py,pz],r+.008,r+.008,14,0);
  for(const dz of [-.046,.043])pipe('black',[px-w*.506,py+dz,pz],[px-w*.512,py+dz,pz],r*.25,r*.25,10,0);
 }
 function papers(px,py,pz,s,n=3){
  for(let i=0;i<n;i++){
   const a=(rand()-.5)*.8,dx=(rand()-.5)*.17*s,dz=(rand()-.5)*.22*s;
   slab(i%3===0?'khaki':'paper',px+dx,py+i*.003,pz+dz,.23*s,.003,.31*s,a);
   for(let j=0;j<4;j++)slab(i%2?'frame':'rust',px+dx,py+.002+i*.003,pz+dz+(j-1)*.025*s,(.12+rand()*.05)*s,.001,.005*s,a);
  }
 }
 function rack(style){
  const w=2.86,d=.89;
  for(const x of [-w*.475,w*.475])for(const z of [-d*.45,d*.45]){
   slab('frame',x,.67,z,.07,1.34,.075,0,1);
   slab('zinc',x,.047,z,.19,.075,.16,0,1);
  }
  for(const h of [.20,.71,1.27]){
   for(const z of [-d*.46,d*.46])slab('frame',0,h,z,w,.071,.061,0,1);
   for(const x of [-1.33,-.66,0,.66,1.33])slab('zinc',x,h-.014,0,.063,.039,d,0,1);
   slab(style?'khaki':'olive',0,h+.033,0,w-.12,.046,d-.058);
  }
  for(const x of [-1.27,-.67,-.07,.53,1.13]){
   pipe('frame',[x,.213,-.41],[x+.11,1.25,-.41],.018,.018,6);
  }
  if(style){
   for(const [x,z,r,c] of [[-.94,.06,.19,'ivory'],[-.28,-.04,.17,'teal'],[.35,.04,.16,'red']])roll(x,1.32+r,z,r,.57,c);
   bottle(1.055,.758,.17,.072,.44,'red');
   caseAt(.68,.76,-.07,1.34,'olive');
   caseAt(-.72,.24,.05,1.55,'teal');
   papers(.98,1.323,.19,1);
  }else{
   caseAt(-.9,1.324,.11,1.19,'red');caseAt(.27,1.32,-.05,1.4,'olive');
   caseAt(.91,.762,.10,1.21,'khaki');roll(-.69,.89,.09,.13,.86,'red');
   roll(-.06,.40,.02,.15,.68,'black');caseAt(-.93,.245,.04,1.21,'teal');
   for(let i=0;i<3;i++)bottle(.8+i*.18,.244,-.10,.063,.28+i*.025,'olive');
  }
 }
 // Finishes on the original west stock rack, within its existing footprint.
 function westRackFinish(){
  // Slotted rails and hemmed shelf lips.
  for(const x of [-1.352,1.352]){
   slab('zinc',x,.715,.449,.047,1.262,.022,0,1);
   for(let j=0;j<((low)?7:11);j++)
    slab('black',x,.202+j*((low)?.152:.095),.462,.018,.024,.004);
   slab('zinc',x,.035,.416,.152,.036,.145,0,1);
   for(const a of [-.046,.046])pipe('frame',[x+a,.054,.453],[x+a,.069,.453],.014,.014,6);
  }
  for(const y of [.22,.73,1.29]){
   slab('zinc',0,y,.419,2.60,.045,.045,0,1);
   for(const x of [-.90,-.18,.56])slab('black',x,y,.446,.14,.026,.008);
  }
  // Existing khaki/teal cases are retained: protected corners and ties.
  for(const [x,y,z,s] of [[-.72,.24,.05,1.55],[.68,.76,-.07,1.34]]){
   for(const side of [-1,1]){
    slab('black',x+side*.336*s,y+.086*s,z+.219*s,.037,.154*s,.030,0,1);
    slab('zinc',x+side*.337*s,y+.20*s,z+.206*s,.075,.033,.063,0,1);
   }
  }
  // Small brass couplings on the upper hose packs, with rubber strain reliefs.
  for(const [x,y,z] of [[-.657,1.494,.069],[.003,1.48,-.028],[.633,1.47,.062]]){
   pipe('frame',[x-.016,y,z],[x+.037,y,z],.055,.052,10);
   pipe('amber',[x+.028,y,z],[x+.086,y,z],.040,.038,10);
   pipe('zinc',[x+.078,y,z],[x+.095,y,z],.044,.044,10);
  }
 }
 function equipmentWall(){
  // Fixed rack of hoses ready to dry after a call. Its feet and brackets
  // follow the retaining wall; nothing extends into the travel corridor.
  for(const x of [-1.52,0,1.52]){
   slab('frame',x,.99,0,.066,1.91,.094,0,1);
   for(const y of [.10,1.82])slab('zinc',x,y,-.042,.17,.13,.06,0,1);
  }
  for(const y of [.68,1.18,1.78])slab('frame',0,y,0,3.15,.087,.103,0,1);
  for(const [i,x] of [-1.18,-.56,.09,.75,1.36].entries()){
   const y=i%2?1.59:1.75,h=.83+rand()*.41;
   if(i===2)continue;
   const pts=[[x-.21,y,.11],[x-.20,y-h+.18,.14],[x-.14,y-h+.043,.16],[x-.03,y-h,.17],[x+.11,y-h+.055,.16],[x+.17,y-h+.19,.13],[x+.19,y-.14,.13]];
   for(let j=1;j<pts.length;j++)pipe(i%2?'khaki':'red',pts[j-1],pts[j],.047,.047,8,0);
   pipe('zinc',[x-.21,y-.12,.11],[x-.21,y-.23,.11],.051);
   pipe('frame',[x-.27,y+.055,-.01],[x-.26,y+.055,.19],.027);
  }
  for(const x of [-1.54,1.54])pipe('frame',[x,.16,.03],[x+.29,.61,.03],.019);
 }
 function foldedEvacuationSled(){
  // Canvas rescue sled propped inside the existing shelving bay.
  for(const x of [-.26,.26]){
   pipe('zinc',[x,.1,.05],[x,1.57,-.12],.031);
   pipe('zinc',[x,1.57,-.12],[x*.75,1.76,-.105],.031);
  }
  for(const y of [.25,.72,1.31])pipe('zinc',[-.27,y,.05-.11*y],[.27,y,.05-.11*y],.023);
  const g=box(T,.47,1.38,.043);g.rotateX(-.106);
  put(g,'red',0,.85,-.045);
  for(const y of [.34,.77,1.22])pipe('black',[-.246,y,.070-.11*y],[.246,y,.070-.11*y],.018,.018,8,0);
 }
 function evacuationBed(style){
  // Folding evacuation trolley: caster forks, tube frame, tapered canvas,
  // head support, rolled wool blanket and IV hook mounted to the chassis.
  const length=2.28;
  for(const x of [-.88,.88])for(const z of [-.34,.34]){
   pipe('frame',[x,.16,z],[x+(x<0?.12:-.12),.76,z],.036);
   pipe('zinc',[x,.085,z-.042],[x,.085,z+.043],.085,.085,14);
   pipe('black',[x,.086,z-.055],[x,.086,z+.054],.105,.105,14,0);
   pipe('zinc',[x,.103,z-.062],[x,.103,z+.065],.029);
  }
  for(const z of [-.359,.359]){
   pipe('zinc',[-1.16,.74,z],[1.16,.74,z],.037);
   pipe('frame',[-.88,.36,z],[.88,.54,z],.023);
   for(const x of [-1,1])pipe('frame',[x*1.14,.744,z],[x*1.32,.834,z],.034);
  }
  for(const x of [-1.30,1.30])pipe('frame',[x,.825,-.37],[x,.825,.37],.034);
  slab(style?'khaki':'teal',0,.787,0,length,.077,.69);
  for(const z of [-.339,.339])pipe('khaki',[-1.11,.818,z],[1.11,.818,z],.013,.013,6,0);
  round('ivory',-.8,.84,0,.24,.075,.265);
  for(const off of [-.20,.04,.254])slab(style?'olive':'red',.53+off,.845+.026*(off+.20),.005,.34,.051,.63,.025);
  const x=style?-.98:.98,z=style?.344:-.344;
  pipe('zinc',[x,.48,z],[x,1.62,z],.022,.022,8);
  pipe('zinc',[x-.14,1.62,z],[x+.16,1.62,z],.018,.018,8);
  pipe('zinc',[x-.138,1.62,z],[x-.155,1.55,z],.016,.016,8);
  pipe('zinc',[x+.16,1.62,z],[x+.175,1.55,z],.016,.016,8);
 }
 function leaves(n,spread,height,c='leaf',atY=0){
  for(let i=0;i<n;i++){
   const a=rand()*Math.PI*2,l=.15+rand()*.85,r=rand()*spread,h=height*(.18+rand()*.82),ux=Math.cos(a),uz=Math.sin(a);
   const cx=Math.cos(a+.8)*r,cz=Math.sin(a+.8)*r;
   const pts=[cx,atY,cz,cx+ux*h*.22-uz*h*.13,atY+h*.54,cz+uz*h*.22+ux*h*.13,
    cx+ux*h*.55,atY+h*l,cz+uz*h*.55,cx+ux*h*.21+uz*h*.13,atY+h*.42,cz+uz*h*.21-ux*h*.13];
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
   put(g,i%4===0?'grass':c,0,0,0,0,2);
  }
 }
 function scatter(n,w,d,kind){
  for(let i=0;i<n;i++){
   const px=(rand()-.5)*w,pz=(rand()-.5)*d,a=rand()*6.28,s=.02+rand()*.09;
   if(kind==='paper'&&i%4===0)papers(px,.004,pz,.52,1);
   else if(i%5===0)round('rust',px,s*.18,pz,s,s*.3,s*.53);
   else{
    const g=new T.IcosahedronGeometry(s,0);g.scale(1,.24,.72);
    put(g,i%4?'soil':'zinc',px,s*.15,pz,a);
   }
  }
 }
 function irrigation(){
  const ring=.22;
  for(let j=0;j<2;j++)for(let i=0;i<14;i++){
   const a=i/14*Math.PI*2,b=(i+1)/14*Math.PI*2;
   pipe('black',[Math.cos(a)*ring,.021+j*.023,Math.sin(a)*ring],[Math.cos(b)*ring,.021+j*.023,Math.sin(b)*ring],.015,.015,6,0);
  }
  pipe('zinc',[.20,.045,.02],[.34,.045,.11],.024);
  bottle(-.3,0,-.17,.085,.23,'olive');
  for(const x of [-.09,.03,.13])slab('khaki',x,.008,-.36,.063,.009,.21,x*2);
 }
 function flush(){
  for(const [idx,items] of groups.entries()){
   if(!items.length)continue;
   const pos=[],nor=[],col=[];
   for(const [g,c] of items){
    const p=g.getAttribute('position'),n=g.getAttribute('normal'),i=g.index;
    for(let k=0;k<(i?.count??p.count);k++){
     const v=i?i.getX(k):k;
     pos.push(p.getX(v),p.getY(v),p.getZ(v));nor.push(n.getX(v),n.getY(v),n.getZ(v));col.push(c.r,c.g,c.b);
    }
    g.dispose();
   }
   const geom=new T.BufferGeometry();
   for(const [n,a] of [['position',pos],['normal',nor],['color',col]])geom.setAttribute(n,new T.Float32BufferAttribute(a,3));
   const packing=indexStationGeometry(T,geom);
   geom.computeBoundingSphere();
   const mesh=new T.Mesh(geom,materials[idx]);mesh.userData.packing=packing;mesh.castShadow=idx!==2;mesh.receiveShadow=true;
   root.add(mesh);
  }
 }
 return {rack,westRackFinish,equipmentWall,foldedEvacuationSled,evacuationBed,leaves,scatter,irrigation,papers,bottle,caseAt,roll,round,slab,pipe,flush};
}
export function attachM01LivedIn(T,parent,sector,{low=false}={}){
 const layer=new T.Group();layer.name='M01 · Traces de l’évacuation · '+sector;
 const materials=[mat(T),mat(T,.44,.69),mat(T,0,.96,T.DoubleSide)];
 let seed=93;
 const at=(x,y,z,a,fn,group=layer)=>{
  const p=atelier(T,group,a,x,y,z,++seed,materials,low);
  fn(p);p.flush();
 };
 const grit=(x,y,z,w,d,a=0,kind)=>at(x,y,z,a,p=>p.scatter(low?9:17,w,d,kind));
 const grass=(x,y,z,w,h)=>at(x,y,z,0,p=>p.leaves(low?14:27,w,h));
 if(sector==='station'){
  const yard=new T.Group(),rooms=new T.Group();yard.name='Cour · réserve de départ';rooms.name='Station · relève et maintenance';
  layer.add(yard,rooms);
  for(const [i,[x,z]] of YARD_EVAC.entries())at(x,.011,z,i?-.06:.04,p=>p.rack(i),yard);
  at(-17.866,.008,10.94,Math.PI/2,p=>p.equipmentWall(),yard);
  at(17.866,.008,15.10,-Math.PI/2,p=>p.equipmentWall(),yard);
  at(-15.8,.013,12.33,0,p=>p.scatter(low?16:30,2.4,.46,'paper'),yard);
  at(13.9,.013,17.95,0,p=>p.scatter(low?16:30,2.65,.45),yard);
  at(-17.48,.016,17.78,0,p=>p.leaves(low?18:32,.24,.48),yard);
  at(17.39,.016,20.56,0,p=>p.leaves(low?16:29,.29,.45),yard);
  at(-11.64,.868,-10.54,0,p=>{p.papers(0,0,.17,1.02,4);p.bottle(.31,0,-.24,.043,.19);},rooms);
  at(6.76,.566,-8.54,0,p=>p.roll(0,.086,0,.083,.50,'teal'),rooms);
  at(10.03,.566,-8.55,0,p=>p.caseAt(0,0,0,.54,'khaki'),rooms);
  at(7.43,.934,-21.02,0,p=>{p.caseAt(0,0,0,.73,'red');p.roll(.61,.07,-.04,.064,.30,'black');},rooms);
  at(-12.735,.015,-29.44,Math.PI/2,p=>p.equipmentWall(),rooms);
  for(const [i,[x,z]] of HANGAR_EVAC.entries())at(x,.016,z,(i?-1:1)*Math.PI/2,p=>{p.rack(1-i);if(i===0)p.westRackFinish();},rooms);
  at(-11.53,.014,-33.5,0,p=>p.scatter(low?12:24,1.67,.55),rooms);
  layer.userData.stage=(z)=>{yard.visible=z>-.7;rooms.visible=z<3.6;};
 }else if(sector==='street'){
  for(const [i,[x,z]] of STREET_EVAC.entries())at(x,.066,z,i?-.075:.085,p=>p.evacuationBed(i));
  for(const [x,z] of [[19.0,-35.92],[26.8,-46.54],[40.6,-36.64],[48.5,-47.17],[55.7,-35.85],[60.1,-47.12]])grit(x,.082,z,3.8,.44,0,'paper');
  at(18.47,.077,-35.26,0,p=>p.leaves(low?11:20,.24,.32));
  at(39.62,.077,-35.20,0,p=>p.leaves(low?14:28,.29,.53));
  at(52.55,.077,-35.31,0,p=>p.leaves(low?10:21,.20,.31));
  at(36.60,.064,-47.47,0,p=>p.scatter(low?10:21,1.21,.32,'paper'));
  at(53.66,.064,-35.83,0,p=>p.scatter(low?10:21,1.6,.33,'paper'));
 }else if(sector==='annex'){
  at(24.68,1.052,-55.65,0,p=>p.papers(0,0,0,1.01,4));
  at(22.28,.031,-58.63,Math.PI/2,p=>p.foldedEvacuationSled());
  at(32.22,.799,-56.57,0,p=>{p.roll(0,.046,0,.045,.46,'teal');});
  at(32.28,.799,-59.61,0,p=>{p.roll(0,.042,0,.041,.44,'ivory');});
  grit(23.62,.019,-57.04,1.26,.24,0,'paper');
  grit(32.67,.019,-62.96,2.12,.34,0,'paper');
 }else if(sector==='west'){
  at(21.725,.026,-73.52,Math.PI/2,p=>p.foldedEvacuationSled());
  grit(32.33,.038,-74.56,2.92,.36,0,'paper');
  grit(24.7,.025,-76.29,3.4,.50,0,'paper');
  for(const [x,z,w] of [[19.55,-86.03,3.44],[27.58,-93.26,4.7],[33.36,-91.95,3.8],[45.53,-90.69,2.58],[41.9,-79.30,4.35]])grit(x,.026,z,w,.47,.12);
  for(const [x,z] of [[22.41,-92.11],[34.66,-93.6],[18.12,-80.6]])grass(x,.025,z,.21,.37);
 }else if(sector==='viaduct'){
  for(const [x,z] of [[60.3,-93.82],[68.5,-92.32],[76.7,-90.76],[58.4,-76.1],[67.8,-77.83],[76.7,-80.01]])grit(x,.018,z,2.3,.55);
  for(const [x,z] of [[57.7,-96.89],[64.2,-96.44],[70.8,-96.33],[77.4,-96.95],[59.7,-75.5],[70.6,-76.1]])grass(x,.092,z,.24,.45);
 }else if(sector==='a3'){
  grit(110.2,4.825,-97.96,.28,2.15);
  grit(123.3,4.827,-96.24,2.65,.44);
  at(121.55,4.823,-95.25,0,p=>p.irrigation());
 }else if(sector==='archives'){
  at(123.25,.991,-59.61,.14,p=>{p.papers(0,0,.11,.80,3);p.bottle(.26,0,-.17,.055,.20,'olive');});
  for(const [x,z] of [[111.78,-58.63],[111.74,-52.54],[126.62,-57.96],[126.55,-49.61]])grit(x,.024,z,.25,2.7,Math.PI/2,'paper');
  at(112.85,.02,-56.76,0,p=>p.leaves(low?14:27,.24,.36));
  at(125.11,.02,-57.44,0,p=>p.leaves(low?15:29,.26,.43));
 }else if(sector==='greenhouse'){
  for(const [i,z] of [-38.1,-33.77,-29.44,-25.1].entries()){
   const right=i%2===0;
   at(right?123.17:114.47,.025,z+.65,0,p=>{p.irrigation();p.scatter(low?7:13,.65,.79);});
   grit(right?122.89:114.93,.024,z-.64,.51,1.32);
   at(right?123.84:114.10,.711,z+.27,0,p=>p.leaves(low?17:33,.52,.65));
  }
  for(const [x,z] of [[126.1,-38.9],[111.07,-26.2],[127.9,-23.25]])grass(x,.019,z,.18,.38);
 }
 parent.add(layer);return layer;
}
