import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {compactFixedVertices} from './fixed-vertex-packing.js';
import {VESPER_AVENUE as V} from './m00-vesper-plan.js';

const ENTRY=Object.freeze({
 logements:{accent:'olive',fittings:'boites',w:1.04},
 commerces:{accent:'bronze',fittings:'etal',w:1.07},
 bureaux:{accent:'blue',fittings:'hall',w:1.08},
 services:{accent:'blue',fittings:'guichet',w:1.06},
 soins:{accent:'white',fittings:'soins',w:1.13},
});
export function planVesperEntrances(){
 return V.buildings.map((b,index)=>{
  const side=Math.sign(b.x),edge=b.x-side*b.w*.496;
  return {index,side,edge,z:b.z,...ENTRY[b.style],style:b.style};
 });
}
export function attachVesperStreetFinish(T,city,{compact=false}={}){
 const group=new T.Group();group.name='Vesper / boulevard et quai';city.add(group);
 const batches=new Map(),fixed=[];
 const color={stone:0xabaaa0,slate:0x5d686a,bronze:0xa18056,olive:0x839087,blue:0x66869a,
  white:0xc2cec9,metal:0x65717a,glass:0x72939c,trim:0x364950,tactile:0xd9a749};
 const mat=Object.fromEntries(Object.entries(color).map(([k,c])=>[k,new T.MeshStandardMaterial({color:c,roughness:k==='glass'?.24:.74,metalness:k==='glass'?.19:k==='metal'?.44:.04})]));
 mat.glass.emissive.setHex(0x7dafa5);mat.glass.emissiveIntensity=.08;
 function add(k,x,y,z,w,h,d){
  const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);
  if(!batches.has(k))batches.set(k,[]);batches.get(k).push(g);
 }
 for(const p of planVesperEntrances()){
  const {edge:x,side:s,z,w}=p;
  add('trim',x-s*.167,1.09,z,.065,2.184,w*1.72);
  for(const q of [-1,1]){
   add('glass',x-s*.214,1.18,z+q*w*.42,.038,1.91,w*.72);
   add(p.accent,x-s*.243,1.08,z+q*w*.79,.036,2.06,.073);
   add('metal',x-s*.258,.99,z+q*.087,.032,.214,.054);
   add(p.accent,x-s*.245,1.08,z+q*w*.028,.035,2.05,.049);
  }
  add('metal',x-s*.247,2.158,z,.086,.128,w*1.72);
  add('stone',x-s*.321,.039,z,.617,.077,w*2.15);
  add('slate',x-s*.434,.081,z,.419,.015,w*1.67);
  for(let i=0;i<5;i++)add(p.accent,x-s*(.280+i*.073),.094,z,.023,.013,w*1.47);
  add('trim',x-s*.35,2.577,z,.42,.071,4.84);
  for(const u of [-1.57,0,1.57])add(p.accent,x-s*.44,2.53,z+u,.23,.055,1.39);
  if(p.fittings==='boites'){
   add('olive',x-s*.20,1.26,z+1.83,.23,.79,1.04);
   for(const u of [-.32,0,.32])for(const y of [1.01,1.24,1.47]){
    add('metal',x-s*.324,y,z+1.83+u,.061,.16,.28);
    add('trim',x-s*.363,y+.024,z+1.83+u,.022,.03,.175);
   }
  }else if(p.fittings==='etal'){
   add('bronze',x-s*.24,.72,z+1.86,.34,.72,.91);
   add('stone',x-s*.27,1.11,z+1.86,.44,.10,1.21);
   for(const u of [-.40,0,.40])add('olive',x-s*.24,1.186,z+1.86+u,.32,.09,.26);
  }else{
   add('trim',x-s*.235,1.42,z+1.85,.236,.53,.74);
   add(p.accent,x-s*.364,1.49,z+1.85,.031,.29,.576);
   for(let i=0;i<3;i++)add('white',x-s*.388,1.465-i*.056,z+1.85,.016,.018,.38-i*.056);
  }
 }
 // Station: a continuous surface behind the kerb, tactile guidance, three
 // shelter bays, information rail and edge drainage; nothing enters the traffic lane.
 const sx=V.station.x,sz=V.station.z;
 add('stone',sx-1.11,.036,sz,1.88,.071,13.42);
 for(let i=0;i<9;i++){
  const z=sz+(i-4)*1.46;
  add('slate',sx-1.25,.075,z,1.5,.008,1.407);
  for(let j=0;j<(compact?3:5);j++)add('tactile',sx-.39,.086,z-.54+j*(compact?.52:.26),.164,.013,.175);
 }
 for(const t of [-1,0,1]){
  const z=sz+t*3.47;
  add('metal',sx-1.41,3.456,z,.26,.095,3.16);
  add('white',sx-1.41,3.405,z,.127,.019,2.84);
  add('trim',sx-1.98,.401,z,.14,.68,2.54);
  add('glass',sx-1.953,1.24,z,.095,1.015,2.37);
  for(const e of [-1.16,1.16]){
   add('metal',sx-1.90,1.21,z+e,.126,1.01,.077);
   add('stone',sx-1.91,.094,z+e,.291,.153,.188);
  }
  add('bronze',sx-1.858,1.50,z,.049,.081,2.328);
 }
 add('trim',sx-1.29,2.66,sz-2.85,.22,.46,1.94);
 add('blue',sx-1.154,2.70,sz-2.85,.038,.303,1.761);
 for(const u of [-.52,0,.52])add('white',sx-1.128,2.67,sz-2.85+u,.018,.045,.36);
 let triangles=0;
 for(const [k,g] of batches){
  const geom=mergeGeometries(g);g.forEach(p=>p.dispose());compactFixedVertices(T,geom);geom.computeBoundingSphere();
  const o=new T.Mesh(geom,mat[k]);o.name='Vesper / pied de bâtiment et quai / '+k;o.receiveShadow=true;group.add(o);fixed.push(geom);triangles+=geom.index.count/3;
 }
 return {group,stats:()=>({entries:V.buildings.length,platforms:1,draws:fixed.length,triangles}),dispose(){group.removeFromParent();fixed.forEach(g=>g.dispose());Object.values(mat).forEach(m=>m.dispose());}};
}
