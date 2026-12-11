// The Directoire's storefronts are visual scenery on the isolated podium.
// Openings, panes and doors are physical scene geometry; no new gates,
// collision, activity sensing or changes to inhabitants are introduced.
export const CIVIC_STORE_FRONTS=Object.freeze({
 alimentation:Object.freeze({paint:'ochre',roof:'redCloth',profile:Object.freeze([[0,3.073],[.36,3.056],[.79,2.964],[1.16,2.826],[1.45,2.744]].map(Object.freeze))}),
 laverie:Object.freeze({paint:'verde',roof:'rail',profile:Object.freeze([[0,3.13],[.52,3.084],[1.02,3.047],[1.47,2.992]].map(Object.freeze))}),
 reparation:Object.freeze({paint:'slate',roof:'ochre',profile:Object.freeze([[0,3.10],[.38,3.10],[.94,2.96],[1.49,2.714]].map(Object.freeze))})
});
export function civicShopFrame({id,x,w},y,front=76.35){
 const cfg=CIVIC_STORE_FRONTS[id],pier=.28,door=1.27,inner=w*.50-pier,span=(w-door)/2-pier;
 const shell=[
  {name:'jamb-left',x:x-w*.5+pier*.5,y:y+1.41,z:front+2.48,w:pier,h:2.82,d:4.96},
  {name:'jamb-right',x:x+w*.5-pier*.5,y:y+1.41,z:front+2.48,w:pier,h:2.82,d:4.96},
  {name:'back',x,y:y+1.42,z:front+4.91,w:w-pier*2,h:2.84,d:.20},
  {name:'roof',x,y:y+3.061,z:front+2.46,w:w+.13,h:.326,d:5.06},
  {name:'floor',x,y:y+.046,z:front+2.46,w:w-.04,h:.093,d:5.06},
  {name:'lintel',x,y:y+2.676,z:front+.034,w:w-pier*2,h:.328,d:.22}
 ];
 const bays=[-1,1].map(side=>Object.freeze({side,x:x+side*(inner+door*.5)*.5,w:span,z:front+.048,bottom:y+.53,top:y+2.505}));
 return {id,x,y,w,front,inner,door,shell,bays,cfg};
}

