import {limb,merge} from './geo.js';
import {A3_FITOUT,A3_RAMP_LIGHTS} from './m01bis-a3-fitout-plan.js';

const paint={
 cream:0xbdb6a4, dark:0x303437, black:0x262727, iron:0x57595a, zinc:0x8e8d84,
 teal:0x59716a, oxide:0x705048, dust:0x78685b, amber:0xa98658, glass:0xe5cc98,
 status:0x96b7a0, frost:0xc2b0a1, joint:0x494848, concrete:0x5e5e5a
};
const deck=x=>.018+4.782*Math.min(1,Math.max(0,(x-86.4)/20));

export function attachA3Fitout(T,parent,{low=false}={}){
 const root=new T.Group();root.name='A3 / montée et alimentation de secours';parent.add(root);
 const mats=[
  new T.MeshStandardMaterial({roughness:.92,vertexColors:true}),
  new T.MeshStandardMaterial({roughness:.56,metalness:.40,vertexColors:true}),
  new T.MeshStandardMaterial({roughness:.45,emissive:0xffd099,emissiveIntensity:.31,vertexColors:true})
 ];
 let seed=433,sets;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function add(geo,c,k){
  if(geo.index){const a=geo.toNonIndexed();geo.dispose();geo=a;}
  const cp=new T.Color(paint[c]).multiplyScalar(.89+rng()*.15),p=geo.attributes.position,d=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
   const h=.94+.059*Math.sin(i*.68)**2;
   d.set([cp.r*h,cp.g*h,cp.b*h],i*3);
  }
  sets[k].push([geo,d]);
 }
 function box(c,x,y,z,w,h,d,k=0,a=0){
  const g=new T.BoxGeometry(w,h,d);if(a)g.rotateY(a);add(g.translate(x,y,z),c,k);
 }
 const bar=(c,a,b,r=.016,k=1)=>add(limb(a,b,r,r,low?6:9),c,k);
 const pipe=(c,pts,r=.016,k=1)=>pts.slice(1).forEach((q,i)=>bar(c,pts[i],q,r,k));
 function floorWork(){
  // Small non-repeating membrane repairs, aligned with the actual inclined slab, not with world horizontal.
  for(const [x,z,w,d] of [[88.93,-92.44,.55,.44],[92.99,-91.73,.79,.43],[96.44,-92.29,.49,.59],[99.49,-93.01,.92,.44],[103.57,-91.86,.68,.47]]){
   const v=[[x-w*.52,z-d*.38],[x+w*.15,z-d*.54],[x+w*.48,z-d*.39],[x+w*.48,z+d*.33],[x+w*.23,z+d*.54],[x-w*.44,z+d*.40]];
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute([0,2,1,0,3,2,0,4,3,0,5,4].flatMap(i=>[v[i][0],deck(v[i][0])+.008,v[i][1]]),3));g.computeVertexNormals();
   add(g,'concrete',0);
   pipe('joint',v.slice(0,4).map(([a,b])=>[a,deck(a)+.012,b]),.010,0);
  }
  const route=Array.from({length:13},(_,i)=>85.98+i*1.72);
  for(const z of [-93.575,-93.531]){
   pipe('black',route.map(x=>[x,deck(x)-.094,z]),.027,0);
  }
  for(const x of A3_RAMP_LIGHTS){
   const y=deck(x);
   box('iron',x,y+.20,-93.488,.173,.182,.097,1);
   box('glass',x,y+.193,-93.432,.121,.055,.020,2);
   for(const a of [-.093,.093])bar('zinc',[x+a,y+.145,-93.419],[x+a,y+.245,-93.419],.012);
   pipe('black',[[x+.032,y-.093,-93.551],[x+.032,y+.094,-93.515],[x+.007,y+.133,-93.499]],.017,0);
  }
 }
 function rack(){
  for(const x of [-.56,.56])for(const z of [-.302,.30]){
   box('iron',x,.031,z,.153,.061,.126,1);
   box('dark',x,.83,z,.070,1.56,.062,1);
  }
  for(const y of [.177,.51,.844,1.18,1.535]){
   box('zinc',0,y,0,1.19,.051,.656,1);
   box('dark',0,y+.024,.314,1.19,.065,.037,1);
  }
  for(let i=0;i<2;i++){
   const x=(i-.5)*.49;
   box('black',x,.654,-.020,.425,.24,.50);
   box('teal',x,.647,.242,.403,.19,.021,1);
   box('cream',x-.115,.654,.256,.112,.077,.007);
   pipe('zinc',[[x+.090,.645,.244],[x+.090,.645,.294],[x+.184,.645,.294],[x+.184,.645,.244]],.012);
   for(const a of [-.078,.068]){
    bar('oxide',[x+a,.769,-.11],[x+a,.812,-.11],.026);
    pipe('black',[[x+a,.807,-.11],[x+a,.820,-.241],[x+a,.851,-.30],[.55,.864,-.32]],.015,0);
   }
  }
  for(const [y,c] of [[.980,'iron'],[1.296,'teal']]){
   box(c,0,y,0,1.075,.227,.486,1);
   box('dark',0,y,.248,1.032,.176,.027,1);
   for(let i=0;i<5;i++)box('zinc',-.286+i*.096,y-.039,.264,.063,.017,.007,1);
   box('status',.316,y+.024,.267,.119,.037,.016,2);
   for(const x of [ .402,.453 ])box('glass',x,y+.024,.271,.016,.018,.009,2);
  }
  pipe('black',[[.551,1.254,-.302],[.56,.910,-.318],[.515,.35,-.327],[.477,.100,-.351]],.022,0);
 }
 function relay(){
  for(const x of [-.40,.40])for(const z of [-.30,.30])box('iron',x,.065,z,.139,.111,.117,1);
  box('teal',0,.478,-.017,.956,.810,.678,1);
  box('iron',0,.901,-.028,1.058,.096,.748,1);
  box('dark',0,.459,.331,.879,.684,.029,1);
  box('iron',0,.459,.349,.809,.626,.027,1);
  for(const x of [-.391,.391])for(const y of [.239,.647])box('zinc',x,y,.367,.043,.071,.034,1);
  for(let i=0;i<6;i++)box('black',-.21+i*.085,.631,.367,.048,.045,.009);
  for(const x of [-.260,-.208])box('status',x,.532,.372,.036,.034,.014,2);
  pipe('zinc',[[.296,.290,.365],[.296,.290,.407],[.296,.476,.407],[.296,.476,.365]],.016);
 }
 function exteriorCable(){
  for(const dz of [-.035,.035]){
   pipe(dz>0?'oxide':'black',[[121.74,4.87,-94.62+dz],[122.11,4.88,-94.43+dz],[122.88,4.87,-94.35+dz],[123.70,4.87,-94.27+dz],[123.83,5.08,-94.11+dz]],.020,dz>0?1:0);
  }
  for(const [x,z] of [[122.06,-94.47],[122.63,-94.37],[123.29,-94.31]])box('iron',x,4.832,z,.192,.049,.186,1);
 }
 function cabinFacade(){
  // Wall-mounted exterior air intake and feedthroughs. The doorway at
  // x=114.26–116.96 and the painted marking on the left stay unobstructed.
  const x=118.82;
  box('concrete',x,6.42,-95.125,2.77,1.27,.14);
  box('iron',x,6.41,-95.023,2.63,1.14,.11,1);
  box('black',x,6.43,-94.962,2.36,.88,.046);
  for(const a of [-1.24,1.24]){
   box('zinc',x+a,6.425,-94.945,.08,.966,.095,1);
   for(const y of [6.018,6.826])bar('iron',[x+a,y,-94.90],[x+a,y,-94.881],.020);
  }
  for(const a of [-.566,.566]){
   for(let i=0;i<6;i++){
    const y=6.044+i*.149;
    bar('iron',[x+a-.54,y+.026,-94.966],[x+a+.54,y+.026,-94.966],.024);
    box('teal',x+a,y,-94.917,1.082,.041,.087,1);
   }
  }
  box('zinc',x,6.955,-94.945,2.71,.067,.25,1);
  box('dark',x,6.918,-94.811,2.70,.037,.039,1);
  box('teal',x,5.60,-95.092,2.52,.072,.118,1);
  for(const a of [-1.18,1.14]){
   const u=x+a;
   pipe('iron',[[u,5.61,-95.06],[u,5.25,-94.98],[u+.18,5.13,-95.02],[u+.42,5.13,-95.044]],.029);
   for(const y of [5.24,5.46])box('zinc',u,y,-95.067,.096,.035,.15,1);
  }
  // Existing portal header sits below a folded weather drip with two ties.
  box('iron',115.61,7.53,-94.942,2.99,.081,.235,1);
  box('zinc',115.61,7.548,-94.803,3.04,.031,.067,1);
  for(const u of [114.33,116.86])bar('iron',[u,7.45,-95.107],[u,7.527,-94.842],.022);
 }
 function mount(name,x,y,z,create){
  sets=[[],[],[]];create();
  const g=new T.Group();g.name=name;g.position.set(x,y,z);root.add(g);
  for(let k=0;k<sets.length;k++){
   const list=sets[k];if(!list.length)continue;
   const geom=merge(list.map(([q])=>q)),rgb=new Float32Array(geom.attributes.position.count*3);let i=0;
   for(const [q,d] of list){rgb.set(d,i);i+=d.length;q.dispose();}
   geom.setAttribute('color',new T.BufferAttribute(rgb,3));
   const part=new T.Mesh(geom,mats[k]);part.castShadow=k===1&&name!=='Montée / balisage de rive';part.receiveShadow=true;g.add(part);
  }
 }
 mount('Montée / balisage de rive',0,0,0,floorWork);
 for(const s of A3_FITOUT)mount(s.id,s.x,4.801,s.z,s.id==='secours'?rack:relay);
 mount('Départ des câbles fixé à la dalle',0,0,0,exteriorCable);
 mount('Prise d’air et larmier de la cabine A3',0,0,0,cabinFacade);
 return root;
}
