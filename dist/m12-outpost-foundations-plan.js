import {REFUGE_OUTPOSTS} from './m12-refuge-depth.js?v=cretes-1';
import {REFUGE_SPURS} from './m12-refuge-shell-plan.js';
import {refugeSpur} from './m12-refuge-shell.js?v=refuge-strates-1';

// Sample the actual rocks in both quality profiles rather than extending a
// rectangular mass by eye. This produces the same building transforms on mobile.
export function planM12ExteriorModules(T){
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),material=new T.MeshBasicMaterial({side:T.DoubleSide});
 const profiles=[false,true].map(compact=>REFUGE_SPURS.map((p,i)=>{
  const o=new T.Mesh(refugeSpur(T,p,i,{compact}),material);o.updateMatrixWorld(true);return o;
 }));
 function heights(x,z){
  ray.set(new T.Vector3(x,85,z),down);
  // A sealed mesh also returns the underside. Only the first exposed
  // surface of each quality profile is a valid anchor for an outpost.
  const tops=profiles.map(meshes=>ray.intersectObjects(meshes)[0]?.point.y).filter(Number.isFinite);
  return tops.length?tops:[-25];
 }
 const out=REFUGE_OUTPOSTS.map((p,i)=>{
  const feet=[-1,1].flatMap(s=>[-1,1].map(t=>({x:p.x+p.w*.37*s,z:p.z+p.d*.37*t}))).map(f=>({
   ...f,bottom:Math.min(...heights(f.x,f.z))-.55
  }));
  const samples=[-.46,-.23,0,.23,.46].flatMap(u=>[-.46,-.23,0,.23,.46].flatMap(v=>heights(p.x+p.w*u,p.z+p.d*v)));
  const y=Math.max(p.y,Math.max(...samples)+.27);
  return {...p,y,index:i,feet,roof:i%3===0?'shed':i%3===1?'ridge':'offset'};
 });
 for(const o of profiles.flat())o.geometry.dispose();material.dispose();
 return out;
}
