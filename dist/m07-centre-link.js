// Covered service walk at the Centre VEILLE. The two roofs are attached to
// the archive structure and sit below its recessed clerestory vents.
export const CENTRE_WALK=Object.freeze([
 [66,67.74,-40.50,-19.58],[66.70,67.74,-19.58,-6.40],
 [67.74,72,-7.98,-6.40],[66.70,72,-6.40,-5.18]
].map(Object.freeze));
export const WALK_CANOPIES=Object.freeze([
 {id:'m07-galerie-ouest',x1:66.33,x2:68.02,z1:-19.66,z2:-7.98},
 {id:'m07-galerie-retour',x1:66.33,x2:71.78,z1:-8.00,z2:-6.36}
].map(Object.freeze));
export const isCentreLinkPaving=(x,z)=>CENTRE_WALK.some(([a,b,c,d])=>x>a-.12&&x<b+.12&&z>c-.12&&z<d+.12);
export function centreLinkColliders(Y){
 return WALK_CANOPIES.map(({id,x1,x2,z1,z2})=>({
  id,kind:'auvent du Centre VEILLE',x:(x1+x2)/2,z:(z1+z2)/2,hx:(x2-x1)/2,hz:(z2-z1)/2,
  ry:0,yaw:0,y:Y+3.16,top:Y+3.63,height:.47,surface:'metal',navPad:.12,serverElevated:true,
 }));
}
export function centrePaverPlan(){
 const tiles=[],under=[],limits=[-38.74,-35.81,-32.62,-29.85,-27.09,-24.12,-21.39,-18.80,-15.99,-12.88,-9.60,-7.89,-6.26];
 for(const [x1,x2,z1,z2] of CENTRE_WALK){
  under.push([x1,x2,z1,z2]);
  const breaks=[z1,...limits.filter(z=>z>z1+.21&&z<z2-.24),z2];
  for(let i=1;i<breaks.length;i++){
   const a=breaks[i-1]+(i===1?0:.013),b=breaks[i]-(i===breaks.length-1?0:.013);
   if(x2-x1<2.35)tiles.push([x1,x2,a,b]);
   else{
    const j=x1+(x2-x1)*(z1<-7.5?.47:.54);
    tiles.push([x1,j-.013,a,b],[j+.013,x2,a,b]);
   }
  }
 }
 return {tiles,under};
}
export function buildM07CentreLink(T,{ground:Y,terrain,parts,materials,skin,low=false}){
 const {dark,metal,courtFloor}=materials;
 const roof=new T.MeshStandardMaterial({name:'VEILLE · zinc prépatiné, auvent',color:0x5c6969,metalness:.61,roughness:.52});
 const soffit=new T.MeshStandardMaterial({name:'VEILLE · tôle pliée et laquée',color:0x859087,metalness:.26,roughness:.72});
 const china=new T.MeshStandardMaterial({name:'VEILLE · lentilles de veille opalines',color:0xc2c3a2,emissive:0xd9bf82,emissiveIntensity:.42,roughness:.52});
 const skirting=new T.MeshStandardMaterial({name:'VEILLE · soubassement minéral',color:0x515451,roughness:.89});
 const tar=new T.MeshStandardMaterial({name:'VEILLE · joint de dilatation anthracite',color:0x474b47,roughness:.96});
 const make=(g,m)=>{const a=new T.Mesh(g,m);a.castShadow=a.receiveShadow=true;parts.push(a);return a;};
 const box=(m,x,y,z,w,h,d,rx=0,rz=0)=>make(new T.BoxGeometry(w,h,d).rotateX(rx).rotateZ(rz).translate(x,Y+y,z),m);
 const tube=(m,a,b,r1,r2=r1)=>{
  const u=new T.Vector3(a[0],Y+a[1],a[2]),v=new T.Vector3(b[0],Y+b[1],b[2]),d=v.clone().sub(u);
  const g=new T.CylinderGeometry(r2,r1,d.length(),low?6:9);
  return make(g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())).translate(...u.add(v).multiplyScalar(.5).toArray()),m);
 };
 const planar=(m,a,b,w,h)=>{
  const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,z=(a[2]+b[2])/2;
  const length=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  return box(m,x,y,z,length,h,w,0,Math.atan2(b[1]-a[1],b[0]-a[0]));
 };
 const pp=centrePaverPlan();
 for(const [x1,x2,z1,z2] of pp.under)skin(tar,x1,x2,z1,z2,.018,2.4);
 for(const [x1,x2,z1,z2] of pp.tiles)skin(courtFloor,x1,x2,z1,z2,.028,2.6);
 // A mineral splash course ties the new slabs to the exposed wall base
 // without adding a step to the lane.
 skin(courtFloor,67.74,67.997,-20.0,-8.0,.03,2.6);
 const bevel=[[67.84,-.048],[67.84,.151],[67.885,.202],[68.014,.223],[68.014,-.048]];
 const skirt=[],uv=[];
 const skirtTri=(a,b,c)=>{for(const t of [a,b,c]){skirt.push(...t);uv.push(t[2]*.5,t[1]*.5);}};
 const strip=(z)=>bevel.map(([x,h])=>[x,terrain(x,z)+h,z]);
 const first=strip(-20.0),last=strip(-8.001);
 for(let i=0;i<24;i++){
  const a=strip(-20+i*11.999/24),b=strip(-20+(i+1)*11.999/24);
  for(let n=0;n<bevel.length;n++){
   const j=(n+1)%bevel.length;skirtTri(a[n],b[n],b[j]);skirtTri(a[n],b[j],a[j]);
  }
 }
 for(let n=1;n<bevel.length-1;n++){
  skirtTri(first[0],first[n],first[n+1]);skirtTri(last[0],last[n+1],last[n]);
 }
 const plinth=new T.BufferGeometry();
 plinth.setAttribute('position',new T.Float32BufferAttribute(skirt,3));
 plinth.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 plinth.computeVertexNormals();make(plinth,skirting);
 // Slightly sloped zinc on exposed beam brackets; the flat soffit sits
 // under the fold, not through the roof. Nothing rests in the walking lane.
 box(roof,67.18,3.456,-13.83,1.707,.088,11.67,0,.146);
 box(soffit,67.16,3.292,-13.83,1.64,.075,11.64);
 box(roof,66.345,3.421,-13.83,.078,.199,11.72);
 box(dark,66.293,3.346,-13.83,.058,.081,11.70);
 box(metal,67.986,3.55,-13.83,.093,.173,11.70);
 for(let k=0;k<8;k++){
  const z=-19.20+k*1.52;
  box(roof,67.17,3.508,z,1.692,.032,.031,0,.146);
 }
 for(const z of [-18.90,-16.24,-13.7,-11.2,-8.60]){
  box(metal,67.955,3.045,z,.11,.435,.242);
  planar(metal,[67.91,2.964,z],[66.421,3.283,z],.085,.106);
  box(metal,67.15,3.322,z,1.60,.084,.144);
  for(const yy of [2.91,3.16])for(const dz of [-.076,.076])
   tube(dark,[67.86,yy,z+dz],[67.91,yy,z+dz],.023);
 }
 for(const z of [-17.32,-12.41,-9.23]){
  box(dark,67.07,3.229,z,.277,.072,1.04);
  box(china,67.07,3.188,z,.194,.022,.94);
 }
 // The front return uses the same fold system and stops short of the
 // clinic's independent canopy. Joins are capped by metal corner flashing.
 box(roof,69.049,3.457,-7.18,5.46,.088,1.656,.125);
 box(soffit,69.049,3.294,-7.18,5.46,.075,1.607);
 box(roof,69.051,3.412,-6.364,5.48,.20,.091);
 box(metal,69.031,3.55,-7.983,5.45,.17,.065);
 box(metal,67.158,3.52,-7.996,1.66,.067,.16);
 for(const x of [68.33,69.7,71.22]){
  box(roof,x,3.506,-7.18,.027,.035,1.638,.125);
  box(metal,x,3.055,-7.956,.22,.415,.098);
  box(metal,x,3.33,-7.17,.102,.127,1.62);
 }
 box(dark,70.34,3.23,-7.13,1.22,.075,.29);
 box(china,70.34,3.188,-7.13,1.12,.025,.22);
 // Downspout returns to the corner masonry; the foot is out of the walk.
 const drain=[[66.336,3.32,-19.60],[66.89,3.239,-19.64],[67.84,3.239,-19.64],
  [67.925,3.137,-19.64],[67.925,.54,-19.64],[67.83,.415,-19.64]];
 for(let i=1;i<drain.length;i++)tube(metal,drain[i-1],drain[i],.047);
 for(const y of [.66,1.71,2.78]){
  box(metal,67.964,y,-19.64,.077,.059,.096);
  tube(dark,[67.925,y-.036,-19.64],[67.925,y+.036,-19.64],.059);
 }
 // Retained flat adjacent lanes; grate seats over a narrow, dark bed
 // with real galvanised slats rather than a repeating overlay.
 for(const z of [-18.22,-14.45,-10.51]){
  const x=67.57,y=terrain(x,z)-Y+.034;
  box(dark,x,y-.009,z,.181,.019,1.11);
  for(const k of [-1,1])box(metal,x+k*.089,y,z,.022,.014,1.122);
  for(let k=0;k<11;k++)box(metal,x,y+.002,z+(k-5)*.094,.177,.012,.031);
 }
 return {pavers:pp.tiles.length,canopies:WALK_CANOPIES.length};
}
