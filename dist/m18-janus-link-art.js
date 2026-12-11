import { Assembly, bevelBox, limb, matrix } from './geo.js';
import { metricUvs } from './m19bis-front-materials.js';
import { JANUS_LINK as P } from './m18-janus-link-plan.js';

export function renderJanusLink(T,root,mats,height,{compact=false}={}){
 const group=new T.Group();group.name='M18 / voie de service HELIX–JANUS';root.add(group);
 const batches=new Assembly(),scale={apronFloor:3.0,grate:1.55,concrete:2.4,paint:1.5,dark:2.4,copper:1.5};
 function part(g,k,m=null){
  if(scale[k]){const uv=metricUvs(g,m,scale[k]);batches.add(uv,mats[k],null,!compact);uv.dispose();}
  else batches.add(g,mats[k],m,!compact);
  g.dispose();
 }
 function plate(k,x,z,y,w,h,d,r=.02){
   part(r?bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)/3),1):new T.BoxGeometry(w,h,d),k,matrix([x,height(x,z)+y,z]));
 }
 const tube=(k,a,b,r)=>part(limb(a,b,r,r,compact?6:9),k);
 const intervals=12,dx=(P.to-P.from)/intervals;
 for(let j=0;j<intervals;j++){
   const x=P.from+(j+.5)*dx;
   for(const s of [-1,1]){
    const z=P.z+s*3.13;
    // Concrete seam and asphalt edge remain almost level, no curb on the route.
    plate('apronFloor',x,z,.018,dx-.023,.099,1.02,0);
    plate('paint',x,P.z+s*2.52,.045,dx-.26,.012,.07,.002);
    if((s===1&&j%3===1)||(s===-1&&j%4===0)){
     plate('dark',x,z+s*.27,.062,.77,.033,.41,.010);
     for(let i=0;i<7;i++)plate('grate',x+(i-3)*.10,z+s*.27,.082,.041,.019,.34,0);
    }
   }
   const z=P.serviceZ-.42;
   // Long runs are covered; removable inspection caps reveal the buried line.
   const inspection=j===2||j===6||j===9;
   plate('concrete',x,z,.011,dx-.055,.088,.58,0);
   plate(inspection?'grate':'dark',x,z,.060,dx-.10,.036,.42,0);
   if(inspection)for(const d of [-1,1])plate('copper',x+d*1.17,z,.084,.093,.017,.17,.004);
 }
 for(const [i,p] of P.enclosures.entries()){
   const {x,w}=p,z=P.serviceZ;
   plate('concrete',x,z,.088,w,.176,.86,.036);
   plate('dark',x,z,.57,w-.08,1.0,.76,.072);
   plate('paint',x,z-.351,.62,w-.176,.75,.095,.028);
   const inner=w*.5-.24;
   for(const d of [-1,1]){
    const xx=x+d*inner;
    plate('dark',xx,z-.415,.64,.12,.258,.047,.013);
    for(const y of [.35,.94])plate('copper',xx,z-.413,y,.10,.040,.035,.008);
   }
   for(let j=0;j<6;j++)plate('dark',x,z-.418,.50+j*.037,w*.46,.018,.02,0);
   plate(i===0?'blue':'warm',x,z-.44,.91,.152,.036,.022,.006);
   // The pole is seated on the same foundation as the distribution cabinet.
   const h0=height(x,z);
   tube('paint',[x+.02,h0+.18,z+.27],[x+.02,h0+3.06,z+.27],.086);
   tube('steel',[x+.02,h0+2.99,z+.27],[x+.02,h0+3.00,z-.46],.064);
   plate('paint',x+.02,z-.51,3.015,.52,.155,.39,.042);
   plate(i===1?'warm':'blue',x+.02,z-.515,2.926,.407,.036,.259,.010);

   const off=i===1?.26:.38,h=height(x,z);
   for(const d of [-1,1]){
    const xx=x+d*off;
    tube('copper',[xx,h+.38,z+.366],[xx,h+.32,z+.392],.033);
    tube('dark',[xx,h+.32,z+.392],[xx,h+.077,z+.421],.033);
   }
 }
 for(const d of [-1,1]){
   const zz=P.z+d*3.13;
   plate('paint',-68.43,zz,3.67,.42,.14,.68,.03);
   plate('warm',-68.44,zz,3.582,.25,.034,.53,.009);
 }
 // JANUS loading apron meets the true west wall and the original road.
 for(let i=0;i<4;i++){
   const z=P.z+(i-1.5)*1.13;
   plate('apronFloor',-69.50,z,.017,2.77,.091,1.108,.008);
   for(const p of [-.26,.26])plate('grate',-70.74,z+p,.048,.22,.025,.48,.005);
 }
 batches.build(group);for(const q of batches.items)q.geometry.dispose();batches.items.length=0;
 const stats={batches:batches.meshes.length,shoulders:intervals*2,enclosures:P.enclosures.length,clearWidth:P.roadHalf*2,triangles:batches.meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)};
 return {stats,dispose(){group.removeFromParent();for(const m of batches.meshes)m.geometry.dispose();}};
}
