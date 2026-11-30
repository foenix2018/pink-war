// Mechanical props: normalized local coordinates, scaled to original physics hull.
// The scene passes its own sector-instancing functions and PBR material palette.
export function dressMechanical(p,{box,cyl,beam,compact=false}){
 const {x,y,z,w,d,h,material:k}=p;
 if(!['gate','generator','transformer','medbed'].includes(k)||![x,y,z,w,d,h].every(Number.isFinite)||Math.min(w,d,h)<=0)return false;
 const B=(u,v,s,a,b,c,m='steel')=>box(x+u*w,y+v*h,z+s*d,a*w,b*h,c*d,m);
 const C=(u,v,s,r,b,m='steel')=>cyl(x+u*w,y+v*h,z+s*d,r*Math.min(w,d),b*h,m);
 const R=(a,b,r,m='steel')=>beam([x+a[0]*w,y+a[1]*h,z+a[2]*d],[x+b[0]*w,y+b[1]*h,z+b[2]*d],r*Math.min(w,d),m,'cyl');
 if(k==='gate'){
  // Closed armored shutter prop (not a passable doorway); guide posts and articulated slats.
  B(0,.05,0,.94,.10,.88,'dark');
  for(const q of [-1,1]){
   B(q*.42,.48,0,.13,.86,.66,'steel');
   B(q*.42,.46,.35,.10,.80,.08,'dark');
   B(q*.42,.47,.40,.026,.67,.022,'pink');
   B(q*.42,.13,0,.17,.12,.78,'dark');
   B(q*.42,.92,0,.16,.10,.72,'steel');
   B(q*.34,.53,.29,.03,.51,.05,'steel');
   C(q*.42,.83,0,.055,.12,'dark');
   for(const v of [.19,.77])B(q*.42,v,.40,.045,.045,.027,'steel');
  }
  B(0,.89,0,.76,.19,.61,'dark');
  B(0,.95,.28,.73,.05,.08,'steel');
  B(0,.45,0,.69,.76,.27,'dark');
  const n=compact?7:11;
  for(let i=0;i<n;i++){
   const v=.12+(i+.5)*.65/n;
   B(0,v,.15,.68,.55/n,.065,'steel');
   B(0,v-.24/n,.19,.66,.13/n,.035,'dark');
  }
  B(0,.40,.205,.49,.17,.035,'dark');B(0,.41,.231,.32,.042,.018,'yellowPaint');
  B(.26,.55,.24,.09,.17,.07,'steel');B(.26,.57,.28,.045,.043,.018,'green');
 }else if(k==='medbed'){
  // Open undercarriage, height-adjustment linkages, segmented cushions and monitor.
  for(const q of [-1,1]){
   B(q*.31,.10,0,.12,.08,.69,'steel');
   for(const s of [-1,1]){
    R([q*.31-.045,.065,s*.31],[q*.31+.045,.065,s*.31],.055,'rubber');
    R([q*.31-.05,.065,s*.31],[q*.31+.05,.065,s*.31],.022,'steel');
    B(q*.31,.13,s*.31,.085,.085,.085,'dark');
   }
   R([q*.30,.14,-.22],[-q*.21,.32,.17],.037,'steel');
   R([q*.30,.14,.22],[-q*.21,.32,-.17],.037,'steel');
  }
  B(0,.34,0,.89,.09,.62,'steel');
  B(-.29,.43,0,.30,.095,.56,'ceramic');B(.15,.41,0,.57,.08,.56,'ceramic');
  B(-.36,.49,0,.16,.06,.47,'rubber');
  // Segmented upholstery seams and adjustable foot restraint.
  for(const v of [-.12,.10,.29])B(v,.453,0,.014,.013,.53,'polymer');
  R([.40,.43,-.27],[.40,.52,-.27],.023,'steel');R([.40,.43,.27],[.40,.52,.27],.023,'steel');R([.40,.52,-.27],[.40,.52,.27],.023,'steel');
  for(const q of [-1,1]){
   R([-.30,.43,q*.34],[-.30,.57,q*.34],.025);
   R([.30,.43,q*.34],[.30,.57,q*.34],.025);
   R([-.30,.57,q*.34],[.30,.57,q*.34],.022);
  }
  R([.38,.30,-.26],[.38,.69,-.26],.032);
  B(.35,.69,-.26,.19,.22,.12,'dark');B(.35,.70,-.19,.15,.16,.025,'blue');
  B(.35,.61,-.19,.11,.025,.025,'green');
 }else{
  // Engine/generator and transformer have distinct silhouettes, not a shared block.
  for(const q of [-1,1])B(0,.06,q*.31,.92,.12,.16,'dark');
  for(const q of [-1,1])for(const s of [-1,1])B(q*.38,.15,s*.30,.14,.10,.16,'steel');
  if(k==='generator'){
   R([-.32,.43,0],[.32,.43,0],.22,'dark');
   for(const q of [-1,1])R([q*.34,.43,0],[q*.41,.43,0],.25,'steel');
   const n=compact?6:10;
   for(let i=0;i<n;i++){const u=-.30+i*.60/(n-1);R([u-.018,.43,0],[u+.018,.43,0],.24,'steel');}
   R([.20,.65,-.12],[.20,.83,-.12],.035,'copper');
   R([.20,.83,-.12],[-.12,.83,-.12],.035,'copper');
   // Separate alternator bearing housings and rear radiator fan guard.
   R([-.44,.43,0],[-.36,.43,0],.115,'steel');R([.36,.43,0],[.44,.43,0],.115,'steel');
   B(0,.41,-.35,.67,.40,.09,'dark');
   for(let j=0;j<(compact?5:9);j++)B(-.29+j*.58/((compact?5:9)-1),.41,-.405,.025,.35,.035,'steel');
   for(const q of [-1,1])R([q*.31,.14,-.27],[q*.31,.30,-.10],.030,'steel');
   B(0,.75,.27,.48,.22,.10,'dark');B(-.09,.76,.33,.20,.11,.025,'blue');
   for(const q of [-1,1])B(q*.15,.68,.33,.045,.04,.025,'green');
  }else{
   B(0,.40,0,.55,.49,.53,'dark');
   for(const q of [-1,1]){
    B(q*.31,.40,0,.08,.58,.67,'steel');
    for(let i=0;i<(compact?5:9);i++)B(q*.38,.40,-.28+i*.56/((compact?5:9)-1),.16,.50,.028,'steel');
   }
   B(0,.68,0,.72,.08,.69,'steel');
   for(const q of [-1,0,1]){
    C(q*.21,.80,0,.045,.20,'ceramic');
    for(let i=0;i<4;i++)C(q*.21,.73+i*.045,0,.067,.023,'ceramic');
    C(q*.21,.91,0,.028,.075,'copper');
   }
   B(0,.40,.32,.25,.15,.07,'yellowPaint');
  }
 }
 return true;
}
