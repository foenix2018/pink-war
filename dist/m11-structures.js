import {isM11ExtractionSpan,isM11ExtractionRail,isM11ExtractionCap} from './m11-extraction-v208-spec.js?v=208';
import {isM11DamStair,isM11DamStairRail} from './m11-dam-stair-spec.js?v=201';
import {drawM11OpenRail} from './m11-open-rails.js';
import {m11TreadLane} from './m11-walkway-seams.js?v=climb-1';
import {bevelBox,loft} from './geo.js';
import {FLOOR_BY_AREA,FLOOR_SURFACES,metricRampUV,rampSurface,URBAN_STREETS,urbanFloorPanels} from './m11-floor-spec.js';
import {FLOORS,ROAD_SPANS,BRIDGE_RAILS,ROUTE,WALKWAY_CAPS,m11FlightTreads} from './m11-layout.js?v=209';

export function buildM11Roads(k,{helixTop=null,civicTop=null,stairs='all',extraction='all'}={}){
 const {box,rod,quad,sector}=k;
 if(stairs!=='only'&&extraction!=='only')for(const f of FLOORS){
  const pieces=f.id==='barrage'?4:1;
  for(let i=0;i<pieces;i++){
   const w=f.w/pieces,x=f.x1+w*(i+.5),y=f.height,z=f.z;
   sector(f.id+' / dalle '+i);
   const road=URBAN_STREETS[f.id];
   if(road){
    const top=(f.id==='helix'?helixTop:f.id==='civils'?civicTop:null)??k;
    const deckBottom=y-1.38;
    box([x,(deckBottom+y-.024)/2,z],[w,1.356,f.d],'yardConcrete');
    const lip=(a,b)=>quad([a[0],y-.026,a[1]],[b[0],y-.026,b[1]],[b[0],y,b[1]],[a[0],y,a[1]],'concrete');
    lip([f.x1,f.z2],[f.x2,f.z2]);lip([f.x2,f.z2],[f.x2,f.z1]);
    lip([f.x2,f.z1],[f.x1,f.z1]);lip([f.x1,f.z1],[f.x1,f.z2]);
    for(const panel of urbanFloorPanels(f)){
     const {x1,x2,material}=panel;
     top.quad([x1,y,f.z2],[x2,y,f.z2],[x2,y,f.z1],[x1,y,f.z1],material);
     // Restrained transverse contraction joints keep the paved strips legible.
     if(material==='sidewalk')for(let zz=f.z1+2.6;zz<f.z2-.4;zz+=2.6)
      top.box([(x1+x2)/2,y+.002,zz],[x2-x1-.012,.004,.013],'curbJoint');
    }
    const cx=(road[0]+road[1])/2;
    for(let zz=f.z1+2.3;zz<f.z2-.6;zz+=4.5)top.box([cx,y+.006,zz],[.11,.006,1.54],'line');
   }else box([x,y-.69,z],[w,1.38,f.d],FLOOR_BY_AREA[f.id]);
   // Expansion strips under the pavement edge, where the slab bears on the piers.
   for(const side of [-1,1])box([x,y-.43,z+side*f.d*.5],[w-.055,.24,.09],'concrete');
   // Sealed expansion joints follow concrete pouring bays, not the texture repeat.
   if(!road)for(let xx=x-w*.5+4.4;xx<x+w*.5-.3;xx+=f.id==='barrage'?6.4:5.4)
    box([xx,y+.002,z],[.026,.004,f.d-.36],'rubber');
   const lane=f.id==='barrage'?-43:z;
   if(!road)for(let xx=x-w*.5+2;xx<x+w*.5-1;xx+=4.6)
    box([xx,y+.011,lane+(f.id==='barrage'?2.4:-.055)],[1.63,.012,.10],'line');
   if(f.id==='barrage')for(const zz of [-54,-35.7]){
    for(let xx=x-w*.5+2;xx<x+w*.5-2;xx+=4.6)
     box([xx,y+.016,zz],[1.15,.035,.29],'edge');
   }
  }
 }
 // The geometry uses exactly the same exposed sections as the collision slabs.
 let lastIndex=-1;
 const raise=p=>[p[0],p[1]+.008,p[2]],traveled=[0];
 for(let i=1;i<ROUTE.length;i++)traveled[i]=traveled[i-1]+Math.hypot(...ROUTE[i].map((v,j)=>v-ROUTE[i-1][j]));
 for(const {index,lanes,steps} of ROAD_SPANS){
  if(stairs!=='all'&&isM11DamStair(index)!==(stairs==='only'))continue;
  if(extraction!=='all'&&isM11ExtractionSpan(index)!==(extraction==='only'))continue;
  if(index!==lastIndex){sector(index<4?'Passerelle civile':index<11?'Montée au barrage':'Rampe AEGIS');lastIndex=index;}
  const surface=rampSurface(index);
  const [ra,rb]=ROUTE.slice(index-1,index+1);
  const length=Math.hypot(rb[0]-ra[0],rb[2]-ra[2]);
  const sloping=m11FlightTreads(ra,rb)>0;
  const offset=p=>((p[0]-ra[0])*(rb[2]-ra[2])-(p[2]-ra[2])*(rb[0]-ra[0]))/length;
  const drop=(p,h)=>[p[0],p[1]-h,p[2]];
  for(const [a,laterA,b,laterB] of lanes){
   const points=[laterA,a,b,laterB].map(raise);
    if(sloping){
    for(const {tread,riser,close,cheeks} of m11TreadLane(points,.179,steps)){
     quad(...tread,surface,metricRampUV(tread,ra,rb,traveled[index-1],FLOOR_SURFACES[surface].tile));
     const rise=riser[2][1]-riser[0][1];
     if(Math.abs(rise)>.004)quad(...(rise>0?riser:[...riser].reverse()),'steel');
     if(close&&Math.abs(close[2][1]-close[0][1])>.004)quad(...(close[2][1]>close[0][1]?close:[...close].reverse()),'steel');
     // Only the outside skirts need closure. Full-width treads now
     // share the same height on all four lanes of the flight.
     for(const [side,p] of [laterA,a].entries()){
      if(Math.abs(Math.abs(offset(p))-2.895)>.015)continue;
      for(const f of cheeks[side]){
       quad(...f,'steel');
       quad(...[...f].reverse(),'steel');
      }
     }

     if(Math.abs(rise)>=.06&&Math.max(Math.abs(offset(a)),Math.abs(offset(laterA)))>1){
      const side=Math.abs(offset(a))>Math.abs(offset(laterA))?1:0;
      const p=tread[side],q=tread[1-side],end=tread[side?2:3];
      // Painted replaceable nosing, split at the stair centreline. Its
      // border reads as material rather than an emissive bar on every step.
      const l=p.map((v,i)=>v+(q[i]-v)*.08),r=p.map((v,i)=>v+(q[i]-v)*.58);
      const n=end.map((v,i)=>(v-p[i])*.136);
      const strip=[l,r,r.map((v,i)=>v+n[i]),l.map((v,i)=>v+n[i])].map(([x,y,z])=>[x,y+.006,z]);
      const [u,v,w]=strip;
      if((v[2]-u[2])*(w[0]-u[0])-(v[0]-u[0])*(w[2]-u[2])<0)strip.reverse();
      quad(...strip,'nosing');
     }

    }
   }else quad(...points,surface,metricRampUV(points,ra,rb,traveled[index-1],FLOOR_SURFACES[surface].tile));
   if(Math.abs(offset(a))>2.88)quad(a,drop(a,.27),drop(b,.27),b,'steel');
   if(Math.abs(offset(laterA))>2.88)quad(laterB,drop(laterB,.27),drop(laterA,.27),laterA,'steel');
  }
 }
 const caps=WALKWAY_CAPS;
 if(stairs!=='only')for(const {index,faces} of caps){
  if(extraction!=='all'&&isM11ExtractionCap(index)!==(extraction==='only'))continue;
  sector('Passerelles / raccord de palier '+index);
  for(const [j,[p,l,r]] of faces.entries()){
   const a=raise(p),b=raise(l),c=raise(r);
   quad(a,b,c,[(c[0]+a[0])/2,(c[1]+a[1])/2,(c[2]+a[2])/2],rampSurface(index));
   quad(b,[b[0],b[1]-.27,b[2]],[c[0],c[1]-.27,c[2]],c,'steel');
   for(const y of [.46,1.04]){
    rod([b[0],b[1]+y,b[2]],[c[0],c[1]+y,c[2]],y>.8?.043:.027,'edge');
   }
   if(j%3===0)rod(b,[b[0],b[1]+1.04,b[2]],.036,'edge');

  }
 }
 sector('Garde-corps des rampes');
 for(const [f,t] of BRIDGE_RAILS)if((stairs==='all'||isM11DamStairRail(f,t)===(stairs==='only'))&&(extraction==='all'||isM11ExtractionRail(f,t)===(extraction==='only')))drawM11OpenRail(k,f,t,'bridge');
 return ROAD_SPANS.length;
}
export function buildM11Aircraft(T,k,low){
 const x=109,y=32,z=-71;
 const {box,rod,cylinder,add,quad,trimSign}=k;
 k.sector('AEGIS / Navette de secours');
 const hull=loft([[-3.22,.22,.23],[-2.78,1.06,.53],[-1.63,1.48,.73],[.43,1.51,.82],[2.01,1.25,.74],[3.18,.74,.44]],low?12:20);
 add(hull,'white',[x,y+1.52,z],[Math.PI/2,0,0]);
 const belly=loft([[-2.74,.50,.27],[-1.98,1.14,.29],[1.51,1.24,.30],[2.85,.52,.18]],low?10:16);
 add(belly,'dark',[x,y+.86,z],[Math.PI/2,0,0]);
 // Armoured canopy, cut by independent glazed facets.
 const py=y+1.67;
 for(const s of [-1,1]){
  const a=[x+s*.14,py+.40,z-2.58],b=[x+s*1.15,py+.47,z-1.80],c=[x+s*1.12,py+.83,z-.85],d=[x+s*.11,py+.90,z-1.29];
  // The four facets are visible from either side of the approach.
  if(s>0)quad(d,c,b,a,'glass');else quad(a,b,c,d,'glass');
  for(const [p,q] of [[a,b],[b,c],[c,d]])rod(p,q,.039,'edge');
  // Skids actually bear on their replaceable soles. The two angled struts
  // are supported by a piston and fixed to the hull with collars.
  for(const [foot,upper] of [[-2.09,-1.45],[2.13,1.41]]){
   const a=[x+s*.98,y+.18,z+foot],b=[x+s*1.10,y+1.18,z+upper];
   const piston=a.map((v,i)=>v+(b[i]-v)*.61);
   rod(a,piston,.105,'edge');rod(piston,b,.079,'steel');
   cylinder([piston[0],piston[1],piston[2]],.106,.139,'dark');
   add(bevelBox(.25,.062,.51,.025,1),'rubber',[a[0],y+.079,a[2]]);
  }
  rod([x+s*.98,y+.151,z-2.30],[x+s*1.01,y+.151,z+2.30],.102,'edge');
  rod([x+s*.98,y+.19,z-2.53],[x+s*.98,y+.151,z-2.30],.096,'edge');
  // Chamfered baggage door with inset seal, two hinges and a folding handle.
  add(bevelBox(.157,.68,1.37,.061,1),'dark',[x+s*1.393,y+1.52,z+.66]);
  add(bevelBox(.097,.61,1.25,.052,1),'paintRed',[x+s*1.455,y+1.52,z+.66]);
  for(const dz of [.29,1.03])cylinder([x+s*1.507,y+1.80,z+dz],.049,.145,'edge',[Math.PI/2,0,0]);
  box([x+s*1.515,y+1.54,z+.33],[.034,.111,.231],'dark');
  rod([x+s*1.547,y+1.54,z+.253],[x+s*1.547,y+1.54,z+.406],.021,'edge');
  for(const dy of [-.184,.184])for(const dz of [.19,1.11]){
   cylinder([x+s*1.51,y+1.52+dy,z+dz],.020,.026,'edge',[0,0,Math.PI/2]);
  }
  const p0=[x+s*1.13,y+2.15,z+.32],p1=[x+s*2.72,y+2.14,z+.68],p2=[x+s*2.72,y+2.14,z+1.93],p3=[x+s*1.23,y+2.19,z+2.34];
  const a0=p0.map((v,i)=>v-(i===1?.19:0)),a1=p1.map((v,i)=>v-(i===1?.19:0)),a2=p2.map((v,i)=>v-(i===1?.19:0)),a3=p3.map((v,i)=>v-(i===1?.19:0));
  for(const face of [[p0,p1,p2,p3],[a3,a2,a1,a0],[p1,a1,a2,p2],[p2,a2,a3,p3],[p0,a0,a1,p1]]){
   if(s>0)quad(...face.reverse(),'paint');else quad(...face,'paint');
  }
  buildM11Rotor(T,k,x+s*3.55,y+2.28,z+1.29,s,low);
  for(const offset of [0,.10]){
   rod([x+s*1.49,y+2.05,z+.61+offset],[x+s*2.47,y+2.17,z+.71+offset],.035,'rubber');
   rod([x+s*2.47,y+2.17,z+.71+offset],[x+s*2.83,y+2.28,z+.94+offset],.036,'edge');
  }
  for(const dz of [-.27,.02,.31])box([x+s*1.43,y+1.69,z+dz],[.053,.086,.17],'dark');
 }
 rod([x-.14,py+.40,z-2.58],[x+.14,py+.40,z-2.58],.035,'edge');
 rod([x-.11,py+.90,z-1.29],[x+.11,py+.90,z-1.29],.039,'edge');
 quad([x-.14,py+.40,z-2.58],[x-.11,py+.90,z-1.29],[x+.11,py+.90,z-1.29],[x+.14,py+.40,z-2.58],'dark');
 box([x,y+1.93,z-2.13],[.11,.085,.62],'edge');
 box([x,y+1.40,z-3.06],[.71,.092,.038],'warm');
 box([x,y+1.35,z+2.99],[.89,.064,.19],'red');
 trimSign('AEGIS  ·  C-07','ÉVACUATION SANITAIRE',[x,y+1.30,z+3.20],0,1.47,.39,'aegis');
}

