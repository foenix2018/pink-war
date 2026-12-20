import {bathTileAtlas} from './aegis-bath-tile.js';
import {attachWaterFilms} from './water-films.js?v=pw-water-2';
import {finishBoxUV,finishMaterial} from './aegis-material-finishes.js';
import {bevelBox,limb,merge} from './geo.js';
import {compactFixedVertices} from './fixed-vertex-packing.js';
import {APARTMENT_V3_WALLS,APARTMENT_V3_FIXTURES,APARTMENT_V3_ROOMS,APARTMENT_V3_SUITE_DOORS} from './aegis-apartment-v3.js?v=carrelage-1';

export function createApartmentV3Art(T,materials,{low=false,webgpu=false,finishes,suiteKit}={}){
 const root=new T.Group();root.name='AEGIS / appartement V3 · suites et cloisons';
 const own=[],geo=[],batches=new Map();
 const color=(c,r=.7,m=.08,e=0)=>{
  const mat=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e?c:0,emissiveIntensity:e});own.push(mat);return mat;
 };
 const concrete=materials.get('Béton sombre'),ink=materials.get('Cadres anthracite'),metal=materials.get('Métal brossé');
 const wood=color(0x5c4336,.78),darkWood=color(0x382c29,.71),porcelain=color(0xd2d8d0,.27),
  tile=color(0x42636a,.51),salt=color(0xdfd7bd,.99),pad=color(0xa6a6a4,.92),pink=color(0x945574,.84),blue=color(0x446682,.85),
  rose=color(0xfa97a7,.5,.13,.47),cyan=color(0x87d6e0,.5,.13,.42),silk=color(0xe0c6a5,.73),
  mirror=color(0x849998,.17,.74);
 const plaster=finishes?concrete.clone():concrete;
 if(finishes){
  plaster.name='Enduit minéral';plaster.color.setHex(0xa6a5a1);
  // The concrete UV relief does not match the new paint film.
  plaster.normalMap=null;plaster.roughnessMap=null;plaster.bumpMap=null;
  finishMaterial(plaster,finishes,'plaster',{fallback:concrete.map});own.push(plaster);
  wood.color.setHex(0xc8a78d);darkWood.color.setHex(0x9e877b);
  finishMaterial(wood,finishes,'walnut');finishMaterial(darkWood,finishes,'walnut');
  finishMaterial(porcelain,finishes,'enamel');finishMaterial(tile,finishes,'enamel');
  const cloth=materials.get('Tissu neutre');
  for(const material of [pad,pink,blue,salt]){
   material.map=cloth?.map??null;
   if(!low)material.normalMap=cloth?.normalMap??null;
  }
 }
 const wallTile=color(0xd0d8dd,.53,.025),blackout=color(0x51555a,.47,.03);
 Object.assign(wallTile,bathTileAtlas(T,low));wallTile.name='grès cérame mural et joints';
 const glass=new T.MeshStandardMaterial({color:0x84b0b4,opacity:.38,transparent:true,roughness:.27,metalness:.18,depthWrite:false,side:T.DoubleSide});
 own.push(glass);
 let fixture=null,blenderFixtures=0;
 function put(m,g,x=0,y=0,z=0){
  if(g.index){const h=g.toNonIndexed();g.dispose();g=h;}g.translate(x,y,z);
  if(fixture){
   g.rotateY(fixture.turn*Math.PI/2);
   g.translate(fixture.x,0,fixture.z);
  }
  if(!batches.has(m))batches.set(m,[]);batches.get(m).push(g);
 }
 function slab(m,x,y,z,w,h,d,r=.023){
  if(w<=0||h<=0||d<=0)return;
  const g=Math.min(w,h,d)<.052?new T.BoxGeometry(w,h,d):bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)*.24),1);
  if(m===wallTile)finishBoxUV(g,1.02,1.02);
  if(finishes){
   if(m===plaster)finishBoxUV(g,1.22);
   else if(m===wood||m===darkWood)finishBoxUV(g,1.35,.76);
   else if(m===pink||m===blue||m===pad||m===salt)finishBoxUV(g,.58);
  }
  put(m,g,x,y,z);
 }
 function pin(m,x,y,z,r,h,axis='y'){
  const g=new T.CylinderGeometry(r,r,h,low?8:14);
  if(axis==='x')g.rotateZ(Math.PI/2);if(axis==='z')g.rotateX(Math.PI/2);
  put(m,g,x,y,z);
 }
 const rod=(m,a,b,r)=>put(m,limb(a,b,r,r,low?6:9));
 function lathe(m,x,y,z,profile,sx=1,sz=1){
  const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),low?14:24);g.scale(sx,1,sz);put(m,g,x,y,z);
 }
 for(const a of APARTMENT_V3_WALLS){
  const {x,z,w,d,y,h}=a;
  // Same extents for the real partition and its collision prism.
  slab(plaster,x,y+h/2,z,w,h,d,.012);
  if(y!==0)continue;
  const along=w>d,span=along?w:d;
  if(span<.48)continue;
  for(const s of [-1,1]){
   const ox=along?0:s*(w/2+.011),oz=along?s*(d/2+.011):0;
   slab(ink,x+ox,.117,z+oz,along?span-.02:.025,.102,along?.025:span-.02,0);
  }
 }
 // The tiled layers sit only on solid wet-area walls, clear of sliding pockets.
 for(const room of APARTMENT_V3_ROOMS.slice(0,2)){
  const z=room.bounds[1];
  for(const [x,zz,w,d] of [[-9.60,z+1.158,2.184,.019],[-9.60,z+3.681,2.184,.019],[-9.60,z+3.918,2.184,.019],[-9.60,z+5.222,2.184,.019]])
   slab(wallTile,x,1.174,zz,w,2.283,d,0);
  // Wet-side return and ceramic cap. Behind the glass and clear of the doorway.
  slab(wallTile,-10.725,1.174,z+2.420,.018,2.283,2.53,0);
  slab(ink,-10.704,2.328,z+2.420,.036,.027,2.53,0);
  // A removable clean-out grille sits flush with the tiled floor.
  const drainZ=z+2.765;
  slab(ink,-10.09,.025,drainZ,.56,.008,.088,0);
  for(let i=0;i<6;i++){
   const slat=new T.PlaneGeometry(.064,.071);slat.rotateX(-Math.PI/2);
   put(metal,slat,-10.09+(i-2.5)*.084,.030,drainZ);
  }
  // Towel bar screws into the solid west return. The folded textile is
  // within the existing wall-side fittings, not across the approach.
  const railZ=z+3.015;
  for(const zOff of [-.24,.24])slab(metal,-10.666,1.264,railZ+zOff,.094,.035,.042,0);
  rod(metal,[-10.619,1.264,railZ-.248],[-10.619,1.264,railZ+.248],.017);
  slab(salt,-10.588,1.112,railZ,.041,.32,.294,.009);
  slab(pad,-10.595,1.092,railZ+.047,.028,.38,.158,.008);
  for(const door of APARTMENT_V3_SUITE_DOORS.filter(d=>d.id===room.id+'-bath'||d.id===room.id+'-wc')){
   slab(metal,door.x,.0265,door.z,.203,.009,door.width-.026,.003);
  }
 }
 for(const f of APARTMENT_V3_FIXTURES){
  fixture=f;
  const {hero,kind,w,d}=f,x=0,z=0,skin=hero==='ghju'?pink:blue,light=['bed','night'].includes(kind)?blackout:hero==='ghju'?rose:cyan;
  const palette={Walnut:wood,DarkWalnut:darkWood,Mattress:pad,Linen:salt,Blanket:skin,Binding:silk,
   Steel:metal,Graphite:ink,Enamel:porcelain,Tile:tile,BathGlass:glass,Mirror:mirror,Accent:light,Soap:silk};
  if(suiteKit?.append(f,key=>palette[key],put)){blenderFixtures++;continue;}
  if(kind==='bed'){
   for(const a of [-1,1])for(const b of [-1,1])pin(ink,x+a*.64,.12,z+b*.86,.058,.24);
   slab(darkWood,x,.26,z,w,.19,d,.08);
   slab(pad,x,.431,z,w-.088,.19,d-.105,.113);
   slab(wood,x,.699,z-d/2+.048,w,.98,.097,.022);
   slab(skin,x,.552,z+.24,w-.145,.083,d*.66,.023);
   for(const a of [-1,1]){
    slab(salt,x+a*.354,.551,z-.62,.58,.119,.45,.054);
    slab(skin,x+a*.751,.474,z+.28,.048,.193,1.19,.014);
   }
   for(let i=0;i<5;i++)slab(silk,x,.595,z+.35+i*.13,w-.223,.004,.013,0);
   slab(light,x,1.08,z-d/2+.109,w-.21,.018,.009,0);
  }else if(kind==='night'){
   for(const a of [-1,1])for(const b of [-1,1])pin(ink,x+a*.15,.073,z+b*.173,.024,.146);
   slab(wood,x,.35,z,w,.41,d,.027);
   for(const yy of [.27,.43]){slab(darkWood,x,yy,z+d/2+.007,w-.055,.115,.014);slab(metal,x,yy,z+d/2+.026,.16,.026,.027);}
   slab(metal,x,.575,z,w,.035,d,.012);pin(ink,x,.60,z,.10,.040);rod(metal,[x,.61,z],[x,.90,z],.020);
   lathe(light,x,.85,z,[[0,0],[.12,.025],[.095,.138],[0,.14]]);
  }else if(kind==='shower'){
   slab(tile,x,.065,z,w,.13,d,.059);
   const screenZ=z-d/2+.028;
   slab(glass,x,.994,screenZ,w-.10,1.72,.016);
   for(const a of [-1,1])slab(metal,x+a*(w*.48),1.02,screenZ,.044,1.92,.048);
   slab(metal,x,1.97,screenZ,w,.046,.048);
   const pipeX=x-.34,pipeZ=z+.36;
   rod(metal,[pipeX,.52,pipeZ],[pipeX,1.89,pipeZ],.021);
   rod(metal,[pipeX,1.89,pipeZ],[pipeX+.23,1.89,pipeZ-.16],.021);
   pin(metal,pipeX+.23,1.86,pipeZ-.16,.122,.046);
   pin(ink,x+.14,.135,z+.20,.091,.010);
   for(let i=-2;i<=2;i++)slab(metal,x+.14,.141,z+.20+i*.025,.122,.004,.008,0);
  }else if(kind==='vanity'){
   slab(wood,x,.492,z,w,.69,d,.038);slab(porcelain,x,.857,z,w,.056,d,.021);
   lathe(porcelain,x,.863,z,[[0,0],[.13,.011],[.215,.063],[.225,.106],[.201,.117],[.175,.078],[.10,.033],[0,.022]],1.35,.86);
   pin(metal,x,.956,z-.145,.019,.17);
   rod(metal,[x,1.04,z-.145],[x,1.04,z-.025],.018);
   slab(mirror,x,1.45,z-.224,.70,.54,.028,.012);
   slab(light,x,1.74,z-.220,.75,.023,.022,0);
   for(const a of [-1,1])slab(metal,x+a*.249,.55,z+d/2+.012,.14,.026,.025,0);
  }else if(kind==='wc'){
   slab(porcelain,x,.59,z-d*.356,w*.84,.44,.24,.062);
   slab(metal,x+.17,.817,z-d*.356,.105,.018,.077,0);
   rod(porcelain,[x,.42,z-d*.27],[x,.32,z-.13],.048);
   lathe(porcelain,x,.0,z+.065,[[0,0],[.141,.01],[.153,.11],[.152,.18],[.218,.277],[.251,.385],[.239,.408],[.197,.392],[.142,.29],[0,.229]],1.0,1.16);
   lathe(ink,x,.407,z+.065,[[.238,0],[.251,.012],[.240,.024],[.207,.024],[.195,.012],[.204,0]],1,1.16);
  }else if(kind==='wardrobe'){
   const long=d>w;
   slab(darkWood,x,1.17,z,long?.10:w,2.12,long?d:.10,.013);
   for(const yy of [.20,.78,1.56,2.14])slab(wood,x+(long?.13:0),yy,z,w,.065,d,.012);
   for(const a of [-1,1])slab(ink,x+(long?.27:a*w*.47),1.18,z+(long?a*d*.47:.16),.046,2.08,.055);
   if(long)for(let i=0;i<4;i++)slab(i%2?pad:skin,x+.11,1.19,z+(i-1.5)*.32,.27,.54,.108,.023);
   slab(light,x+(long?w/2:0),2.18,z+(long?0:d/2),long?.014:w-.10,.019,long?d-.10:.013,0);
  }
 }
 fixture=null;
 let triangles=0;
 for(const [m,parts] of batches){
  const g=merge(parts);parts.forEach(p=>p.dispose());compactFixedVertices(T,g);g.computeBoundingSphere();geo.push(g);
  triangles+=(g.index?.count??g.attributes.position.count)/3;
  const mesh=new T.Mesh(g,m);mesh.name='Appartement V3 / '+m.name;mesh.receiveShadow=true;mesh.castShadow=!low&&!m.transparent;root.add(mesh);
 }
 const trays=attachWaterFilms(T,root,{low,webgpu,tone:0x263e49,sky:0xb8c9da,lightColor:0xd9e8ed,flow:.15,opacity:.63,exposure:.35,name:'Planque / films résiduels des douches',
  sites:APARTMENT_V3_FIXTURES.filter(p=>p.kind==='shower').flatMap(p=>[[.14,-.07,.259,.246],[-.17,.23,.166,.167]].map(([dx,dz,rx,rz])=>{
   const a=p.turn*Math.PI/2;
   return {x:p.x+dx*Math.cos(a)+dz*Math.sin(a),z:p.z-dx*Math.sin(a)+dz*Math.cos(a),y:.137,rx,rz,angle:a};
  }))});
 return{root,updateWater:trays.update,stats:()=>({revision:4,suites:2,blenderFixtures,triangles,batches:batches.size}),dispose(){trays.dispose();root.removeFromParent();geo.forEach(g=>g.dispose());own.forEach(m=>m.dispose());}};
}
