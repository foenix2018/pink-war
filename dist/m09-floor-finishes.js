import {DATA} from './m09-data.js';

// All round terraces are structures authored in Blender. Their walking surfaces
// are retagged without altering the primitive positions or index winding.
export const GARDEN_FLOORS=Object.freeze(Object.fromEntries([
 ['access','pavers','concrete'],['research','serre','concrete'],['landing','pavers','concrete'],
 ['pavilion','serre','concrete'],['bridge','walkSteel','metal'],['meeting','terraceStone','concrete'],
 ['core','wetDeck','concrete'],['control','walkSteel','metal'],['liberation','terraceStone','concrete'],
 ['extraction','pad','tarmac']
].map(([id,material,surface])=>[id,Object.freeze({material,surface})])));
export const GARDEN_FLOOR_REPORT=Object.freeze(DATA.platforms.map(({id})=>Object.freeze([id,GARDEN_FLOORS[id].material])));
const ordered=DATA.platforms.map(p=>({...p,maxRadius2:(p.r+.13)**2}));
const at=(x,y,z,tolerance)=>ordered.find(p=>Math.abs(y-p.y)<tolerance&&(x-p.x)**2+(z-p.z)**2<p.maxRadius2);
export function gardenSurface({x,z,elevation=0}){
 const p=at(x,elevation,z,.08);
 return p?GARDEN_FLOORS[p.id].surface:'metal';
}

export function splitGardenDeck(T,geometry){
 const index=geometry.index.array, pos=geometry.attributes.position.array, norm=geometry.attributes.normal.array;
 const tags=[],buckets=new Map();
 for(let i=0;i<index.length;i+=3){
  const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3;
  let tag='deck'; // keep original texture on narrow risers and closures
  if(norm[a+1]+norm[b+1]+norm[c+1]>2.26&&Math.max(pos[a+1],pos[b+1],pos[c+1])-Math.min(pos[a+1],pos[b+1],pos[c+1])<.075){
   const y=(pos[a+1]+pos[b+1]+pos[c+1])/3;
   const p=at((pos[a]+pos[b]+pos[c])/3,y,(pos[a+2]+pos[b+2]+pos[c+2])/3,.033);
   tag=p?GARDEN_FLOORS[p.id].material:'walkSteel';
  }
  tags.push(tag);buckets.set(tag,(buckets.get(tag)||0)+3);
 }
 const targets=new Map([...buckets].map(([tag,size])=>[tag,{data:new index.constructor(size),cursor:0}]));
 for(let i=0,j=0;i<index.length;i+=3,j++){
  const out=targets.get(tags[j]);out.data.set(index.subarray(i,i+3),out.cursor);out.cursor+=3;
 }
 return [...targets].map(([material,{data}])=>{
  const g=new T.BufferGeometry(),bounds=new T.Box3(),point=new T.Vector3();
  for(const [name,attr] of Object.entries(geometry.attributes))g.setAttribute(name,attr);
  for(const i of data)bounds.expandByPoint(point.fromArray(pos,i*3));
  g.setIndex(new T.BufferAttribute(data,1));g.boundingBox=bounds.expandByScalar(.025);g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere());
  g.userData.webgpuShape='blender';return {material,geometry:g,triangles:data.length/3};
 });
}
