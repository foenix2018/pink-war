// Fixed service conduits for the Archives HELIX to North Gallery link.
// Rendered once as two indexed meshes, with the fittings in existing static batches.
export const HELIX_SIDE_RUNS=Object.freeze([
 {id:'archives',x0:-65.6,x1:-37.2,z:-40.54,y:3.47,anchors:[-65.6,-61.1,-54.4,-48.9,-43.1,-37.2]},
 {id:'galerie',x0:-32.7,x1:31.95,z:-54.46,y:3.73,anchors:[-32.7,-28.3,-23.1,-17.5,-13.1,-9.0,-3.15,3.8,10.4,16.9,22.4,28.8,31.95]}
].map(Object.freeze));
export const HELIX_OVERHEAD_RUNS=Object.freeze([
 {id:'archives',a:-64.6,b:-54.1,z:-42.35,y:7.25,sag:.95},
 {id:'archives',a:-54.1,b:-43.2,z:-42.35,y:7.25,sag:1.04},
 {id:'archives',a:-59.4,b:-50.4,z:-46.34,y:7.14,sag:.86},
 {id:'galerie',a:-31.2,b:-24.2,z:-50.98,y:7.18,sag:.92},
 {id:'galerie',a:-24.2,b:-14.8,z:-50.98,y:7.18,sag:1.24},
 {id:'galerie',a:-14.8,b:-4.7,z:-50.98,y:7.18,sag:.89},
 {id:'galerie',a:-4.7,b:6.42,z:-50.98,y:7.18,sag:1.04},
 {id:'galerie',a:6.42,b:16.84,z:-50.98,y:7.18,sag:1.18},
 {id:'galerie',a:16.84,b:25.85,z:-50.98,y:7.18,sag:.92},
 {id:'galerie',a:25.85,b:31.93,z:-50.98,y:7.18,sag:.80}
].map(Object.freeze));
export const HELIX_STRIP_LIGHTS=Object.freeze([
 {id:'archives',x:-55.26,z:-48.69,y:6.11,aim:[-51.2,.15,-46.25],intensity:122,range:15,angle:.76,color:0xb8e6f4},
 {id:'galerie',x:-20.75,z:-49.1,y:6.19,aim:[-19.85,.30,-48.3],intensity:111,range:14,angle:.74,color:0xb8e6f4}
]);
const TURN_DOWNS=[
 {x:-54.1,from:-42.35,to:-40.71,y:7.25,end:3.47,side:-1},
 {x:-24.2,from:-50.98,to:-54.28,y:7.18,end:3.73,side:1},
 {x:16.84,from:-50.98,to:-54.28,y:7.18,end:3.73,side:1},
 {x:31.93,from:-50.98,to:-54.28,y:7.18,end:3.73,side:1}
];
export const CABLE_JUNCTIONS=Object.freeze([
 {id:'archives',x:-61.25,z:-40.54,side:-1,y:3.47},
 {id:'archives',x:-45.95,z:-40.54,side:-1,y:3.47,accent:true},
 {id:'galerie',x:-25.55,z:-54.46,side:1,y:3.73},
 {id:'galerie',x:-15.3,z:-54.46,side:1,y:3.73},
 {id:'galerie',x:17.1,z:-54.46,side:1,y:3.73},
 {id:'galerie',x:31.45,z:-54.46,side:1,y:3.73}
].map(Object.freeze));

export function planHelixConduits({low=false}={}){
 const tubes=[];
 function add(kind,color,r,sample,segments){
  tubes.push({kind,color,r,points:Array.from({length:segments+1},(_,i)=>sample(i/segments))});
 }
 for(const s of HELIX_SIDE_RUNS)for(let k=0;k<3;k++){
  const y=s.y+(k-1)*.172,z=s.z+(s.id==='archives'?-1:1)*(.069+k*.042);
  for(let n=1;n<s.anchors.length;n++){
   const a=s.anchors[n-1],b=s.anchors[n],sag=[.022,.071,.044][k]+(n%2)*.018;
   add('wall',k===0?'armored':'flex',[.057,.069,.056][k],t=>[a+(b-a)*t,y-sag*Math.sin(Math.PI*t),z],low?5:9);
  }
 }
 for(const q of HELIX_OVERHEAD_RUNS)for(let k=0;k<(low?3:4);k++){
  const z=q.z+(k-1)*.226,y=q.y+(k%2)*.105,slack=q.sag+k*.092;
  add('ceiling',k===1?'armored':'flex',k===2?.083:.063,t=>[q.a+(q.b-q.a)*t,y-slack*Math.sin(Math.PI*t)**1.27,z],low?12:19);
 }
 for(const q of TURN_DOWNS)for(let k=0;k<2;k++){
  const h=(k-.5)*.177;
  add('link',k?'flex':'armored',k?.064:.078,t=>{
   const u=Math.min(1,t/.69),bend=u*u*(3-2*u);
   return [q.x+h*(.6+.92*t),q.y-(q.y-q.end-h)*t**1.84,q.from+(q.to-q.from)*bend+h*.22];
  },low?14:23);
 }
 for(const q of CABLE_JUNCTIONS)for(let k=0;k<2;k++){
  const x=q.x+(k-.5)*.216,z=q.z+q.side*(.113+k*.053);
  const relief=.21+k*.17;
  add('drop',k===0?'armored':'flex',k===0?.077:.067,t=>[x+Math.sin(Math.PI*t)*relief,1.42+(q.y+1.69-1.42)*t,z+q.side*.094*Math.sin(Math.PI*t)],low?11:17);
 }
 return tubes;
}

