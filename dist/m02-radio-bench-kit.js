import {Assembly,bevelBox,limb,matrix} from './geo.js';

// Domestic traces at the enclave listening post: the patch panel is wired
// to the rear of the table, and the analog log survives without power.
export function attachM02RadioBenchKit(T,parent,o,M,{low=false}={}){
 const group=new T.Group();group.name='N02 / accessoires du local radio';parent.add(group);
 const a=new Assembly(),base=o.height,X=o.x,Z=o.z;
 const at=(x,y,z)=>[x+X,y+base,z+Z];
 const geo=(g,m,p)=>{a.add(g,m,p,false);g.dispose();};
 const p=(m,x,y,z,w,h,d,r=.013,angle=0)=>geo(bevelBox(w,h,d,Math.min(r,h*.32,d*.25),1),m,matrix(at(x,y,z),[0,angle,0]));
 const tube=(m,u,v,r,s=6)=>geo(limb(at(...u),at(...v),r,r,s),m);
 const cable=(m,keypoints,r=.012)=>{
  const path=new T.CatmullRomCurve3(keypoints.map(x=>new T.Vector3(...at(...x))));
  geo(new T.TubeGeometry(path,low?12:18,r,5,false),m);
 };
 const mx=-1.375, mz=.176;
 // Earcups with real rims, hinges and two padded headband straps.
 for(const s of [-1,1]){
  const cx=mx+s*.098;
  geo(new T.CylinderGeometry(.047,.046,.054,12),M.dark,matrix(at(cx,.035,mz),[0,0,Math.PI/2]));
  geo(new T.TorusGeometry(.040,.012,4,12),M.steel,matrix(at(cx+s*.025,.035,mz),[0,Math.PI/2,0]));
  tube(M.steel,[cx,.045,mz-.021],[cx,.063,mz-.062],.008);
 }
 for(const s of [-1,1]){
  const arr=[];for(let i=0;i<9;i++){const t=i/8*Math.PI;arr.push([mx+Math.cos(t)*.102,.024+.038*Math.sin(t),mz-.033-.105*Math.sin(t)+s*.009]);}
  cable(s===-1?M.dark:M.plate,arr,.013);
 }
 cable(M.dark,[[mx+.11,.026,mz+.024],[mx+.21,.022,mz+.053],[mx+.27,.018,mz+.124],[mx+.20,.016,mz+.164],[mx+.17,.018,mz+.132]],.008);
 // Flush auxiliary box: the spare ports and their cable halves stay behind
 // the active mission switch rather than cutting across the usable surface.
 p(M.plate,-.32,.044,-.326,.60,.088,.228,.012);
 for(let i=0;i<5;i++){
  const x=-.54+i*.104;
  geo(new T.TorusGeometry(.019,.004,4,9),M.steel,matrix(at(x,.058,-.208)));
 }
 for(const [x,dest] of [[-.54,-1.03],[-.332,-.94],[-.124,.98]]){
   cable(M.dark,[[x,.060,-.201],[x,.041,-.146],[x+.026,.017,-.09],[dest,.024,-.146],[dest,.077,-.201]],.011);
 }
 // Hard-backed log and handwritten traces, not a duplicate interaction.
 p(M.woodDark,1.31,.015,.176,.282,.030,.216,.009,.09);
 p(M.paper,1.31,.034,.176,.255,.014,.187,.005,.09);
 for(let j=0;j<5;j++)p(j===0?M.rust:M.dark,1.317,.042,.113+j*.028,.17-j*.011,.002,.003,.001,.09);
 tube(M.steel,[1.437,.019,.106],[1.489,.021,.236],.008);
 const batches=a.build(group);return {groups:3,batches:batches.length};
}
