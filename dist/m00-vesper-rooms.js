import {compactFixedVertices} from './fixed-vertex-packing.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

// Story spaces, not new paths: keep the transport lanes, axial medical view
// and boulevard sightlines free. Dimensions below are in metres.
export const VESPER_ROOM_CATALOG=Object.freeze({
 promenade:{space:'city',stage:[0,1,2,3,5],range:[9.28,12,-39,19]},
 station:{space:'city',stage:[0,1,2,3,5],range:[-11.82,-9.25,-57,-43]},
 archives:{space:'archive',stage:[1],range:[-4.9,-1.7,-41.8,-38.9]},
 ward:{space:'ward',stage:[4],range:[-6,6,-13.6,1.9]},
 return:{space:'ruins',stage:[5],range:[-4.8,4.5,-28,-10]}
});

export function createVesperRoomDetails(T,{city,archive,ward,ruins},{compact=false}={}){
 const byRoot={city,archive,ward,ruins},group={},batch=new Map(),fixed=[];
 const col={mineral:0x9ca5a3,metal:0x4c6066,trim:0x25383d,warm:0x996c49,clinical:0xbdccd0,paint:0x648a86,amber:0xc2a36d};
 const mat=Object.fromEntries(Object.entries(col).map(([k,color])=>[k,new T.MeshStandardMaterial({color,roughness:k==='metal'?.53:.77,metalness:['metal','trim'].includes(k)?.38:.06})]));
 const round=compact?8:12,object=new T.Object3D(),dir=new T.Vector3(),axis=new T.Vector3(0,1,0);
 let parts=0,triangles=0,counts={};
 for(const [k,name] of Object.entries(VESPER_ROOM_CATALOG)){
  const g=new T.Group();g.name='Vesper / mobilier '+k;group[k]=g;byRoot[name.space].add(g);
 }
 let room='promenade';
 function add(g,k,pos,rot){
  object.position.set(...pos);object.rotation.set(...(rot||[0,0,0]));object.updateMatrix();g.applyMatrix4(object.matrix);
  const geo=g.index?g.toNonIndexed():g;if(geo!==g)g.dispose();
  const id=room+'/'+k;if(!batch.has(id))batch.set(id,[]);batch.get(id).push(geo);parts++;counts[room]=(counts[room]||0)+1;
 }
 function hull(k,p,w,h,d,c=.055,rot){
  c=Math.min(c,w*.27,h*.42);const path=new T.Shape();
  const v=[[-w/2+c,-h/2],[w/2-c,-h/2],[w/2,-h/2+c],[w/2,h/2-c],[w/2-c,h/2],[-w/2+c,h/2],[-w/2,h/2-c],[-w/2,-h/2+c]];
  v.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));path.closePath();
  const g=new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);add(g,k,p,rot);
 }
 function post(k,x,y,z,top,bottom,h,rot){
  add(new T.CylinderGeometry(top,bottom,h,round),k,[x,y,z],rot);
 }
 function tube(k,a,b,r=.04){
  dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const length=dir.length();
  const q=new T.Quaternion().setFromUnitVectors(axis,dir.normalize()),e=new T.Euler().setFromQuaternion(q);
  post(k,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,r,length,[e.x,e.y,e.z]);
 }
 const rot=y=>[0,y,0], quarter=rot(Math.PI/2);
 // Promenade: backed timber seats and refuse sorting, planted ends.
 for(const z of [12,1,-17,-26,-35]){
  const x=10.63;
  hull('mineral',[x,.16,z],1.61,.14,.77,.055,quarter);
  for(const end of [-1,1]){
   const zz=z+end*.62;
   tube('metal',[x-.24,.21,zz],[x-.23,.56,zz],.052);
   tube('metal',[x+.25,.21,zz],[x+.34,1.00,zz],.045);
  }
  for(const d of [-.21,0,.21])hull('warm',[x+d,.58,z],1.55,.062,.17,.025,quarter);
  for(const y of [.76,.93])hull('warm',[x+.32,y,z],1.55,.115,.07,.027,quarter);
 }
 for(const z of [9,-15,-33]){
  const x=11.42;
  hull('metal',[x,.58,z],.74,.91,.62,.13);
  hull('trim',[x,.86,z+.325],.49,.21,.03,.044);
  hull('paint',[x-.14,.78,z+.35],.15,.048,.025,.02);
  hull('amber',[x+.14,.78,z+.35],.15,.048,.025,.02);
  hull('mineral',[x,.145,z],.85,.15,.68,.044);
 }
 // Vesper Central: readable rail furniture only inside the covered strip.
 room='station';
 for(const z of [-54.4,-45.28]){
  const x=-10.31;
  post('metal',x,.65,z,.083,.101,1.10);
  hull('trim',[x,1.39,z],.57,.57,.17,.10,quarter);
  hull('paint',[x+.095,1.47,z],.41,.24,.021,.036,quarter);
  hull('amber',[x+.113,1.29,z],.21,.065,.028,.019,quarter);
  hull('mineral',[x,.16,z],.42,.14,.42,.045,quarter);
 }
 for(let i=0;i<10;i++)hull('amber',[-9.55,.192,-54.4+i*1.14],.87,.016,.17,.008,quarter);
 for(const x of [-10.40,-11.15]){
  const z=-55.72;
  hull('metal',[x,.56,z],.60,.79,.53,.065);
  hull('trim',[x,.80,z+.285],.42,.135,.026,.035);
  hull('paint',[x,.68,z+.286],.27,.039,.017,.012);
  post('trim',x,.19,z,.25,.24,.16);
 }
 // Civil archives: gooseneck stems and a real peripheral ledge. The family
 // image and its frame are original and untouched.
 room='archives';
 for(const x of [-3.61,-2.16]){
  const z=-40.02;
  hull('mineral',[x,.15,z],.45,.14,.46,.045);
  tube('metal',[x,.22,z],[x,.90,z],.063);
  tube('metal',[x,.90,z],[x,.99,z+.14],.063);
  hull('trim',[x,.98,z+.19],.30,.16,.28,.05);
 }
 hull('paint',[-2.81,.94,-39.55],1.62,.092,.40,.043);
 hull('metal',[-2.96,1.02,-39.54],.43,.081,.215,.025,[-.17,.18,0]);
 for(const x of [-3.07,-2.96,-2.85])hull('amber',[x,1.06,-39.48],.049,.026,.037,.008);
 // Medical wing: recessed side preparation zones, maintenance tubing and
 // a continuous central corridor. Neither cradle position nor light changes.
 room='ward';
 for(const s of [-1,1]){
  for(const z of [-12.65,-10.65,-8.65]){
   const x=s*5.49;
   hull('clinical',[x,.65,z],1.77,1.29,.73,.11,quarter);
   hull('trim',[x-s*.372,1.286,z],1.82,.095,.64,.035,quarter);
   for(const y of [.33,.68,1.025]){
    hull('paint',[x-s*.380,y,z],1.61,.24,.045,.045,quarter);
    hull('metal',[x-s*.413,y+.044,z],.53,.042,.044,.014,quarter);
   }
   for(const dz of [-.59,.48]){
    post('trim',x,.103,z+dz,.155,.145,.12);
    post('metal',x,.147,z+dz,.061,.071,.11);
   }
   hull('clinical',[x,1.49,z+.39],.49,.26,.41,.068,quarter);
   hull('amber',[x-s*.217,1.49,z+.39],.25,.092,.019,.016,quarter);
  }
  for(const z of [-12,-10.2,-8.4,-6.6,-4.8,-3.0,-1.2,.6]){
   hull('metal',[s*5.73,2.13,z],.13,.14,.44,.038);
   for(const y of [2.07,2.20])tube('paint',[s*5.70,y,z-.91],[s*5.70,y,z+.91],.042);
  }
  const x=s*4.77,z=-1.52;
  hull('metal',[x,.91,z],1.55,.10,.64,.042,quarter);
  for(const dz of [-.66,.66]){
   tube('metal',[x,.19,z+dz],[x,.89,z+dz],.069);
   post('trim',x,.12,z+dz,.15,.16,.12);
  }
  hull('clinical',[x,.995,z+.47],.44,.15,.41,.042,quarter);
  hull('paint',[x,1.05,z-.30],.61,.21,.36,.065,quarter);
  // Raised wall plates identify the two prep lanes without floating text.
  hull('trim',[s*5.90,1.57,-1.44],1.66,.36,.13,.051,quarter);
  hull('clinical',[s*5.816,1.575,-1.44],1.02,.089,.030,.023,quarter);
 }
 // Returning to the boulevard: overturned cart and retained planter shards.
 // Broken possessions stay close to the curb and out of the street axis.
 room='return';
 for(const [x,z,sign] of [[-3.98,-13.4,-1],[3.65,-20.4,1],[-3.77,-25.1,-1]]){
  const rr=[.12,sign*.40,sign*.31];
  hull('metal',[x,.22,z],.83,.21,.64,.084,rr);
  hull('warm',[x,.31,z+.18],.65,.083,.30,.055,rr);
  for(const d of [-.23,.23])post('trim',x+d,.172,z-.35,.15,.15,.10,[0,0,Math.PI*.50]);
  tube('metal',[x-sign*.21,.19,z+.27],[x-sign*.51,.42,z+.62],.057);
  tube('metal',[x-sign*.51,.42,z+.62],[x-sign*.62,.44,z+.55],.059);
  for(const [i,dz] of [-.43,.53,.86].entries()){
   const shape=new T.TetrahedronGeometry(.42-i*.073);shape.scale(1.33,.5,.75);
   add(shape,'mineral',[x+sign*.17*(i+1),.115,z+dz],[.31,i*.44,.119]);
  }
 }
 for(const [id,pieces] of batch){
  const [key,m]=id.split('/'),g=mergeGeometries(pieces);
  for(const p of pieces)p.dispose();
  if(!g)throw new Error('Vesper room furniture batch invalid: '+id);
  triangles+=(g.index?.count??g.attributes.position.count)/3;compactFixedVertices(T,g);g.computeBoundingSphere();
  const mesh=new T.Mesh(g,mat[m]);mesh.name=id;group[key].add(mesh);fixed.push(g);
 }
 return {groups:group,stats:()=>({parts,triangles,draws:fixed.length,rooms:{...counts},drawsByRoom:Object.fromEntries(Object.entries(group).map(([k,g])=>[k,g.children.length]))}),dispose(){
  Object.values(group).forEach(g=>g.removeFromParent());fixed.forEach(g=>g.dispose());Object.values(mat).forEach(m=>m.dispose());
 }};
}
