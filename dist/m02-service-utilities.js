import {limb,matrix} from './geo.js';

// Wall-mounted spillover utilities: kept above the two door headers, with
// drops only on the wall bays between the two openings.
export function addServiceCableTray(T,batch,M,{low,indicators}){
 const put=(g,m,at=null)=>{batch.add(g,m,at,!low);g.dispose();};
 const box=(m,p,w,h,d)=>put(new T.BoxGeometry(w,h,d),m,matrix(p));
 const run=(m,a,b,r=.012)=>put(limb(a,b,r,r,6),m);
 for(let i=0;i<10;i++){
  const x=13.67+2.74*i;
  box(M.steel,[x,2.528,90.23],2.698,.05,.22);
  box(M.steel,[x,2.574,90.337],2.698,.061,.024);
  box(M.steel,[x,2.574,90.114],2.698,.061,.024);
  box(M.wire,[x-1.37,2.59,90.124],.115,.186,.137);
  box(M.steel,[x-1.37,2.515,90.235],.089,.046,.255);
 }
 for(const [z,y,m] of [[90.167,2.576,M.wire],[90.202,2.581,M.pipe],[90.239,2.574,M.wire],[90.274,2.581,M.pipe]]){
  run(m,[12.31,y,z],[39.64,y,z],.017);
 }
 [15.9,25.9,30.5,37.9].forEach((x,i)=>{
  box(M.wire,[x,2.02,90.10],.284,.362,.097);
  box(M.steel,[x,2.039,90.173],.252,.293,.059);
  box(M.wire,[x+.032,2.022,90.205],.121,.082,.021);
  box(indicators[i%indicators.length],[x+.035,2.03,90.218],.056,.016,.005);
  for(const s of [-1,1]){
   const X=x+s*.066;
   run(M.pipe,[X,2.606,90.25],[X,2.485,90.25],.014);
   run(M.pipe,[X,2.485,90.25],[X,2.415,90.167],.014);
   run(M.pipe,[X,2.415,90.167],[X,2.186,90.167],.014);
  }
 });
}

// Pipework stays at the opposite wall, with flanged unions, stand-off
// brackets and return bends that terminate in the masonry.
export function addServicePipes(T,batch,M,{low}){
 const put=(g,m,at=null)=>{batch.add(g,m,at,!low);g.dispose();};
 const rod=(m,a,b,r=.04)=>put(limb(a,b,r,r,low?8:12),m);
 const rect=(m,p,w,h,d)=>put(new T.BoxGeometry(w,h,d),m,matrix(p));
 for(const y of [2.15,2.4]){
  const z=93.80,x0=12.4,x1=39.62;
  rod(M.pipe,[x0,y,z],[x1,y,z],.042);
  for(const [x,s] of [[x0,1],[x1,-1]]){
   const pts=[[x+s*.14,y,z],[x,y,z],[x-s*.09,y,z+.04],[x-s*.13,y,z+.12],[x-s*.13,y,z+.19]];
   put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),low?6:9,.042,8,false),M.pipe);
   rod(M.steel,[x-s*.13,y,z+.14],[x-s*.13,y,z+.197],.064);
  }
  for(const x of [15.4,22.0,28.6,35.2,38.55]){
   rect(M.wire,[x,y,93.962],.111,.182,.049);
   rect(M.steel,[x,y,93.871],.065,.047,.165);
   rod(M.steel,[x-.037,y,z],[x+.037,y,z],.055);
  }
  for(const x of [18.1,26.8,33.6]){
   rod(M.steel,[x-.077,y,z],[x+.076,y,z],.054);
   for(const dx of [-.055,.055])rod(M.wire,[x+dx-.012,y,z],[x+dx+.012,y,z],.064);
  }
 }
}
