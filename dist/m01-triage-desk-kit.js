import {bevelBox,limb,matrix} from './geo.js';

export const TRIAGE_DESK_SURFACES=Object.freeze({
 admit:{id:'triage-north-desk',x:-28,z:49.5,y:1.10},
 files:{id:'triage-back-desk',x:-18,z:66.8,y:1.30}
});

export function addM01TriageDeskKit(T,a,maps,{ceramic,red,rubber,replaced=new Set()}){
 const spot=(p,X,Y,Z)=>[p.x+X,p.y+Y,p.z+Z];
 const geo=(g,m,p)=>{a.add(g,m,p,false);g.dispose();};
 const box=(p,m,X,Y,Z,w,h,d,r=.016,ry=0)=>geo(bevelBox(w,h,d,Math.min(r,h*.32,d*.24),1),m,matrix(spot(p,X,Y,Z),[0,ry,0]));
 const tube=(p,m,u,v,r,r2=r,s=8)=>geo(limb(spot(p,...u),spot(p,...v),r,r2,s),m);
 let stations=0;
 const {admit,files}=TRIAGE_DESK_SURFACES;
 if(replaced.has(admit.id)){
  // Desk lives within the existing cabinet collider and stays wipeable:
  // steel instrument dish, bottles with real necks, tray liner and ties.
  const X=.70,Z=.08;
  box(admit,maps.steel,X,.023,Z,.59,.046,.33);
  for(const z of [-.145,.145])box(admit,ceramic,X,.055,Z+z,.59,.034,.036);
  for(const x of [-.274,.274])box(admit,ceramic,X+x,.055,Z,.035,.034,.26);
  for(const [x,z,r,h] of [[.61,.045,.065,.139],[.79,.070,.046,.104]]){
   tube(admit,rubber,[x,.049,z],[x,.065,z],r*.86,r,10);
   tube(admit,ceramic,[x,.064,z],[x,h+.059,z],r,r*.91,10);
   tube(admit,maps.steel,[x,h+.055,z],[x,h+.082,z],r*.91,r*.52,10);
   tube(admit,red,[x,h+.081,z],[x,h+.106,z],r*.57,r*.57,10);
  }
  for(const [x,z] of [[1.14,.186],[1.30,.239]]){
   tube(admit,ceramic,[x-.057,.043,z],[x+.058,.043,z],.042,.042,10);
   geo(new T.TorusGeometry(.025,.01,4,10),maps.dry||maps.steel,matrix(spot(admit,x+.059,.043,z),[0,Math.PI/2,0]));
  }
  box(admit,rubber,-.04,.030,.285,.28,.060,.16,.029);
  box(admit,red,-.04,.064,.285,.22,.015,.11,.008);
  stations++;
 }
 if(replaced.has(files.id)){
  // Analog entries sit opposite the existing plate. Molded binder rings
  // and a folded cover make the paperwork still readable without a HUD.
  const x=-.77,z=.12;
  box(files,maps.dark,x,.023,z,.48,.046,.36,.013,.12);
  box(files,ceramic,x,.057,z,.423,.026,.303,.007,.12);
  box(files,rubber,x-.135,.078,z-.03,.048,.019,.265,.006,.12);
  for(let i=0;i<5;i++){
   box(files,i===0?red:maps.dark,x+.052,.072,z-.095+.045*i,.208-i*.013,.002,.006,.0005,.12);
   geo(new T.TorusGeometry(.019,.003,4,8),maps.steel,matrix(spot(files,x-.160,.08,z-.095+i*.048),[0,Math.PI/2,0]));
  }
  tube(files,maps.steel,[x+.22,.013,z+.09],[x+.33,.038,z+.17],.009,.007,8);
  stations++;
 }
 return stations;
}