export function renderHelixConduits({T,M,add,piece,low}){
 const tubes=planHelixConduits({low}),batches=new Map(),normal=new T.Vector3(),position=new T.Vector3();
 for(const t of tubes){
  if(!batches.has(t.color))batches.set(t.color,{p:[],n:[],uv:[],i:[]});
  const b=batches.get(t.color),base=b.p.length/3,points=t.points.map(p=>new T.Vector3(...p));
  const curve=new T.CatmullRomCurve3(points,false,'centripetal');
  const g=new T.TubeGeometry(curve,t.points.length-1,t.r,low?6:9,false);
  const A=g.attributes;
  for(let i=0;i<A.position.count;i++){
   position.fromBufferAttribute(A.position,i);normal.fromBufferAttribute(A.normal,i);
   b.p.push(position.x,position.y,position.z);b.n.push(normal.x,normal.y,normal.z);
   b.uv.push(A.uv.getX(i)*3,A.uv.getY(i));
  }
  for(const i of g.index.array)b.i.push(i+base);
  g.dispose();
 }
 let triangles=0;
 for(const [color,b] of batches){
  const g=new T.BufferGeometry();
  for(const [key,data,size] of [['position',b.p,3],['normal',b.n,3],['uv',b.uv,2]])
   g.setAttribute(key,new T.Float32BufferAttribute(data,size));
  g.setIndex(b.i);g.computeBoundingSphere();triangles+=b.i.length/3;
  const mesh=new T.Mesh(g,color==='armored'?M.helixCableArmored:M.helixCableRubber);
  mesh.name='HELIX / gaines '+color;mesh.receiveShadow=true;add(mesh);
 }
 // Continuous wall-side mounting rails; collars are structurally tied to these rails.
 for(const s of HELIX_SIDE_RUNS){
  const side=s.id==='archives'?-1:1,span=s.x1-s.x0;
  piece(M.agedSteel,(s.x0+s.x1)/2,s.y-.282,s.z-side*.15,span,.132,.30);
  for(const x of s.anchors){
   piece(M.graphite,x,s.y-.284,s.z-side*.124,.198,.62,.34);
   piece(M.helixSteel,x,s.y-.16,s.z+side*.071,.108,.056,.38);
   piece(M.helixSteel,x,s.y+.105,s.z+side*.097,.103,.057,.39);
   if(!low)for(const y of [s.y-.25,s.y+.305])piece(M.helixSteel,x,y,s.z+side*.050,.048,.045,.054);
  }
 }
 const anchors=new Map();
 for(const q of HELIX_OVERHEAD_RUNS)for(const x of [q.a,q.b])anchors.set(x+':'+q.z,{...q,x});
 for(const q of anchors.values()){
  const {x,z,y}=q;
  piece(M.helixSteel,x,y-.041,z+.08,.215,.107,.94);
  for(const off of [-.307,.46]){
   piece(M.agedSteel,x,y+.066,z+off,.083,8.956-y-.066,.071);
   piece(M.helixSteel,x,8.956,z+off,.25,.044,.23);
  }
 }
 for(const {x,y,z} of HELIX_STRIP_LIGHTS){
  for(const sign of [-1,1]){
   piece(M.agedSteel,x+sign*.71,y+.142,z,.073,8.953-y-.142,.074);
   piece(M.helixSteel,x+sign*.71,8.953,z,.22,.047,.18);
  }
  piece(M.graphite,x,y+.027,z,2.77,.135,.306);
  piece(M.helixSteel,x,y-.016,z,2.81,.045,.332);
  piece(M.coolOpal,x,y-.033,z,2.58,.020,.239);
 }
 for(const q of TURN_DOWNS)for(const y of [q.end+.13,q.end+.62]){
  piece(M.graphite,q.x,y,q.to-q.side*.22,.317,.108,.41);
  piece(M.helixSteel,q.x,y+.035,q.to,.35,.052,.21);
 }
 for(const q of CABLE_JUNCTIONS){
  const {x,z,y,side}=q;
  // Wall backplates, separate cover, seams and actual connector boots.
  piece(M.graphite,x,1.15,z-side*.116,.61,4.27,.356);
  piece(M.helixSteel,x,1.13,z,.44,.324,.31);
  piece(M.helixSteel,x,y+.25,z,.58,.52,.34);
  piece(M.helixSteel,x,y+1.60,z,.49,.30,.32);
  for(const y0 of [1.397,y+.28,y+1.66])piece(M.agedSteel,x,y0,z+side*.175,.33,.043,.10);
  if(q.accent)piece(M.ledMagenta,x,y+.63,z+side*.176,.21,.019,.012);
  else piece(M.ledBlue,x,y+.64,z+side*.176,.15,.016,.012);
 }
 return {wallRuns:HELIX_SIDE_RUNS.length,overheadSpans:HELIX_OVERHEAD_RUNS.length,junctions:CABLE_JUNCTIONS.length,draws:batches.size,triangles};
}

export function helixConduitLights(){
 return [...HELIX_STRIP_LIGHTS,
  {x:-45.95,y:4.08,z:-40.84,aim:[-45.5,.04,-44.3],intensity:25,range:8,angle:.66,color:0xe499cc},
  {x:-25.55,y:4.32,z:-53.94,aim:[-24.8,.10,-50.5],intensity:43,range:9,angle:.71,color:0x9bdeeb},
 ];
}
