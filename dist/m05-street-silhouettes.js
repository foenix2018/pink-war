// The street playable volume ends at the original 12 m wall. Replace the
// flat upper billboards with working depth, backed window recesses and
// separate rooflines. The landing, canopy, signs and stall walls stay below.
export function m05StreetSilhouettePlans(street){
 const span=street.z2-street.z1;
 return [
  {id:'ouest',x:street.x1,side:1,z:street.z2,span,back:-1.22,material:'concrete',trim:'plate',tiers:[
   {y1:11.92,y2:16.5,depth:.58,recess:.34,slots:[[.79,4],[4.54,8],[8.65,12.11]]},
   {y1:16.5,y2:21.15,depth:.41,recess:.29,slots:[[.92,4.25],[4.81,8.31],[8.87,12.07]]},
   {y1:21.15,y2:26.30,depth:-.32,recess:.27,slots:[[1.02,4.23],[4.78,8.15],[8.71,11.97]]},
   {y1:26.30,y2:30.02,depth:-.69,recess:.22,slots:[[2.24,5.61],[6.51,10.36]]},
   {y1:30.02,y2:30.68,depth:-.51,slots:[],cap:true}
  ]},
  {id:'est',x:street.x2,side:-1,z:street.z1,span,back:-1.18,material:'ceiling',trim:'steel',tiers:[
   {y1:11.92,y2:15.74,depth:.22,recess:.26,slots:[[.68,2.52],[3.22,5.06],[6.26,8.21],[9.10,11.87]]},
   {y1:15.74,y2:19.62,depth:.48,recess:.33,slots:[[1.19,3.98],[4.49,7.23],[8.16,11.75]]},
   {y1:19.62,y2:24.11,depth:.46,recess:.33,slots:[[1.19,3.98],[4.49,7.23],[8.16,11.75]]},
   {y1:24.11,y2:28.35,depth:.18,recess:.28,slots:[[1.30,3.91],[4.55,7.21],[8.31,11.58]]},
   {y1:28.35,y2:33.19,depth:-.52,recess:.27,slots:[[1.49,4.90],[5.76,8.44],[9.15,11.54]]},
   {y1:33.19,y2:33.87,depth:-.55,slots:[],cap:true}
  ]}
 ];
}

export function renderM05StreetSilhouettes(street,M,quad){
 const plans=m05StreetSilhouettePlans(street);
 let faces=0,windows=0;
 for(const p of plans){
  const pt=(u,y,v)=>[p.x+p.side*v,y,p.z-p.side*u];
  const sub=(a,b)=>a.map((x,i)=>x-b[i]);
  const face=(finish,a,b,d)=>{quad(M[finish],a,sub(b,a),sub(d,a));faces++;};
  const front=(m,a,b,bottom,top,d)=>face(m,pt(a,bottom,d),pt(b,bottom,d),pt(a,top,d));
  const top=(m,a,b,y,d,e)=>face(m,pt(a,y,d),pt(a,y,e),pt(b,y,d));
  const below=(m,a,b,y,d,e)=>face(m,pt(a,y,d),pt(b,y,d),pt(a,y,e));
  for(let i=0;i<p.tiers.length;i++){
   const t=p.tiers[i],finish=t.cap?p.trim:p.material;
   const {y1,y2,depth:d}=t;
   // The two visible return walls under each level's setback.
   face(finish,pt(0,y1,p.back),pt(0,y1,d),pt(0,y2,p.back));
   face(finish,pt(p.span,y1,p.back),pt(p.span,y2,p.back),pt(p.span,y1,d));
   if(t.slots.length){
    const sill=y1+(i===0?1.09:.66),head=y2-(p.id==='ouest'?1.09:.96),back=d-t.recess;
    front(finish,0,p.span,y1,sill,d);
    front(finish,0,p.span,head,y2,d);
    let cursor=0;
    for(const [j,[a,b]] of t.slots.entries()){
     front(finish,cursor,a,sill,head,d);
     const m=(i*2+j+(p.side===1?1:0))%5===0?'streetWarm':'streetTint';
     front(m,a,b,sill,head,back);
     face('dark',pt(a,sill,back),pt(a,head,back),pt(a,sill,d));
     face('dark',pt(b,sill,back),pt(b,sill,d),pt(b,head,back));
     top(p.trim,a,b,sill,back,d);
     below('dark',a,b,head,back,d);
     // A shallow mullion rises from the recess sill, never a drawn square.
     const c=(a+b)*.5,w=.041;
     front(p.trim,c-w,c+w,sill,head,back+.034);
     face(p.trim,pt(c-w,sill,back),pt(c-w,sill,back+.034),pt(c-w,head,back));
     face(p.trim,pt(c+w,sill,back),pt(c+w,head,back),pt(c+w,sill,back+.034));
     cursor=b;windows++;
    }
    front(finish,cursor,p.span,sill,head,d);
   }else front(finish,0,p.span,y1,y2,d);
   const higher=p.tiers[i+1]?.depth??p.back;
   if(d>higher)top(p.trim,0,p.span,y2,higher,d);
   if(d<higher)below(p.trim,0,p.span,y2,d,higher);
  }
  below(p.trim,0,p.span,p.tiers[0].y1,p.back,p.tiers[0].depth);
 }
 return {buildings:plans.length,windows,triangles:2*faces};
}
