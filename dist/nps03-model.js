// NPS-03 V6, adapted from the supplied model in its closed configuration.
// Coordinates here follow the illustration, then scale to the hero rig once.
export const NPS03_SCALE=.118*.8;
export const NPS03_OFFSET_Z=.09*.8;
export const NPS03_PIVOT=Object.freeze({x:1.02,y:-1.01,z:0});
export const NPS03_EXIT_Y=-.51;
// Métal brossé et arêtes acier (plus de blanc, demande du 10 décembre 2026).
const P={metal:0x878e98,dark:0x343b46,trim:0x9da5af,gas:0x38667e,gold:0x97683c,black:0x141923};
const TAU=Math.PI*2;

// Collect the original forms into one opaque mesh per moving assembly.
function builder(T){
 const positions=[],normals=[],colors=[];
 const tint=new T.Color(),up=new T.Vector3(0,1,0);
 function add(geometry,color){
  const p=geometry.getAttribute('position'),n=geometry.getAttribute('normal'),index=geometry.index;
  tint.setHex(color);
  for(let i=0;i<(index?.count??p.count);i++){
   const k=index?index.getX(i):i;
   positions.push(p.getX(k),p.getY(k),p.getZ(k));
   normals.push(n.getX(k),n.getY(k),n.getZ(k));colors.push(tint.r,tint.g,tint.b);
  }
  geometry.dispose();
 }
 function lathe(x,y,z,profile,color,{segments=16,half=false}={}){
  const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),segments,-Math.PI/2,half?Math.PI:TAU);
  add(g.translate(x,y,z),color);
 }
 function ring(x,y,z,r,h,color,thickness=.055,half=false){
  lathe(x,y,z,[[r-thickness,-h/2],[r,-h/2],[r,h/2],[r-thickness,h/2],[r-thickness,-h/2]],color,{half});
 }
 function box(x,y,z,w,h,d,color){add(new T.BoxGeometry(w,h,d).translate(x,y,z),color);}
 function tube(a,b,r,color){
  a=new T.Vector3(...a);b=new T.Vector3(...b);const direction=b.clone().sub(a);
  const g=new T.CylinderGeometry(r,r,direction.length(),6,1,true);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,direction.normalize()));
  add(g.translate(...a.lerp(b,.5)),color);
 }
 function bolt(x,y,z,r,color){add(new T.IcosahedronGeometry(r,0).translate(x,y,z),color);}
 function geometry(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeBoundingSphere();return g;
 }
 return {add,lathe,ring,box,tube,bolt,geometry};
}