export function buildCivicShop(T,shop,y,{M,p,q,plaque,shape,round,compact=false}){
 const frame=civicShopFrame(shop,y),{id,x,w,front,inner,door,shell,bays,cfg}=frame;
 const at=(u,v,d)=>[x+u,y+v,front+d];
 const box=(m,u,v,d,width,h,depth)=>p(M[m],...at(u,v,d),width,h,depth);
 const roundFace=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);
 const wheel=(m,u,v,d,r,thick)=>p(M[m],...at(u,v,d),r,thick,r,round,roundFace);
 for(const b of shell)p(M[b.name==='floor'?'walk':b.name==='back'?'gut':cfg.paint],b.x,b.y,b.z,b.w,b.h,b.d);
 for(const b of bays){
  const u=b.x-x;
  box(cfg.paint,u,.315,.035,b.w,.46,.165);
  box('rail',u,.553,-.023,b.w+.035,.109,.221);
  box('rail',u,2.489,.022,b.w+.05,.106,.161);
  box('shopGlass',u,1.505,.094,b.w-.097,1.863,.030);
  box('rail',u,1.496,.050,.051,1.875,.052);
 }
 for(const s of [-1,1]){
  box('rail',s*(door*.5+.034),1.280,.044,.073,2.48,.13);
  box('dark',s*(door*.5+.025),.092,.064,.125,.184,.20);
  // Decorative storefronts remain visibly open: parked glazed leaves in their track.
  const leaf=s*(door*.5+.267);
  box('shopGlass',leaf,1.406,.156,.489,1.978,.034);
  for(const u of [-.26,.26])box('rail',leaf+u,1.260,.167,.048,2.38,.074);
  for(const yy of [.081,.444,2.448])box('rail',leaf,yy,.168,.550,.078,.073);
  box('dark',leaf-s*.164,1.146,.218,.057,.206,.055);
 }
 // Different silhouettes along the same covered street: cloth over the
 // grocer, a mild pressed-metal overhang at the laundry, a steep workshop hood.
 for(let i=1;i<cfg.profile.length;i++){
  const [a,k]=cfg.profile[i-1],[b,j]=cfg.profile[i],s=w*.5+.234;
  for(let n=0;n<(id==='alimentation'?6:1);n++){
   const count=id==='alimentation'?6:1,l=-s+2*s*n/count,r=-s+2*s*(n+1)/count;
   shape(M[id==='alimentation'&&n%3===2?'cream':cfg.roof],[at(l,k,-a),at(r,k,-a),at(r,j,-b),at(l,j,-b)]);
   shape(M[id==='alimentation'?'dark':'gut'],[at(l,j-.026,-b),at(r,j-.026,-b),at(r,k-.026,-a),at(l,k-.026,-a)]);
  }
  for(const s of [-1,1])q(M.rail,at(s*(w*.5-.21),k-.034,-a),at(s*(w*.5-.21),j-.034,-b),.076,.077);
 }
 const [edge,v]=cfg.profile.at(-1);
 box('slate',0,v-.06,-edge,w+.49,.122,.11);
 for(const s of [-1,1])q(M.rail,at(s*(w*.5-.225),1.94,.035),at(s*(w*.5-.225),v-.07,-edge+.09),.068,.068);
 box('strip',0,2.423,.49,w-.74,.036,.105);
 box('dark',0,3.307,-.356,w*.63,.49,.136);
 for(const s of [-1,1])box('rail',s*(w*.22),3.059,-.336,.12,.43,.145);
 plaque(shop.id,shop.title,shop.sub,shop.color,x,y+3.307,front-.430,w*.607,.408,Math.PI);

 if(id==='alimentation'){
  for(const s of [-1,1]){
   const u=s*(inner*.57);
   for(const k of [-1,1])box('ochre',u+k*.67,.51,1.08,.12,.92,.79);
   box('dark',u,.67,1.04,1.54,.18,.81);
   for(let i=0;i<5;i++){
    const t=u+(i-2)*.25,h=.82+(i%2?.055:0);
    p(M[i%2?'verde':'ochre'],...at(t,.77,1.00),.22,.135,.38,round);
    for(const z of [-.11,.07])p(M[i%2?'redCloth':'leaf'],...at(t,h,1.00+z),.12,.14,.12,round);
   }
   for(const v of [.74,1.22,1.70]){
    box('ochre',u,v,3.56,2.28,.070,.46);
    for(let i=0;i<(compact?4:6);i++)box(i%2?'verde':'cream',u+(i-2)*.31,v+.14,3.47,.22,.21,.23);
   }
   for(const t of [-1,1])box('rail',u+t*.99,1.13,3.72,.092,2.18,.091);
  }
 }else if(id==='laverie'){
  for(const u of [-2.57,-1.62,1.62,2.57]){
   box('cream',u,.64,1.41,.84,1.13,.91);
   box('dark',u,1.097,.932,.72,.16,.106);
   wheel('dark',u,.644,.914,.295,.088);wheel('soft',u,.644,.858,.215,.031);
   wheel('shopGlass',u,.644,.829,.222,.036);
   box('strip',u+.210,1.105,.867,.145,.048,.019);
   q(M.rail,at(u,.16,1.96),at(u,.23,3.48),.060,.064);
  }
  box('rail',0,.51,3.8,4.90,.12,.68);
  for(const u of [-2.15,2.15])box('rail',u,.273,3.80,.13,.55,.49);
 }else{
  for(const u of [-2.89,2.88]){
   for(const s of [-1,1])box('rail',u+s*.74,.45,1.55,.13,.84,.83);
   box('ochre',u,.9,1.55,1.68,.125,.91);
   box('silk',u-.53,1.01,1.32,.42,.158,.36);wheel('rail',u+.43,1.19,1.35,.235,.151);
   q(M.rail,at(u-.57,1.02,1.44),at(u-.37,1.35,1.61),.086,.092);
   for(let i=0;i<(compact?3:5);i++){const t=u+(i-2)*.19;
    q(M[i%2?'ochre':'rail'],at(t,1.30,3.56),at(t+.075,1.56+(i%3)*.14,3.67),.038,.052);
   }
   box('dark',u,1.42,3.79,1.74,1.21,.09);
  }
 }
 return {id,windows:bays.length,shape:cfg.profile.length-1,reveal:4.91};
}
