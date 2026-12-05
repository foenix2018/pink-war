import {Assembly,bevelBox,limb,matrix,profile} from './geo.js';

// Jim's rig tests lift components, with a part held on two visible saddles.
// The bench proxy remains the source of all collision and mission state.
export function attachM03LiftingBenchKit(T,parent,o,M,{low=false}={}){
 const group=new T.Group();group.name='N03 / banc de contrôle pour vérins de levage';parent.add(group);
 const a=new Assembly(), y0=Math.min(o.height,.93)+.04;
 const at=(x,y,z)=>[x+o.x,y+y0,z+o.z];
 const geo=(g,m,p)=>{a.add(g,m,p,false);g.dispose();};
 const box=(m,X,Y,Z,w,h,d,r=.015,rx=0,ry=0)=>geo(bevelBox(w,h,d,Math.min(r,h*.32,d*.25),1),m,matrix(at(X,Y,Z),[rx,ry,0]));
 const tube=(m,aa,b,p,q=p,n=8)=>geo(limb(at(...aa),at(...b),p,q,n),m);
 const trayX=-.65;
 box(M.dark,trayX,.029,0,1.52,.058,.64,.018);
 for(const z of [-.30,.30])box(M.galva,trayX,.058,z,1.48,.036,.035);
 for(const x of [-1.34,.04])box(M.galva,x,.056,0,.033,.031,.58);
 for(const x of [-1.13,-.31]){
  const side=[[-.20,.06],[-.15,.22],[-.096,.249],[-.075,.184],[.075,.184],[.096,.249],[.15,.22],[.20,.06]];
  geo(profile(side,.071,.006),M.galva,matrix(at(x,0,0),[0,Math.PI/2,0]));
 }
 tube(M.galva,[-1.28,.222,0],[-.51,.222,0],.078,.076,low?10:14);
 tube(M.dark,[-1.26,.222,0],[-1.32,.222,0],.093,.082,10);
 tube(M.yellow,[-.67,.222,0],[-.59,.222,0],.084,.084,10);
 tube(M.paint,[-.52,.222,0],[-.45,.222,0],.088,.083,10);
 tube(M.galva,[-.45,.222,0],[-.225,.222,0],.034,.034,10);
 geo(new T.TorusGeometry(.049,.016,5,12),M.galva,matrix(at(-.216,.222,0),[0,Math.PI/2,0]));
 // Floor-free splash rag and a forged wrench on the deck edge.
 box(M.paint,1.11,.014,.261,.47,.028,.25,.013,-.012,-.11);
 for(let i=0;i<5;i++)box(M.dark,.940+i*.052,.030,.289+i*.008,.171,.002,.003,.001,0,-.11);
 tube(M.galva,[.95,.046,.258],[1.23,.047,.263],.018,.015,8);
 geo(new T.TorusGeometry(.040,.012,4,10,Math.PI*1.60),M.galva,matrix(at(1.256,.046,.263),[-Math.PI/2,0,.25]));
 const b=a.build(group);return {groups:2,batches:b.length};
}
