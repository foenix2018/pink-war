import {subtractFacadeWindows} from './m08-vesper-glass.js?v=1';
import {renderVesperServiceCentre} from './m08-vesper-east.js?v=4';
// Fixed architectural fit-out and exterior detail visible from the east walk.
// Models are decorative and reuse the authored sheds' footprints and corridor clearances.
export const EAST_SERVICE_SHED_IDS=Object.freeze(['121:48','132:-29','130:-92']);
export const EAST_CEILING_LIMITS=Object.freeze({z1:-37.98,z2:-5.58,y:3.58});
export const EAST_CABLE_SADDLES=Object.freeze([-37.13,-32.35,-27.4,-22.6,-18.54,-13.53,-8.40,-6.14]);
const SIDES=Object.freeze([[84.44,86.08],[89.92,91.56]].map(Object.freeze));

export function planEastCeiling(){
 const {z1,z2}=EAST_CEILING_LIMITS,cassettes=[],vents=[];
 for(const [side,[x1,x2]] of SIDES.entries()){
  let z=z1;
  for(let i=0;z<z2-.008;i++){
   let b=Math.min(z2,z+[2.56,3.38,2.93,3.79][(i+side)%4]);if(z2-b<.49)b=z2;
   const q={x1,x2,z1:z+.016,z2:b-.016,side,shade:(i+2*side)%4===0};
   cassettes.push(q);
   if(i%4===2||i%5===3)vents.push({x:(x1+x2)/2,z:(z+b)/2,w:.97,d:Math.min(1.12,(b-z)*.64)});
   z=b;
  }
 }
 return {cassettes,vents};
}

export function planEastCables(low=false){
 const tubes=[];
 function add(kind,color,radius,n,fn){tubes.push({kind,color,radius,points:Array.from({length:n+1},(_,i)=>fn(i/n))});}
 for(const s of [-1,1])for(let i=0;i<(low?2:3);i++){
  const x=88+s*(1.60+i*.147),y=3.52+(i%2)*.027;
  for(let j=1;j<EAST_CABLE_SADDLES.length;j++){
   const a=EAST_CABLE_SADDLES[j-1],b=EAST_CABLE_SADDLES[j],sag=.105+i*.047+(j%3)*.07;
   add('run',i===0?'armored':'flex',i===1?.049:.058,low?7:13,t=>[x,y-sag*Math.sin(Math.PI*t),a+(b-a)*t]);
  }
 }
 for(const s of [-1,1])for(const z of [-18.33,-12.24,-6.27]){
  const a=88+s*3.165,b=88+s*1.751;
  for(const i of [0,1])add('branch',i?'armored':'flex',.047,low?13:18,t=>{
   const u=Math.max(0,(t-.31)/.69),v=u*u*(3-2*u);
   return [a+(b-a)*v+s*i*.126,1.34+2.18*(1-(1-t)**2.4),z+i*.143-.37*v];
  });
 }
 return tubes;
}

export function renderEastDropCeiling({T,M,add,piece,quad,low}){
 const {cassettes,vents}=planEastCeiling(),{y,z1,z2}=EAST_CEILING_LIMITS;
 // The steel grid has depth and alternates access panels. Centre lighting is left unobstructed.
 for(const p of cassettes){
  const m=p.shade?M.commandDark:M.commandSteel;
  quad(m,[p.x1,y,p.z1],[p.x2-p.x1,0,0],[0,0,p.z2-p.z1]);
  piece(M.graphite,(p.x1+p.x2)/2,y-.027,p.z2+.013,p.x2-p.x1,.070,.031);
 }
 for(const [a,b] of SIDES){
  for(const x of [a,b])piece(M.helixSteel,x,y-.029,(z1+z2)/2,.087,.089,z2-z1);
 }
 for(const p of vents){
  piece(M.graphite,p.x,y-.052,p.z,p.w,.053,p.d);
  for(const s of [-1,1]){
   piece(M.agedSteel,p.x+s*p.w*.495,y-.064,p.z,.037,.036,p.d+.026);
   piece(M.agedSteel,p.x,y-.064,p.z+s*p.d*.496,p.w,.036,.036);
  }
  for(let j=0;j<(low?7:10);j++){
   const z=p.z+((j+.5)/(low?7:10)-.5)*(p.d-.12);
   piece(M.helixSteel,p.x,y-.084,z,p.w-.11,.037,.035);
  }
 }
 for(const s of [-1,1])for(const z of EAST_CABLE_SADDLES){
  const x=88+s*1.73;
  piece(M.agedSteel,x,y-.142,z,.49,.065,.115);
  for(const t of [-1,1]){
   piece(M.helixSteel,x+t*.231,y-.083,z,.074,.47,.088);
   piece(M.helixSteel,x+t*.231,3.933,z,.174,.046,.15);
  }
 }
 for(const s of [-1,1])for(const z of [-18.33,-12.24,-6.27]){
  const x=88+s*3.167;
  piece(M.graphite,x,1.10,z,.253,.40,.363);
  piece(M.helixSteel,x-s*.133,1.138,z,.035,.317,.307);
  piece(M.ledBlue,x-s*.152,1.372,z,.014,.025,.113);
  piece(M.agedSteel,x,2.06,z+.07,.206,.067,.25);
 }
 // All the curved runs are rendered as two indexed material batches.
 const batches=new Map();let count=0;
 for(const t of planEastCables(low)){
  const b=batches.get(t.color)??{p:[],n:[],i:[]};batches.set(t.color,b);
  const c=new T.CatmullRomCurve3(t.points.map(p=>new T.Vector3(...p)));
  const g=new T.TubeGeometry(c,t.points.length-1,t.radius,low?6:9,false);
  const base=b.p.length/3;
  for(const p of g.attributes.position.array)b.p.push(p);
  for(const n of g.attributes.normal.array)b.n.push(n);
  for(const i of g.index.array)b.i.push(i+base);
  count+=g.index.count/3;g.dispose();
 }
 for(const [k,b] of batches){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));
  geo.setIndex(b.i);geo.computeBoundingSphere();
  const o=new T.Mesh(geo,k==='armored'?M.helixCableArmored:M.helixCableRubber);o.receiveShadow=true;o.name='JANUS / gaines du couloir est';add(o);
 }
 return {cassettes:cassettes.length,vents:vents.length,draws:batches.size,triangles:count};
}

