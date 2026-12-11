import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {compactFixedVertices} from './fixed-vertex-packing.js';

// The room itself is fixed at x=180; these coordinates are local to its shell.
export const TILLEULS_DECOR=Object.freeze({
 floor:{centerY:0.006,span:12.10,front:4.7,back:-14.17},
 side:{x:6.14,depth:19.2,bottom:.29,top:4.71},
 ceiling:{centerY:4.805,headroom:4.76},
 assets:['sol','parois','plafond'],
});
export function createTilleulsDecor(T,ward,{compact=false}={}){
 const group=new T.Group();group.name='Tilleuls / finitions du complexe';ward.add(group);
 const batches=new Map(),fixed=[];
 const spec={
  terrazzo:[0x8e9b9e,.87,.02],joint:[0x667779,.94,.02],floorStripe:[0x727d7b,.84,.05],
  enamel:[0xabbcc0,.73,.02],laminate:[0x5b797d,.75,.03],charcoal:[0x344954,.71,.22],
  frame:[0x748e95,.65,.29],lining:[0x829494,.91,.01],white:[0xbbc5c6,.80,.02],
  lens:[0xb8c9c3,.58,.09],
 };
 const mats=Object.fromEntries(Object.entries(spec).map(([id,[color,roughness,metalness]])=>[id,new T.MeshStandardMaterial({color,roughness,metalness})]));
 mats.lens.emissive.setHex(0xc3e7e1);mats.lens.emissiveIntensity=.58;
 const def=(key,x,y,z,w,h,d)=>{
  const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);
  if(!batches.has(key))batches.set(key,[]);
  batches.get(key).push(g);
 };
 const {floor,side,ceiling}=TILLEULS_DECOR;
 const span=floor.front-floor.back,tiles=compact?5:7;
 def('joint',0,floor.centerY-.009,(floor.front+floor.back)/2,floor.span,.018,span);
 for(let i=0;i<tiles;i++)for(let j=0;j<8;j++){
  const w=floor.span/tiles,d=span/8,x=(i+.5-tiles/2)*w,z=floor.back+(j+.5)*d;
  def(i===0||i===tiles-1?'floorStripe':'terrazzo',x,floor.centerY,z,w-.027,.013,d-.024);
 }
 // Flush wayfinding stripes are in the corridor surface, not a new step or obstacle.
 for(const s of [-1,1])def('laminate',s*3.48,.016,-4.75,.062,.007,18.55);
 for(const s of [-1,1]){
  const n=compact?7:9,d=side.depth/n;
  def('charcoal',s*(side.x-.017),.26,-4.45,.077,.16,side.depth);
  for(let k=0;k<n;k++){
   const z=-14.05+(k+.5)*d;
   def('laminate',s*side.x,.81,z,.058,.92,d-.035);
   def('enamel',s*side.x,2.95,z,.049,3.26,d-.035);
   if(k%2===0){
    def('frame',s*(side.x-.036),3.97,z,.058,.54,1.01);
    for(let i=0;i<5;i++)def('charcoal',s*(side.x-.072),3.776+i*.094,z,.025,.048,.865);
   }
  }
  def('frame',s*(side.x-.055),1.298,-4.45,.080,.067,side.depth-.28);
 }
 // End wall service lattice behind the original capsules; never in front.
 for(let i=-2;i<=2;i++){
  const x=i*2.35;
  def('enamel',x,2.97,-14.295,2.27,3.58,.075);
  def('laminate',x,.80,-14.271,2.27,1.57,.08);
  if(i%2!==0){
   def('charcoal',x,3.34,-14.230,1.43,.57,.06);
   for(let j=0;j<7;j++)def('frame',x,3.142+j*.065,-14.193,1.27,.024,.021);
  }
 }
 for(const s of [-1,1]){
  for(let i=0;i<8;i++){
   const z=-13.30+i*2.35;
   def('white',s*3.08,ceiling.centerY,z,5.75,.095,2.26);
   if(i%2===0){
    def('charcoal',s*2.04,ceiling.centerY-.062,z,1.18,.032,.77);
    def('lining',s*2.04,ceiling.centerY-.086,z,1.08,.026,.655);
    for(let j=0;j<4;j++)def('frame',s*2.04,ceiling.centerY-.106,z+(j-1.5)*.136,.94,.02,.036);
   }
  }
 }
 def('charcoal',0,ceiling.centerY-.039,-4.95,.49,.077,18.55);
 for(const z of [-11.1,-7.2,-3.3,.6])def('lens',0,ceiling.centerY-.086,z,.14,.032,2.68);
 // Clinician side stations: glass sample trays, instrument bases and fabric-fronted supply storage.
 for(const s of [-1,1]){
  const x=s*5.16,z=s<0?-5.91:-5.41;
  def('charcoal',x,.412,z,.62,.753,1.49);
  def('white',x,.837,z,.72,.10,1.62);
  for(const dz of [-.54,-.22,.13,.46]){
   def('enamel',x-s*.347,.52,z+dz,.032,.36,.25);
   def('frame',x-s*.367,.569,z+dz,.023,.047,.154);
  }
  def('lining',x,.94,z+.31,.49,.116,.44);
  def('white',x,.991,z+.31,.44,.038,.39);
  for(const dz of [-.47,-.28,-.09]){
   def('charcoal',x,.898,z+dz,.233,.032,.107);
   def('lens',x,.924,z+dz,.123,.022,.061);
  }
  def('frame',s*5.70,.985,z,.24,.14,.06);
  def('charcoal',s*5.74,1.36,z,.075,.64,.057);
 }
 let triangles=0;
 for(const [id,pieces] of batches){
  const g=mergeGeometries(pieces);pieces.forEach(p=>p.dispose());compactFixedVertices(T,g);g.computeBoundingSphere();
  const o=new T.Mesh(g,mats[id]);o.name='Tilleuls / '+id;o.receiveShadow=true;group.add(o);fixed.push(g);
  triangles+=g.index.count/3;
 }
 return {group,stats:()=>({areas:3,draws:fixed.length,triangles}),dispose(){group.removeFromParent();fixed.forEach(g=>g.dispose());Object.values(mats).forEach(m=>m.dispose());}};
}
