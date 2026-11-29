// Distinct scene equipment silhouettes, dimensioned to the authored footprint.
export function dressScientific(p,{box,cyl,beam,compact=false}){
 const {x,y,z,w,d,h,material:k}=p;
 if(!['terminal','desk','coolant'].includes(k)||![x,y,z,w,d,h].every(Number.isFinite)||Math.min(w,d,h)<=0)return false;
 const B=(u,v,s,a,b,c,m='steel')=>box(x+u*w,y+v*h,z+s*d,a*w,b*h,c*d,m);
 const C=(u,v,s,r,b,m='steel')=>cyl(x+u*w,y+v*h,z+s*d,r*Math.min(w,d),b*h,m);
 const R=(a,b,r,m='steel')=>beam([x+a[0]*w,y+a[1]*h,z+a[2]*d],[x+b[0]*w,y+b[1]*h,z+b[2]*d],r*Math.min(w,d),m,'cyl');
 if(k==='coolant'){
  // Tank on an open skid: flanges, pipework, valve wheel spokes and service pump.
  for(const q of [-1,1]){
   B(0,.045,q*.31,.94,.09,.12,'steel');
   B(q*.29,.12,0,.16,.12,.69,'dark');
  }
  C(-.12,.47,-.07,.28,.62,'steel');
  for(const v of [.18,.75])C(-.12,v,-.07,.305,.07,'dark');
  C(-.12,.83,-.07,.17,.10,'steel');
  C(-.12,.90,-.07,.085,.075,'copper');
  for(const v of [.32,.59])C(-.12,v,-.07,.291,.024,'steel');
  R([-.12,.91,-.07],[.30,.91,-.07],.04,'copper');
  R([.30,.91,-.07],[.30,.44,-.07],.04,'copper');
  R([.30,.44,-.07],[.30,.44,.22],.04,'copper');
  for(const v of [.48,.76])C(.30,v,-.07,.065,.04,'steel');
  R([.30,.30,.22],[.30,.43,.22],.09,'steel');
  R([.18,.22,.22],[.38,.22,.22],.10,'dark');
  for(let i=0;i<(compact?4:7);i++){const u=.19+i*.18/((compact?4:7)-1);R([u-.008,.22,.22],[u+.008,.22,.22],.112,'steel');}
  B(-.12,.48,.27,.24,.15,.09,'dark');B(-.12,.49,.33,.17,.085,.023,'blue');
  for(let i=0;i<3;i++)B(-.20+i*.08,.44,.33,.025,.022,.018,i===2?'warm':'green');
  C(.30,.64,-.07,.10,.026,'redPaint');
  for(let i=0;i<4;i++){const a=i*Math.PI/2;R([.30,.65,-.07],[.30+Math.cos(a)*.066,.65,-.07+Math.sin(a)*.08],.012,'steel');}
 }else{
  // Open console underframe, different desk and secure terminal surfaces.
  for(const q of [-1,1]){
   B(q*.36,.045,0,.16,.09,.78,'dark');
   R([q*.36,.09,-.28],[q*.36,.37,-.24],.038,'steel');
   R([q*.36,.09,.28],[q*.36,.37,.20],.033,'steel');
   R([q*.36,.13,-.23],[q*.36,.36,.20],.023,'steel');
  }
  R([-.36,.16,-.22],[.36,.16,-.22],.028,'steel');
  B(0,.39,0,.94,.09,.83,'steel');
  B(0,.446,.05,.86,.025,.68,'polymer');
  B(-.31,.24,-.12,.22,.22,.40,'dark');
  for(let i=0;i<3;i++){B(-.31,.17+i*.07,.095,.19,.055,.022,'steel');B(-.31,.18+i*.07,.111,.08,.013,.021,'rubber');}
  R([.23,.42,-.27],[.23,.63,-.27],.034,'steel');
  R([-.23,.42,-.27],[-.23,.63,-.27],.034,'steel');
  B(0,.69,-.25,.71,.32,.12,'dark');
  B(0,.69,-.18,.65,.27,.026,'steel');
  B(0,.70,-.158,.59,.23,.014,'blue');
  for(let i=0;i<3;i++)B(-.24+i*.085,.615,-.146,.052,.014,.01,'green');
  for(let i=0;i<(compact?6:10);i++)for(let j=0;j<3;j++){
   const u=-.26+i*.52/((compact?6:10)-1);
   B(u,.469,.10+j*.052,.037,.018,.035,'rubber');
  }
  if(k==='terminal'){
   B(.32,.49,.22,.15,.07,.18,'dark');B(.32,.535,.22,.095,.015,.11,'green');
   C(-.35,.49,.24,.032,.07,'redPaint');
   B(-.30,.48,.32,.13,.024,.045,'yellowPaint');
  }else{
   B(.31,.48,.22,.10,.04,.16,'rubber');B(-.32,.48,.23,.13,.025,.17,'white');
  }
 }
 return true;
}