export function renderEastServiceShed(M,b,box,quad,piece,low){
 if(b.x===132&&M.vesperConcrete)return renderVesperServiceCentre(M,b,box,piece,low,M.vesperUseGlass===true);
 const {x,z,halfX:a,halfZ:d,height:h}=b;
 const office=b.x===132,rise=1.6+a*.11,g=-.21;
 const glass=M.localDepotGlazing===true&&!office;
 if(!glass)box(office?M.eastOffice:M.eastDepot,x-a,x+a,g,h,z-d,z+d,{skip:['bottom','top']});
 else{
  // Closed depot: only the old clerestories become transparent. Slabs and shutters stay solid.
  box(M.eastDepot,x-a+2,x+a-2,1.04,h-.41,z-d+2,z+d-2);
  box(M.eastRoof,x-a+.19,x+a-.19,6.12,6.27,z-d+.19,z+d-.19);
 }
 box(M.eastSkirt,x-a-.18,x+a+.18,g,1.04,z-d-.17,z+d+.17,{skip:['bottom']});
 quad(M.eastRoof,[x-a-.39,h,z+d+.41],[a+.39,rise,0],[0,0,-2*d-.82]);
 quad(M.eastRoof,[x,h+rise,z+d+.41],[a+.39,-rise,0],[0,0,-2*d-.82]);
 const assembly=(along,len,coord,sgn)=>{
  const n=Math.max(4,Math.round(len/(office?3.17:4.54))),step=len/n,center=along?z:x;
  const place=(m,u,y,w,h,t=.06,o=0)=>{
   const v=coord+sgn*(.015+t/2+o);
   piece(m,along?v:u,y,along?u:v,along?t:w,h,along?w:t);
  };
  for(let i=0;i<=n;i++){
   const t=center-len/2+step*i;
   place(M.eastEdge,t,.70,.19,h-.56,.17);
   if(i%2===0)place(M.eastSkirt,t,.025,.47,1.21,.26);
  }
  for(const yy of [1.01,office?4.65:5.67,office?8.21:8.43,h-.18])
   place(M.eastEdge,center,yy,len,.102,.127);
  const openings=[];
  for(let i=0;i<n;i++){
   const u=center-len/2+step*(i+.5),ambient=(i+(along?2:0)+sgn)%5,entry=i===(along?2:1)||(!office&&i===n-2);
   if(entry){
    place(M.eastEdge,u,.39,step*.84,office?3.61:4.42,.155);
    place(office?M.eastGlassDark:M.eastShutter,u,.52,step*.71,office?3.33:4.13,.052,.125);
    if(!office)for(let k=0;k<(low?5:9);k++)place(M.eastEdge,u,.83+k*(low?.61:.367),step*.67,.049,.043,.15);
    else for(const s of [-1,1])place(M.eastEdge,u+s*step*.187,.56,.056,3.24,.04,.173);
    place(M.eastRoof,u,(office?4.17:5.03),step*.88,.135,.47,.05);
   }
   for(const [j,y] of (office?[2.20,5.60,9.12]:[6.28,8.29]).entries()){
    if((entry&&y<4.2)||y+1.50>h-.20)continue;
    const W=step*(office?.72:.69);
    if(glass){
     openings.push({z1:u-W/2,z2:u+W/2,y1:y,y2:y+1.19});
     place(M.glassSmoked,u,y,W,1.19,.035,-.09);
     for(const edge of [-1,1])place(M.eastEdge,u+edge*(W/2+.033),y-.03,.066,1.27,.14,-.037);
     place(M.eastEdge,u,y+1.19,W+.14,.077,.14,-.037);
     if(ambient===1||ambient===3)place(M.vesperRoomLight,u,y+1.075,W*.47,.041,.14,-.86);
    }else{
     place(M.eastEdge,u,y-.063,W+.14,1.34,.113);
     place(ambient===1?M.eastGlassBlue:ambient===3&&j%2===0?M.eastGlassWarm:M.eastGlassDark,u,y,W,1.19,.059,.089);
    }
    for(const s of [-1,1])place(M.eastEdge,u+s*W*.174,y,.052,1.19,.046,.13);
    place(M.eastRoof,u,y-.117,W+.16,.059,.28,.05);
   }
  }
  if(glass){
   const extend=along?d:a;
   for(const t of subtractFacadeWindows(center-extend,center+extend,1.04,h,openings)){
    const outer=coord,inner=coord-sgn*.18,lo=Math.min(outer,inner),hi=Math.max(outer,inner);
    if(along)box(M.eastDepot,lo,hi,t.y1,t.y2,t.z1,t.z2);
    else box(M.eastDepot,t.z1,t.z2,t.y1,t.y2,lo,hi);
   }
  }
 };
 for(const s of [-1,1]){
  assembly(true,2*d-.11,x+s*a,s);assembly(false,2*a-.10,z+s*d,s);
  const A=[x-a,h,z+s*d],B=[x+a,h,z+s*d],P=[x,h+rise,z+s*d];
  const sub=(u,v)=>u.map((e,i)=>e-v[i]);
  if(s<0)quad(M.eastDepot,A,sub(P,A),sub(B,A),true);
  else quad(M.eastDepot,A,sub(B,A),sub(P,A),true);
  piece(M.eastEdge,x+s*a,h-.145,z,.23,.22,2*d+.78);
 }
 box(M.eastEdge,x-.58,x+.58,h+rise-.19,h+rise+.50,z-d*.52,z+d*.52);
 for(const s of [-1,1]){
  piece(M.eastGlassDark,x+s*.60,h+rise-.02,z,.04,.335,d*.98);
  const cx=x+s*a*.42,cy=h+rise*.55;
  piece(M.eastSkirt,cx,cy,z+d*.29,1.04,1.16,1.02);
  piece(M.eastRoof,cx,cy+1.14,z+d*.29,1.18,.13,1.14);
 }
 return 1;
}

