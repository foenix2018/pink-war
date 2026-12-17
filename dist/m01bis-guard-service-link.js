import {limb,merge} from './geo.js';

// Metre-space measurements from the released Blender scene (AEGIS 07).
// Keep the low concrete beams and both thresholds: no mesh spans an opening.
export const GUARD_LINK=Object.freeze({
 floor:Object.freeze([-1.798,1.798,-12.69,-3.74]),walls:Object.freeze([-1.836,1.834]),ceiling:3.386,
 features:Object.freeze(['béton granuleux','joints de reprise','seuils et caniveaux','tôles thermolaquées','protection basse',
  'cassettes galvanisées','gaines et supports','coffrets et trappes','grilles de ventilation','réglettes câblées'])
});
export const GUARD_LINK_SURFACES=Object.freeze(['concrete','paint','galva']);
export const visibleGuardLink=(x,z)=>Math.abs(x)<4.8&&z>-16.8&&z<.6;
const words={concrete:'béton granuleux',paint:'thermolaquage griffé',galva:'acier galvanisé brossé'};

export function makeM01GuardServiceLink(T,{loader=null,low=false}={}){
 const root=new T.Group();root.name='Caserne · liaison garde–remise';
 const chunks=[[],[],[],[],[]],materials=[
  new T.MeshStandardMaterial({name:words.concrete,vertexColors:true,roughness:.89,metalness:.025}),
  new T.MeshStandardMaterial({name:words.paint,vertexColors:true,roughness:.76,metalness:.18}),
  new T.MeshStandardMaterial({name:words.galva,vertexColors:true,roughness:.54,metalness:.43}),
  new T.MeshStandardMaterial({name:'Joints et caoutchouc',vertexColors:true,roughness:.96,metalness:0}),
  new T.MeshStandardMaterial({name:'Diffuseur de réglette',vertexColors:true,roughness:.63,emissive:0xffe6c6,emissiveIntensity:.71})
 ];
 const stats={maps:false,metalGeometry:0};
 let seed=682455;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function add(ge,k,c=0xdddddd,vari=1,texScale=1){
  if(ge.index){const raw=ge.toNonIndexed();ge.dispose();ge=raw;}
  const rgba=new T.Color(c),p=ge.attributes.position,uv=ge.attributes.uv,
   colors=new Float32Array(p.count*3),u0=rand()*.98,v0=rand()*.98;
  for(let i=0;i<p.count;i++){
   const h=p.getY(i),x=p.getX(i),z=p.getZ(i);
   const v=vari*(.96+.04*Math.sin(z*1.22+x*7.9)*Math.cos(h*5.2+x*9.5));
   colors.set([rgba.r*v,rgba.g*v,rgba.b*v],i*3);
   if(uv)uv.setXY(i,u0+uv.getX(i)*texScale,v0+uv.getY(i)*texScale);
  }
  chunks[k].push({ge,colors});
 }
 function box(k,c,x,y,z,w,h,d){
  add(new T.BoxGeometry(w,h,d).translate(x,y,z),k,c,.96+rand()*.08,Math.max(.15,Math.max(w,h,d)*.78));
 }
 function sheet(k,c,x,y,z,w,h,axis=0,vari=1){
  const g=new T.PlaneGeometry(w,h);
  if(axis===0)g.rotateX(-Math.PI/2);
  if(axis===1)g.rotateY(Math.PI/2);
  if(axis===-1)g.rotateY(-Math.PI/2);
  if(axis===2)g.rotateX(Math.PI/2);
  // UVs scale independently along the two real face dimensions.
  const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*.77,uv.getY(i)*h*.77);
  add(g.translate(x,y,z),k,c,vari);
 }
 function tube(c,points,r,n=10){
  for(let i=1;i<points.length;i++)add(limb(points[i-1],points[i],r,r,low?6:n),2,c);
 }
 const iupper=a=>Math.floor(-a*3)%3===0?0x92a2ad:0x9ca8b1;
 const shade=[0xd4dce0,0xd7dfe3,0xe3e9ea,0xe1e7eb,0xd2d8de,0xdde8ed];
 // 1 & 2. Poured floor repaired in slabs of unequal size; cut joints line up
 // only where construction would require them. The dark seal sits below the plates.
 const zcuts=[-12.65,-11.06,-9.41,-8.22,-6.43,-5.18,-3.74];
 for(let i=0;i<zcuts.length-1;i++){
  const a=zcuts[i],b=zcuts[i+1],center=(a+b)/2,d=b-a-.012;
  const cut=i%3===0?-.44:i%3===1?.43:.11;
  for(const [x0,x1] of [[-1.782,cut-.008],[cut+.008,1.782]])sheet(0,shade[(i+(x0<0?0:3))%shade.length],(x0+x1)/2,.014,center,x1-x0,d,0,.91+rand()*.15);
  box(3,0x3e454b,cut,.010,center,.018,.006,d);
  if(i)box(3,0x30363c,0,.009,a,3.55,.006,.020);
 }
 // 3. Flush tread plate with real relief, plus narrow drains beside the walls.
 for(const z of [-12.66,-3.745]){
  box(2,0xaab3b7,0,.019,z,3.565,.021,.17);
  for(let i=0;i<30;i++)box(2,i%3===0?0x8c979d:0x60696e,(i-14.5)*.117,.030,z+.043*(i%2?1:-1),.064,.004,.018);
 }
 for(const s of [-1,1])for(const z of [-11.66,-7.91,-4.88]){
  box(3,0x242b2f,s*1.669,.019,z,.105,.017,.63);
  for(let i=0;i<10;i++)box(2,0x758087,s*1.669,.029,z+(i-4.5)*.060,.091,.005,.024);
 }
 // 4 & 5. Granular treated steel face with actual seams, capped at the
 // original steel jamb. Lower rub-rail remains virtually against the wall.
 for(const s of [-1,1]){
  const side=s*1.817;
  for(const [a,b] of [[-12.07,-10.51],[-10.50,-9.03],[-9.01,-7.29],[-7.27,-5.96],[-5.94,-4.69],[-4.31,-3.78]]){
   const z=(a+b)/2;
   sheet(1,shade[Math.floor(rand()*shade.length)],side,1.47,z,b-a,2.38,-s,.93+rand()*.13);
   sheet(1,0x89949f,side-s*.003,.22,z,b-a,.24,-s);
   sheet(1,iupper(a),side+s*.002,3.027,z,b-a,.596,-s,.95+rand()*.10);
   box(2,0x707c85,side-s*.011,3.330,z,.029,.036,b-a-.021);
   box(2,0x889296,side-s*.011,2.695,z,.029,.048,b-a-.021);
   box(2,0x78838a,side-s*.025,.830,z,.046,.069,b-a-.027);
   box(3,0x59636a,side-s*.049,.828,z,.014,.028,b-a-.029);
   for(const at of [a+.069,b-.069])for(const y of [.34,2.60])
     tube(0x9ca6aa,[[side,y,at],[side-s*.021,y,at]],.012);
  }
 }
 // 6. Galvanized overhead cassettes on T-bars. Original two luminaires
 // occupy y3.08–3.39 around the centreline; leave a real mounting gap.
 for(const x of [-1.17,-.55,.55,1.17])for(let i=0;i<8;i++){
  const y=3.331-(i%3)*.008,z=-11.66+i*1.01,c=i%4===0?0xcbd6dc:0xbac7cd;
  sheet(2,c,x,y,z,.594,.981,2,1.05);
  box(2,0x859097,x-.306,y-.022,z,.034,.054,.992);
  box(2,0x849097,x,y-.020,z+.494,.616,.048,.039);
 }
 // 7. Bracketed cable trays, separate branch conduit and glands.
 for(const s of [-1,1]){
  const x=s*1.63;
  tube(0x8c969d,[[x,2.98,-12.07],[x,2.98,-9.61],[x,2.98,-6.66],[x,2.98,-3.81]],.029);
  tube(0x616d77,[[x-s*.09,3.071,-12.09],[x-s*.09,3.071,-7.92],[x-s*.09,3.071,-3.82]],.022);
  for(const z of [-11.6,-10.35,-8.97,-7.52,-6.31,-5.17,-4.02]){
   box(2,0x809099,x+s*.043,3.017,z,.201,.154,.075);
   box(2,0x9aa7ad,x,2.96,z,.114,.030,.049);
  }
 }
 // 8. Two fixed equipment boxes with separate lids, hinges, mechanical latches
 // and a short visible conduit; decorative, no redirection or extra objective.
 for(const [s,z,y] of [[-1,-9.91,1.88],[1,-6.37,1.82]]){
  const x=s*1.757;
  box(2,0x707d88,x,y,z,.150,.585,.606);
  box(3,0x3d474e,x-s*.083,y,z,.024,.529,.548);
  box(1,0xafbbc2,x-s*.102,y,z,.026,.495,.503);
  for(const dy of [-.167,.167])box(2,0x87969d,x-s*.095,y+dy,z-.246,.073,.065,.044);
  tube(0xa6b1b5,[[x-s*.117,y-.059,z+.193],[x-s*.147,y-.027,z+.193],[x-s*.147,y+.068,z+.193],[x-s*.117,y+.097,z+.193]],.013);
  tube(0x8998a1,[[x,y+.299,z],[x,2.73,z],[x-s*.088,2.86,z],[x-s*.12,2.98,z]],.022);
 }
 // 9. Two intake grilles with dark cavities and separate louvres.
 for(const [s,z,y] of [[1,-10.75,.459],[-1,-5.5,2.277]]){
  const x=s*1.787;
  box(2,0x98a4a9,x,y,z,.085,.38,.72);
  box(3,0x2b3338,x-s*.049,y,z,.018,.30,.629);
  for(let i=0;i<6;i++)box(2,0x78878c,x-s*.063,y+(i-2.5)*.043,z,.054,.014,.64);
 }
 // 10. Caged white task lights. One short-range fill, not two overlapping lights.
 for(const z of [-10.94,-7.42]){
  box(2,0x84919a,0,3.20,z,1.20,.144,.177);
  box(4,0xffe3c9,0,3.117,z,.98,.038,.113);
  for(const x of [-.47,-.235,0,.235,.47])box(2,0x737d87,x,3.085,z,.018,.032,.144);
  tube(0x737f87,[[.54,3.23,z],[1.14,3.23,z],[1.48,3.10,z],[1.61,3.098,z]],.017);
 }
 const fill=new T.PointLight(0xffe1c4,18,6.1,2);
 fill.name='Réglette · éclairage local';fill.position.set(.05,3.02,-7.42);
 for(const [i,parts] of chunks.entries()){
  if(!parts.length)continue;
  const geo=merge(parts.map(({ge})=>ge)),colors=new Float32Array(geo.attributes.position.count*3);
  let off=0;for(const e of parts){colors.set(e.colors,off);off+=e.colors.length;e.ge.dispose();}
  geo.setAttribute('color',new T.BufferAttribute(colors,3));geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,materials[i]);mesh.castShadow=false;mesh.receiveShadow=i<3;
  root.add(mesh);if(i===2)stats.metalGeometry=geo.attributes.position.count/3;
 }
 root.add(fill);
 const ready=loader?Promise.all(GUARD_LINK_SURFACES.map(async(kind,i)=>{
  const fetch=channel=>loader.loadAsync(new URL('./assets/m01bis/couloir68/couloir68-'+kind+'-'+channel+'.webp',import.meta.url).href).catch(()=>null);
  const [albedo,normal]=await Promise.all([fetch('albedo'),fetch('normal')]);
  for(const [t,colorSpace] of [[albedo,T.SRGBColorSpace],[normal,T.NoColorSpace]])if(t){
   t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=low?3:6;t.colorSpace=colorSpace;t.needsUpdate=true;
  }
  const m=materials[i];if(albedo)m.map=albedo;
  if(normal){m.normalMap=normal;m.normalScale.setScalar(i===0?.85:i===1?.61:.79);}
  m.needsUpdate=true;return !!(albedo&&normal);
 })).then(results=>(stats.maps=results.every(Boolean))):Promise.resolve(false);
 function update(x,z){
  root.visible=visibleGuardLink(x,z);
  if(root.visible){
   fill.visible=Math.abs(x)<2.4&&z>-13.8&&z<-2.4;
  }else fill.visible=false;
 }
 return {root,update,ready,stats,materials};
}
