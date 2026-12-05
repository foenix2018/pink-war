import {bevelBox,limb,matrix,profile} from './geo.js';

// Anchors originate in the authored lower wall planes; these static
// fixtures do not create an object prompt or alter passage/collision.
export const M01_CORE_FIXTURES=Object.freeze({
 laboratoire:{x:9.64,y:1.75,z:56.73},connexion:{x:-13.43,y:1.48,z:55.66},commerce:{x:-22.90,y:1.43,z:13.41}
});
export function addM01CoreRoomFittings(T,a,M,labEnamel){
 const kit=(s,turn,build)=>{
  const origin=new T.Matrix4().compose(new T.Vector3(s.x,s.y,s.z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),turn),new T.Vector3(1,1,1));
  const transform=p=>new T.Vector3(...p).applyMatrix4(origin).toArray();
  const g=(geo,m,p=[0,0,0],r=[0,0,0])=>{a.add(geo,m,origin.clone().multiply(matrix(p,r)),false);geo.dispose();};
  const b=(m,p,w,h,d,r=.015,rot=[0,0,0])=>g(bevelBox(w,h,d,Math.min(r,h*.32,d*.24),1),m,p,rot);
  const rod=(m,s,e,r,r2=r,n=8)=>{const u=limb(transform(s),transform(e),r,r2,n);a.add(u,m,null,false);u.dispose();};
  build({g,b,rod});
 };
 // Laboratory: rounded portable reference-grade test head mounted to a
 // wall bracket and plugged into the existing power raceway beneath it.
 kit(M01_CORE_FIXTURES.laboratoire,-Math.PI/2,({g,b,rod})=>{
   const form=[[-.034,-.22],[.126,-.22],[.206,-.12],[.206,.14],[.113,.23],[-.034,.23]];
   g(profile(form,.62,.018),labEnamel);
   b(M.dark,[0,.104,.206],.51,.145,.041,.018);
   b(M.amber,[-.073,.107,.232],.283,.072,.014,.006);
   for(let i=0;i<5;i++)b(M.steel,[.126+i*.045,.108,.233],.010,.061,.008,.003);
   for(const x of [-.22,-.09,.05,.22]){
    rod(M.steel,[x,-.093,.204],[x,-.093,.237],.020);
    rod(M.dark,[x,-.093,.235],[x,-.093,.250],.011);
   }
   for(const [x,z] of [[-.19,.236],[.05,.247]]){
    const c=new T.CatmullRomCurve3([[x,-.1,z],[x+.026,-.283,.25],[x+.12,-.392,.18],[x+.18,-.492,-.018]].map(p=>new T.Vector3(...p)));
    g(new T.TubeGeometry(c,12,.013,6,false),x<0?M.dark:M.rust);
   }
 });
 // Service passage: protected receiver with a recessed speaker and cord
 // secured against its masonry, instead of a freestanding terminal.
 kit(M01_CORE_FIXTURES.connexion,0,({g,b,rod})=>{
  b(M.steel,[0,0,.038],.34,.46,.076,.023);
  b(M.dark,[0,.08,.079],.26,.184,.023,.009);
  for(let i=0;i<5;i++)b(M.steel,[0,.139-i*.027,.098],.186,.011,.014,.003);
  rod(M.rust,[-.15,-.147,.091],[-.15,.151,.091],.049,.042,10);
  rod(M.dark,[-.15,.150,.090],[-.15,.173,.158],.052,.049,10);
  rod(M.dark,[-.15,-.150,.090],[-.15,-.175,.158],.053,.052,10);
  const knots=[];for(let i=0;i<20;i++){const t=i/19;knots.push(new T.Vector3(-.15+.19*t+Math.cos(t*38)*.022,-.172-.23*Math.sin(Math.PI*t)+.06*t,.109));}
  g(new T.TubeGeometry(new T.CatmullRomCurve3(knots),24,.008,5,false),M.dark);
 });
 // Abandoned shop: repaired display case beside the old sales counter.
 // Holder projects only a few centimetres from the real partition.
 kit(M01_CORE_FIXTURES.commerce,0,({b,rod})=>{
  b(M.steel,[0,.055,.036],1.22,.58,.072,.025);
  b(M.dark,[0,.055,.078],1.06,.475,.027,.014);
  for(const x of [-.29,.21]){
    b(M.white,[x,.04,.098],.29,.273,.022,.009,[0,0,x<0?.12:-.15]);
    for(let i=0;i<4;i++)b(M.rust,[x,.078-i*.038,.111],.190-i*.012,.003,.004,.001);
  }
  for(const x of [-.52,.52])rod(M.steel,[x,-.154,.063],[x,-.154,.140],.013);
  rod(M.steel,[-.52,-.154,.138],[.52,-.154,.138],.017);
 });
 return {laboratoire:1,connexion:1,commerce:1};
}
