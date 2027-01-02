import {createDoorReaderBank} from './aegis-door-reader-runtime.js?v=1';
import {RD_AIRLOCK_DOORS} from './aegis-rd-layout.js';

// The original GLB contains the small reader casing, turquoise screen and
// knob merged into three *material* batches. Retire only the 8 exact pieces
// from each batch, and only if all three authored triangle signatures match.
// This also accepts the existing N-07 titanium cut (same original reader
// triangles), preserving the partitioned entry meshes and native indicators.
const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const expected={body:28,screen:28,button:44};
function volume(x,y,z,hw,hh,hd){const e=.002;return [[x-hw-e,y-hh-e,z-hd-e],[x+hw+e,y+hh+e,z+hd+e]];}
const readers=RD_AIRLOCK_DOORS.flatMap(d=>[-1,1].flatMap(side=>[-1,1].map(face=>{
 const x=side*2.07,z=d.z+face*.30;
 return {id:d.id,side,face,x,z,boxes:{body:volume(x,1.29,z,.145,.215,.06),screen:volume(x,1.37,z+face*.07,.095,.095,.0075),button:volume(x,1.19,z+face*.07,.06,.05,.06)}};
})));
function roleOf(mesh){
 // The sole N07 replacement has the authentic name in its extras.
 const name=normalize(mesh.userData?.pwNanoReplaces||mesh.name);
 if(name.startsWith('01titanebordmachine'))return 'button';
 if(name.startsWith('01signalnanites'))return 'screen';
 if(name.startsWith('10jointsepdm'))return 'body';
 return null;
}
export function planRDOldReaderRetirement(T,root){
 root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),q=new T.Vector3(),counts=readers.map(()=>({body:0,screen:0,button:0})),changes=[];
 root.traverse(o=>{
  const role=roleOf(o);if(!role||!o.isMesh||!o.geometry?.index||o.geometry.groups.length>1)return;
  const g=o.geometry,idx=g.index.array,positions=g.attributes.position,xform=inv.clone().multiply(o.matrixWorld),coords=new Float64Array(positions.count*3);
  for(let i=0;i<positions.count;i++){q.fromBufferAttribute(positions,i).applyMatrix4(xform);coords.set(q.toArray(),i*3);}
  const keep=[];
  for(let n=0;n<idx.length;n+=3){const a=idx[n]*3,b=idx[n+1]*3,c=idx[n+2]*3,which=readers.findIndex(r=>{const [lo,hi]=r.boxes[role];return [a,b,c].every(i=>coords[i]>=lo[0]&&coords[i]<=hi[0]&&coords[i+1]>=lo[1]&&coords[i+1]<=hi[1]&&coords[i+2]>=lo[2]&&coords[i+2]<=hi[2]);});
   if(which>=0)counts[which][role]++;else keep.push(idx[n],idx[n+1],idx[n+2]);
  }
  if(keep.length!==idx.length)changes.push({g,next:new idx.constructor(keep)});
 });
 const ok=counts.length===8&&counts.every(c=>Object.keys(expected).every(k=>c[k]===expected[k]));
 return {ok,counts,total:counts.reduce((n,c)=>n+c.body+c.screen+c.button,0),apply(){if(!ok)return false;for(const {g,next}of changes){g.setIndex(new T.BufferAttribute(next,1));g.computeBoundingSphere();}return true;}};
}
export function installRDReaderArt(T,root,entry,airlock,{low=false}={}){
 if(!root||!entry||!airlock)return null;
 const old=planRDOldReaderRetirement(T,root);if(!old.ok){console.warn('AEGIS / lecteurs natifs conservés : signature différente',old.counts);return null;}
 let snap=airlock.snapshot();const frames=readers.map(r=>({x:r.x,y:0,z:r.z-r.face*.06,yaw:r.face>0?0:Math.PI,toward:r.side*r.face,
  phase:()=>{const s=snap[r.id];return snap.pending===r.id||Math.abs(s.open-s.requested)>.015?1:s.open>.96?2:0;}}));
 const bank=createDoorReaderBank(T,frames,{low,title:'COMMANDE SAS'});bank.root.name='AEGIS / sas A-B · lecteurs Blender';bank.root.userData.toujoursVu=true;
 // Commit the precise removal only after the replacement geometry, texture
 // and bank exist. Placement is inside the native jamb's original envelope.
 if(!old.apply()){bank.dispose();return null;}entry.add(bank.root);
 return{root:bank.root,retired:old.total,update(){snap=airlock.snapshot();bank.update();},snapshot:bank.snapshot,dispose:bank.dispose};
}