// Visible hardstanding continues the playable ground line; the boundary itself
// stays where it was. Roads and sidewalks are non-interactive exterior scenery.
export function renderEastHardstanding(M,floorRect,piece){
 floorRect(M.eastYard,98.00,100.10,-111,73,.004);
 floorRect(M.eastRoad,100.10,111.24,-111,73,.004);
 for(const x of [100.18,111.17])floorRect(M.eastSkirt,x-.044,x+.044,-111,73,.014);
 floorRect(M.eastWalk,111.24,113.20,-111,73,.024);
 piece(M.eastEdge,111.30,.008,-19,.128,.145,182);
 for(let z=-107;z<70;z+=7.6)floorRect(M.eastLine,105.63,105.75,z,z+2.77,.015);
 let previous=-111;
 for(const [x2,z1,z2] of [[131.8,-111,-70],[132.2,-48,-12],[121.5,26,70]]){
  if(z1>previous)floorRect(M.eastYard,113.2,154,previous,z1,.004);
  floorRect(M.eastWalk,113.2,x2,z1,z2,.008);
  floorRect(M.eastYard,x2,154,z1,z2,.004);
  for(const z of [z1,z2])floorRect(M.eastEdge,113.2,x2,z-.085,z+.085,.018);
  previous=z2;
 }
 floorRect(M.eastYard,113.2,154,previous,73,.004);
 for(const z of [-85,-56,-24,8,36,64]){
  piece(M.eastSkirt,112.55,.007,z,.43,.115,.40);
  piece(M.eastEdge,112.55,.115,z,.105,4.598,.104);
  piece(M.eastRoof,112.22,4.61,z,.76,.197,.224);
  piece(M.eastGlassWarm,111.95,4.606,z,.22,.047,.128);
 }
 return 3;
}
