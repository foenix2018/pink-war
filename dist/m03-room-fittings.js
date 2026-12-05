import {compactFixedVertices} from './fixed-vertex-packing.js';
import {Assembly,bevelBox,limb,matrix,profile} from './geo.js';

export const M03_FITTINGS=Object.freeze({
 soins:[-40,1.8,43],annexeArchives:[-21.049,1.045,18.254],
 depot:[33.5,1.1,-15],usine:[-27.60,.97,-75.06],a3:[-18.40,6.238,-29.98],regulation:[90.13,1.17,-72.44]
});
export function createM03RoomFittings(T,root,M,{low=false}={}){
 function room(id,build){
  const grp=new T.Group();grp.name='N03 / aménagement / '+id;root.add(grp);
  const a=new Assembly(),anchor=M03_FITTINGS[id],p=([x,y,z])=>[anchor[0]+x,anchor[1]+y,anchor[2]+z];
  const geometry=(g,m,at=[0,0,0],rot=[0,0,0])=>{a.add(g,m,matrix(p(at),rot),false);g.dispose();};
  const b=(m,at,w,h,d,r=.015,rot=[0,0,0])=>geometry(bevelBox(w,h,d,Math.min(r,h*.32,d*.24),1),m,at,rot);
  const rod=(m,s,e,r,r2=r,n=8)=>{const j=limb(p(s),p(e),r,r2,n);a.add(j,m,null,false);j.dispose();};
  const tor=(m,at,r,d,rot,arc)=>geometry(new T.TorusGeometry(r,d,5,low?10:16,arc),m,at,rot);
  const util={geometry,b,rod,tor};
  build(util);const meshes=a.build(grp);for(const m of meshes)compactFixedVertices(T,m.geometry);return meshes.length;
 }
 return {
 soins:room('soins',({geometry,b,rod,tor})=>{
  // Molded carry case with a hollow handle and visible latches; remains
  // on the grounded annex cabinet rather than appearing as a collectible.
  b(M.paint,[-.29,.103,-.026],.65,.206,.387,.025);
  b(M.galva,[-.29,.198,-.026],.64,.047,.378,.014);
  for(const s of [-1,1]){
   b(M.dark,[-.29+s*.19,.173,.181],.070,.083,.031,.008);
   rod(M.dark,[-.29+s*.081,.208,-.139],[-.29+s*.081,.269,-.139],.012);
  }
  rod(M.dark,[-.371,.269,-.139],[-.209,.269,-.139],.016);
  b(M.white,[-.26,.224,.059],.111,.004,.129,.001);
  b(M.red,[-.26,.228,.059],.081,.002,.025,.001);
  b(M.red,[-.26,.228,.059],.025,.002,.087,.001);
  for(const [x,z,r] of [[.42,.09,.078],[.63,-.018,.059]]){
   rod(M.white,[x,.055,z],[x+.14,.056,z],r,r*.87,12);
   tor(M.galva,[x+.139,.055,z],r*.40,.009,[0,Math.PI/2,0]);
  }
 }),
 annexeArchives:room('annexeArchives',({b,rod})=>{
  // Restore the missing visual table above its still-authored collider.
  // Legs and stretchers touch the same floor; the old proxy is retained.
  b(M.paint,[0,-.045,0],.936,.088,.764,.018);
  for(const x of [-.421,.421]){
   for(const z of [-.336,.336])rod(M.galva,[x,-1.035,z],[x,-.090,z],.024,.024,8);
   rod(M.dark,[x,-.664,-.326],[x,-.664,.326],.022,.022,8);
  }
  for(const z of [-.337,.337])rod(M.dark,[-.421,-.663,z],[.421,-.663,z],.019,.019,8);
  // Two hollow document trays stacked on the archive side table.
  for(const level of [0,.148]){
   b(M.dark,[0,level+.029,-.021],.66,.054,.48,.015);
   for(const x of [-.305,.305])rod(M.galva,[x,level+.063,-.207],[x,level+.187,.184],.009,.008,7);
   for(const x of [-.305,.305])rod(M.galva,[x,.019,-.206],[x,.236,-.206],.012,.011);
  }
  b(M.white,[-.044,.219,-.006],.415,.022,.265,.004);
  for(let i=0;i<5;i++)b(i?M.dark:M.red,[-.080,.232,-.096+i*.038],.252,.003,.006,.001);
 }),
 depot:room('depot',({b,rod,tor})=>{
  // Lifting straps coiled around stowed cargo on the existing crate.
  for(const [x,z,r] of [[-.31,.18,.176],[.107,.197,.133]]){
   tor(M.yellow,[x,.057,z],r,.032,[-Math.PI/2,0,0],Math.PI*1.82);
   tor(M.galva,[x+.043,.059,z-r+.023],.054,.015,[-Math.PI/2,0,.19]);
  }
  b(M.dark,[.26,.031,-.21],.48,.061,.391,.015);
  b(M.white,[.26,.065,-.21],.365,.011,.259,.004);
  for(let i=0;i<6;i++)b(M.dark,[.26,.073,-.293+i*.036],.292,.002,.005,.001);
  rod(M.galva,[.468,.034,-.32],[.49,.044,-.08],.011,.010);
 }),
 usine:room('usine',({b,rod,tor,geometry})=>{
  // Non-interactive gripper pads and a cast mounting shoe beside the
  // production terminal, not a second control or active mechanism.
  b(M.dark,[.022,.028,.004],.27,.055,.70,.019);
  for(const [z,r] of [[-.20,.054],[.023,.074],[.23,.050]]){
   rod(M.galva,[.022,.054,z],[.022,.162,z],r,r*.78,12);
   tor(M.yellow,[.022,.166,z],r*.51,.010,[-Math.PI/2,0,0]);
  }
 }),
 a3:room('a3',({b,rod,tor})=>{
  // Weatherproof side cartridge holder on the actual A3 relay body;
  // cables end at the underside of that same pedestal, never in midair.
  b(M.galva,[.415,.019,-.108],.088,.238,.269,.012);
  for(const z of [-.194,-.091,.012]){
   b(M.dark,[.465,.027,z],.027,.167,.074,.006);
   b(M.paint,[.475,.090,z],.024,.055,.056,.005);
   rod(M.white,[.484,.102,z-.016],[.484,.102,z+.018],.004,.004,6);
  }
  rod(M.dark,[.439,-.081,-.153],[.438,-.215,-.153],.013);
  rod(M.dark,[.438,-.215,-.153],[.371,-.254,-.101],.013);
  rod(M.dark,[.371,-.254,-.101],[.165,-.255,-.089],.013);
  tor(M.galva,[.019,.067,.259],.065,.009,[0,0,0],Math.PI*1.5);
 }),
 regulation:room('regulation',({b,rod,geometry})=>{
  // Physical shuttered paper chute bolted to the real outer west wall.
  const sec=[[-.12,-.15],[.16,-.15],[.13,.14],[.068,.20],[-.12,.20]];
  geometry(profile(sec,.39,.010),M.galva,[-.109,0,0],[0,Math.PI/2,0]);
  b(M.dark,[-.242,.015,0],.025,.045,.286,.007);
  b(M.white,[-.253,-.067,.01],.012,.076,.222,.004);
  for(const z of [-.062,-.002,.058])b(M.dark,[-.261,-.064,z],.008,.038,.009,.002);
  b(M.paint,[-.221,.150,0],.090,.035,.373,.006,[0,0,-.15]);
  for(const z of [-.144,.144]){
   rod(M.galva,[-.252,.094,z],[-.10,.094,z],.009);
   rod(M.galva,[-.251,-.137,z],[-.12,-.137,z],.008);
  }
 })
 };
}