function buildM11Rotor(T,{add,box,cylinder,rod,ring},x,y,z,side,low){
 // An open duct with a rounded leading lip. The spars and rotor sit inside the throat.
 const section=[
  [.88,-.20],[.96,-.24],[1.05,-.24],[1.13,-.18],[1.16,-.11],[1.15,.13],
  [1.11,.21],[1.05,.242],[.966,.21],[.915,.15],[.897,.02],[.895,-.112],[.88,-.20]
 ].map(([radius,height])=>new T.Vector2(radius,height));
 add(new T.LatheGeometry(section,low?20:34),'white',[x,y,z]);
 ring([x,y-.164,z],1.115,.028,'edge');
 ring([x,y+.133,z],.921,.022,'edge');
 cylinder([x,y-.025,z],.24,.29,'steel');
 cylinder([x,y+.14,z],.185,.077,'edge');
 cylinder([x,y-.184,z],.166,.10,'dark');
 for(let j=0;j<5;j++){
  const a=j*Math.PI*2/5,s=Math.sin(a),c=Math.cos(a);
  rod([x+.18*s,y-.144,z+.18*c],[x+.90*s,y-.144,z+.90*c],.035,'steel');
 }
 for(let j=0;j<7;j++){
  const a=j*Math.PI*2/7,s=Math.sin(a),c=Math.cos(a);
  box([x+.552*s,y+.036,z+.552*c],[.135,.042,.624],'dark',a+side*.22);
 }
 for(const d of [-1,1]){
  const near=x+side*1.032;
  box([near,y-.026,z+d*.39],[.21,.11,.245],'edge');
 }
 // Navigation lamp in a caged recess, supported by the outer housing.
 cylinder([x+side*1.141,y+.019,z],.125,.096,'dark',[0,0,Math.PI/2]);
 cylinder([x+side*1.198,y+.019,z],.069,.044,side<0?'red':'blue',[0,0,Math.PI/2]);
}
