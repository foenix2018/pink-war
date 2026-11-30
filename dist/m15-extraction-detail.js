// All added aircraft hardware stays inside the existing 15x10x4m solid.
export function extractionDetailPlan(){
 const a=[],box=(x,y,z,w,h,d,m)=>a.push({kind:'box',x,y,z,w,h,d,m}),beam=(x,y,z,X,Y,Z,w,m)=>a.push({kind:'beam',a:[x,y,z],b:[X,Y,Z],w,m});
 for(const q of [-1,1]){
  // Reinforced cockpit frame, canopy sill, service panel and rescue door seam.
  beam(q*1.1,2.1,3.2,q*1.2,1.25,1.3,.085,'steel');
  beam(q*1.2,1.25,1.3,q*1.6,1.25,-.6,.085,'steel');
  box(q*1.93,1.48,-.4,.09,1.02,1.62,'paint');
  box(q*1.99,1.43,-.4,.035,.83,1.39,'dark');
  box(q*2.02,1.44,.10,.045,.095,.34,'steel');
  box(q*1.98,1.04,-.4,.055,.12,1.56,'yellowPaint');
  // Folded rescue steps and skid struts, inside the existing collision envelope.
  for(const [y,x] of [[.33,1.73],[.66,1.80],[.99,1.87]])box(q*x,y,.1,.36,.065,.66,'grate');
  beam(q*1.45,.26,-1.7,q*1.04,1.10,-1.7,.105,'steel');
  beam(q*1.45,.26,1.65,q*1.04,1.10,1.65,.105,'steel');
  // Removable cowl access panels and cooling fins at each engine.
  box(q*4.8,1.22,-.5,1.42,.09,1.62,'paint');
  for(let i=0;i<5;i++)box(q*4.8,1.28,-1.04+i*.23,.90,.04,.055,'dark');
  box(q*5.7,1.22,-.5,.18,.11,.39,'yellowPaint');
  // Tail stabilizer supporting ribs.
  beam(q*.55,1.45,-3.65,q*2.5,1.65,-4.25,.13,'steel');
  beam(q*2.5,1.65,-4.25,q*2.15,1.1,-3.35,.10,'dark');
  box(q*2.25,1.76,-4.05,.43,.13,.52,'paint');
 }
 return a;
}
export function renderExtractionDetail(origin,{box,beam}){
 for(const p of extractionDetailPlan())if(p.kind==='box')box(origin.x+p.x,origin.y+p.y,origin.z+p.z,p.w,p.h,p.d,p.m);
 else beam(p.a.map((v,i)=>v+[origin.x,origin.y,origin.z][i]),p.b.map((v,i)=>v+[origin.x,origin.y,origin.z][i]),p.w,p.m,'cyl');
}
