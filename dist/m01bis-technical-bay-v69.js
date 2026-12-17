import {limb,merge} from './geo.js';
import {indexStationGeometry} from './m01bis-index-static.js';

// Service bay surveyed against the original AEGIS mesh. The red tank and
// both playable controls belong to the unchanged stage script.
export const TECH69=Object.freeze({
 floor:Object.freeze([-12.58,-9.41,-19.52,-14.35]),wall:-12.741,ceiling:3.553,
 features:Object.freeze(['béton granuleux et reprises','tôle anti-dérapante','tôles coupe-feu démontables','cassettes de plafond',
 'ancrages de l’auvent','chemins de câbles','coffret auxiliaire','manifold et cadran','bac de rétention affleurant','réglette d’atelier'])
});
export const seesTech69=(x,z)=>x<-.65&&x> -16&&z< -11.2&&z> -26.3;

export function makeM01TechnicalBayV69(T,{source=null,low=false}={}){
 const group=new T.Group();group.name='Caserne · local technique du groupe';
 const sourceMat=source?.materials??[],bins=[[],[],[],[],[]],materials=[
  new T.MeshStandardMaterial({name:'Reprises béton · local technique',vertexColors:true,roughness:.88,metalness:.035}),
  new T.MeshStandardMaterial({name:'Tôle peinte · local technique',vertexColors:true,roughness:.73,metalness:.21}),
  new T.MeshStandardMaterial({name:'Galvanisé satiné · auvent et objets',vertexColors:true,roughness:.63,metalness:.45}),
  new T.MeshStandardMaterial({name:'Caoutchouc et regards · local technique',vertexColors:true,roughness:.91}),
  new T.MeshStandardMaterial({name:'Réglette câblée · local technique',vertexColors:true,roughness:.54,emissive:0xffe6d3,emissiveIntensity:.68})
 ];
 let seed=69269;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function add(k,c,g,scale=1){
  if(g.index){const raw=g.toNonIndexed();g.dispose();g=raw;}
  const base=new T.Color(c).multiplyScalar(.925+rng()*.13),p=g.attributes.position,uv=g.attributes.uv,
   colors=new Float32Array(p.count*3),u0=rng(),v0=rng();
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),v=.94+.043*Math.cos(x*13.8+z*3.1)+.019*Math.sin(y*17.4+z*.91);
   colors.set([base.r*v,base.g*v,base.b*v],i*3);
   if(uv)uv.setXY(i,u0+uv.getX(i)*scale,v0+uv.getY(i)*scale);
  }
  bins[k].push({g,colors});
 }
 const box=(k,c,x,y,z,w,h,d)=>add(k,c,new T.BoxGeometry(w,h,d).translate(x,y,z),Math.max(.21,Math.max(w,h,d)*.77));
 function face(k,c,x,y,z,u,v,orientation){
  const g=new T.PlaneGeometry(u,v),uv=g.attributes.uv;
  if(orientation===0)g.rotateX(-Math.PI/2);
  if(orientation===1)g.rotateY(Math.PI/2);
  if(orientation===2)g.rotateX(Math.PI/2);
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*u*.8,uv.getY(i)*v*.8);
  add(k,c,g.translate(x,y,z));
 }
 function line(c,points,r,n=10){
  for(let i=1;i<points.length;i++)add(2,c,limb(points[i-1],points[i],r,r,low?6:n));
 }
 function strut(c,a,b,w,d){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u);
  const g=new T.BoxGeometry(w,dir.length(),d).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()));
  const p=u.lerp(v,.5);add(2,c,g.translate(p.x,p.y,p.z));
 }
 const zinc=0xb3c0c5,steel=0x8a98a0,dark=0x515e68,seal=0x373f44,warm=0x9c895e,panel=0xa7b3b9,ochre=0xaf8663;
 // 1. Concrete slab repairs with irregular cuts, grout below the slab.
 const zcuts=[-19.51,-18.48,-17.30,-16.76,-15.53,-14.36];
 for(let i=0;i<zcuts.length-1;i++){
  const a=zcuts[i],b=zcuts[i+1],cut=i%3===0?-10.72:i%3===1?-11.39:-10.98;
  for(const [x0,x1] of [[-12.57,cut-.008],[cut+.008,-9.42]])
   face(0,[0xd8dfe3,0xdae2e4,0xc0c9cc,0xe2e7e8,0xcbd1d7][(i+(x0<-12?0:2))%5],(x0+x1)/2,.014,(a+b)/2,x1-x0,b-a-.015,0);
  box(3,seal,cut,.009,(a+b)/2,.016,.005,b-a-.004);
  if(i)box(3,seal,-10.995,.008,a,3.151,.005,.018);
 }
 // 2. Slip-resistant entrance plate, never a step in the circulation.
 for(const z of [-14.36,-19.51]){
  box(2,steel,-11.52,.017,z,2.067,.013,.124);
  for(let k=0;k<19;k++)box(2,k%3?dark:zinc,-12.43+k*.096,.024,z+((k%2)?-.029:.029),.043,.004,.014);
 }
 // 3. Replaceable, scuffed fireproof wall panels. Leave the structural
 // uprights and the original vertical feed pipes exposed and intact.
 for(const [a,b] of [[-18.42,-17.66],[-17.31,-16.5],[-16.48,-15.55],[-14.64,-13.93]]){
  const z=(a+b)/2;
  face(1,panel,-12.716,1.96,z,b-a,2.80,1);
  face(1,dark,-12.71,.32,z,b-a,.31,1);
  box(2,steel,-12.693,3.354,z,.037,.045,b-a-.016);
  for(const p of [a+.051,b-.051])for(const y of [.61,2.59,3.28])
   line(zinc,[[-12.714,y,p],[-12.684,y,p]],.011,8);
 }
 // 4 & 5. Compact technical canopy, fixed to the wall with cantilever
 // triangulation and tie backs. No posts in walking space; no fake low roof.
 const end=-9.85,wall=-12.16;
 for(let i=0;i<5;i++){
  const z=-17.73+i*.706;
  for(const [a,b] of [[wall,-11.065],[-11.04,end]])
   face(2,i%3===0?0xcad3d7:0xb6c1ca,(a+b)/2,TECH69.ceiling,z,b-a,.686,2);
  box(2,dark,(wall+end)/2,3.557,z-.356,end-wall,.125,.043);
 }
 for(const x of [wall,-11.053,end]){
  box(2,dark,x,3.557,-16.31,.102,.164,3.55);
  box(2,steel,x,3.471,-16.31,.156,.036,3.51);
 }
 for(const z of [-18.043,-16.88,-15.48,-14.58]){
  box(2,steel,-12.685,3.62,z,.082,.55,.215);
  strut(steel,[-12.628,3.81,z],[-11.77,3.55,z],.081,.067);
  strut(dark,[-12.628,3.42,z],[-10.15,3.56,z],.090,.090);
  for(const y of [3.42,3.82])line(zinc,[[-12.645,y,z-.067],[-12.598,y,z-.067]],.012);
 }
 // 6. Cable basket on the front rail with every other clamp omitted on small screens.
 for(const x of [-10.12,-10.325])box(2,steel,x,3.392,-16.22,.041,.093,3.32);
 for(let i=0;i<(low?13:19);i++)box(2,steel,-10.222,3.353,-17.80+i*3.17/(low?12:18),.239,.028,.044);
 line(dark,[[-10.20,3.389,-17.86],[-10.20,3.389,-14.61],[-10.33,3.34,-14.50],[-12.16,3.34,-14.50],[-12.59,3.15,-14.50]],.029);
 // 7. Wall-mounted auxiliary isolator, with distinct moulded lid and latch.
 box(2,steel,-12.54,2.37,-14.15,.269,.53,.63);
 box(3,seal,-12.391,2.37,-14.15,.030,.483,.581);
 box(1,panel,-12.365,2.37,-14.15,.035,.444,.539);
 for(const y of [2.209,2.532])box(2,zinc,-12.311,y,-14.374,.086,.061,.062);
 line(zinc,[[-12.344,2.305,-13.979],[-12.290,2.34,-13.979],[-12.290,2.431,-13.979],[-12.344,2.45,-13.979]],.014);
 line(steel,[[-12.54,2.65,-14.15],[-12.54,2.98,-14.15],[-12.56,3.14,-14.26],[-12.59,3.15,-14.50]],.0225);
 // 8. Separate high-level manifold with brackets, valves and a pressure
 // dial under glass-coloured metal, deliberately not an interactive control.
 for(const [y,c] of [[2.98,zinc],[2.811,ochre]]){
  line(c,[[-12.602,y,-17.99],[-12.602,y,-16.30],[-12.602,y-.059,-16.189],[-12.602,y-.35,-16.189]],.027);
  for(const z of [-17.79,-17.12,-16.53]){
   box(2,dark,-12.646,y,z,.117,.148,.060);
   line(steel,[[-12.60,y,z-.021],[-12.60,y,z+.021]],.041,12);
  }
 }
 for(const z of [-17.65,-17.27]){
  line(steel,[[-12.603,2.811,z],[-12.46,2.811,z]],.039);
  line(0x9f7472,[[-12.46,2.777,z-.083],[-12.46,2.838,z+.081]],.020);
 }
 line(zinc,[[-12.60,2.99,-17.56],[-12.60,3.20,-17.56],[-12.451,3.20,-17.56]],.018);
 line(steel,[[-12.475,3.20,-17.56],[-12.405,3.20,-17.56]],.092,16);
 line(0xc9d2cd,[[-12.402,3.20,-17.56],[-12.395,3.20,-17.56]],.072,16);
 line(0x46525b,[[-12.391,3.187,-17.571],[-12.391,3.240,-17.543]],.006,8);
 // 9. Low-profile grate to the side of the unchanged tank and gates.
 box(3,seal,-12.329,.020,-18.91,.236,.014,.85);
 for(let n=0;n<14;n++)box(2,steel,-12.33,.028,-19.269+n*.055,.212,.009,.022);
 // 10. Caged task light with bracket, visible feed and a single local glow.
 box(2,steel,-10.81,3.374,-16.52,.145,.149,1.064);
 box(4,0xffe2c6,-10.81,3.287,-16.52,.108,.031,.89);
 for(let i=0;i<5;i++)box(2,steel,-10.81,3.257,-16.88+i*.179,.145,.032,.022);
 line(dark,[[-10.81,3.39,-16.05],[-10.81,3.41,-15.96],[-10.21,3.40,-15.96]],.017);
 const fill=new T.PointLight(0xffe9d4,28,5.7,2);fill.position.set(-10.82,3.13,-16.52);
 const packing=[];
 for(const [i,parts] of bins.entries()){
  if(!parts.length)continue;
  const g=merge(parts.map(({g})=>g)),colors=new Float32Array(g.attributes.position.count*3);
  let p=0;for(const e of parts){colors.set(e.colors,p);p+=e.colors.length;e.g.dispose();}
  g.setAttribute('color',new T.BufferAttribute(colors,3));packing.push(indexStationGeometry(T,g));g.computeBoundingSphere();
  const mesh=new T.Mesh(g,materials[i]);mesh.castShadow=false;mesh.receiveShadow=i<3;group.add(mesh);
 }
 group.add(fill);
 let maps=false;
 const ready=source?.ready?.then(ok=>{
  for(let i=0;i<3;i++){
   if(!sourceMat[i])continue;
   materials[i].map=sourceMat[i].map;materials[i].normalMap=sourceMat[i].normalMap;
   materials[i].normalScale.setScalar(i===0?.81:i===1?.59:.66);materials[i].needsUpdate=true;
  }
  return maps=!!ok&&materials.slice(0,3).every(m=>m.map&&m.normalMap);
 })??Promise.resolve(false);
 function update(x,z,powered){
  group.visible=seesTech69(x,z);fill.visible=group.visible&&x<-5.0&&z>-21.8&&z<-13.7;
  fill.intensity=powered?28:15;
 }
 return {root:group,ready,update,stats:()=>({maps,draws:group.children.filter(x=>x.isMesh).length,visible:group.visible,packing})};
}
