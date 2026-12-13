import {attachSasPractical} from './m16-sas-service-practical.js?v=m16-access-4';
// M16 authored density pass: every playable district, link and service yard has a distinct purpose.
const THEME={
 access:['control','cargo','cover','locker'],archives:['archive','desk','archive','memorial'],medical:['medical','medical','locker','desk'],memory:['bunk','memorial','archive','desk'],maintenance:['bench','locker','cargo','bench'],security:['control','cover','locker','control'],arena:['cover','cargo','cover','control'],tunnel:['locker','control','cargo','cover'],evac:['cargo','control','medical','cover'],
 'archive-service':['archive','cargo'],'medical-service':['bench','cargo'],'evac-service':['cargo','control']
};
const size={archive:[3.6,2.4],desk:[3.5,2.5],memorial:[3.5,2.8],medical:[3.3,3.0],bunk:[3.7,2.8],bench:[3.6,2.5],locker:[3.3,2.1],cargo:[3.4,2.6],cover:[3.3,2.2],control:[3.6,2.5]};
const labels={archive:'ARCHIVES / CLASSEMENT',desk:'PINK / CONSULTATION',memorial:'SOUVENIRS / FAMILLE',medical:'SOINS / OBSERVATION',bunk:'REFUGE / REPOS',bench:'ATELIER / DIAGNOSTIC',locker:'VESTIAIRE / MATÉRIEL',cargo:'STOCK / RÉSERVES',cover:'POSITION DE REPLI',control:'POSTE DE CONTRÔLE'};
const overlap=(a,b,p=.0)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+p&&Math.abs(a.z-b.z)<(a.d+b.d)/2+p;
const distance=(p,x,z)=>Math.hypot(Math.max(0,Math.abs(x-p.x)-p.w/2),Math.max(0,Math.abs(z-p.z)-p.d/2));
export function planM16Density(L,base,spaces){
 const reserved=[...base.filter(c=>c.y<14&&c.y+c.height>12.10).map(c=>({x:c.x,z:c.z,w:c.hx*2,d:c.hz*2})),...[...spaces.rooms,...spaces.shelters].map(p=>({...p,w:p.w+1.6,d:p.d+1.6})),...spaces.doors.map(d=>({x:d.x+(d.axis==='z'?d.side*1.6:0),z:d.z+(d.axis==='x'?d.side*1.6:0),w:3.4,d:3.4}))];
 const points=[],units=[...L.INTERACTIONS,...L.SUPPLIES,...L.EXPLORATION_LOGS,...Object.values(L.ENCOUNTERS).flat(),...Object.values(L.REINFORCEMENTS).flat()];
 const sample=(path)=>{for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.5));for(let j=0;j<=n;j++)points.push({x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n});}};
 for(const p of L.GUIDES)sample(p);
 for(const e of L.EXPLORATION)sample(e.points.map(([x,z])=>({x,z})));
 const islands=[],coverage=[],ground=L.createTraversal().height;
 function safe(p){return !reserved.some(o=>overlap(p,o,.85))&&!points.some(q=>distance(p,q.x,q.z)<1.9)&&!units.some(q=>distance(p,q.x,q.z)<2.05)&&[-1,1].every(a=>[-1,1].every(b=>Math.abs(ground(p.x+a*p.w/2,p.z+b*p.d/2,0,p.y+.5)-p.y)<.26));}
 function fill(f,types,wanted,link=false){
  const before=islands.length;
  for(let i=0;i<wanted;i++){
   let best=null,score=-Infinity;
   const kind=types[i%types.length],dims=size[kind];
   for(const rot of [0,1]){const w=dims[rot],d=dims[1-rot];
    for(let x=f.x1+w/2+.65;x<=f.x2-w/2-.65;x+=1.35)for(let z=f.z1+d/2+.65;z<=f.z2-d/2-.65;z+=1.35){
     const p={id:'m16-dense-'+f.id+'-'+i,sector:f.id,kind,x,z,y:f.height,w,d,rot,link};
     if(!safe(p))continue;
     // Favor empty wings and evenly distributed islands, rather than clusters along the edge.
     let s=16;for(const o of reserved)s=Math.min(s,distance(o,x,z));s+=.03*(Math.abs(x-f.x)+Math.abs(z-f.z));if(s>score){best=p;score=s;}
    }
   }
   if(!best)continue;islands.push(best);reserved.push(best);
  }
  coverage.push({id:f.id,count:islands.length-before,wanted});
 }
 for(const f of L.FLOORS)fill(f,THEME[f.id],f.id==='memory'?13:f.id==='arena'||f.id==='evac'?14:10);
 for(const f of L.TERRACES)fill(f,THEME[f.id],5);
 for(const f of L.BRIDGES)fill(f,['locker','cover','control'],Math.max(2,Math.min(5,Math.round(Math.max(f.w,f.d)/8))),true);
 // The remote narrative trails receive tangible rest/supply stations alongside their walkable route.
 for(const e of L.EXPLORATION){let count=0;for(let i=1;i<e.points.length;i++){const a=e.points[i-1],b=e.points[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<10)continue;for(const q of [-1,1]){if(count>=3)break;const x=(a[0]+b[0])/2-q*dz/len*3.1,z=(a[1]+b[1])/2+q*dx/len*3.1,p={id:'m16-trail-'+e.id+'-'+count,sector:'trail-'+e.id,kind:'cargo',x,z,y:12,w:2.1,d:1.55,rot:0,link:true};if(!safe(p))continue;islands.push(p);reserved.push(p);count++;}}coverage.push({id:'trail-'+e.id,count,wanted:3});}
 return {islands,coverage};
}
export function renderM16Density(plan,{box,beam,sign,light,tube,photo,sphere}){
 for(const p of plan.islands){
  const {x,y,z,rot,w,d}=p,kind=p.sector==='memory'&&p.kind==='bunk'?'memorySupport':p.kind;
  const localW=rot?d:w,localD=rot?w:d;
  const B=(u,v,t,a,b,c,m,solid=true)=>box(x+(rot?t:u),y+v,z+(rot?u:t),rot?c:a,b,rot?a:c,m,solid,p.id);
  const F=(u,v,t)=>[x+(rot?t:u),y+v,z+(rot?u:t)];
  const bar=(a,b,r,m)=>beam(F(...a),F(...b),r,m,'cyl');
  const top=(u,v,t,a,b,c,m)=>B(u,v,t,a,b,c,m,false);
  const frame=(u,t,ww,dd,h)=>{for(const q of [-1,1])for(const k of [-1,1])B(u+q*(ww/2-.08),h/2,t+k*(dd/2-.08),.12,h,.12,'steel');};
  const shelf=(u,t,ww,dd,h)=>{frame(u,t,ww,dd,h);for(let j=0;j<4;j++){const v=.19+j*(h-.25)/4;B(u,v,t,ww,.10,dd,'steel');for(let k=0;k<3;k++){const a=ww/3-.13;B(u+(k-1)*ww/3,v+.22,t,a,.34,dd-.14,j%2?'paint':'dark');top(u+(k-1)*ww/3,v+.23,t+dd/2-.065,a*.52,.085,.025,'white');top(u+(k-1)*ww/3,v+.32,t+dd/2-.05,.12,.045,.04,'steel');}}};
  const desk=(u,t,ww,dd)=>{frame(u,t,ww,dd,.91);B(u,.95,t,ww,.12,dd,'steel');B(u-ww*.32,.47,t,ww*.28,.72,dd*.82,'dark');for(let j=0;j<3;j++){top(u-ww*.32,.23+j*.20,t+dd*.42,ww*.20,.065,.045,'steel');}B(u+ww*.19,1.22,t-dd*.27,ww*.40,.40,.12,'dark');top(u+ww*.19,1.23,t-dd*.20,ww*.35,.32,.035,'pink');};
  const crate=(u,t,ww,dd,h)=>{B(u,h/2,t,ww,h,dd,'paint');for(const q of [-1,1]){B(u+q*(ww/2-.055),h/2,t,.11,h+.03,dd+.03,'steel');top(u+q*ww*.24,h*.52,t+dd/2+.018,.16,.13,.05,'dark');}B(u,h-.05,t,ww+.04,.10,dd+.04,'dark');top(u,h*.65,t+dd/2+.035,ww*.38,.10,.03,'yellowPaint');};
  const bed=(u,t,ww,dd,bunk=false)=>{frame(u,t,ww,dd,bunk?1.88:.70);for(const v of bunk?[.49,1.48]:[.67]){B(u,v,t,ww,.14,dd,'steel');B(u,v+.12,t,ww*.94,.15,dd*.94,'fabric');top(u,v+.23,t-dd*.32,ww*.80,.13,dd*.24,'linen');top(u,v+.22,t+dd*.12,ww*.94,.10,dd*.56,bunk?'blanket':'linen');}if(bunk){for(let j=0;j<5;j++)B(u+ww/2-.07,.30+j*.32,t+dd/2-.05,.12,.06,.36,'steel');}};
  // Actual architecture in the wings: solid knee wall and privacy screens, leaving a clear approach.
  if(!p.link&&['archive','desk','medical','memorial','bunk','bench','control'].includes(kind)){
   B(0,1.05,-localD/2+.12,localW-.10,2.1,.22,'concrete');
   B(0,.14,-localD/2+.25,localW-.10,.22,.07,'dark');
   for(const q of [-1,1])B(q*(localW/2-.13),1.12,-localD/2+.25,.13,2.24,.15,'steel');
   top(0,2.14,-localD/2+.24,localW,.10,.17,'steel');
  }
  if(kind==='archive'){shelf(-localW*.23,.12,localW*.43,localD*.55,2.0);shelf(localW*.24,.12,localW*.43,localD*.55,2.0);}
  else if(kind==='medical'&&p.sector==='medical'){
   // Consumables/preparation: the observation beds live in the four modelled bays.
   frame(0,.12,localW*.79,localD*.55,.95);
   B(0,.96,.12,localW*.80,.096,localD*.55,'medChrome');
   B(-localW*.21,.48,.12,localW*.34,.77,localD*.50,'medEnamel');
   for(let j=0;j<3;j++){
    top(-localW*.21,.24+j*.22,.12+localD*.26,localW*.28,.14,.059,'medLiner');
    top(-localW*.21,.27+j*.22,.155+localD*.26,localW*.21,.026,.046,'medChrome');
   }
   B(localW*.22,1.10,-.18,.52,.25,.40,'medGray');
   top(localW*.22,1.229,-.18,.45,.025,.338,'medIvory');
   top(-localW*.19,1.04,.34,.52,.065,.37,'medEnamel');
   for(const j of [-1,0,1])top(-.31+j*.125,1.112,.34,.052,.095,.051,j===0?'medRose':'medEnamel');
  }
  else if(kind==='medical'){bed(-localW*.18,.22,localW*.45,localD*.72);B(localW*.30,.55,.18,.65,1.1,.60,'steel');top(localW*.30,1.32,.18,.52,.40,.12,'dark');top(localW*.30,1.33,.25,.43,.30,.03,'blue');for(let j=0;j<3;j++)top(localW*.30,.25+j*.25,.50,.40,.07,.04,'white');}
  else if(kind==='memorySupport'){
   B(0,.14,-.24,localW*.79,.28,localD*.55,'memGraphite');
   B(0,.66,-.24,localW*.77,.87,localD*.53,'memRiser');
   B(0,1.10,-.24,localW*.80,.105,localD*.58,'memAlu');
   for(const j of [-1,0,1]){
    for(const k of [-1,1]){
     top(k*localW*.19,.68+j*.227,-.24+localD*.275,localW*.35,.185,.054,'memGraphite');
     top(k*localW*.19,.705+j*.227,-.24+localD*.294,localW*.22,.027,.039,'memAlu');
    }
   }
   B(-localW*.16,1.235,-.31,.69,.24,.51,'memGraphite');
   top(-localW*.16,1.36,-.31,.631,.027,.461,'memRiser');
   B(localW*.24,1.20,.12,.54,.17,.42,'memAlu');
   top(localW*.24,1.27,.12,.42,.023,.34,'memGraphite');
  }
  else if(kind==='bunk'){bed(-localW*.13,.20,localW*.55,localD*.72,true);crate(localW*.32,.35,.65,.65,.66);}
  else if(kind==='locker'){shelf(0,0,localW*.84,localD*.65,1.85);}
  else if(kind==='cargo'){crate(-localW*.21,-localD*.15,localW*.40,localD*.44,.85);crate(localW*.23,localD*.14,localW*.38,localD*.46,.63);if(!p.link)crate(-localW*.21,-localD*.15,localW*.34,localD*.36,.48);}
  else if(kind==='cover'){for(const q of [-1,1]){B(q*localW*.25,.53,0,localW*.43,1.06,localD*.34,'concrete');B(q*localW*.25,1.09,0,localW*.45,.09,localD*.36,'steel');top(q*localW*.25,.82,localD*.18,localW*.24,.10,.03,'yellowPaint');}}
  else {desk(0,.18,localW*.84,localD*.56);
   if(kind==='bench'){for(let i=0;i<4;i++){top(-.55+i*.28,1.05,.48,.20,.07,.20,'gold');bar([-.58+i*.28,1.08,.40],[-.44+i*.28,1.10,.58],.035,'steel');}}
   if(kind==='memorial'||kind==='desk'){
    for(let i=0;i<4;i++){const u=-localW*.30+i*.31;top(u,1.025,.42,.24,.035,.32,'white');photo?.(F(u,1.047,.42),.22,.30,i,rot);}
    top(-localW*.23,1.10,.01,.46,.13,.31,'bookcloth');top(-localW*.23,1.177,.01,.43,.025,.29,'linen');
    if(kind==='memorial'&&sphere){const A=(u,v,t,a,b,c,m)=>sphere(...F(u,v,t),a,b,c,m);A(localW*.31,1.23,.38,.30,.40,.25,'fabric');A(localW*.31,1.48,.38,.25,.25,.24,'fabric');for(const q of [-1,1]){A(localW*.31+q*.17,1.57,.38,.13,.13,.11,'fabric');A(localW*.31+q*.18,1.22,.40,.14,.23,.17,'fabric');A(localW*.31+q*.10,1.10,.52,.15,.13,.19,'fabric');}top(localW*.31,1.37,.54,.25,.06,.07,'redPaint');}
   }
  }
  if(!p.link){const a=F(-localW*.36,2.25,-localD*.34),b=F(localW*.36,2.25,-localD*.34);if(!attachSasPractical(p,{top,B,bar,light,F}))tube?.(a,b,['medical','control'].includes(kind)?'blue':['memory','memorial','archive','bunk'].includes(kind)?'pink':'warm');if(p.id.endsWith('-0')||p.id.endsWith('-3'))sign?.(labels[kind],...F(0,2.44,-localD*.34),Math.min(2.5,localW-.2),.36,'#e8cddd',{yaw:rot?Math.PI/2:0,sub:'REFUGE PINK / 16'});}
 }
}
export function m16DensityCollisions(plan){
 const out=[];let i=0;
 renderM16Density(plan,{box(x,y,z,w,h,d,m,solid,id){if(solid&&Math.min(w,h,d)>=.065)out.push({id:id+'-part-'+i++,kind:'m16-density',x,z,y:y-h/2,hx:w/2,hz:d/2,height:h,navPad:.08});},beam(){},sign(){},light(){},tube(){}});
 return out;
}
