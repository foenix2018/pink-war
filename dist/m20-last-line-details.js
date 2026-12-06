// Fixed scenic furniture. The authored STORY_PROPS hull, transforms and
// interaction graph remain the contract; nothing is added to gameplay.
export function dressM20LastLine(p,{rounded,beam,cyl,compact=false}){
 if(p.id!=='story-6-1'||p.kind!=='barricade')return false;
 const {x,y,z,w,d,h}=p,pt=(a)=>[x+a[0]*w,y+a[1]*h,z+a[2]*d];
 const B=(u,v,s,ww,hh,dd,m)=>rounded(...pt([u,v,s]),ww*w,hh*h,dd*d,m);
 const R=(a,b,r,m,g)=>beam(pt(a),pt(b),r,m,g);
 B(0,.085,0,.91,.17,.84,'concrete');
 B(0,.226,0,.86,.27,.68,'concrete');
 B(0,.415,0,.81,.19,.53,'scorch');
 B(0,.538,0,.77,.075,.48,'steel');
 for(const s of [-1,1]){
  B(.373*s,.317,.01,.071,.42,.71,'steel');
  B(.366*s,.56,0,.089,.092,.52,'dark');
  R([.383*s,.072,-.36],[.371*s,.43,-.18],.095,'dark','chamfer');
  R([.383*s,.072,.36],[.371*s,.43,.18],.095,'dark','chamfer');
  R([.31*s,.563,-.075],[.31*s,.67,-.075],.052,'steel','cyl');
  R([.20*s,.563,-.075],[.20*s,.67,-.075],.052,'steel','cyl');
  R([.20*s,.67,-.075],[.31*s,.67,-.075],.052,'steel','cyl');
  B(.307*s,.546,.082,.054,.04,.067,'dark');
  cyl(...pt([.308*s,.571,.080]),.043,.038,'steel');
 }
 for(const s of [-1,1]){
  B(0,.393,s*.266,.69,.096,.037,'dark');
  for(let i=0;i<5;i++){
   const k=-.268+i*.132;
   R([k-.015,.362,s*.288],[k+.028,.433,s*.288],.052,i%2?'steel':'yellowPaint','chamfer');
  }
  for(const u of [-.333,.333])B(u,.42,s*.289,.027,.049,.024,'steel');
 }
 if(!compact){
  for(const u of [-.26,0,.26])B(u,.065,.431,.091,.052,.025,'rubber');
 }
 return true;
}

// The original cradle stays. Retrofit its mechanical retention around the
// glass, with motors and covered hoses; never overlap the adieu's volume.
export function fitM20Separator(p,{rounded,beam,pipe,compact=false}){
 if(p.kind!=='separator'||!/^story-7-[01]$/.test(p.id))return false;
 const {x,y,z,w,d,h}=p,at=(a)=>[x+a[0],y+a[1],z+a[2]];
 const B=(u,v,s,W,H,D,m)=>rounded(...at([u,v,s]),W,H,D,m);
 const R=(a,b,r,m)=>beam(at(a),at(b),r,m,'cyl');
 const accent=p.id.endsWith('0')?'pinkPanel':'bluePanel';
 for(const s of [-1,1]){
  const bx=s*w*.382,bz=-d*.24;
  B(bx,.11,bz,.48,.22,.85,'dark');
  B(bx,.30,bz,.39,.19,.77,'steel');
  R([bx,.35,bz],[bx*.82,1.32,bz],.15,'steel');
  R([bx*.82,1.33,bz],[bx*.81,2.50,bz],.11,'dark');
  R([bx*.81,2.5,bz],[bx*.74,3.54,bz+.19],.105,'steel');
  B(bx*.84,1.23,bz,.26,.38,.48,'dark');
  B(bx*.84,1.32,bz+.243,.12,.19,.039,accent);
  B(bx*.74,3.57,bz+.2,.32,.25,.35,'steel');
  for(const q of [-1,1])B(bx+q*.14,.345,bz+.24,.052,.044,.068,'steel');
  const hose=[[bx,.40,bz-.25],[bx,.68,bz-.27],[bx*.88,1.07,bz-.24],[bx*.82,1.73,bz-.16],
   [bx*.83,2.40,bz-.13],[bx*.78,3.09,bz-.10],[bx*.73,3.55,bz+.03]];
  for(let i=1;i<hose.length;i++)pipe(at(hose[i-1]),at(hose[i]),.029);
  if(!compact)for(let i=1;i<5;i++)B(bx*.818,1.6+i*.24,bz-.12,.19,.047,.16,'steel');
 }
 return true;
}
