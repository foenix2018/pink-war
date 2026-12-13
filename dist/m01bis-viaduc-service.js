import {limb,merge} from './geo.js';
import {VIADUC_SERVICE,VIADUC_GALLERY} from './m01bis-viaduc-service-plan.js';

const palette={
 graphite:0x333735, black:0x262727, iron:0x515759, zinc:0x838981, rust:0x715849,
 painted:0x6a5654, turquoise:0x536d6a, cream:0xae9e87, darkglass:0x243b3a,
 glass:0xcfbb97, copper:0x805b49, hazard:0xb78950
};

export function attachViaductService(T,parent,{low=false}={}){
 const root=new T.Group();root.name='Viaduc 07 / maintenance des tabliers';parent.add(root);
 const materials=[
  new T.MeshStandardMaterial({roughness:.88,vertexColors:true}),
  new T.MeshStandardMaterial({roughness:.53,metalness:.41,vertexColors:true}),
  new T.MeshStandardMaterial({roughness:.48,emissive:0xf4c990,emissiveIntensity:.23,vertexColors:true})
 ];
 let seed=70837,groups;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function add(geo,c,k){
  if(geo.index){const a=geo.toNonIndexed();geo.dispose();geo=a;}
  const cp=new T.Color(palette[c]).multiplyScalar(.89+rng()*.16),a=geo.attributes.position,d=new Float32Array(a.count*3);
  for(let i=0;i<a.count;i++){const m=.94+.059*Math.sin(i*.68)**2;d.set([cp.r*m,cp.g*m,cp.b*m],i*3);}
  groups[k].push([geo,d]);
 }
 function box(c,x,y,z,w,h,d,k=0,a=0){
  const g=new T.BoxGeometry(w,h,d);if(a)g.rotateY(a);add(g.translate(x,y,z),c,k);
 }
 const bar=(c,a,b,r=.014,k=1)=>add(limb(a,b,r,r,low?6:9),c,k);
 const pipe=(c,pts,r=.014,k=1)=>pts.slice(1).forEach((q,i)=>bar(c,pts[i],q,r,k));
 function station(){
  for(const z of [-.47,.45])for(const x of [-.86,.86]){
   box('iron',x,.031,z,.215,.062,.16,1);
   box('graphite',x,1.04,z,.064,2.01,.064,1);
  }
  box('iron',0,2.094,-.01,2.02,.068,1.16,1);
  for(const x of [-.82,.82])pipe('zinc',[[x,1.80,.42],[x,2.065,.42],[x,2.11,-.36]],.019);
  box('graphite',0,1.17,-.41,1.81,1.72,.085,1);
  for(const x of [-.52,.40]){
   box('turquoise',x,1.169,-.288,.74,1.39,.245,1);
   box('iron',x,1.17,-.158,.694,1.318,.032,1);
   for(const y of [.660,.819,1.590,1.666])
    box('graphite',x,y,-.138,.46,.040,.021,1);
   pipe('zinc',[[x+.23,1.02,-.144],[x+.23,1.02,-.092],[x+.23,1.255,-.092],[x+.23,1.255,-.144]],.013);
  }
  box('darkglass',-.525,1.363,-.137,.34,.15,.014);
  for(const x of [-.64,-.568,-.494,-.423])box('glass',x,1.34,-.126,.035,.021,.010,2);
  pipe('black',[[.52,.52,-.30],[.52,.288,-.27],[.58,.11,-.12],[.72,.084,-.12],[.93,.062,-.35]],.025,0);
  pipe('copper',[[-.49,.55,-.25],[-.50,.24,-.26],[-.47,.07,-.19],[-.34,.036,-.16]],.021,1);
  box('black',.1,1.987,.23,.88,.082,.141,1);
  box('glass',.1,1.936,.23,.77,.033,.100,2);
  for(const z of [-.37,.38])box('zinc',0,.122,z,1.75,.068,.056,1);
 }
 function ladder(){
  const z=-.08;
  for(const x of [-.25,.25]){
   box('iron',x,.035,z,.123,.050,.16,1);
   bar('zinc',[x,.052,z],[x,2.33,z+.047],.027);
  }
  for(let y=.26;y<2.22;y+=.266){
   const b=z+.047*y/2.33;bar('iron',[-.25,y,b],[.25,y,b],.025);
  }
  for(const x of [-.28,.28])pipe('hazard',[[x,2.02,z],[x,2.39,z+.05],[x+.05,2.63,z+.099]],.024);
 }
 function gallery(){
  const span=1.84;
  for(const x of [-.41,.41]){
   box('iron',x,-.12,.06,.10,.245,.79,1);
   pipe('zinc',[[x,-.01,-.415],[x,-.13,-.34],[x,-.79,.335],[x,-.79,.46]],.043);
   box('iron',x,-.74,.46,.173,.27,.170,1);
  }
  box('graphite',0,0,.03,span,.081,.955,1);
  for(let i=0;i<(low?12:19);i++)box('zinc',-span*.44+.088*i,.051,.035,.045,.026,.833,1);
  for(const z of [-.452,.514])box('iron',0,.088,z,span,.106,.067,1);
  for(const x of [-.865,.865])for(const z of [-.44,.453])bar('iron',[x,.093,z],[x,1.02,z],.026);
  for(const x of [.21,.81])bar('iron',[x,.077,-.44],[x,1.01,-.44],.026);
  for(const [color,y,r] of [['hazard',1.02,.027],['iron',.54,.022]]){
   pipe(color,[[.21,y,-.44],[-.865,y,-.44],[-.865,y,.453],[.865,y,.453],[.865,y,-.44],[.81,y,-.44]],r);
  }
  pipe('iron',[[.25,.04,-.43],[.25,.05,-.65],[.78,.05,-.65],[.78,.04,-.43]],.024);
  box('painted',.53,.61,.486,.50,.92,.07,1);
  box('zinc',.52,.62,.44,.13,.06,.055,1);
  for(const x of [-.72,.69])box('hazard',x,.099,-.492,.219,.055,.022);
 }
 function tools(){
  for(const x of [-.67,.67])for(const z of [-.36,.35]){
   box('graphite',x,.07,z,.149,.12,.17,1);
   box('iron',x,.50,z,.073,.90,.075,1);
  }
  box('iron',0,.96,0,1.58,.106,.87,1);
  box('graphite',0,.234,-.025,1.54,.065,.75,1);
  box('painted',-.43,1.07,-.13,.495,.116,.391);
  pipe('zinc',[[-.55,1.13,-.07],[-.55,1.183,-.07],[-.31,1.183,-.07],[-.31,1.13,-.07]],.014);
  box('cream',.24,1.025,.16,.28,.014,.235,0,.11);
  for(let i=0;i<5;i++)box('graphite',.228,1.033,.095+i*.031,.204,.004,.013,0,.11);
  for(const x of [.41,.55])bar('zinc',[x,1.027,-.287],[x+.075,1.038,-.079],.017);
  for(const z of [-.213,.103]){
   bar('iron',[-.282,.290,z],[-.282,.492,z],.081);
   bar('copper',[-.282,.327,z],[-.282,.454,z],.064,0);
  }
  box('turquoise',.405,.384,.11,.44,.238,.36);
 }
 function mount(name,x,y,z,create){
  groups=[[],[],[]];create();
  const node=new T.Group();node.name=name;node.position.set(x,y,z);root.add(node);
  groups.forEach((list,k)=>{
   if(!list.length)return;
   const geom=merge(list.map(([g])=>g)),rgb=new Float32Array(geom.attributes.position.count*3);let i=0;
   for(const [g,c] of list){rgb.set(c,i);i+=c.length;g.dispose();}
   geom.setAttribute('color',new T.BufferAttribute(rgb,3));
   const part=new T.Mesh(geom,materials[k]);part.castShadow=k!==2;part.receiveShadow=true;node.add(part);
  });
 }
 for(const s of VIADUC_SERVICE)mount(s.id,s.x,s.id==='atelier'?.091:.014,s.z,s.id==='poste'?station:s.id==='atelier'?tools:ladder);
 mount('Coursive d’inspection',VIADUC_GALLERY.x,VIADUC_GALLERY.y,VIADUC_GALLERY.z,gallery);
 const lamp=new T.PointLight(0xffdba8,12,5.2,2);
 lamp.position.set(63.10,1.88,-94.92);root.add(lamp);
 return root;
}
