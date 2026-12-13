import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

// Mounted to the common concrete return, outside the swept volume of the shutter.
export function attachMarketJunction(T,model){
 const group=new T.Group();group.name='Jonction du marché · dormant de manutention';
 const palette={
  iron:[0x344349,.73,.60],edge:[0x939d9a,.55,.65],joint:[0x292a28,.92,.05],
  infill:[0x3e403c,.94,.06],zinc:[0x625f54,.82,.39],tube:[0x966d50,.65,.53],lens:[0xe6d9bb,.43,.08,0xffdb9c,1.05]
 };
 const material={};
 for(const [id,[color,roughness,metalness,emissive,emissiveIntensity]] of Object.entries(palette))
  material[id]=new T.MeshStandardMaterial({color,roughness,metalness,...(emissive?{emissive,emissiveIntensity}:{})});
 const bins=new Map();
 function place(id,geom,x,y,z,axis){
  if(axis==='x')geom.rotateZ(Math.PI/2);
  if(axis==='z')geom.rotateX(Math.PI/2);
  geom.translate(x,y,z);
  if(!bins.has(id))bins.set(id,[]);
  bins.get(id).push(geom);
 }
 const box=(id,x,y,z,w,h,d)=>place(id,new T.BoxGeometry(w,h,d),x,y,z);
 const bolt=(x,y,z,axis='x')=>place('edge',new T.CylinderGeometry(.026,.026,.019,6),x,y,z,axis);
 const pipe=(id,x,y,z,r,len,axis)=>place(id,new T.CylinderGeometry(r,r,len,10),x,y,z,axis);
 function beam(id,a,b,width,depth){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),M=A.clone().lerp(B,.5);
  const geom=new T.BoxGeometry(width,A.distanceTo(B),depth);
  geom.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize()));
  place(id,geom,...M.toArray());
 }
 // The two fixed faces of the same portal. Seals stop before the open passage.
 for(const x of [11.77,12.27]){
  const sign=x<12?-1:1;
  for(const z of [90.30,93.70]){
   box('iron',x,1.44,z,.18,2.88,.18);
   box('edge',x+sign*.078,1.44,z,.044,2.79,.105);
   box('joint',x,1.43,z+(z<92?.099:-.099),.173,2.77,.018);
   for(const y of [.23,1.28,2.47])bolt(x+sign*.107,y,z);
   // Plinth against the jamb, entirely outside the gate lane.
   box('iron',x,.13,z+(z<92?-.047:.047),.257,.26,.26);
   box('zinc',x+sign*.112,.40,z,.067,.38,.177);
  }
  box('iron',x,2.852,92,.194,.114,3.54);
  box('edge',x+sign*.11,2.869,92,.032,.036,3.43);
 }
 // The hall wall and upper beam had a thin open join on the low-z side.
 // The return overlaps both castings and is well above and outside the opening.
 box('infill',11.991,4.646,89.785,.416,3.54,.486);
 box('infill',11.985,6.42,89.81,.393,.176,.52);
 box('edge',11.769,4.18,89.777,.042,2.50,.071);
 for(const y of [3.3,4.09,4.88,5.29])bolt(11.744,y,89.777);
 // Faceted sheet-metal cover is anchored to the upper return at x=11.77.
 // Nothing is joined to the kinematic leaf or introduced in its swept plane.
 for(const [a,b] of [
  [[11.75,3.73],[11.52,3.65]],[[11.52,3.65],[11.44,3.50]],
  [[11.44,3.50],[11.44,3.15]],[[11.44,3.15],[11.56,3.01]],
  [[11.56,3.01],[11.76,3.01]]
 ])beam('iron',[...a,92],[...b,92],.056,4.04);
 for(const z of [90.05,93.95]){
  box('zinc',11.61,3.355,z,.341,.62,.045);
  box('iron',11.728,3.49,z,.165,.49,.13);
  box('iron',11.684,3.04,z,.156,.17,.13);
  bolt(11.423,3.45,z+.023,'z');
 }
 // Angled brackets on masonry carry task lamps on both sides of the threshold.
 for(const [x,sign] of [[11.43,-1],[12.68,1]]){
  for(const z of [90.44,93.56]){
   beam('edge',[x-sign*.48,2.76,z],[x,2.54,z],.05,.065);
   box('iron',x-sign*.45,2.77,z,.116,.13,.166);
   box('iron',x,2.588,z,.319,.121,.34);
   box('lens',x,2.523,z,.219,.026,.238);
  }
 }
 for(const z of [90.29,93.72]){
  pipe('tube',11.68,3.11,z,.028,1.14,'y');
  for(const y of [2.67,3.25])box('edge',11.717,y,z,.105,.067,.106);
 }
 const indicator=new T.MeshStandardMaterial({color:0xb96e3e,emissive:0x9d5428,emissiveIntensity:1.55,roughness:.48});
 for(const [x,s] of [[11.632,-1],[12.398,1]]){
  box('iron',x,1.84,93.72,.082,.225,.194);
  box('zinc',x+s*.040,1.84,93.72,.022,.159,.128);
  const light=new T.Mesh(new T.BoxGeometry(.012,.087,.072),indicator);
  light.position.set(x+s*.055,1.84,93.72);group.add(light);
 }
 // A 6 mm rebate covers the concrete seam, with grooves parallel to the travel.
 box('zinc',12.018,.003,92,.78,.009,3.16);
 for(const z of [90.45,93.55])box('edge',12.018,.008,z,.76,.006,.034);
 for(let k=0;k<19;k++)box('joint',12.018,.008,90.59+k*.156,.53,.004,.014);
 for(const [id,geometries] of bins){
  const mesh=new T.Mesh(mergeGeometries(geometries),material[id]);mesh.name='Marché / '+id;group.add(mesh);
  for(const geometry of geometries)geometry.dispose();
 }
 let phase=null;
 model.add(group);
 return {group,get phase(){return phase;},setGate(n,prepared){
  const next=prepared&&n>=.97?'open':!prepared||n===0?'closed':'opening';
  if(next===phase)return;phase=next;
  const [color,glow,power]=next==='open'?[0x8dd3ac,0x469b68,1.0]:next==='opening'?[0xffbf70,0xe68c37,1.65]:[0xad6045,0xa65230,.68];
  indicator.color.setHex(color);indicator.emissive.setHex(glow);indicator.emissiveIntensity=power;
 }};
}
