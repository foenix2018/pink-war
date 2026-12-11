import { Assembly, bevelBox, limb, matrix } from './geo.js';
import { metricUvs } from './m19bis-front-materials.js';
import { HELIX_ACCESS as E } from './m18-helix-entry-plan.js';

export function buildHelixAccess(T,root,mats,height,{compact=false}={}){
 const group=new T.Group();group.name='M18 / accès couvert HELIX';root.add(group);
 const a=new Assembly(),base=height(E.x,E.z),{x,z,side,depth}=E;
 const units={concrete:2.6,steel:1.7,dark:2.25,paint:1.85,rust:1.65};
 function add(g,k,m=null){
   if(units[k]){const uv=metricUvs(g,m,units[k]);a.add(uv,mats[k],null,!compact);uv.dispose();}
   else a.add(g,mats[k],m,!compact);
   g.dispose();
 }
 const box=(k,dx,y,dz,w,h,d,r=.035,rx=0)=>add(r?bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)/3),1):new T.BoxGeometry(w,h,d),k,matrix([x+dx,base+y,z+dz],[rx,0,0]));
 const tube=(k,p,q,r,r0=r,count=compact?6:9)=>add(limb([x+p[0],base+p[1],z+p[2]],[x+q[0],base+q[1],z+q[2]],r,r0,count),k);
 for(const s of [-1,1]){
   const u=side*s,inner=u-s*.335;
   box('concrete',u,.14,0,.76,.28,depth,.063);
   box('dark',u,1.52,0,.70,2.52,depth-.08,.09);
   for(const v of [-1.57,1.57]){
     box('paint',u,1.52,v,.72,2.52,.40,.047);
     const f=Math.sign(v);
     box('concrete',u,1.16,v+f*.218,.51,1.82,.070,.022);
     box('dark',u,.63,v+f*.250,.36,.069,.035,.008);
     box('copper',u,2.1,v+f*.256,.29,.061,.039,.010);
     for(const j of [0,1.48])box('copper',u,1.26+j,v,.75,.084,.44,.015);
     box('dark',u,.21,v,.72,.15,.55,.026);
     for(const a of [-1,1])tube('steel',[u+a*.23,.26,v-s*.17],[u+a*.23,.32,v-s*.17],.047,.047,6);
   }
   for(const v of [-.8,.8]){
     box('polymer',inner+(-s*.011),1.25,v,.050,1.46,1.29,.019);
     box('steel',inner-s*.040,1.37,v,.056,.97,1.17,.019);
     for(let j=0;j<6;j++)box('dark',inner-s*.080,1.02+j*.105,v,.058,.040,.89,.008,.18);
     box('copper',inner-s*.093,1.65,v+.37,.037,.086,.14,.012);
   }
   // Service runs pass behind the side column and terminate inside the canopy.
   for(const i of [0,1]){
     const v=-1.24+i*.15;
     tube(i?'steel':'copper',[u+s*.36,.49,v],[u+s*.36,2.35,v],.042);
     tube(i?'steel':'copper',[u+s*.36,2.35,v],[u+s*.27,2.51,v],.042);
     tube(i?'steel':'copper',[u+s*.27,2.51,v],[u+s*.13,2.83,v],.042);
     for(const h of [.72,1.47,2.16])box('steel',u+s*.353,h,v,.072,.088,.132,.013);
   }
   box('copper',u,2.53,0,.73,.079,3.54,.014);
   for(const v of [-1.445,1.445])box('warm',u-s*.374,2.37,v,.029,.234,.115,.011);
 }
 box('paint',0,3.1,0,5.75,.41,3.80,.055);
 for(const s of [-1,1]){
   // Distinct front fascia, drip edge and bonded lighting trays.
   box('paint',0,3.11,s*1.94,5.82,.35,.095,.023);
   box('copper',0,3.26,s*1.99,5.76,.054,.072,.010);
   box('polymer',0,3.084,s*2.00,2.57,.304,.085,.025);
   for(const dx of [-1.94,1.94]){
     box('dark',dx,2.928,s*2.046,.48,.126,.177,.022);
     box('warm',dx,2.874,s*2.096,.372,.036,.13,.009);
   }
   box('dark',0,2.942,s*1.04,4.49,.10,.41,.026);
   for(const dx of [-1.22,1.22])box('blue',dx,2.890,s*1.04,1.37,.024,.145,.008);
   box('dark',s*2.76,3.38,0,.30,.23,3.69,.038);
 }
 for(let j=0;j<5;j++)box('steel',0,3.337,(j-2)*.69,5.28,.071,.089,.014);
 // Flush slip-resistant sill; the terrain remains the source of walking height.
 for(let i=0;i<4;i++){
   const dx=(i-1.5)*.995;
   box('apronFloor',dx,.025,0,.978,.046,3.54,.011);
   for(const v of [-1.745,1.745])box('grate',dx,.041,v,.967,.020,.185,.006);
 }
 a.build(group);for(const q of a.items)q.geometry.dispose();a.items.length=0;
 const stats={width:E.clearWidth,height:E.clearHeight,batches:a.meshes.length,triangles:a.meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)};
 return {stats,dispose(){group.removeFromParent();for(const m of a.meshes)m.geometry.dispose();}};
}