function fixedGeometry(T,withReactors,accent){
 const {lathe,ring,box,tube,bolt,geometry}=builder(T);
 // Recessed back plate and the standalone pneumatic capsule above its diffuser.
 const width=withReactors?1.17:.66;
 box(0,.15,-.62,width,2.50,.25,P.dark);box(0,.15,-.79,width*.68,2.30,.16,P.metal);
 for(let i=0;i<6;i++)box(0,1.15-i*.39,-.9,width*.74,.105,.15,P.trim);
 lathe(0,.26,.08,[[0,-1.06],[.24,-1.06],[.37,-.86],[.37,.78],[.24,1.02],[0,1.02]],P.metal);
 for(const y of [-.42,.90])ring(0,y,.08,.39,.11,P.trim);
 for(const x of [-.16,.16])tube([x,1.10,.24],[x,-.90,.32],.028,P.dark);
 box(0,.31,.454,.13,1.14,.026,P.gas);
 box(0,.31,.474,.045,.92,.013,accent);
 lathe(0,-1.24,.08,[[.13,-.22],[.29,-.22],[.27,-.17],[.17,-.02],[.15,.18]],P.metal);
 ring(0,-1.46,.08,.29,.07,P.trim);ring(0,-1.48,.08,.18,.04,P.gas);
 if(!withReactors)return geometry();
 for(const side of [-1,1]){
  const x=side*1.02;
  box(side*.62,.42,-.50,.63,.23,.31,P.metal);
  box(side*.62,.42,-.31,.53,.095,.08,P.dark);
  lathe(x,.15,0,[[.33,-1.29],[.48,-1.13],[.52,-.72],[.52,.65],[.46,1],[.40,1.17]],P.metal);
  for(const height of [-1.04,-.48,.41,1.02])ring(x,.15+height,0,.53,.085,P.dark);
  ring(x,1.39,0,.47,.12,P.trim);ring(x,1.28,0,.41,.075,P.dark);
  for(let j=0;j<8;j++){
   const a=TAU*j/8;
   bolt(x+.441*Math.cos(a),1.455,.441*Math.sin(a),.028,P.trim);
  }
  // Half-cylinder nano cell, collar rings and ribbed visible connections.
  lathe(x,.17,0,[[.55,-1.15],[.74,-1.15],[.76,-1.07],[.76,1.07],[.74,1.15],[.55,1.15]],P.dark,{half:true});
  for(const y of [-.94,1.26])ring(x,y,0,.778,.075,P.trim,.21,true);
  for(const edge of [-1,1])tube([x+edge*.747,-.94,.014],[x+edge*.747,1.26,.014],.032,P.trim);
  for(const y of [-.65,.27,.87])bolt(x,y,.76,.045,P.trim);
  for(const y of [.23,1.01]){
   const points=Array.from({length:8},(_,i)=>{
    const t=i/7,curve=Math.sin(t*Math.PI);
    return [x+side*(.66*(1-t)+.11*curve),y+curve*.19,.39+.20*curve];
   });
   for(let i=1;i<points.length;i++)tube(points[i-1],points[i],i%2?.054:.061,i%2?P.dark:P.gold);
   for(const p of [points[0],points.at(-1)])bolt(...p,.073,P.trim);
  }
  const vent=x+side*.55;
  for(let j=-1;j<=1;j++)tube([vent,.16+j*.07,-.19],[vent,.16+j*.07,.19],.029,P.gas);
 }
 return geometry();
}
function nozzleGeometry(T){
 const {lathe,ring,tube,geometry}=builder(T);
 lathe(0,0,0,[[.22,-.18],[.27,-.49],[.405,-.52],[.43,-.49],[.38,-.43],[.25,-.18],[.32,0]],P.metal);
 ring(0,-.07,0,.35,.06,P.trim);ring(0,-.49,0,.435,.075,P.trim);
 ring(0,NPS03_EXIT_Y,0,.324,.05,P.gold);
 for(let j=0;j<12;j++){
  const a=TAU*j/12,c=Math.cos(a),s=Math.sin(a);
  tube([.26*c,-.19,.26*s],[.414*c,-.46,.414*s],.021,P.dark);
 }
 return geometry();
}
function rotorGeometry(T){
 const {add,lathe,geometry}=builder(T);
 lathe(0,0,0,[[0,-.08],[.115,-.08],[.115,.08],[0,.08]],P.trim);
 for(let i=0;i<9;i++){
  const a=TAU*i/9;
  const blade=new T.BoxGeometry(.23,.033,.091).rotateX(.29).rotateY(-.46).translate(.235,0,0).rotateY(a);
  add(blade,P.metal);
 }
 return geometry();
}

export function createNPS03Model(T,accent){
 const core=new T.Group();core.name='NPS-03 / capsule pneumatique';
 const drive=new T.Group();drive.name='NPS-03 / réacteurs nano';
 const mount=new T.Group();mount.name='NPS-03 / dorsal';
 mount.position.z=NPS03_OFFSET_Z;mount.scale.setScalar(NPS03_SCALE);mount.add(core,drive);
 const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.61,roughness:.36});
 const capsule=fixedGeometry(T,false,accent),complete=fixedGeometry(T,true,accent),nozzle=nozzleGeometry(T);
 const pneumatic=new T.Mesh(capsule,metal),full=new T.Mesh(complete,metal);
 core.add(pneumatic);drive.add(full);
 const nozzles=[],rotors=[];
 const rotor=rotorGeometry(T);
 for(const sign of [-1,1]){
  const g=new T.Group();g.name='NPS-03 / tuyère orientable';
  g.position.set(sign*NPS03_PIVOT.x,NPS03_PIVOT.y,NPS03_PIVOT.z);
  g.add(new T.Mesh(nozzle,metal));drive.add(g);nozzles.push(g);
  const r=new T.Mesh(rotor,metal);r.name='NPS-03 / turbine';r.position.set(sign*1.02,1.26,0);drive.add(r);rotors.push(r);
 }
 function setMode(advanced){core.visible=!advanced;drive.visible=advanced;}
 setMode(false);
 return{mount,nozzles,rotors,setMode,dispose(){for(const g of [capsule,complete,nozzle,rotor])g.dispose();metal.dispose();}};
}
