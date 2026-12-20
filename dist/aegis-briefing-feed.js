import {mergeForumStatic} from './aegis-forum-welcome.js?v=accueil-2';

import {BRIEFING_FEED} from './aegis-refuge-layout.js?v=refuge-salle-repos-1';

export function createBriefingBlackSteel(metal){
 const m=metal.clone();m.name='Briefing · acier noir poli';
 m.color.setHex(0x23282d);m.roughness=.33;m.metalness=.73;m.envMapIntensity=1.09;
 return m;
}
export function makeBriefingFeed(T,{black,steel,rubber,glow,paper,low=false}){
 const root=new T.Group();root.name='Briefing · alimentation et données';
 const {floor,relay,tableEnd,tray}=BRIEFING_FEED,map=new Map();
 function add(m,g){if(!map.has(m))map.set(m,[]);map.get(m).push(g);}
 const b=(m,x,y,z,w,h,d)=>add(m,new T.BoxGeometry(w,h,d).translate(x,floor+y,z));
 const c=(m,x,y,z,r,h)=>add(m,new T.CylinderGeometry(r,r,h,low?7:10).translate(x,floor+y,z));
 const wireSkin=rubber.clone();wireSkin.name='Briefing · câble de puissance';
 wireSkin.color.setHex(0x2d3539);wireSkin.roughness=.68;
 const lineSkin=rubber.clone();lineSkin.name='Briefing · bus de données';
 lineSkin.color.setHex(0x6a6860);lineSkin.roughness=.64;
 const {x,z}=relay;
 b(black,x,1.14,z,.27,.68,.60);
 for(const a of [-1,1]){
  b(steel,x-.156,1.144,z+a*.260,.095,.705,.097);
  for(const yy of [.831,1.451])b(black,x-.100,yy,z+a*.285,.078,.073,.047);
 }
 b(black,x+.147,1.137,z,.071,.602,.536);
 for(const side of [-1,1]){
  b(steel,x+.181,1.142,z+side*.239,.033,.554,.044);
  for(const yy of [.903,1.379])b(black,x+.205,yy,z+side*.225,.029,.045,.045);
 }
 b(paper,x+.19,1.26,z-.045,.011,.078,.199);
 b(glow,x+.199,1.125,z-.12,.015,.022,.052);
 b(black,x+.195,.985,z+.06,.036,.087,.11);
 // Two lines leave separate glands and disappear into the wall spine's roll.
 b(black,x+.004,.486,z,.18,.742,.278);
 b(steel,x+.106,.483,z,.026,.64,.232);
 for(const y of [.27,.52,.744])b(black,x+.119,y,z,.041,.045,.296);
 const n=low?6:8;
 const Z=tray.z,R=tableEnd;
 const specs=[{off:-.084,r:.027,end:-.060,mat:wireSkin},{off:.084,r:.025,end:.063,mat:lineSkin}];
 const point=(x,h,z)=>new T.Vector3(x,floor+h,z);
 function route(s){
  const u=Z+s.off,v=R.z+s.end;
  const legs=[
   [point(x+.10,.82,u),point(x+.105,.59,u),point(x+.13,.158,u),point(x+.245,.060,u),point(tray.x1-.12,.037,u)],
   [point(tray.x1-.12,.037,u),point(tray.x2+.10,.037,u)],
   [point(tray.x2+.10,.037,u),point(-20.09,.043,u),point(-19.89,.084,v),point(-19.76,.30,v),point(R.x,.65,v),point(R.x,R.h,v)]
  ];
  for(const pts of legs){
   const curve=pts.length===2?new T.LineCurve3(pts[0],pts[1]):new T.CatmullRomCurve3(pts,false,'centripetal');
   // The long straight section is a single span. Only the two molded
   // elbows need further tessellation; all three sections share one batch.
   add(s.mat,new T.TubeGeometry(curve,pts.length===2?1:low?15:23,s.r,n,false));
  }
  c(steel,R.x,R.h,v,s.r+.016,.092);
  c(black,x+.10,.802,u,s.r+.015,.104);
  for(const yy of [.36,.61]){
   const xx=yy>.5?-19.66:-19.72;
   b(black,xx,yy,v,.11,.056,.104);
   b(steel,xx+.056,yy,v,.020,.051,.081);
  }
  return legs.map(l=>l.map(p=>p.toArray()));
 }
 const routes=specs.map(route);
 const {x1,x2,w}=tray,L=x2-x1,mid=(x2+x1)/2;
 b(black,mid,.012,Z,L,.020,w);
 for(const zOff of [-w*.455,w*.455])b(steel,mid,.034,Z+zOff,L,.048,.045);
 b(black,mid,.027,Z,L,.031,.042);
 for(let xx=x1+.125;xx<x2;xx+=low?.33:.275){
  b(black,xx,.061,Z,.054,.020,w-.021);
  b(steel,xx,.070,Z,.044,.005,.13);
 }
 // Blunt mouths, fasteners and amber status mark the ends of the crossing.
 for(const end of [x1,x2]){
  b(black,end,.037,Z,.285,.054,w+.043);
  for(const i of [-1,1]){
   c(steel,end+i*.08,.067,Z+i*.135,.024,.016);
   b(glow,end+i*.066,.059,Z+i*.172,.059,.009,.023);
  }
 }
 b(black,R.x+.03,.901,R.z,.298,.117,.259);
 b(steel,R.x-.032,.907,R.z,.19,.076,.266);
 for(const i of [-1,1])b(glow,R.x-.082,.919,R.z+i*.064,.04,.021,.022);
 let triangles=0,bytes=0,splitPieces=0;
 for(const [m,parts] of map){
  const g=mergeForumStatic(T,parts);splitPieces+=parts.length;
  for(const p of parts)p.dispose();
  const mesh=new T.Mesh(g,m);mesh.name='Briefing / faisceau de service';mesh.matrixAutoUpdate=false;root.add(mesh);
  triangles+=g.index.count/3;bytes+=g.index.array.byteLength+g.attributes.position.count*32;
 }
 return {root,stats:()=>({cables:routes.length,routes,draws:root.children.length,triangles,bytes,splitPieces}),
  dispose(){root.removeFromParent();for(const mesh of root.children)mesh.geometry.dispose();wireSkin.dispose();lineSkin.dispose();}};
}
