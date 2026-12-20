// Alternate rigid lift leaves. The ventilated workshop leaf and shielded
// foundry leaf use the same portal coordinates and never replace jambs.
export function fitTransferGate(T,{group,width,low,hot,steel,dark,style=hot?'foundry':'duct'}){
 const p=[],t=[],c=[],ix=[];
 const swatch=(tone,tint=1)=>Array.isArray(tone)?tone:[tone*tint,tone,tone*(2-tint)];
 const dim=(tone,k)=>Array.isArray(tone)?tone.map(v=>v*k):tone*k;
 function face(coords,shade,reverse=false){
  const n=p.length/3;
  for(const [x,y,z] of coords){p.push(x,y,z);t.push(x*.52+z*.22,y*.63);c.push(...shade);}
  for(let i=1;i<coords.length-1;i++)ix.push(n,n+(reverse?i+1:i),n+(reverse?i:i+1));
 }
 function stamp(sign,x,y,w,h,near,far,tone,r=.05,tint=1){
  const a=w/2,b=h/2,k=Math.min(r,a*.42,b*.42);
  const corners=[[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]];
  const A=corners.map(([u,v])=>[x+u,y+v,near*sign]),B=corners.map(([u,v])=>[x+u,y+v,far*sign]);
  face(B,swatch(tone,tint),sign<0);
  for(let i=0;i<A.length;i++){
   const j=(i+1)%A.length,flank=i%2===0?.81:1.12;
   face([A[i],A[j],B[j],B[i]],swatch(dim(tone,flank),tint),sign<0);
  }
  if(near<0)face(A,swatch(dim(tone,.92),tint),sign>0);
 }
 function pin(s,x,y,tone){
  const r=.038,pts=Array.from({length:6},(_,i)=>[x+r*Math.cos(i*Math.PI/3),y+r*Math.sin(i*Math.PI/3),s*.269]);
  face(pts,swatch(tone,.98),s<0);
 }
 stamp(1,0,2.35,width,4.7,-.196,.196,.62,.045,.98);
 let ducts=0,shieldPlates=0,pins=0,gearRows=0,coldSeams=0,arenaCassettes=0,exitPanels=0;
 for(const s of [-1,1]){
  const panel=(...args)=>stamp(s,...args);
  for(const [y,h] of [[.28,.27],[4.42,.24]])panel(0,y,width-.12,h,.196,.254,.97,.033,.98);
  if(style==='duct'){
   // Vent grilles face into sealed cavities, not an opening into the next room.
   for(const side of [-1,1]){
    const x=side*width*.246,w=width*.44;
    panel(x,2.48,w,3.52,.194,.220,.88,.084,.95);
    panel(x,2.89,w-.38,1.27,.220,.237,.27,.078,.93);
    for(let i=0;i<(low?6:8);i++){
     const y=2.39+i*(low?.20:.144);
     panel(x,y,w-.54,.076,.234,.260,.90+(i%2)*.12,.025,.95);
    }
    panel(x,1.32,w-.46,.69,.22,.242,.61,.062,.97);
    ducts++;
   }
   panel(0,2.43,.123,3.79,.215,.255,1.04,.028,.96);
  }else if(style==='maintenance'){
   // An inset service spine rather than a second interactable console.
   for(const [x,w] of [[-width*.234,width*.434],[width*.234,width*.434]]){
    panel(x,2.38,w,3.54,.195,.221,.81,.11,.963);
    for(const y of [1.32,3.13])panel(x,y,w-.31,.438,.218,.243,.67,.062,.97);
   }
   panel(0,2.36,width*.193,3.56,.225,.253,1.07,.062,.97);
   for(const y of [1.38,2.24,3.12]){
    panel(0,y,width*.148,.361,.251,.264,.51,.044,.96);
    for(const x of [-width*.05,width*.05])pin(s,x,y,.99);
    gearRows++;
   }
  }else if(style==='bridge'){
   // Horizontal folded heat baffles with shallow split joints.
   for(const [j,y] of [1.02,1.69,2.36,3.03,3.70].entries()){
    panel(0,y,width-.27,.49,.195,.235,.74+j%2*.16,.055,1.05);
    panel(0,y-.139,width-.43,.085,.234,.265,.94,.023,1.17);
    for(const x of [-width*.25,width*.25])pin(s,x,y-.22,1.2);
    coldSeams++;
   }
   for(const x of [-width*.395,width*.395])panel(x,2.39,.14,3.80,.235,.270,.95,.034,1.10);
  }else if(style==='arena'){
   // Nested armour cassettes repeat the shell of the arena, not the
   // nearby reactor. Pink inlays are passive, never combat indicators.
   const w=(width-.45)/3;
   for(let j=0;j<3;j++){
    const x=(j-1)*w;
    panel(x,2.38,w-.05,3.7,.195,.227,j===1?.71:.82,.118,.98);
    panel(x,2.38,w-.25,2.87,.226,.255,j===1?.86:.72,.107,.98);
    for(const y of [1.01,3.77])pin(s,x,y,1.31);
    arenaCassettes++;
   }
   for(const x of [-width*.28,width*.28]){
    panel(x,2.39,.14,3.33,.252,.263,.52,.028,.95);
    panel(x,2.39,.056,3.05,.261,.271,[1.78,.53,1.08],.012,1.0);
   }
  }else if(style==='exit'){
   // The final throat is a narrow transfer seal. Amber service bands
   // mark the interior side; the archive lift remains an independent door.
   for(const x of [-width*.231,width*.231]){
    panel(x,2.52,width*.415,3.49,.195,.228,.84,.105,1.00);
    panel(x,2.58,width*.324,2.82,.226,.243,.64,.105,1.03);
    for(const y of [1.37,3.78]){
     panel(x,y,width*.34,.128,.241,.257,.92,.026,1.06);
     pin(s,x,y,1.31);
    }
    exitPanels++;
   }
   panel(0,2.43,width*.14,3.58,.229,.263,.77,.07,1.04);
   for(const y of [1.73,2.32,2.89])panel(0,y,width*.087,.063,.260,.27,1.24,.015,1.43);
  }else{
   // Interlocked thermal plates, wider and darker at the furnace-facing foot.
   for(const [row,y] of [1.01,2.38,3.71].entries()){
    const widthTile=(width-.62)/3;
    for(let j=0;j<3;j++){
     const x=(j-1)*widthTile;
     panel(x,y,widthTile-.029,row===0?1.13:1.19,.195,.235,.63+(j+row)%3*.098,.078,1.10);
     panel(x,y+.24,widthTile-.24,.066,.234,.256,.95,.032,1.08);
     shieldPlates++;
    }
   }
   for(const x of [-width*.39,width*.39])panel(x,2.39,.21,3.88,.232,.267,.95,.034,1.02);
   panel(0,1.82,width*.86,.090,.231,.251,.51,.025,1.12);
  }
  // Three non-emissive inventory strokes and two pairs of visible captive bolts.
  for(let j=0;j<3;j++)panel(-width*.33+j*.104,hot?3.03:3.76,.062,.145,.240,.262,1.23,.013,1.38);
  for(const x of [-width*.40,width*.40])for(const y of [.29,4.42]){pin(s,x,y,1.44);pins++;}
 }
 const g=new T.BufferGeometry();
 for(const [key,data,size] of [['position',p,3],['uv',t,2],['color',c,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,size));
 g.setIndex(ix);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 const m=(hot||style==='bridge'||style==='arena'?dark:steel).clone();m.vertexColors=true;m.color.setHex(style==='arena'?0x3f3c44:style==='exit'?0x42413d:style==='bridge'?0x32353a:style==='maintenance'?0x394147:hot?0x3c3938:0x3e464e);
 m.name=style==='arena'?'Sas · acier noir, couronne et incrustations roses':style==='exit'?'Sas · acier noir, blindage de la remontée':style==='maintenance'?'Sas · acier noir, panneaux de maintenance':style==='bridge'?'Sas · acier noir, protection thermique des passerelles':hot?'Sas · acier noir, écrans thermiques':'Sas · acier noir, grilles et tôle pressée';
 m.roughness=hot?.78:.67;m.metalness=hot?.43:.61;
 const mesh=new T.Mesh(g,m);
 mesh.name=style==='arena'?'Passerelles–Arène · sas à cassettes':style==='exit'?'Arène–Remontée · sas des Archives':style==='maintenance'?'Fonderie–Contrôle · trappe de maintenance':style==='bridge'?'Fonderie–Passerelles · écran pare-chaleur':hot?'Assemblage–Fonderie · écran thermique mobile':'Sécurité–Assemblage · battant ventilé';
 mesh.matrixAutoUpdate=false;group.add(mesh);
 return {mesh,draw:1,triangles:ix.length/3,ducts,shieldPlates,pins,gearRows,coldSeams,arenaCassettes,exitPanels};
}
