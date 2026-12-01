import * as L from './m15-layout.js';
const THEMES={lab:['CHIMIE / ANALYSES','BIOLOGIE CELLULAIRE','PRÉPARATION STÉRILE','OBSERVATION'],archives:['REGISTRES PHYSIQUES','CONSERVATION','LECTURE / INDEX','TRANSFERTS'],data:['BAIES DE CALCUL','RÉSEAU OPTIQUE','STOCKAGE','SUPERVISION'],destruct:['CONTRÔLE THERMIQUE','CIRCUITS SECONDAIRES','ISOLATION','MAINTENANCE'],pods:['SURVEILLANCE BIOLOGIQUE','ASSISTANCE / STASE']};
const TYPES={lab:'bench',archives:'archive',data:'server',destruct:'control',pods:'medical'};
const solid=(id,room,x,z,y,w,d,h,kind='partition')=>({id,room,x,z,y,w,d,h,kind});
const collider=p=>({id:p.id,kind:'m15-'+p.kind,x:p.x,z:p.z,y:p.y,hx:p.w/2,hz:p.d/2,height:p.h,navPad:.10});
const overlaps=(a,b,pad=.0)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+pad&&Math.abs(a.z-b.z)<(a.d+b.d)/2+pad&&a.y<b.y+b.h&&b.y<a.y+a.h;
const distance=(p,x,z)=>Math.hypot(Math.max(0,Math.abs(x-p.x)-p.w/2),Math.max(0,Math.abs(z-p.z)-p.d/2));
function routeSamples(){
 const paths=[...L.GUIDES.map(g=>g.map(p=>[p.x,p.z,p.y])),...L.EXPLORATION.map(r=>r.points)];
 return paths.flatMap(path=>path.slice(1).flatMap((b,i)=>{const a=path[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.5));return Array.from({length:n+1},(_,j)=>a.map((v,k)=>v+(b[k]-v)*j/n));}));
}
let cached=null;
export function spacePlan(){
 if(cached)return cached;
 const walls=[],doors=[],furniture=[],shelters=[],rooms=[],routes=routeSamples(),units=[...L.INTERACTIONS,...L.SUPPLIES,...Object.values(L.ENCOUNTERS).flat(),...Object.values(L.REINFORCEMENTS).flat()];
 const occupied=()=>[...L.SOLIDS,...walls,...furniture];
 const safe=(p,pad=.35)=>!occupied().some(o=>overlaps(p,o,pad))&&!routes.some(([x,z,y])=>Math.abs(y-p.y)<2&&distance(p,x,z)<1.55)&&!units.some(o=>Math.abs((o.y||0)-p.y)<2&&distance(p,o.x,o.z)<1.5);
 const W=(id,r,x,z,w,d,h=4.4,y=r.height)=>solid(id,r.id,x,z,y,w,d,h);
 // Each room has a central cross-shaped circulation spine and independently accessible side labs.
 for(const r of L.ROOMS){
  const halfX=r.w/2-.31,halfZ=r.d/2-.31,H=4.4,innerX=r.id==='pods'?10:8,innerZ=r.id==='pods'?10:7.6,indices=r.id==='pods'?[[ -1,1],[1,1]]:[[-1,-1],[-1,1],[1,-1],[1,1]];
  for(let i=0;i<indices.length;i++){
   const [q,k]=indices[i],id=r.id+'-suite-'+i,title=THEMES[r.id][i],x=r.x+q*innerX,z0=innerZ,z1=halfZ,mid=(z0+z1)/2,gap=Math.min(3.8,z1-z0-1.6),a=mid-gap/2,b=mid+gap/2;
   const pieces=[W(id+'-cross',r,r.x+q*(innerX+halfX)/2,r.z+k*innerZ,halfX-innerX,.28,H),W(id+'-jamb-a',r,x,r.z+k*(z0+a)/2,.28,a-z0,H),W(id+'-jamb-b',r,x,r.z+k*(b+z1)/2,.28,z1-b,H),W(id+'-header',r,x,r.z+k*mid,.28,gap,H-3.1,r.height+3.1)];
   // Wall intersections at outer perimeter are intentional. The walking lane and spawns must remain clear.
   for(const p of pieces)if(p.y<r.height+2&&routes.some(([xx,zz,y])=>Math.abs(y-p.y)<2&&distance(p,xx,zz)<1.3))throw Error('partition crosses guide '+p.id);
   walls.push(...pieces);doors.push({id:id+'-door',room:r.id,title,x,z:r.z+k*mid,y:r.height,axis:'z',gap,h:3.1,side:-q,pocket:Math.min(.85,a-z0,b-z1<0?z1-b:1),style:'internal'});
   rooms.push({id,room:r.id,title,x:r.x+q*(innerX+halfX)/2,z:r.z+k*(innerZ+halfZ)/2,y:r.height,door:{x,z:r.z+k*mid},kind:TYPES[r.id]});
   // Put functional furniture inside each side room, in addition to the pre-existing equipment.
   const kind=TYPES[r.id],w=kind==='medical'?1.5:kind==='server'?1.25:2.4,d=kind==='medical'?2.4:kind==='server'?1.2:1.05,h=kind==='server'||kind==='archive'?2.1:1.25;
   let count=0;
   for(const u of [.82,.43,.65,.25])for(const v of [.18,.80,.52]){
    if(count>=2)continue;
    const px=r.x+q*(innerX+(halfX-innerX)*u),pz=r.z+k*(innerZ+(halfZ-innerZ)*v);
    const p=solid(id+'-furn-'+count,r.id,px,pz,r.height,w,d,h,kind);
    if(Math.hypot(px-x,pz-(r.z+k*mid))<3.2||!safe(p,.65))continue;
    furniture.push(p);count++;
   }
   if(!count)throw Error('unfurnished suite '+id);
  }
  // Existing large facade openings get visible physical door frames, with doors parked open.
  for(const q of [-1,1])for(const axis of ['x','z']){
   const x=r.x+(axis==='z'?q*r.w/2:0),z=r.z+(axis==='x'?q*r.d/2:0),id=r.id+'-entry-'+axis+q;
   doors.push({id,room:r.id,title:r.label.split('·').at(-1).trim().toUpperCase(),x,z,y:r.height,axis,gap:10,h:4.7,side:q,pocket:1.15,style:'main'});
   walls.push(W(id+'-header',r,x,z,axis==='x'?10:.6,axis==='z'?10:.6,r.h-4.7,r.height+4.7));
  }
 }
 // Outdoor spaces need real tactical structure, not featureless empty floors.
 const outdoor={access:'POSTE DE CONTRÔLE',security:'POSTE DE GARDE',arena:'ABRI DE COMBAT',evac:'SECOURS / LOGISTIQUE AEGIS'};
 for(const r of L.FLOORS.filter(f=>outdoor[f.id])){
  for(const q of [-1,1]){
   let made=false;
   for(const u of [.38,.29,.43])for(const v of [-.38,.38,-.16,.16]){
    if(made)continue;
    const x=r.x+q*r.w*u,z=r.z+r.d*v,y=r.height,w=5.8,d=5.0,id=r.id+'-shelter-'+q;
    const footprint=solid(id,r.id,x,z,y,w,d,3.8,'shelter');
    if(!safe(footprint,.6)||Math.abs(x-r.x)<8)continue;
    const back=x+q*w/2,front=x-q*w/2;
    walls.push(W(id+'-back',r,back,z,.28,d,3.4),W(id+'-north',r,x,z-d/2,w,.28,3.4),W(id+'-south',r,x,z+d/2,w,.28,3.4));
    for(const k of [-1,1])walls.push(W(id+'-front-'+k,r,front,z+k*1.95,.28,1.10,3.4));
    walls.push(W(id+'-lintel',r,front,z,.28,2.8,.7,y+2.7));
    doors.push({id:id+'-door',room:r.id,title:outdoor[r.id],x:front,z,y,axis:'z',gap:2.8,h:2.7,side:-q,pocket:.55,style:'shelter'});
    furniture.push(solid(id+'-console',r.id,x+q*1.45,z,y,1.1,1.6,1.25,r.id==='arena'?'control':'bench'));
    shelters.push({id,room:r.id,title:outdoor[r.id],x,z,y,w,d});made=true;
   }
   // If a side is already occupied by the aircraft/terrain, retain a functional position on the other side.
  }
 }
 cached={walls,doors,furniture,shelters,rooms};return cached;
}
export function spaceCollisions(){const p=spacePlan();return [...p.walls,...p.furniture].map(collider);}
export function renderM15Spaces(plan,{box,beam,sign,light,compact=false}){
 for(const p of plan.walls){
  box(p.x,p.y+p.h/2,p.z,p.w,p.h,p.d,'concrete');
  if(p.kind==='partition'&&p.y===L.FLOORS.find(f=>f.id===p.room)?.height){
   const along=p.w>p.d;
   for(const q of [-1,1]){box(p.x+(along?0:q*(p.w/2+.025)),p.y+.16,p.z+(along?q*(p.d/2+.025):0),along?p.w:.05,.26,along?.05:p.d,'dark');
    box(p.x+(along?0:q*(p.w/2+.026)),p.y+p.h-.24,p.z+(along?q*(p.d/2+.026):0),along?p.w:.055,.12,along?.055:p.d,'steel');}
  }
 }
 for(const p of plan.doors){
  const {x,z,y,axis,gap,h}=p,along=axis==='x',B=(u,v,n,w,hh,d,m)=>box(x+(along?u:n),y+v,z+(along?n:u),along?w:d,hh,along?d:w,m);
  const w=Math.min(.92,p.pocket),doorH=h-.16;
  // Visible open sliding leaves recessed beside the clear aperture, rails, handles and access reader.
  for(const q of [-1,1]){
   B(q*(gap/2+.08),h/2,0,.16,h,.30,'steel');
   B(q*(gap/2+w/2+.16),doorH/2,.20,w,doorH,.12,'paint');
   B(q*(gap/2+.26),1.22,.28,.10,.26,.055,'dark');
   B(q*(gap/2+.28),1.46,.29,.10,.12,.04,'green');
   B(q*(gap/2+w/2+.16),.58,.27,w*.8,.11,.025,'yellowPaint');
  }
  B(0,h+.075,0,gap+.35,.15,.38,'dark');
  B(0,h-.065,0,gap,.045,.12,'warm');
  const yaw=along?(p.side>0?0:Math.PI):(p.side>0?Math.PI/2:-Math.PI/2);
  sign(p.title,x+(along?0:p.side*.24),y+h+.34,z+(along?p.side*.24:0),Math.min(3.4,gap-.25),.38,'#fff',{yaw,faction:p.room==='evac'?'aegis':'ordre',sub:'ACCÈS / '+(p.style==='main'?'SECTEUR':'SERVICE')});
  if(p.style!=='main')light(x,y+h-.2,z,0xb5dfff,5.5,6);
 }
 for(const p of plan.furniture){
  const {x,y,z,w,d,h,kind}=p,B=(a,b,c,ww,hh,dd,m)=>box(x+a,y+b,z+c,ww,hh,dd,m);
  if(kind==='server'||kind==='archive'){
   for(const q of [-1,1])B(q*(w/2-.06),h/2,0,.12,h,d,'steel');
   B(0,.1,0,w,.2,d,'dark');B(0,h-.08,0,w,.16,d,'steel');B(0,h/2,-d/2+.05,w-.22,h-.3,.10,'dark');
   for(let j=0;j<(compact?5:8);j++){const v=.33+j*(h-.55)/(compact?5:8);B(0,v,d*.35,w-.25,.17,.14,kind==='server'?'dark':'paint');B(w*.28,v,d*.43,.08,.07,.045,kind==='server'?'blue':'white');B(-w*.1,v,d*.43,.22,.035,.035,'steel');}
  }else if(kind==='medical'){
   for(const q of [-1,1])for(const k of [-1,1])B(q*w*.36,.38,k*d*.36,.14,.76,.14,'steel');
   B(0,.75,0,w,.15,d,'steel');B(0,.88,0,w*.91,.15,d*.92,'fabric');B(0,1.01,-d*.32,w*.7,.12,d*.22,'white');
   for(const q of [-1,1])beam([x+q*w*.49,y+.88,z-d*.38],[x+q*w*.49,y+.88,z+d*.38],.045,'steel','cyl');
  }else{
   for(const q of [-1,1])for(const k of [-1,1])B(q*w*.42,.47,k*d*.39,.10,.94,.10,'steel');
   B(0,.94,0,w,.10,d,'steel');B(-w*.28,.50,0,w*.35,.70,d*.76,'paint');
   for(let j=0;j<3;j++){B(-w*.28,.30+j*.20,d*.40,w*.30,.15,.05,'dark');B(-w*.28,.30+j*.20,d*.44,.19,.035,.035,'steel');}
   B(w*.20,1.14,-d*.27,w*.43,.29,.10,'dark');B(w*.20,1.15,-d*.20,w*.38,.23,.035,kind==='control'?'warm':'blue');
   for(let j=0;j<4;j++)B(w*.08+j*.10,1.005,d*.18,.06,.025,.10,'rubber');
  }
 }
 for(const p of plan.shelters){
  box(p.x,p.y+3.54,p.z,p.w+.3,.28,p.d+.3,'steel');
  box(p.x,p.y+3.28,p.z,.8,.14,.34,'dark');box(p.x,p.y+3.18,p.z,.67,.06,.25,'warm');
  light(p.x,p.y+3.0,p.z,0xffd5aa,8,7);
 }
}
