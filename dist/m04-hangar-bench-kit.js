import {Assembly,bevelBox,limb,matrix,profile} from './geo.js';

// Scavenged service parts are sorted by purpose rather than piled in cover
// boxes. Test hardware is a static stage prop; the hangar table stays solid.
export function attachM04HangarBenchKit(T,parent,o,M,{low=false}={}){
 const group=new T.Group();group.name='N04 / établi électrique du hangar JANUS';parent.add(group);
 const a=new Assembly(), y0=Math.min(o.height,.93)+.04;
 const at=(x,y,z)=>[x+o.x,y+y0,z+o.z];
 const geo=(g,m,p)=>{a.add(g,m,p,false);g.dispose();};
 const box=(m,x,y,z,w,h,d,r=.015,rx=0)=>geo(bevelBox(w,h,d,Math.min(r,h*.32,d*.25),1),m,matrix(at(x,y,z),[rx,0,0]));
 const tube=(m,u,v,r,s=r,n=8)=>geo(limb(at(...u),at(...v),r,s,n),m);
 const x=-1.24,z=-.18;
 const cabinet=[[-.205,0],[.231,0],[.231,.084],[.104,.257],[-.194,.205]];
 geo(profile(cabinet,.66,.017),M.panel,matrix(at(x,0,z)));
 box(M.dark,x,.146,z+.184,.601,.151,.034,.012,-.53);
 for(const q of [-1,1]){
  const cx=x+.13+q*.079;
  geo(new T.CylinderGeometry(.040,.043,.041,10),M.black,matrix(at(cx,.145,z+.216),[Math.PI*.33,0,0]));
 }
 box(M.glass,x-.127,.151,z+.205,.217,.092,.019,.013,-.53);
 for(let i=0;i<5;i++)box(M.plate,x-.212+.044*i,.147,z+.221,.012,.038,.007,.002,-.53);
 for(const sx of [-.03,.095]){
  const from=at(x+.12+sx,.096,z+.22),mid=at(x+.17+sx,.039,z+.31),end=at(x+.56+sx,.014,z+.39);
  geo(new T.TubeGeometry(new T.CatmullRomCurve3([from,mid,end].map(p=>new T.Vector3(...p))),low?10:17,.011,5,false),sx<0?M.rust:M.dark);
 }
 // Short divided rack with spare ceramic insulators and visible threaded necks.
 box(M.dark,1.58,.025,-.13,.77,.050,.60,.015);
 for(const q of [-.36,.36])box(M.steel,1.59+q,.056,-.13,.036,.044,.56,.006);
 for(const p of [-.27,.0,.27])box(M.steel,1.58,.056,-.13+p,.74,.050,.028,.007);
 for(const [X,Z,r] of [[1.38,-.268,.065],[1.68,-.260,.054],[1.84,.022,.063],[1.47,.014,.052]]){
  tube(M.steel,[X,.05,Z],[X,.084,Z],r*.95,r,9);
  tube(M.white,[X,.086,Z],[X,.176,Z],r,r*.68,9);
  tube(M.steel,[X,.176,Z],[X,.204,Z],r*.36,r*.36,8);
 }
 const mesh=a.build(group);return {groups:2,batches:mesh.length};
}
