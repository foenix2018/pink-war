import {buildVesperLandmarks} from './m00-vesper-landmarks.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {VESPER_AVENUE as V} from './m00-vesper-plan.js';

// Authored modular building shells, streets and transit furniture. All
// static pieces sharing a finish use one geometry per city sector.
export function createVesperArchitecture(T,root,{compact=false}={}){
 const batch=new Map(),tmp=new T.Object3D(),geometries=new Set(),meshes=[],textures=new Set();let disposed=false;
 const steel=new T.MeshStandardMaterial({color:0x5c757f,roughness:.43,metalness:.61});
 const limestone=new T.MeshStandardMaterial({color:0xd8d1c4,roughness:.88});
 const vine=new T.MeshStandardMaterial({color:0x436748,roughness:.89});
 const dusk=new T.MeshStandardMaterial({color:0x34505c,roughness:.23,metalness:.36});
 const trim=new T.MeshStandardMaterial({color:0x333a40,roughness:.61,metalness:.45});
 const road=new T.MeshStandardMaterial({color:0x31383e,roughness:.87});
 const pavement=new T.MeshStandardMaterial({color:0x8e9794,roughness:.81});
 const ivory=new T.MeshBasicMaterial({color:0xcad3be});
 const white=new T.MeshBasicMaterial({color:0xebf8ea,toneMapped:false});
 const warm=new T.MeshBasicMaterial({color:0xffe6a3,toneMapped:false});
 const aqua=new T.MeshBasicMaterial({color:0x80e8ff,toneMapped:false});
 const windows=[0xffd69a,0xffd8a1,0x88c5d7,0x9fe0dd].map((c,i)=>new T.MeshStandardMaterial({color:i<2?0xa3947f:0x567c8c,emissive:c,emissiveIntensity:.74,roughness:.35,metalness:.16}));
 const lighting=[white,warm,aqua].map(m=>[m,m.color.clone()]);
 const mats=[steel,limestone,vine,dusk,trim,road,pavement,ivory,white,warm,aqua,...windows];
 const loader=new T.TextureLoader();
 for(const [m,name] of [[road,'asphalt_03'],[pavement,'concrete_floor'],[limestone,'concrete_floor']]){
  for(const [channel,slot] of [['diff','map'],['normal','normalMap'],['rough','roughnessMap']]){
   // Le sable beige de concrete_floor donnait un aspect liège aux façades : l'albédo
   // du calcaire et du trottoir vient du béton neutre déjà utilisé au niveau 3.
   const file=channel==='diff'&&name==='concrete_floor'?'vesper-concrete_diff_512.jpg':name+'_'+channel+'_512.jpg';
   const tex=loader.load(new URL('./assets/cc0/'+file,import.meta.url).href,t=>{
    if(disposed){t.dispose();return;}
    t.colorSpace=slot==='map'?T.SRGBColorSpace:T.NoColorSpace;m[slot]=t;
    if(slot==='normalMap')m.normalScale.set(.27,.27);m.needsUpdate=true;
   },undefined,()=>{});
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=compact?2:4;textures.add(tex);
  }
 }
 const boxGeo=new T.BoxGeometry(1,1,1),cylGeo=new T.CylinderGeometry(1,1,1,8);
 geometries.add(boxGeo);geometries.add(cylGeo);
 const point=(p,m,g,scale=[1,1,1],q=null)=>{
  const sector=Math.floor(p[2]/54),key=m.uuid+':'+sector;
  if(!batch.has(key))batch.set(key,{m,g:[]});
  tmp.position.set(...p);tmp.scale.set(...scale);if(q)tmp.quaternion.copy(q);else tmp.quaternion.identity();tmp.updateMatrix();
  const shape=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(tmp.matrix);
  if(m===road||m===limestone||m===pavement){
   const {position,normal,uv}=shape.attributes,f=m===road?.29:.48;
   for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i),nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i));
    if(ny>.55)uv.setXY(i,x*f,z*f);
    else if(nx>.50)uv.setXY(i,z*f,y*f);else uv.setXY(i,x*f,y*f);
   }
  }
  batch.get(key).g.push(shape);
 };
 const box=(x,y,z,w,h,d,m)=>point([x,y,z],m,boxGeo,[w,h,d]);
 const beam=(a,b,w,depth,m,g=boxGeo)=>{
  const d=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a));
  point(a.map((x,i)=>(x+b[i])/2),m,g,[w,d.length(),depth],new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
 };
 function chamfer(w,d,c,h){
  const s=new T.Shape();s.moveTo(-w/2+c,-d/2);s.lineTo(w/2-c,-d/2);s.lineTo(w/2,-d/2+c);
  s.lineTo(w/2,d/2-c);s.lineTo(w/2-c,d/2);s.lineTo(-w/2+c,d/2);s.lineTo(-w/2,d/2-c);s.lineTo(-w/2,-d/2+c);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:h,steps:1,bevelEnabled:false});g.rotateX(-Math.PI/2);
  geometries.add(g);return g;
 }
 // Matte street layers and a tactile refuge curb: no emissive circles.
 box(0,-.22,-51,57,.44,188,pavement);
 for(const side of [-1,1]){
  const x=side*6.37;box(x,.015,-51,5.75,.03,188,road);
  box(side*2.88,.072,-51,.25,.149,188,limestone);
  box(side*9.52,.092,-51,.24,.18,188,limestone);
  for(let z=32;z>-148;z-=5.9)box(x,.033,z,.10,.009,2.4,ivory);
  for(let z=34;z>-145;z-=3.66){
   box(side*9.72,.010,z,2.12,.021,.022,trim);
   if(Math.floor(z)%3===0)box(side*10.91,.013,z+.45,.41,.026,.55,steel);
  }
  for(let z=32;z>-143;z-=12){
   beam([side*9.96,.14,z],[side*9.96,5.4,z],.081,.081,steel,cylGeo);
   beam([side*9.98,5.29,z],[side*8.15,5.52,z],.056,.059,steel);
   box(side*8.09,5.45,z,.73,.11,.34,steel);
   box(side*8.07,5.38,z,.58,.035,.23,white);
   box(side*9.99,.18,z,.23,.10,.23,trim);
   for(const a of [-.08,.08])for(const b of [-.08,.08])point([side*9.99+a,.242,z+b],steel,cylGeo,[.023,.022,.023]);
  }
 }
 for(const [j,item] of V.buildings.entries()){
  const {x,z,w,d,h,facade,style}=item,s=Math.sign(x), stepped=h*(j%3===0?.73:.85);
  const primary=facade==='calcaire'?limestone:facade==='vitrage'?dusk:steel;
  point([x,0,z],primary,chamfer(w,d,Math.min(w,d)*.11,stepped));
  point([x+s*.43,stepped,z-.34],primary,chamfer(w*.78,d*.88,Math.min(w,d)*.11,h-stepped));
  point([x,2.75,z],trim,chamfer(w+.63,d+.56,1.24,.27));
  point([x+s*.43,h-.25,z-.34],trim,chamfer(w*.84,d*.94,1.31,.39));
  // Corner pilasters, continuous floor bands, set-back lobby frontage.
  const inside=x-s*w*.496,slab=style==='soins'?2.86:3.20;
  const zSlots=compact?5:7;
  for(let f=0;f<Math.floor((stepped-3.1)/slab);f++){
   const h0=3.78+f*slab;
   if(f%2===0)box(inside-s*.05,h0+1.18,z,.18,.18,d*.91,trim);
   for(let c=0;c<zSlots;c++){
    const zz=z+(c/(zSlots-1)-.5)*d*.78,di=(f*7+c*5+j*3)%11;
    const g=di<4?windows[(j+c)%4]:dusk;
    box(inside-s*.045,h0,zz,.059,Math.min(slab*.63,1.76),d*.68/zSlots,g);
    // Encadrement en saillie : linteau et deux jambages, pour que les baies lisent comme des ouvertures.
    const wh=Math.min(slab*.63,1.76),wz=d*.68/zSlots;
    box(inside-s*.105,h0+wh/2+.07,zz,.15,.14,wz+.20,trim);
    for(const zOff of [-1,1])box(inside-s*.09,h0,zz+zOff*(wz/2+.045),.12,wh+.04,.09,trim);
    // Fine seams: mullions, sill drip edge and external louvers differ from
    // black recesses, even if an individual flat is switched off.
    box(inside-s*.082,h0-.82,zz,.104,.045,d*.68/zSlots,trim);
    if(facade==='vitrage'){
     for(const zOff of [-1,1])box(inside-s*.086,h0-.08,zz+zOff*d*.275/zSlots,.08,1.62,.029,steel);
     if((f+j)%2===0)box(inside-s*.112,h0+.19,zz,.095,.023,d*.64/zSlots,steel);
    }

    if((f+c+j)%3===0)box(inside-s*.093,h0,zz,.077,1.67,.074,steel);
    if(style==='logements'&&(c+f)%4===1){
     box(inside-s*.55,h0-.75,zz,1.18,.15,d*.77/zSlots,limestone);
     box(inside-s*1.11,h0-.54,zz,.059,.39,d*.75/zSlots,steel);
    }
   }
   for(let c=0;c<(compact?3:5);c++){
    const xx=x+((c+.5)/(compact?3:5)-.5)*w*.67;
    box(xx,h0,z+d*.500+.023,w*.094,1.48,.052,(j+f+c)%5===0?windows[(j+f)%4]:dusk);
    // Même encadrement et meneau central sur la façade de tête.
    const ww=w*.094,zf=z+d*.5+.04;
    box(xx,h0+.81,zf,ww+.22,.14,.12,trim);
    for(const xo of [-1,1])box(xx+xo*(ww/2+.05),h0,zf,.10,1.56,.12,trim);
    box(xx,h0,zf,.05,1.48,.10,trim);
    box(xx,h0-.80,zf+.02,ww+.26,.07,.18,limestone);
   }
  }
  for(const zSide of [-1,1])beam([inside-s*.14,0,z+zSide*d*.407],[inside-s*.14,stepped-.2,z+zSide*d*.407],.26,.38,steel);
  const shopHeight=style==='services'||style==='commerces'?2.55:2.22;
  for(const dZ of [-2.26,0,2.26]){
   box(inside-.08*s,shopHeight*.5,z+dZ,.16,shopHeight,2,dusk);
   box(inside-.15*s,shopHeight*.50,z+dZ-.99,.16,shopHeight,.067,steel);
   box(inside-.17*s,shopHeight+.116,z+dZ,.19,.085,1.94,j%2?aqua:warm);
  }
  for(const dZ of [-2.81,2.81]){
   beam([inside-2.36*s,.12,z+dZ],[inside-2.36*s,2.62,z+dZ],.09,.09,steel,cylGeo);
   beam([inside-2.36*s,2.61,z+dZ],[inside-.09*s,2.73,z+dZ],.13,.14,steel);
  }
  box(inside-s*1.22,2.70,z,2.51,.10,5.86,primary);
  if(style==='bureaux'){
   const roof=x+s*.43;
   for(const vv of [-1.25,1.25]){
    beam([roof+vv,h+.14,z-.59],[roof+vv,h+2.25,z-.59],.092,.106,steel,cylGeo);
    beam([roof+vv,h+.14,z-2.21],[roof+vv,h+2.25,z-2.21],.092,.106,steel,cylGeo);
   }
   for(const k of [.52,1.12,1.73])beam([roof-1.25,h+k,z+.19],[roof+1.25,h+k,z+.19],.071,.068,trim);
  }
  if(facade==='canopée')for(let a=0;a<6;a++){
   const z1=z+(a-2.5)*2.1,h1=2.63;
   box(inside-s*1.42,h1+.16,z1,.62,.38,1.98,trim);
   for(let k=0;k<4;k++){
    const g=new T.IcosahedronGeometry(1,compact?0:1);geometries.add(g);
    point([inside-s*1.45,h1+.57+((k+j)%3)*.10,z1+(k-1.5)*.37],vine,g,[.38,.40,.44]);
   }
  }
 }
 // Canopy line and concrete plinths at the autonomous station.
 const sx=V.station.x,sz=V.station.z;
 for(const z of [sz-5,sz,sz+5]){
  beam([sx-1.6,.12,z],[sx-1.6,3.54,z],.10,.14,steel,cylGeo);
  beam([sx-1.6,3.48,z],[sx+1.12,3.88,z],.085,.106,steel,cylGeo);
  beam([sx-1.65,3.47,z],[sx+1.18,3.87,z],.055,.075,white);
  box(sx-1.6,.17,z,.62,.17,.48,limestone);
 }
 for(let i=0;i<5;i++){
  const z=sz+(i-2)*2.35;box(sx-.30,3.86,z,2.75,.086,2.21,dusk);
  box(sx-.30,3.922,z,2.75,.032,.069,steel);
 }
 for(const z of [sz-3.1,sz+3.1]){
  beam([sx-1.45,.12,z-1.08],[sx-1.45,.63,z-.97],.06,.08,steel,cylGeo);
  beam([sx-1.45,.12,z+1.08],[sx-1.45,.63,z+.97],.06,.08,steel,cylGeo);
  for(const d of [-.135,0,.135])box(sx-1.47+d,.57,z,.116,.068,2.29,limestone);
 }
 for(const {m,g} of batch.values()){
  const solid=mergeGeometries(g);g.forEach(x=>x.dispose());if(!solid)continue;
  const mesh=new T.Mesh(solid,m);geometries.add(solid);mesh.name='Vesper / '+m.name;root.add(mesh);meshes.push(mesh);
 }
 const landmarks=buildVesperLandmarks(T,root,{limestone,trim,steel,dusk,warm:windows[0],aqua:windows[2]},{compact});
 function update(state){windows.forEach((m,i)=>{m.emissiveIntensity=.1+1.18*state.district[i];});
  for(const [m,c] of lighting)m.color.copy(c).multiplyScalar(.14+.86*(1-state.worldCut*.74));}
 return{update,stats:()=>({towerCount:V.buildings.length,batches:meshes.length,landmarks:landmarks.stats}),dispose(){disposed=true;landmarks.dispose();for(const t of textures)t.dispose();for(const m of meshes)m.removeFromParent();for(const m of mats)m.dispose();for(const g of geometries)g.dispose();}};
}
