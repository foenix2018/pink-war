import {JANUS_SAS_SHELL} from './m08-centre-passage.js?v=2';

export const SAS_EDGE_BAYS=Object.freeze([[16.96,18.55],[21.45,23.04]].map(Object.freeze));
export const SAS_HD_LIGHTS=Object.freeze([
 {x:-8.32,y:5.355,z:17.62,aim:[-5.8,.12,18.78],intensity:108,range:10.4,angle:.61,color:0xffc898},
 {x:-1.67,y:5.355,z:22.38,aim:[-4.1,.11,21.26],intensity:105,range:10.3,angle:.61,color:0xffd0a6}
].map(Object.freeze));

export function planSasCassettes(){
 const rows=[];
 for(const [w,wing] of JANUS_SAS_SHELL.wings.entries())for(const [r,[z1,z2]] of SAS_EDGE_BAYS.entries()){
  const a=wing.x1+.085,b=wing.x2-.085;
  const cuts=[a,a+(b-a)*(.33+r*.037),a+(b-a)*(.66-w*.036),b];
  for(let i=1;i<cuts.length;i++)rows.push({x1:cuts[i-1]+.014,x2:cuts[i]-.014,z1,z2,y:5.545,alt:(i+w+r)%3===0,service:i===2&&(r+w)%2===0});
 }
 return rows;
}

export function sasCablePaths(){
 return JANUS_SAS_SHELL.wings.flatMap((w,i)=>{
  const xa=i?w.x2-.20:w.x1+.20,xb=i?w.x1+.18:w.x2-.18,s=i?-1:1;
  return [-1,1].map((j,k)=>{
   const z=i?23.26:16.74,d=i?-1:1,z0=z+j*.033;
   return {r:k?.024:.036,points:[[xa+s*.089,3.83,z0],[xa+s*.091,4.90,z0],[xa+s*.114,5.22,z0+d*.07],[xa+s*.366,5.35,z+d*(.22+k*.095)],[xa+s*.79,5.40,z+d*(.25+k*.095)],[xb,5.40,z+d*(.25+k*.095)]]};
  });
 });
}

export function renderSasHD({T,M,add,piece,quad,floorRect,low}){
 const c=planSasCassettes();
 for(const p of c){
  const {x1,x2,z1,z2,y}=p;
  quad(p.alt?M.eastHDCeilingAlt:M.commandDark,[x1,y,z1],[x2-x1,0,0],[0,0,z2-z1]);
  // Folded flange, separate retaining clips and removable panel on alternating sides.
  for(const x of [x1+.017,x2-.017])piece(M.relayHDAlloy,x,y-.025,(z1+z2)*.5,.034,.057,z2-z1);
  for(const z of [z1+.22,z2-.22])piece(M.agedSteel,x1+.082,y-.033,z,.061,.041,.092);
  if(p.service){
   const x=(x1+x2)*.5,z=(z1+z2)*.5;
   piece(M.graphite,x,y-.048,z,.632,.064,.83);
   piece(M.commandSteel,x,y-.058,z,.562,.026,.754);
   for(const s of [-1,1])piece(M.relayHDAlloy,x+s*.238,y-.069,z,.033,.020,.49);
  }
 }
 for(const [i,w] of JANUS_SAS_SHELL.wings.entries()){
  const x=(w.x1+w.x2)/2,u=i?w.x2-.19:w.x1+.19,W=w.x2-w.x1;
  for(const z of [16.70,23.30]){
   // All additions below the cap sit within the existing post footprint.
   piece(M.graphite,u,.115,z,.23,5.61,.24);
   piece(M.commandSteel,u,.27,z+(z<20?.098:-.098),.191,4.72,.087);
   for(const y of [.57,1.34,2.44,3.57,4.54])piece(M.relayHDAlloy,u,y,z,.264,.045,.278);
  }
  const cableZ=i?23.26:16.74,d=i?-1:1,side=i?-1:1;
  piece(M.graphite,u+side*.109,3.55,cableZ,.158,.33,.176);
  piece(M.relayHDAlloy,u+side*.176,3.597,cableZ+d*.016,.037,.239,.133);
  for(const s of [-1,1])piece(M.agedSteel,u+side*.086,3.80,cableZ+s*.033,.093,.092,.057);
  const z=i?22.91:17.09;
  piece(M.graphite,x,5.436,z,W-.294,.113,.274);
  for(const q of [-1,1])piece(M.helixSteel,x,5.409,z+q*.134,W-.294,.062,.032);
  for(const dx of [-1.17,-.37,.68,1.20]){
   piece(M.agedSteel,x+dx,5.413,z,.042,.06,.237);
   piece(M.helixSteel,x+dx,5.538,z,.072,.191,.069);
  }
 }
 const pos=[],norm=[],ix=[],paths=sasCablePaths();
 for(const a of paths){
  const curve=new T.CatmullRomCurve3(a.points.map(q=>new T.Vector3(...q)));
  const g=new T.TubeGeometry(curve,low?13:24,a.r,low?5:7,false),i=pos.length/3;
  for(const x of g.attributes.position.array)pos.push(x);
  for(const x of g.attributes.normal.array)norm.push(x);
  for(const x of g.index.array)ix.push(x+i);g.dispose();
 }
 const cable=new T.BufferGeometry();
 cable.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 cable.setAttribute('normal',new T.Float32BufferAttribute(norm,3));cable.setIndex(ix);cable.computeBoundingSphere();
 const mesh=new T.Mesh(cable,M.coreCableBraid);mesh.name='JANUS / Faisceau du sas';mesh.receiveShadow=true;add(mesh);
 for(const l of SAS_HD_LIGHTS){
  const {x,y,z}=l;
  piece(M.graphite,x,y+.037,z,.66,.152,.455);
  piece(M.relayHDAlloy,x,y+.002,z,.615,.054,.352);
  piece(M.warmOpal,x,y-.020,z,.424,.032,.221);
  for(const s of [-1,1])piece(M.agedSteel,x+s*.206,y+.17,z,.075,5.72-y-.168,.084);
 }
 // Access hatches run along the walls. The central threshold and door rail are untouched.
 let hatches=0;
 for(const [i,w] of JANUS_SAS_SHELL.wings.entries()){
  for(const z of [17.36,22.64])for(const [a,b] of [[w.x1+.27,w.x1+1.29],[w.x1+1.39,w.x2-.37]]){
   floorRect(M.joinSeal,a,b,z-.159,z+.159,.019);
   floorRect(M.eastHDDeckEdge,a+.022,b-.022,z-.129,z+.129,.021);
   for(const x of [a+.107,b-.107])for(const s of [-1,1])floorRect(M.agedSteel,x-.021,x+.021,z+s*.082-.018,z+s*.082+.018,.023);
   if((z<20)===!!i)floorRect(M.routeCool,a+.164,b-.164,z-.011,z+.011,.024);
   hatches++;
  }
 }
 return {cassettes:c.length,cables:paths.length,lightFixtures:SAS_HD_LIGHTS.length,hatches,triangles:ix.length/3};
}
