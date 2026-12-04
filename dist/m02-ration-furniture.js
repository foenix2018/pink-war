import {limb,matrix} from './geo.js';
import {basinPlane,profileStrips} from './m01-greenhouse-basin.js';

// Reclaimed timber on two salvaged folding frames; keep the two original
// collider footprints and share the enclave's material batches.
export function addRationFurniture(T,batch,M,{x,tableZ,benchZ,low=false}){
 const put=(geometry,material,z,at=null)=>{
  const transform=matrix([x,0,z]);if(at)transform.multiply(at);
  batch.add(geometry,material,transform,!low);geometry.dispose();
 };
 const outline=(cx,cz,w,d,c)=>[[-w/2+c,-d/2],[w/2-c,-d/2],[w/2,-d/2+c],
  [w/2,d/2-c],[w/2-c,d/2],[-w/2+c,d/2],[-w/2,d/2-c],[-w/2,-d/2+c]]
  .map(([px,pz])=>[px+cx,pz+cz]);
 function plank(material,z,cx,cz,w,d,h,thickness,c){
  const outer=outline(cx,cz,w,d,c),inner=outline(cx,cz,w-.026,d-.025,c*.78);
  put(profileStrips(T,[[h-thickness,inner],[h-thickness+.012,outer],[h-.013,outer],[h,inner]],.42),material,z);
  put(basinPlane(T,inner,h),material,z);
  put(basinPlane(T,inner,0).rotateX(Math.PI).translate(0,h-thickness,2*cz),material,z);
 }
 const rod=(material,z,a,b,r=.022)=>put(limb(a,b,r,r,6),material,z);
 const pin=(z,px,y,pz)=>put(new T.CylinderGeometry(.018,.021,.009,6),M.steel,z,matrix([px,y+.004,pz]));
 for(const [z,h,d,num] of [[tableZ,.82,.9,4],[benchZ,.54,.5,2]]){
  const board=d/num;
  for(let i=0;i<num;i++){
   const pz=-d/2+board*(i+.5),end=i===1?.022:0;
   plank(i%3===1?M.seat:M.plank,z,end/2,pz,3.2-end,board-.008,h,.053,.041);
   for(const px of [-1.235,1.235])pin(z,px,h,pz);
  }
  for(const px of [-1.235,1.235]){
   const f=d*.44, u=d*.28;
   // Narrow crossheads, splayed tube legs and bearing pads, not solid panels.
   plank(M.steel,z,px,0,.142,d-.056,h-.051,.043,.027);
   plank(M.seat,z,px,0,.147,d-.046,.027,.027,.026);
   for(const s of [-1,1])rod(M.steel,z,[px,.027,s*f],[px,h-.087,s*u],.031);
   rod(M.steel,z,[px,.15,-f*.81],[px,.15,f*.81],.024);
   rod(M.steel,z,[px,.144,0],[px-Math.sign(px)*.44,h-.099,0],.021);
  }
  rod(M.steel,z,[-1.235,h-.109,0],[1.235,h-.109,0],.025);
 }
 const turn=(m,z,px,pz,shape,n)=>put(new T.LatheGeometry(shape.map(v=>new T.Vector2(...v)),n),m,z,matrix([px,.82,pz]));
 for(const [px,pz] of [[-1.10,-.17],[-.44,.18],[.47,-.15],[1.07,.15]]){
  // Individual tin bowls have a folded lip and visible hollow interior.
  turn(M.white,tableZ,px,pz,[[0,.003],[.066,.003],[.081,.018],[.107,.057],[.109,.064],
    [.101,.067],[.095,.055],[.076,.021],[.055,.011],[0,.011]],low?10:14);
  rod(M.steel,tableZ,[px+.08,.831,pz+.11],[px+.204,.838,pz+.067],.008);
 }
 // Carafe with a stepped shoulder and separately fitted threaded cap.
 turn(M.can,tableZ,.09,.13,[[0,.003],[.073,.003],[.083,.015],[.083,.151],
  [.070,.191],[.032,.22],[.031,.247],[0,.247]],low?10:14);
 put(new T.CylinderGeometry(.037,.037,.026,10),M.steel,tableZ,matrix([.09,1.072,.13]));
 plank(M.crateDark,tableZ,.03,-.20,.34,.26,.852,.026,.05);
 for(const pz of [-.30,-.10])plank(M.crate,tableZ,.03,pz,.337,.036,.877,.025,.014);
}
