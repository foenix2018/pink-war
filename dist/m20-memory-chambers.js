// Laboratory and archive props. These dress existing STORY_PROPS; no collision,
// objective or phase state is created at this rendering layer.
export const MEMORY_PROP_IDS=Object.freeze(['story-3-0','story-3-1','story-3-2','story-4-0','story-4-1','story-4-2','story-5-0','story-5-1','story-5-2']);
export function renderM20MemoryProp(p,{T,mats,geo,inst,rounded,cyl,beam,ring,mesh,light,compact}){
 if(!MEMORY_PROP_IDS.includes(p.id))return false;
 const {x,y,z,w,d,h,kind}=p;
 const pt=(a)=>[x+a[0],y+a[1],z+a[2]];
 const B=(u,v,s,l,t,f,m='steel')=>rounded(x+u,y+v,z+s,l,t,f,m);
 const C=(u,v,s,r,t,m='steel')=>cyl(x+u,y+v,z+s,r,t,m);
 const A=(u,v,s,l,t,f,m,rx=0,ry=0,rz=0)=>inst('chamfer',m,x+u,y+v,z+s,l,t,f,rx,ry,rz);
 const E=(a,b,r,m='steel',g='cyl')=>beam(pt(a),pt(b),r,m,g);
 const hose=(ar,r=.045,m='cable')=>{for(let k=1;k<ar.length;k++)E(ar[k-1],ar[k],r,m);for(let k=1;k<ar.length-1;k++)inst('sphere',m,...pt(ar[k]),r,r,r);};
 const rim=(u,v,s,r,t,m)=>ring(x+u,y+v,z+s,r,t,m,compact?18:28);
 const indicator=(u,v,s,m='blue')=>B(u,v,s,.045,.032,.022,m);
 function curvedGlass(u,v,s,r,height,angle,arc,m){
  const k='m20-memory-glass-'+m+'-'+r+'-'+height+'-'+angle+'-'+arc;
  geo[k]??=new T.CylinderGeometry(r,r,height,compact?5:8,1,true,angle,arc);
  inst(k,m,x+u,y+v,z+s,1,1,1);
 }
 function glassMaterials(){
  for(const [name,color,opacity] of [['transferRose',0xe890b1,.12],['transferBlue',0x97d5ed,.12],['memoryVitrine',0xa2c8da,.13]]){
   mats[name]??=new T.MeshPhysicalMaterial({color,roughness:.18,metalness:.1,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
  }
 }
 function pane(u,v,s,l,t,f,m='memoryVitrine'){glassMaterials();mesh(new T.BoxGeometry(l,t,f),mats[m],x+u,y+v,z+s);}
 function plinth(sx,sz,ww,dd){
  for(const a of [-1,1])for(const q of [-1,1])B(sx+a*ww*.38,.055,sz+q*dd*.35,.21,.11,.21,'rubber');
  B(sx,.16,sz,ww,.2,dd,'dark');B(sx,.28,sz,ww*.94,.13,dd*.93,'steel');
 }
 function dataConsole(archive){
  const scale=archive?1:.92;
  plinth(0,0,w*.87,d*.75);
  for(const q of [-1,1]){
   const u=q*w*.36;B(u,.57,.06,.22,.71,d*.70,'steel');
   E([u,.39,.61],[u,.94,-.46],.075,'dark','chamfer');
  }
  B(0,.96,-.24,w*.78,.18,d*.50,'dark');B(0,1.08,-.24,w*.80,.11,d*.52,'ivory');
  for(const q of [-1,1]){
   A(q*.65,1.58,-.59,.94,.64,.125,'dark',-.30);
   A(q*.65,1.58,-.51,.83,.50,.032,'glass',-.30);
   for(let j=0;j<4;j++)B(q*.65-.23+j*.142,1.50+j*.052,-.467+j*.018,.082,.026,.014,j%3===0?'blue':'bluePanel');
   E([q*.65,1.12,-.60],[q*.65,1.42,-.57],.063,'steel','chamfer');
   B(q*.67,1.137,-.21,.77,.048,.29,'polymer');
   for(let a=0;a<3;a++)for(let j=0;j<5;j++)B(q*.67-.27+j*.13,1.17,-.28+a*.065,.096,.022,.042,a===2?'steel':'dark');
  }
  B(-1.32*scale,1.18,.27,.39,.10,.41,'paper');
  B(-1.19*scale,1.237,.27,.28,.014,.025,'copper');
  B(.02,1.17,.23,.39,.13,.41,'dark');
  C(.02,1.25,.25,.134,.07,'steel');C(.02,1.28,.25,.08,.019,'glass');
  hose([[w*.32,1.15,-.62],[w*.37,.91,-.70],[w*.37,.49,-.80],[w*.27,.26,-.77]],.038);
 }
 function seat(u=0,s=0,accent='bluePanel'){
  // Two pieces of a clearly empty articulated transfer support, on a cast rail.
  for(const q of [-1,1]){
   B(u+q*.31,.82,s,.105,.17,1.71,'steel');
   E([u+q*.28,.83,s+.29],[u+q*.28,1.18,s+.02],.10,'dark');
   B(u+q*.42,1.39,s-.06,.17,.13,.54,'polymer');
  }
  B(u,1.16,s+.23,.73,.19,.83,'ivory');
  B(u,1.26,s+.24,.67,.11,.76,accent);
  A(u,1.47,s-.39,.76,.14,.76,'ivory',-.62);
  A(u,1.55,s-.38,.66,.095,.64,'fabric',-.62);
  A(u,1.79,s-.67,.54,.15,.35,'polymer',-.62);
  A(u,1.84,s-.63,.47,.104,.28,'blanket',-.62);
  A(u,1.09,s+.75,.54,.12,.42,'ivory',.24);
  for(const q of [-1,1])E([u+q*.32,1.24,s-.07],[u+q*.43,1.24,s-.07],.11,'copper');
 }
 if(kind==='cradle'){
  glassMaterials();const rose=p.id==='story-3-0',accent=rose?'pink':'blue',paint=rose?'pinkPanel':'bluePanel';
  const glow=rose?0xf981bb:0x75c9f3,bottom=.68,top=h-.33;
  C(0,.13,0,1.39,.24,'dark');C(0,.33,0,1.26,.20,'steel');
  C(0,.55,0,1.27,.23,'ivory');C(0,.64,0,1.17,.10,'polymer');
  C(0,top+.035,0,1.25,.21,'dark');C(0,top-.12,0,1.24,.15,'steel');
  C(0,top+.14,0,.62,.18,'polymer');C(0,top+.23,0,.39,.07,'steel');
  rim(0,top-.215,0,1.033,.023,accent);rim(0,.668,0,1.16,.025,paint);
  // Individual curved panes with seals at each strut; open doorway is +Z.
  for(let k=0;k<6;k++){
   const ang=Math.PI/4+k*Math.PI/4;
   const a=ang+.050;
   curvedGlass(0,(bottom+top-.19)*.5,0,1.135,top-.19-bottom,a,Math.PI/4-.095,rose?'transferRose':'transferBlue');
   const u=Math.sin(ang)*1.17,s=Math.cos(ang)*1.17;
   E([u,.65,s],[u,top-.12,s],.056,'steel','chamfer');
   B(u,.78,s,.13,.19,.13,'dark');B(u,top-.16,s,.14,.25,.14,'steel');
  }
  for(const q of [-1,1]){
   const u=q*1.17;
   hose([[u,.30,-.76],[u*1.085,.47,-.81],[u*1.11,1.09,-.78],[u*1.09,2.38,-.75],[u,top-.18,-.77]],.067);
   for(const v of [.52,1.27,2.44])B(u*1.09,v,-.76,.14,.11,.155,'copper');
   B(q*1.30,.72,.44,.28,.36,.33,'steel');
   B(q*1.30,.80,.62,.16,.08,.035,accent);
  }
  for(let i=0;i<8;i++){const a=i*Math.PI/4;C(Math.cos(a)*1.28,.18,Math.sin(a)*1.28,.047,.049,'copper');}
  seat(0,0,paint);
  for(let i=0;i<(compact?4:6);i++)B((i-(compact?1.5:2.5))*.15,.38,1.23,.093,.028,.03,i%3===0?accent:'dark');
  light(x,y+top-.22,z,glow,15,5.25);
 }else if(kind==='memorydesk')dataConsole(false);
 else if(kind==='archive'){
  plinth(0,0,w*.94,d*.88);
  for(const q of [-1,1]){
   const u=q*w*.236,span=w*.43,dabin=d*.77;
   B(u,h*.51,0,span,h*.83,dabin,'dark');
   B(u,h*.89,0,span*.96,.12,dabin*.97,'steel');
   for(const s of [-1,1])B(u+s*span*.45,h*.50,dabin*.468,.12,h*.78,.14,'steel');
   B(u,h*.48,dabin*.505,span*.79,h*.76,.062,'cable');
   for(let i=0;i<(compact?9:13);i++){
    const v=.45+i*(compact?.254:.178);
    B(u,v,dabin*.535,span*.74,.105,.062,i%4===0?'steel':'bluePanel');
    B(u+span*.235,v,dabin*.572,.12,.042,.016,'dark');
    if(i%4!==2)indicator(u-span*.26,v,dabin*.576,i%5===0?'pink':'blue');
    if(i%4===0)indicator(u-span*.15,v,dabin*.574,'warm');
   }
   for(let i=0;i<(compact?4:6);i++)B(u+span*.50,h*.34+i*.19,-.32,.031,.042,dabin*.59,'rubber');
   for(const s of [-1,1])hose([[u+s*span*.28,h*.85,-.54],[u+s*span*.40,h*.92,-.62],[u+s*span*.41,h*.94,-.91]],.040);
  }
  B(0,2.95,.80,2.87,.14,.29,'steel');
  B(0,2.88,.84,2.52,.028,.14,'warm');
  for(const q of [-1,1]) E([q*1.17,2.96,.68],[q*1.17,2.72,.47],.063,'steel','chamfer');
  light(x,y+2.76,z+.94,0xbed8ea,31,5.3);
 }else if(kind==='display'){
  plinth(0,0,w*.92,d*.88);B(0,.74,-.08,w*.86,.93,d*.72,'dark');
  B(0,1.29,-.08,w*.90,.17,d*.76,'steel');
  for(const q of [-1,1]){
   const u=q*.84;
   B(u,1.46,0,1.22,.14,.82,'ivory');B(u,1.60,0,.79,.18,.51,'steel');
   for(const s of [-1,1])E([u+s*.26,1.65,-.19],[u+s*.26,1.88,-.19],.058,'dark');
   B(u,1.89,-.10,.66,.13,.46,'dark');
   for(let j=0;j<4;j++)B(u-.23+j*.14,1.98,-.10,.087,.07,.39,'steel');
   indicator(u+.19,1.885,.14,q<0?'pink':'blue');
  }
  pane(0,1.91,.54,3.35,1.08,.044);
  pane(0,1.91,-.63,3.35,1.08,.044);
  for(const q of [-1,1]){pane(q*1.66,1.91,-.05,.044,1.08,1.14);for(const s of [-1,1])B(q*1.67,1.91,s*.57,.074,1.1,.074,'steel');}
  B(0,2.47,-.05,3.43,.10,1.25,'dark');B(0,2.407,.34,3.13,.027,.05,'warm');
  light(x,y+2.35,z+.33,0xeccba8,7.5,3.7);
 }else if(kind==='bench'){
  for(const q of [-1,1]){
   const u=q*w*.365;
   for(const j of [-1,1]){B(u,.052,j*.63,.27,.10,.24,'rubber');E([u,.095,j*.63],[u,.54,j*.47],.112,'steel','chamfer');}
   B(u,.49,0,.17,.13,1.36,'dark');
   E([u,.45,-.58],[u,1.34,-.67],.105,'steel','chamfer');
   E([u,.63,.24],[u,.92,.21],.077,'steel','chamfer');B(u,.93,-.03,.22,.095,.56,'wood');
  }
  for(let j=0;j<6;j++){B(0,.59,-.49+j*.168,w*.87,.10,.137,'wood');B(0,.79+j*.093,-.655,w*.87,.073,.085,'wood');}
 }else if(kind==='memorial'){
  // Distinct reliquaries, not one display slab with two colors.
  for(const q of [-1,1]){
   const u=q*.905,accent=q<0?'pink':'blue',paint=q<0?'pinkPanel':'bluePanel';
   plinth(u,0,1.57,1.82);
   B(u,.74,0,1.44,.95,1.61,'dark');B(u,.79,.815,1.15,.59,.092,'wood');
   B(u,1.24,0,1.56,.14,1.68,'ivory');
   B(u,1.37,0,.99,.14,.82,'fabric');
   B(u,1.50,-.06,q<0?.46:.53,.12,q<0?.42:.34,'paper');
   B(u,1.60,-.04,.245,.11,.205,paint);
   B(u-.34,1.49,.18,.185,.092,.225,'steel');
   pane(u,1.85,.62,1.34,.99,.031);pane(u,1.85,-.64,1.34,.99,.031);
   for(const s of [-1,1])pane(u+s*.66,1.85,0,.039,.99,1.25);
   for(const s of [-1,1])for(const t of [-1,1])B(u+s*.67,1.85,t*.63,.062,1.0,.068,'steel');
   B(u,2.37,0,1.42,.09,1.31,'dark');B(u,2.31,.4,.48,.034,.09,accent);
   light(x+u,y+2.31,z+.29,q<0?0xf589b4:0x8bc4e7,15,4.2);
  }
 }else if(kind==='fielddesk'){
  dataConsole(true);
  B(-1.22,1.22,.31,.52,.11,.46,'paper');
  B(-1.22,1.29,.31,.37,.025,.27,'wood');
  E([1.13,1.15,-.61],[1.13,1.68,-.54],.057,'steel');
  E([1.13,1.68,-.54],[1.11,1.85,-.29],.045,'steel');
  B(1.11,1.86,-.26,.27,.104,.30,'dark');B(1.11,1.806,-.26,.20,.034,.21,'warm');
  light(x+1.11,y+1.79,z-.24,0xffc089,7,3.7);
 }else return false;
 return true;
}
