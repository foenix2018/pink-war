import {appendFoundryFrame} from './m01-creuset-foundry-frame.js?v=uv-2';
import {appendSecurityBulkhead} from './m01-creuset-security-bulkhead.js?v=2';
import {AUX_BAYS} from './m01-creuset-security-aux.js?v=1';
import {AUXILIARY_STYLE,AUXILIARY_TONES} from './m01-creuset-auxiliary-style.js?v=1';
import {addWallCables} from './m01-creuset-cable-dressing.js?v=ancrages-1';
import {appendRavineRetainers} from './m01-creuset-ravine-retainers.js?v=1';
// Service details are staged on the existing wall faces, not on walkable paths.
// Each room bakes its parts into one mesh; one finish is reused throughout.
const S=350/1505;
const specifications=[
 {name:'fixations de descente',targets:[[32,185],[125,232]],type:'drain'},
 {name:'goulottes du sas',targets:[[213,489],[88,401]],type:'security'},
 {name:'coffres de dérivation',targets:[[395,97],[340,631]],type:'assembly'},
 {name:'plaques pare-chaleur',targets:[[571,166],[787,623]],type:'heat'},
 {name:'raccords du poste de contrôle',targets:[[681,69],[800,140]],type:'control'},
 {name:'attaches des culées',targets:[[813,555],[1040,480]],type:'bridge'},
 {name:'renforts de la couronne',targets:[[1153,167],[1375,558]],type:'arena'},
 {name:'receveurs du monte-charge',targets:[[1485,283],[1492,463]],type:'lift'}
];
export function planWallDetails(SHELL,inside,gates){
 return specifications.map((plan,room)=>{
  const polygon=SHELL[room],used=[];
  const anchors=plan.targets.map(([goalU,goalV])=>{
   const range=[];
   for(let j=0;j<polygon.length;j++){
    const [u,v]=polygon[j],[U,V]=polygon[(j+1)%polygon.length];
    const du=U-u,dv=V-v,len=Math.hypot(du,dv);
    if(len<18||room===7&&u>1510&&U>1510)continue;
    const t=Math.max(6/len,Math.min(1-6/len,((goalU-u)*du+(goalV-v)*dv)/(len*len)));
    for(const k of [t,t-.13,t+.13]){
     if(k*len<6||(1-k)*len<6)continue;
     const a=u+du*k,b=v+dv*k;
     if(used.some(p=>Math.hypot(p.u-a,p.v-b)<18))continue;
     if(gates.some(([gu,gv,w])=>Math.hypot(gu-a,gv-b)<w*.5+7.5))continue;
     const F=[du/len,dv/len],p=[-F[1],F[0]];
     if(!inside(polygon,a+p[0]*2,b+p[1]*2))p.forEach((_,i)=>p[i]*=-1);
     if(!inside(polygon,a+p[0]*2,b+p[1]*2))continue;
     if(room===5&&a>=835&&a<=1021)continue;
     const along=s=>{
      const max=(s>0?1-k:k)*len*S-.64;let span=0;
      for(let d=.28;d<=Math.min(max,8.0);d+=.28){
       const U=a+F[0]*d*s/S,V=b+F[1]*d*s/S;
       if(gates.some(([gu,gv,w])=>Math.hypot(gu-U,gv-V)<w*.5+5.0))break;
       span=d;
      }
      return span;
     };
     const A=along(-1),B=along(1);
     if(Math.max(A,B)<1.70)continue;
     range.push({u:a,v:b,tx:F[0],ty:F[1],nx:p[0],ny:p[1],runSign:A>B?-1:1,runLength:Math.max(A,B),score:(goalU-a)**2+(goalV-b)**2});
    }
   }
   range.sort((a,b)=>a.score-b.score);const best=range[0];
   if(!best)throw new Error('No safe wall fixture for '+plan.name);
   used.push(best);return best;
  });
  return {room,name:plan.name,type:plan.type,anchors};
 });
}
function addAuxiliaries({low,wx,wz,pos,uv,col,ix}){
 const roles=[];
 const read=b=>new DataView(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer);
 for(const [j,[u,v]] of AUX_BAYS.entries()){
  const [packed,faces,tints,groups]=AUXILIARY_STYLE[low?1:0][j];
  const p=read(packed),tri=read(faces),shade=read(tints),origin=[wx(v),0,wz(u)],start=ix.length,map=new Map();
  for(let n=0;n<tri.byteLength;n+=6){
   const finish=shade.getUint8(n/6),t=AUXILIARY_TONES[finish];
   for(let c=0;c<3;c++){
    const source=tri.getUint16(n+c*2,true),key=source+':'+t;let index=map.get(key);
    if(index===undefined){
     const x=p.getInt16(source*6,true)/1000,y=p.getInt16(source*6+2,true)/1000,z=p.getInt16(source*6+4,true)/1000;
     index=pos.length/3;map.set(key,index);
     // Same -90 degree fixture orientation used by fitAuxBays.
     pos.push(origin[0]-z,y,origin[2]+x);
     uv.push((x+z*.26)*.76,y*.76);col.push(t*(finish===6?.69:1),t*(finish===6?.90:.98),t*(finish===5?.77:.99));
    }
    ix.push(index);
   }
  }
  roles.push({name:j===0?'Distribution de pièces':'Diagnostic',origin,start,end:ix.length,parts:groups.map(([name,offset],n)=>({name,start:start+offset,end:n===groups.length-1?ix.length:start+groups[n+1][1]}))});
 }
 return roles;
}
// Seat the hardware on the *rendered* schist, not on the plan outline.
// Four short, horizontal probes per closing shoe establish a captive heel.
function fitDescentSeats(T,{rock,a,wh,wx,wz,p,face,block,run}){
 if(!rock)return [];
 rock.updateWorldMatrix(true,false);
 const ray=new T.Raycaster(),dir=new T.Vector3(a.ny,0,-a.nx);
 const start=.78,step=(run.length-start)/run.rails;
 const lowPipe=run.length-1.10,spanCount=Math.ceil(lowPipe/2.5);
 const feet=[];
 const seat=(kind,x,h,w,H,nose)=>{
  const loc=x*a.runSign;
  const [u,v]=[a.u+(a.tx*loc+a.nx*.70)/S,a.v+(a.ty*loc+a.ny*.70)/S];
  const y=wh(u,v)-wh(a.u,a.v)+h;
  const bounds=[[-1,-1],[1,-1],[1,1],[-1,1]],tested=[];
  for(const [j,k] of bounds){
   const b=new T.Vector3(...p(loc+j*w*.49,1.04,y+k*H*.46));
   ray.set(b,dir);ray.far=1.35;
   const hit=ray.intersectObject(rock,false)[0];
   if(hit)tested.push(1.04-hit.distance);
  }
  if(tested.length!==4)return;
  const back=Math.min(...tested)-.020;
  // Short tapered structural bridge between the flat factory tray and the
  // rough cut; back is trapped and not rendered. Front folds seat the tray.
  const A=bounds.map(([j,k])=>[loc+j*w*.47,back,y+k*H*.49]);
  const B=bounds.map(([j,k])=>[loc+j*w*.39,nose,y+k*H*.43]);
  face(B,.66);
  for(let n=0;n<4;n++){const q=(n+1)%4;face([A[n],A[q],B[q],B[n]],n%2?.62:.77);}
  // Captive bolt at each visible end. It doesn't protrude past the box face.
  for(const k of [-1,1])block(loc+k*w*.26,y,.048,.048,nose-.006,nose+.024,.92,0);
  feet.push({kind,x:loc,h:y,depths:tested,back,nose,w,H});
 };
 for(let i=0;i<run.rails;i++)seat('berceau supérieur',start+(i+.5)*step,3.456,.41,.38,.753);
 for(let i=0;i<spanCount;i++)seat('berceau inférieur',1.10+(i+.5)*lowPipe/spanCount,2.52,.40,.37,.747);
 seat('terminaison haute',run.length,3.525,.53,.42,.777);
 seat('terminaison basse',run.length,2.550,.53,.40,.791);
 return feet;
}
export function fitCreusetWallDetails(T,{low,rooms,wx,wz,wh,roomMat,wallPlans,securityBulkhead,physicalGates}){
 const mat=roomMat(1,'frame').clone();mat.name='Creuset · fer noir des ancrages muraux';mat.vertexColors=true;mat.side=T.DoubleSide;
 let triangles=0;
 for(const {room,type,name,anchors} of wallPlans){
  const pos=[],uv=[],col=[],ix=[],runs=[],descentSeats=[],deferredSeats=[];
  const rock=room===0?rooms[0].getObjectByName('Descente · coupe de roche stratifiée'):null;
  for(const a of anchors){
   const y=wh(a.u,a.v)+(type==='arena'?3.26:0);
   const p=(x,z,h)=>[wx(a.v+(x*a.ty+z*a.ny)/S),y+h,wz(a.u+(x*a.tx+z*a.nx)/S)];
   function face(v,t){
    const j0=pos.length/3;
    for(const [x,z,h] of v){pos.push(...p(x,z,h));uv.push(x*.79,h*.76);col.push(t,t*.995,t*.98);}
    for(let i=1;i<v.length-1;i++)ix.push(j0,j0+i,j0+i+1);
   }
   function block(cx,cy,w,h,near,far,t,bevel=.035){
    const a=w/2,b=h/2,k=Math.min(bevel,a*.38,b*.38);
    const r=k?[[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]]:[[-a,-b],[a,-b],[a,b],[-a,b]];
    const A=r.map(([x,y])=>[x+cx,near,y+cy]),B=r.map(([x,y])=>[x+cx,far,y+cy]);
    face(B,t);
    for(let i=0;i<A.length;i++){const j=(i+1)%A.length;face([A[i],A[j],B[j],B[i]],t*(i%2?.88:1.04));}
   }
   const frame=(x,h,w,H)=>{
    block(x,h,w,H,.594,.646,.60,.075);
    block(x,h,w-.13,H-.13,.646,.695,.76,.045);
    for(const k of [-1,1])block(x+k*(w*.5-.09),h,.075,H-.12,.685,.735,.92,.012);
   };
   const rows=(x,h,w,N,spacing=.112)=>{
    for(let i=0;i<N;i++)block(x,h+(i-(N-1)/2)*spacing,w,.057,.69,.735,.55+(i%3)*.06,.009);
   };
   const joint=(x,h)=>block(x,h,.118,.24,.63,.74,1.05,.021);
   if(type==='drain'){
    frame(0,1.75,1.10,1.95);rows(0,1.68,.74,low?5:7,.16);
    for(const h of [.73,2.77])block(0,h,1.20,.12,.60,.73,.92,.021);
   }else if(type==='security'){
    for(const x of [-.50,.50]){frame(x,2.05,.64,2.78);rows(x,2.98,.38,4);}
    for(const h of [1.01,2.1])block(0,h,1.82,.14,.609,.747,.91,.022);
   }else if(type==='assembly'){
    frame(-.50,2.86,1.22,1.34);rows(-.50,2.74,.94,low?5:7);
    block(.38,2.86,1.65,.23,.604,.720,.91,.032);
    for(const x of [.21,.78,1.09])joint(x,2.86);
   }else if(type==='heat'){
    frame(0,2.19,2.42,2.65);
    for(const h of [1.14,2.18,3.21])block(0,h,2.10,.066,.689,.743,.48,.012);
    for(const x of [-.81,0,.81]){joint(x,1.14);joint(x,3.21);}
   }else if(type==='control'){
    frame(0,2.05,1.80,1.63);rows(.46,2.05,.49,low?6:8);
    for(const x of [-.57,-.22])block(x,2.05,.24,1.05,.686,.739,.78,.024);
    block(0,3.08,2.06,.17,.605,.743,.90,.021);
   }else if(type==='bridge'){
    for(const x of [-.58,.58]){frame(x,1.43,.57,1.85);rows(x,1.40,.33,low?4:6,.148);}
    block(0,2.42,2.15,.19,.602,.744,.92,.021);
   }else if(type==='arena'){
    frame(0,2.2,2.34,2.24);
    for(const x of [-.84,-.40,0,.40,.84])block(x,2.18,.12,1.89,.673,.742,.50+Math.abs(x)*.20,.016);
    for(const h of [1.18,3.19])block(0,h,2.44,.14,.618,.740,.86,.025);
   }else{
    for(const x of [-.58,.58])frame(x,2.06,.52,3.36);
    for(const h of [.86,1.88,2.91]){block(0,h,1.78,.11,.603,.735,.93,.018);joint(-.58,h);joint(.58,h);}
   }
   const start=ix.length;
   const cable=addWallCables(T,{mesh:{pos,uv,col,ix},p,block,a,type,low,wh,baseHeight:y});
   runs.push({start,end:ix.length,...cable});
   if(rock)deferredSeats.push(()=>fitDescentSeats(T,{rock,a,wh,wx,wz,p,face,block,run:cable}));
  }
  const seatStart=ix.length;
  for(const fit of deferredSeats)descentSeats.push(fit());
  const auxStart=ix.length,auxiliaryRoles=room===1?addAuxiliaries({low,wx,wz,pos,uv,col,ix}):null;
  const eastWall=room===1?appendSecurityBulkhead({low,spans:securityBulkhead,wx,wz,pos,uv,col,ix}):null;
  const foundryFrame=room===2&&physicalGates?.[2]?appendFoundryFrame({gate:physicalGates[2],wx,wz,wh,pos,uv,col,ix}):null;
  const ravineRetainers=room===5?appendRavineRetainers({low,wx,wz,pos,uv,col,ix}):null;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(ix);geo.computeVertexNormals();geo.computeBoundingSphere();
  const o=new T.Mesh(geo,mat);o.name='Parois · '+name;o.userData.wallAnchors=anchors;o.userData.cableRuns=runs;if(descentSeats.length){o.userData.descentSeats=descentSeats;o.userData.descentSeatIndex=seatStart;}if(ravineRetainers)o.userData.ravineRetainers=ravineRetainers;if(eastWall)o.userData.eastWall=eastWall;if(foundryFrame)o.userData.foundryFrame=foundryFrame;if(auxiliaryRoles){o.userData.auxiliaryRoles=auxiliaryRoles;o.userData.auxiliaryBaseIndex=auxStart;}rooms[room].add(o);
  triangles+=ix.length/3;
 }
 return {draw:wallPlans.length,triangles};
}
