import {limb,matrix} from './geo.js';
import {basinPlane,profileStrips} from './m01-greenhouse-basin.js';

// Four logistics pallets on the transit quay. Unchanged world positions and
// footprints; planks, blocks and bays are real enough to accept a forklift.
export function addDockLoad(T,batch,M,{x,z,yaw=0,index=0,low=false}){
 const at=matrix([x,0,z]),turn=matrix([x,0,z],[0,yaw,0]);
 const put=(g,m,base,p=null)=>{const a=base.clone();if(p)a.multiply(matrix(p));batch.add(g,m,a,!low);g.dispose();};
 const box=(m,base,p,w,h,d)=>put(new T.BoxGeometry(w,h,d),m,base,p);
 for(const px of [-.50,0,.50]){
  box(M.crateDark,at,[px,.015,0],.148,.03,.934);
  for(const pz of [-.373,0,.373])box(M.crate,at,[px,.069,pz],.138,.078,.164);
 }
 for(let i=0;i<5;i++){
  const pz=-.376+.188*i;
  box(i===1?M.crate:M.plank,at,[0,.121,pz],1.194,.038,.171);
 }
 const rim=(w,d,c)=>[[-w/2+c,-d/2],[w/2-c,-d/2],[w/2,-d/2+c],[w/2,d/2-c],[w/2-c,d/2],[-w/2+c,d/2],[-w/2,d/2-c],[-w/2,-d/2+c]];
 const shell=index%2?M.crateDark:M.crate,trim=index%2?M.steel:M.wire;
 const rings=[[.14,rim(.795,.704,.058)],[.187,rim(.861,.756,.060)],[.724,rim(.861,.756,.060)],[.784,rim(.817,.703,.047)]];
 put(profileStrips(T,rings,.45),shell,turn);
 const lid=[[.767,rim(.821,.716,.052)],[.785,rim(.884,.781,.058)],[.819,rim(.884,.781,.058)],[.835,rim(.831,.730,.049)]];
 put(profileStrips(T,lid,.45),M.crateDark,turn);put(basinPlane(T,lid[3][1],.835),M.crate,turn);
 for(const xLocal of [-.24,.24])for(const s of [-1,1]){
  const sz=s*.379;
  box(trim,turn,[xLocal,.46,sz],.039,.532,.018);
  box(M.steel,turn,[xLocal,.733,sz+s*.007],.082,.071,.016);
 }
 for(const s of [-1,1]){
  const sx=s*.431;
  const vertices=[[sx,.608,-.115],[sx+s*.014,.608,-.115],[sx+s*.014,.608,.115],[sx,.608,.115]];
  for(let i=1;i<vertices.length;i++)put(limb(vertices[i-1],vertices[i],.011,.011,6),M.steel,turn);
 }
 box(M.rust,turn,[.02,.475,.387],.141,.088,.008);
 for(let i=0;i<3;i++)box(M.steel,turn,[.018,.453+i*.023,.392],.087-i*.010,.004,.004);
}
