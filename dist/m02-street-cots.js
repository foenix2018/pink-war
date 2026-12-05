import {Assembly, limb, matrix} from './geo.js';

// Civilian field cots, fixed into the old medical station envelopes.
export const STREET_COTS=[-5,-3.7,-2.4].map(x=>Object.freeze({x,z:58,hx:.55,hz:1,y:0,height:.44,surface:'concrete'}));
export function buildStreetCots(T,root,{M,low=false}){
 const batch=new Assembly();
 const put=(g,m,p=null)=>{batch.add(g,m,p,!low);g.dispose();};
 const rod=(m,a,b,r)=>put(limb(a,b,r,r,6),m);
 const box=(m,p,w,h,d)=>put(new T.BoxGeometry(w,h,d),m,matrix(p));
 for(const {x,z} of STREET_COTS){
  for(const s of [-1,1]){
   const X=x+s*.454;
   const pts=[[X,.375,z-.925],[X,.398,z-.82],[X,.398,z+.82],[X,.375,z+.925]];
   put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),low?8:12,.027,6,false),M.iron);
   for(const [a,b] of [[-.62,.55],[.62,-.55]]){
    rod(M.iron,[X,.036,z+a],[X,.391,z+b],.023);
    box(M.black,[X,.018,z+a],.095,.035,.115);
   }
   for(const q of [-1,1])rod(M.dark,[X,.376,z+q*.855],[X+s*.027,.373,z+q*.961],.020);
  }
  for(const s of [-1,1])rod(M.iron,[x-.444,.38,z+s*.818],[x+.444,.38,z+s*.818],.025);
  const clothY=(x,z)=>.418-.043*(1-(x/.4395)**2)+Math.sin(z*18+x*11)*.006;
  const stampCloth=(material,d,centre,offset=0)=>{
   const surface=new T.PlaneGeometry(.879,d,low?5:7,d<.05?1:(low?8:12)).rotateX(-Math.PI/2),p=surface.attributes.position;
   for(let i=0;i<p.count;i++){
    const X=p.getX(i),Z=p.getZ(i)+centre;
    p.setXYZ(i,X,clothY(X,Z)+offset,Z);
   }
   surface.computeVertexNormals();put(surface,material,matrix([x,0,z]));
  };
  stampCloth(M.warning,1.66,0);
  for(const zOff of [-.68,.64])stampCloth(M.plaster,.039,zOff,.004);
 }
 const meshes=batch.build(root);
 for(const item of batch.items)item.geometry.dispose();
 return meshes;
}
