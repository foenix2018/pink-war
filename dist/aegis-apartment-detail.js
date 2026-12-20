import {bathSleepZone} from './aegis-bath-tile.js';
import {finishMaterial} from './aegis-material-finishes.js';
import {bevelBox,merge} from './geo.js';
import {GHJU_HEAD_WALL_FACE} from './aegis-apartment-v3.js?v=carrelage-1';
import {domesticLine} from './aegis-domestic-lines.js';
// Existing apartment retained. Details are mounted above the physical wall
// colliders and on the safe sides of their surfaces, not in the walking aisle.
export const APARTMENT_DETAIL_REV=3;
export const GHJU_BEDROOM_MOUNTS=Object.freeze({
 center:-6.38,face:GHJU_HEAD_WALL_FACE,
 lightY:2.08,panelY:1.55,
 radioX:-5.40,radioY:1.10
});
export const APARTMENT_FIXTURES=Object.freeze([
 {id:'ghju-reading',room:'dortoir',x:-9.0,y:2.18,z:-5.11,yaw:Math.PI,accent:'Néon rose'},
 {id:'lylu-reading',room:'dortoir',x:-6.45,y:2.18,z:-5.11,yaw:Math.PI,accent:'Néon bleu'},
 {id:'living-west',room:'salon',x:-2.84,y:2.25,z:.95,yaw:Math.PI/2,accent:'Néon rose'},
 {id:'living-east',room:'salon',x:2.84,y:2.25,z:.95,yaw:-Math.PI/2,accent:'Néon bleu'},
 {id:'bath-utility',room:'bain',x:4.66,y:2.28,z:-9.20,yaw:Math.PI/2,accent:'Néon blanc'}
]);
export function createApartmentDetail(T,materials,{low=false,finishes,apartmentV3=false}={}){
 const fixtures=apartmentV3?APARTMENT_FIXTURES.map((f,i)=>i===0?{...f,x:GHJU_BEDROOM_MOUNTS.center,y:GHJU_BEDROOM_MOUNTS.lightY,z:GHJU_BEDROOM_MOUNTS.face,yaw:0}:i===1?{...f,x:-5.86,z:-3.32,yaw:0}:i===4?{...f,x:-9.16,y:2.08,z:-10.187,yaw:0}:i===2?{...f,x:-4.44,z:-1.55}:{...f,x:4.44,z:-1.95}):APARTMENT_FIXTURES;
 if(apartmentV3)fixtures.push({...fixtures[4],id:'bath-utility-lylu',z:-2.287});
 const root=new T.Group();root.name='AEGIS / appartement · éclairage, textile et installations domestiques';
 const steel=materials.get('Métal brossé'),body=materials.get('Acier patiné'),dark=materials.get('Cadres anthracite'),rubber=materials.get('Cuir et joints');
 const pink=materials.get('Tissu rose'),blue=materials.get('Tissu bleu'),neutral=materials.get('Tissu neutre'),paper=materials.get('Papier ivoire');
 const geometries=[],groups=new Map(),tmp=new T.Object3D(),runs=new Map();
 const warmSignal=new T.MeshStandardMaterial({name:'AEGIS domestique / veille ambre',color:0xb77843,emissive:0xcf893b,emissiveIntensity:.42,roughness:.43});
 const panelBlue=new T.MeshStandardMaterial({name:'AEGIS domestique / afficheur de service',color:0x5ca7ac,emissive:0x66b2b2,emissiveIntensity:.41,roughness:.67});
 const enamel=new T.MeshStandardMaterial({name:'AEGIS domestique / émail usé',color:0xb9a98c,roughness:.78,metalness:.18});
 const walnut=new T.MeshStandardMaterial({name:'AEGIS domestique / noyer huilé',color:0x5e3d30,roughness:.86,metalness:.045});
 if(finishes){walnut.color.setHex(0xb99c83);finishMaterial(walnut,finishes,'walnut');finishMaterial(enamel,finishes,'enamel');}
 const inactive=new T.MeshStandardMaterial({name:'AEGIS domestique / diffuseur éteint',color:0x606468,roughness:.48});
 const materialsOwned=[warmSignal,panelBlue,enamel,walnut,inactive];
 const devices=new T.Group();devices.name='AEGIS / machines domestiques montées';root.add(devices);
 let leadCount=0;
 const box=bevelBox(1,1,1,.045,1),cylinder=new T.CylinderGeometry(1,1,1,low?8:12),torus=new T.TorusGeometry(1,.14,low?4:6,low?12:20);
 geometries.push(box,cylinder,torus);
 function put(g,m,origin,x,y,z,w,h,d,rx=0,rz=0){
  if(!m)return;
  const yaw=origin.yaw||0,c=Math.cos(yaw),s=Math.sin(yaw);
  tmp.position.set(origin.x+c*x+s*z,origin.y+y,origin.z-s*x+c*z);
  tmp.rotation.set(rx,yaw,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix();
  const key=g.id+'/'+m.id;if(!groups.has(key))groups.set(key,{g,m,matrices:[]});
  groups.get(key).matrices.push(tmp.matrix.clone());
 }
 const B=(m,o,x,y,z,w,h,d)=>put(box,m,o,x,y,z,w,h,d);
 const C=(m,o,x,y,z,r,h,rx=0,rz=0)=>put(cylinder,m,o,x,y,z,r,h,r,rx,rz);
 const R=(m,o,x,y,z,r,w)=>put(torus,m,o,x,y,z,r,r,w);
 const world=(o,[x,y,z])=>[o.x+Math.cos(o.yaw)*x+Math.sin(o.yaw)*z,o.y+y,o.z-Math.sin(o.yaw)*x+Math.cos(o.yaw)*z];
 function addRun(m,o,path,r,bellows=0){
  const g=domesticLine(T,path.map(p=>world(o,p)),r,{low,bellows});
  if(!runs.has(m))runs.set(m,[]);runs.get(m).push(g);leadCount++;
 }
 function clip(o,x,y,z){
  B(steel,o,x,y,z,.064,.043,.041);
  B(dark,o,x,y,z+.022,.041,.016,.027);
 }
 function vents(o,x,y,z,n,pitch,width){
  for(let i=0;i<n;i++){
   const h=y+(i-(n-1)/2)*pitch;
   B(dark,o,x,h,z,width,.014,.021);
   B(steel,o,x,h+.011,z+.011,width-.029,.009,.019);
  }
 }
 for(const f of fixtures){
  const light=f.id.endsWith('-reading')?inactive:materials.get(f.accent);
  B(dark,f,0,0,.033,.78,.26,.066);
  B(steel,f,0,.04,.075,.72,.15,.058);
  B(body,f,0,.095,.135,.78,.055,.18);
  B(light,f,0,-.013,.126,.60,.028,.052);
  for(const x of [-.30,.30]){
   C(steel,f,x,.04,.111,.018,.018,Math.PI/2);
   B(rubber,f,x,-.045,.11,.075,.04,.066);
  }
  // A continuous cable exits the fixture through a ferrule, then follows
  // the wall through three clips into the physical switch.
  B(steel,f,.325,-.086,.072,.062,.047,.060);
  addRun(rubber,f,[[.325,-.089,.091],[.345,-.15,.077],[.373,-.22,.056],[.373,-.30,.052],[.373,-.37,.056]],.0105);
  for(const yy of [-.22,-.30])clip(f,.373,yy,.031);
  B(body,f,.373,-.44,.038,.115,.14,.077);
  B(light,f,.373,-.43,.082,.041,.015,.007);
 }
 // Name-specific personal textile panels on the shared bedroom's solid wall.
 for(const [x,cloth] of [[-9.0,pink],[-6.45,blue]]){
  const o=apartmentV3?(x<-8?
   {x:GHJU_BEDROOM_MOUNTS.center,y:GHJU_BEDROOM_MOUNTS.panelY,z:GHJU_BEDROOM_MOUNTS.face,yaw:0}:
   {x:-5.86,y:1.55,z:-3.32,yaw:0}):{x,y:1.55,z:-5.10,yaw:Math.PI};
  B(dark,o,0,0,.025,.84,.59,.055);
  B(cloth,o,0,0,.062,.76,.51,.035);
  B(steel,o,0,.29,.075,.89,.035,.065);
  for(let i=0;i<5;i++)B(neutral,o,(i-2)*.13,-.11,.085,.075,.016,.009);
  for(const x of [-.34,.34])C(steel,o,x,.25,.106,.017,.022,Math.PI/2);
 }
 // Bathroom towel rail and separate mounting plates on the solid partition.
 const bath={x:apartmentV3?-10.62:4.66,y:1.37,z:apartmentV3?-8.42:-8.35,yaw:Math.PI/2};
 for(const x of [-.25,.25]){B(body,bath,x,0,.035,.13,.13,.07);B(steel,bath,x,0,.11,.045,.045,.17);}
 C(steel,bath,0,0,.20,.027,.59,0,Math.PI/2);
 B(neutral,bath,-.035,-.19,.22,.33,.41,.035);
 for(const x of [-.16,.09])B(blue,bath,x,-.34,.245,.018,.09,.013);
 // A bedside wall-mounted twin outlet for each occupant; no floor prop.
 for(const x of [-9,-6.45]){
  const o=apartmentV3?(x<-8?
   {x:-5.24,y:.73,z:GHJU_BEDROOM_MOUNTS.face,yaw:0}:
   {x:-5.86,y:.81,z:-3.32,yaw:0}):{x,y:.81,z:-5.10,yaw:Math.PI};
  B(dark,o,0,0,.028,.24,.14,.055);
  for(const q of [-1,1]){
   C(steel,o,q*.059,0,.064,.037,.018,Math.PI/2);
   for(const dx of [-.012,.012])C(rubber,o,q*.059+dx,0,.076,.006,.008,Math.PI/2);
  }
 }
 // Quiet field-repaired air recycler on the salon face of the east wall.
 // No movement collider changes: the casing remains behind the couch front.
 const air={x:apartmentV3?4.44:2.850,y:1.55,z:apartmentV3?-3.24:-1.64,yaw:-Math.PI/2};
 B(steel,air,0,0,.029,1.10,.66,.073);
 B(dark,air,0,.027,.093,1.02,.573,.118);
 B(enamel,air,0,.039,.159,.964,.527,.072);
 B(dark,air,-.224,.035,.205,.48,.443,.026);
 C(dark,air,-.229,.042,.229,.203,.027,Math.PI/2);
 R(steel,air,-.229,.042,.252,.214,.075);
 R(rubber,air,-.229,.042,.257,.185,.054);
 for(let i=0;i<(low?7:10);i++){
  const yy=(i-(low?3:4.5))*(low?.051:.034),span=Math.sqrt(Math.max(.001,.175**2-yy**2))*2;
  B(enamel,air,-.229,.042+yy,.271,span,.011,.036);
 }
 B(walnut,air,.257,.046,.202,.365,.442,.040);
 B(dark,air,.241,.131,.230,.257,.114,.019);
 B(panelBlue,air,.235,.133,.244,.190,.073,.014);
 for(let i=0;i<5;i++)B(warmSignal,air,.17+i*.028,.124+(i%3)*.008,.253,.016,.014+(i%3)*.013,.003);
 C(steel,air,.26,-.036,.245,.047,.047,Math.PI/2);
 C(dark,air,.26,-.036,.272,.035,.012,Math.PI/2);
 B(enamel,air,.261,-.027,.279,.010,.025,.006);
 vents(air,.256,-.143,.224,3,.026,.267);
 for(const xx of [-.465,.465])for(const yy of [-.213,.257])C(steel,air,xx,yy,.214,.015,.019,Math.PI/2);
 // An insulated, ribbed duct runs into the same wall through a flanged collar.
 B(body,air,-.52,.185,.062,.13,.17,.10);
 B(steel,air,-.54,-.267,.102,.164,.147,.10);
 C(dark,air,-.54,-.267,.164,.057,.049,Math.PI/2);
 addRun(rubber,air,[[-.466,.190,.116],[-.60,.184,.128],[-.69,.105,.140],[-.692,-.136,.168],
  [-.636,-.248,.180],[-.54,-.267,.171]],.038,.052);
 // Low-voltage cable tracked and clipped back to the apartment junction.
 B(dark,air,.58,-.365,.04,.173,.166,.081);
 B(enamel,air,.58,-.366,.087,.124,.123,.036);
 C(steel,air,.544,-.367,.108,.023,.036,Math.PI/2);
 B(steel,air,.399,-.238,.151,.082,.072,.064);
 addRun(rubber,air,[[.401,-.24,.159],[.419,-.319,.120],[.455,-.398,.076],[.498,-.435,.065],[.542,-.39,.102]],.012);
 clip(air,.483,-.421,.044);
 // Personal intercom / audio receiver on the bedroom's solid head wall.
 // Wood cheeks, speaker ribs and jack cable rather than a flat dark square.
 const radio=apartmentV3?{x:GHJU_BEDROOM_MOUNTS.radioX,y:GHJU_BEDROOM_MOUNTS.radioY,z:GHJU_BEDROOM_MOUNTS.face,yaw:0}:{x:-7.68,y:1.29,z:-5.108,yaw:Math.PI};
 B(steel,radio,0,0,.045,.69,.32,.073);
 B(dark,radio,0,0,.113,.629,.273,.113);
 for(const q of [-1,1])B(walnut,radio,q*.281,0,.172,.051,.23,.055);
 B(enamel,radio,0,.006,.165,.503,.21,.043);
 B(dark,radio,-.075,.050,.197,.297,.074,.023);
 B(panelBlue,radio,-.071,.055,.210,.268,.044,.014);
 for(let i=0;i<7;i++)B(enamel,radio,-.182+i*.037,.047+(i%2)*.007,.218,.019,.009,.004);
 vents(radio,-.072,-.037,.193,3,.025,.280);
 C(steel,radio,.17,.041,.208,.051,.067,Math.PI/2);
 C(dark,radio,.17,.041,.249,.040,.016,Math.PI/2);
 B(enamel,radio,.173,.057,.259,.006,.025,.006);
 C(warmSignal,radio,.161,-.068,.211,.017,.025,Math.PI/2);
 B(dark,radio,.485,-.171,.037,.110,.128,.077);
 C(steel,radio,.485,-.174,.088,.024,.036,Math.PI/2);
 addRun(rubber,radio,[[.226,-.093,.165],[.234,-.204,.127],[.279,-.273,.078],[.414,-.274,.053],[.482,-.218,.069],[.484,-.175,.107]],.011);
 clip(radio,.393,-.271,.035);
 let cableTriangles=0;
 for(const [m,source] of runs){
  const g=merge(source);source.forEach(q=>q.dispose());geometries.push(g);cableTriangles+=g.attributes.position.count/3;
  const mesh=new T.Mesh(g,m);mesh.name='AEGIS / gaines et faisceaux continus';devices.add(mesh);
 }
 let count=0;for(const {g,m,matrices} of groups.values()){
  const mesh=new T.InstancedMesh(g,m,matrices.length);mesh.name='AEGIS / détail domestique';
  matrices.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=!low;root.add(mesh);count+=matrices.length;
 }
 // One movable light budget rather than five simultaneous lights on mobile.
 const local=new T.PointLight(0xffccad,0,5.2,2);local.name='AEGIS / éclairage domestique actif';root.add(local);
 const activeFixtures=fixtures.filter(f=>!f.id.endsWith('-reading'));
 let last=null;
 function update(player){
  const p=player?.elevation??-99;
  if(Math.abs(p)>.65||bathSleepZone(player)){local.intensity=0;last=null;return;}
  let f=null,nearest=4.5*4.5;
  for(const candidate of activeFixtures){
   const dx=candidate.x-player.x,dz=candidate.z-player.z,d2=dx*dx+dz*dz;
   if(d2<nearest){f=candidate;nearest=d2;}
  }
  if(!f){local.intensity=0;last=null;return;}
  if(last!==f.id){
   last=f.id;local.position.set(f.x+Math.sin(f.yaw)*.28,f.y-.12,f.z+Math.cos(f.yaw)*.28);
   local.color.setHex(f.accent==='Néon rose'?0xffa6bd:f.accent==='Néon bleu'?0xa9d9ff:0xffe6cc);
  }
  local.intensity=(low?8:14)*Math.max(0,1-Math.sqrt(nearest)/5);
 }
 return {root,update,snapshot:()=>({revision:APARTMENT_DETAIL_REV,fixtures:fixtures.length,instances:count,batches:groups.size+runs.size,domesticMachines:2,leadCount,cableTriangles}),dispose(){root.removeFromParent();for(const mesh of root.children)if(mesh.isInstancedMesh)mesh.dispose();for(const g of geometries)g.dispose();for(const m of materialsOwned)m.dispose();}};
}
