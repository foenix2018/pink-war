import {cutJanusRect} from './m08-junctions.js?v=3';
import {GALLERY_LANE} from './m08-gallery-pass.js?v=1';
import {SUP_ROOM} from './m08-supervision-room.js?v=1';

// Steel gallery deck turns left towards the existing round-room opening.
// Rectangles share an edge only, and the light route is the same in both detail profiles.
export const GALLERY_LINK_ZONES=Object.freeze([
 {x1:GALLERY_LANE.x2,x2:57.35,z1:GALLERY_LANE.z1,z2:GALLERY_LANE.z2},
 {x1:52.77,x2:57.35,z1:-59.42,z2:GALLERY_LANE.z1}
].map(Object.freeze));
export const cutGalleryLink=rows=>GALLERY_LINK_ZONES.reduce((r,p)=>r.flatMap(q=>cutJanusRect(q,p)),rows);
export function planGalleryLink(){
 const [a,b]=GALLERY_LINK_ZONES;
 const rows=[],xs=[a.x1,42.56,46.84,50.43,52.77,a.x2];
 const zs=[a.z1,-53.56,-56.81,b.z1];
 for(let i=1;i<xs.length;i++){
  const z=-48.36+[.19,.37,-.32,.08,.51][i-1];
  for(const [k,l,r] of [[0,a.z1,z-.012],[1,z+.012,a.z2]])
   rows.push({x1:xs[i-1]+.010,x2:xs[i]-.010,z1:l+(k===0?.010:0),z2:r-(k===1?.010:0),finish:.86+.10*((i+k)%3)/2,du:Math.sin(i*3.1)*.46,reverse:k===1&&i%2===0});
 }
 for(let i=1;i<zs.length;i++){
  const x=[55.42,54.89,55.25][i-1];
  for(const [lo,hi] of [[b.x1,x-.012],[x+.012,b.x2]])rows.push({x1:lo+.010,x2:hi-.010,z1:zs[i]+.010,z2:zs[i-1]-.010,finish:.91+.055*(i%2),du:i*.36});
 }
 return rows;
}
export const GALLERY_LINK_LIGHTS=Object.freeze([
 {x:38.10,y:7.84,z:-48,aim:[40.88,.16,-47.98],intensity:164,color:0xffd5aa,range:15.4,angle:.61},
 {x:55.02,y:5.82,z:-54.63,aim:[55.12,.1,-57.89],intensity:153,color:0xffd6b7,range:12.3,angle:.66}
].map(Object.freeze));
export function galleryCablePaths(){
 return [-1,0,1].map((j,i)=>{
  const z=-50.35+j*.102;
  return {r:[.042,.059,.044][i],points:[[34.31,8.12,z],[36.18,8.10,z],[38.32,8.11,z],[39.22,7.88,z],[39.58,7.33,z],[39.80,6.43,z],[40.35,6.02,z],[41.45,5.97,z],[43.96,5.97,z]]};
 });
}
export function renderGalleryLinkHD({T,M,add,piece,quad,floorRect,low}){
 // Split the broad underside of the original canopy into folded cassettes with a visible slip joint.
 const xs=[33.05,34.49,35.81,37.07,38.04,39.23];
 const tracks=[[-50.89,-49.81],[-46.89,-45.17]];
 let cassettes=0;
 for(const [r,[z1,z2]] of tracks.entries()){
  const z=(z1+z2)*.5;
  for(let i=1;i<xs.length;i++){
   const a=xs[i-1]+.017,b=xs[i]-.017;
   quad(i%3===r?M.eastHDCeilingAlt:M.commandDark,[a,8.489,z1],[b-a,0,0],[0,0,z2-z1]);
   piece(M.relayHDAlloy,a+.026,8.465,z,.053,.041,z2-z1);
   cassettes++;
  }
  for(const j of [z1,z2])piece(M.agedSteel,36.14,8.458,j,6.16,.128,.088);
  for(const x of [33.21,36.26,38.95])piece(M.helixSteel,x,8.56,z,.108,.174,z2-z1);
 }
 const paths=galleryCablePaths(),p=[],n=[],ix=[];
 for(const a of paths){
  const c=new T.CatmullRomCurve3(a.points.map(q=>new T.Vector3(...q)));
  const g=new T.TubeGeometry(c,low?17:31,a.r,low?5:8,false);
  const at=p.length/3;
  for(const x of g.attributes.position.array)p.push(x);
  for(const x of g.attributes.normal.array)n.push(x);
  for(const j of g.index.array)ix.push(at+j);
  g.dispose();
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));
 geo.setIndex(ix);geo.computeBoundingSphere();const cables=new T.Mesh(geo,M.coreCableFlex);
 cables.name='JANUS / Faisceau galerie vers supervision';cables.receiveShadow=true;add(cables);
 for(const [x,y,roof] of [[34.32,8.10,8.7],[36.18,8.08,8.7],[38.32,8.08,8.7],[41.47,5.95,SUP_ROOM.y],[43.93,5.95,SUP_ROOM.y]]){
  piece(M.graphite,x,y-.045,-50.35,.122,.113,.44);
  for(const s of [-1,1]){
   piece(M.helixSteel,x,y+.05,-50.35+s*.194,.056,roof-y-.047,.061);
   piece(M.relayHDAlloy,x,roof-.045,-50.35+s*.194,.157,.051,.172);
  }
 }
 for(const [i,l] of GALLERY_LINK_LIGHTS.entries()){
  const {x,y,z}=l,roof=i?SUP_ROOM.y:8.7;
  piece(M.graphite,x,y+.056,z,.50,.222,2.52);
  piece(M.relayHDAlloy,x,y+.002,z,.42,.071,2.37);
  piece(M.warmOpal,x,y-.025,z,.234,.043,2.12);
  for(const s of [-1,1]){
   piece(M.agedSteel,x,y+.26,z+s*.91,.091,roof-y-.256,.092);
   piece(M.helixSteel,x,roof-.054,z+s*.91,.245,.059,.234);
  }
 }
 // Recessed markings are broken precisely at the turn; no second continuous slab or obstacle.
 const finish=[[39.54,52.37,-50.24,-50.17],[39.54,56.82,-45.82,-45.75],[57.00,57.07,-58.86,-45.84],[53.11,53.18,-58.86,-50.94]];
 for(const [a,b,c,d] of finish)floorRect(M.routeGray,a,b,c,d,.012);
 for(const [x,z] of [[39.83,-49.98],[45.84,-49.98],[51.80,-49.98],[56.68,-49.5],[56.68,-53.62],[56.68,-57.25]]){
  floorRect(M.joinSeal,x-.198,x+.198,z-.093,z+.093,.014);
  floorRect(M.routeCool,x-.151,x+.151,z-.024,z+.024,.017);
 }
 return {cassettes,cables:paths.length,lightFixtures:GALLERY_LINK_LIGHTS.length,triangles:ix.length/3};
}
