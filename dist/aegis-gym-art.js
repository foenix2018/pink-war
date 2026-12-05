import {bevelBox,limb,merge} from './geo.js';
import {domesticLine} from './aegis-domestic-lines.js';

export const GYM_SERVICE_FURNITURE=Object.freeze([
 {id:'gym-banc-étirements',x:4.96,z:10.34,w:.58,d:1.04,h:.53},
 {id:'gym-rangement-mobilite',x:10.33,z:3.98,w:.55,d:.95,h:1.13}
].map(Object.freeze));

export function installGymFurniture(layout){
 for(const f of GYM_SERVICE_FURNITURE)if(!layout.colliders.some(o=>o.id===f.id)){
  layout.colliders.push({id:f.id,kind:'gym / rangement de service',x:f.x,z:f.z,hx:f.w/2,hz:f.d/2,y:0,height:f.h});
 }
}

export function createGymFinish(T,materials,{low=false}={}){
 const root=new T.Group();root.name='AEGIS / gym · mobilité, rack et rameur';
 const groups=new Map(),parts=[],owned=[];
 const color=(x,r=.75,m=.1)=>{const a=new T.MeshStandardMaterial({color:x,roughness:r,metalness:m});owned.push(a);return a;};
 const steel=materials.get('Métal brossé')||color(0x788087,.55,.49),dark=materials.get('Cadres anthracite')||color(0x293133);
 const rubber=materials.get('Cuir et joints')||color(0x262b2c),pad=color(0x555c61,.88),sage=color(0x477579,.80),orange=color(0xc08b61,.71),wood=color(0x654b3f,.83);
 function put(m,g,x=0,y=0,z=0){
  if(g.index){const h=g.toNonIndexed();g.dispose();g=h;}g.translate(x,y,z);
  if(!groups.has(m))groups.set(m,[]);groups.get(m).push(g);
 }
 function box(m,x,y,z,w,h,d){
  put(m,Math.min(w,h,d)<.071?new T.BoxGeometry(w,h,d):bevelBox(w,h,d,.025,1),x,y,z);
 }
 function round(m,x,y,z,r,h,axis='y',s=low?8:14){
  const g=new T.CylinderGeometry(r,r,h,s);
  if(axis==='x')g.rotateZ(Math.PI/2);if(axis==='z')g.rotateX(Math.PI/2);put(m,g,x,y,z);
 }
 const brace=(m,a,b,r)=>put(m,limb(a,b,r,r,low?5:8));
 // Mat seams are shallow and rectangular, with no generic activation markers.
 for(const x of [5.68])for(const z of [9.58,10.15]){
  box(sage,x,.031,z,.608,.016,.537);
  for(const s of [-1,1])box(pad,x+s*.270,.041,z,.022,.006,.42);
 }
 // Open wall rack over the new mobility bay: tied rolls, visible ends and brackets.
 for(const x of [5.50,6.30]){
  box(steel,x,1.31,3.535,.12,.34,.075);
  brace(steel,[x,1.18,3.56],[x,1.36,3.88],.022);
  round(dark,x,1.36,3.57,.026,.042,'z');
 }
 box(wood,5.90,1.37,3.71,.96,.044,.32);
 for(const [x,r,m] of [[5.62,.078,sage],[5.90,.087,pad],[6.17,.071,orange]]){
  round(m,x,1.398+r,3.71,r,.26,'z');
  round(rubber,x,1.398+r,3.71,r+.006,.032,'z');
  round(dark,x,1.398+r,3.849,r*.34,.009,'z');
 }
 const [bench,cab]=GYM_SERVICE_FURNITURE;
 for(const z of [9.91,10.77]){
  box(rubber,bench.x,.05,z,.49,.079,.095);
  brace(steel,[bench.x-.15,.077,z],[bench.x-.13,.425,z],.024);
  brace(steel,[bench.x+.151,.077,z],[bench.x+.135,.425,z],.024);
 }
 box(wood,bench.x,.451,bench.z,.535,.061,1.012);
 box(pad,bench.x,.507,bench.z,.508,.077,.968);
 for(const z of [9.99,10.69])box(sage,bench.x,.547,z,.433,.007,.036);
 // Adjacent wall hooks have bolted backs, with hanging loops not in the walkway.
 for(const [i,z] of [9.87,10.26,10.65].entries()){
  const m=i%2?sage:orange;
  box(steel,4.718,1.52,z,.078,.147,.179);
  brace(steel,[4.752,1.512,z],[4.863,1.512,z],.028);
  put(m,domesticLine(T,[[4.833,1.503,z-.031],[4.858,1.38,z-.093],[4.863,1.15,z-.085],
   [4.857,1.11,z],[4.858,1.16,z+.084],[4.853,1.37,z+.092],[4.828,1.501,z+.031]],.015,{low}));
 }
 box(dark,cab.x,.525,cab.z,.51,1.01,.92);
 box(steel,cab.x,.234,cab.z,.552,.068,.95);
 for(const z of [3.59,4.36])box(dark,cab.x,.645,z,.544,.38,.082);
 for(const y of [.435,.89])box(wood,cab.x,y,cab.z,.54,.046,.83);
 for(const [i,z] of [3.74,4.07,4.26].entries()){
  const rr=.084+i*.008;
  round(i===0?orange:sage,cab.x-.106,.942+rr,z,rr,.136,'z',low?8:13);
  round(dark,cab.x-.106,.942+rr,z+.073,rr*.60,.018,'z',8);
 }
 // Actual rower foot plates follow the existing frame, with separate strap,
 // heel stops and pulley outlet. The animated seat and handle stay independent.
 for(const s of [-1,1]){
  const z=10.14+s*.162;
  const g=bevelBox(.255,.052,.132,.013,1).rotateZ(.27);
  put(steel,g,7.672,.318,z);
  box(rubber,7.615,.364,z,.151,.025,.113);
  box(sage,7.683,.398,z,.047,.044,.159);
  box(dark,7.557,.366,z,.042,.065,.126);
  for(const step of [0,1,2])box(steel,7.577+step*.031,.377,z+.065,.018,.009,.023);
  round(steel,8.118,.623,10.14+s*.017,.020,.013,'x',8);
  round(orange,8.097,.622,10.14+s*.018,.011,.030,'x',8);
 }
 // Bench hinge / supports and stops stay on the existing rack footprint.
 for(const s of [-1,1]){
  const x=8.75+s*.195;
  brace(steel,[x,.144,5.55],[x,.311,5.91],.026);
  round(steel,x,.323,5.95,.046,.038,'x');
  box(pad,x,.111,5.48,.105,.093,.139);
 }
 box(sage,8.75,.465,6.30,.249,.016,.118);
 let triangles=0;
 for(const [m,list] of groups){
  const g=merge(list);for(const q of list)q.dispose();parts.push(g);triangles+=g.attributes.position.count/3;
  const mesh=new T.Mesh(g,m);mesh.receiveShadow=!low;root.add(mesh);
 }
 return{root,snapshot:()=>({revision:2,triangles,batches:groups.size,footStraps:2,mobilityMats:2,trainingControls:3,mobilityRack:1}),dispose(){root.removeFromParent();parts.forEach(g=>g.dispose());owned.forEach(m=>m.dispose());}};
}
