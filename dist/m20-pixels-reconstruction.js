// Service furniture and hanger outside the existing reveal volume. The
// choreography, lens, light sources, props inside the chamber and voxels are not inputs.
export const RECONSTRUCTION_SHELL=Object.freeze({
 centerZ:-2.16,ringRadius:1.55,ringTop:3.697,ceiling:3.85,backWall:-4.635,
});
export function addReconstructionFixtures(V,{black,slate,enamel,silver,bronze,rubber,olive,white},box,rail,machining){
 let parts=0;
 const B=(...a)=>{box(V,...a);parts++;};
 const {centerZ,ceiling,backWall}=RECONSTRUCTION_SHELL;
 const R=(m,x,y,z,w,h,d,r=.023,rx=0)=>{machining.round(m,x,y,z,w,h,d,r,rx);parts++;};
 const Y=(m,x,y,z,r,h,rx=0)=>{machining.cylinder(m,x,y,z,r,h,rx);parts++;};
 // The ring meets the ceiling on a bolted paired cradle.
 B(slate,0,3.765,centerZ,2.74,.178,.62);
 for(const x of [-.99,.99]){
  B(black,x,3.827,centerZ,.398,.074,.913);
  for(const dz of [-.315,.315])B(silver,x,3.78,centerZ+dz,.072,.036,.076);
  B(enamel,x,3.744,centerZ,.416,.10,.45);
  B(olive,x,3.776,centerZ-.355,.14,.118,.165);
  rail(V,rubber,[[x,3.76,centerZ-.40],[x,3.756,centerZ-.75],[x,3.752,backWall+.23],[x,3.66,backWall+.075]],.032);
  B(slate,x,3.727,backWall+.067,.214,.236,.133);
 }
 // Open service frames: paired replaceable pressure filters, each with a readable lid and union.
 for(const x of [-2.57,2.57]){
  const z=backWall+.42;
  R(slate,x,.084,z,.96,.16,.71,.041);
  R(slate,x,1.96,z,.92,.123,.59,.041);
  for(const u of [-.40,.40]){
   Y(black,x+u,1.02,z-.14,.036,1.84);
   Y(silver,x+u,.132,z-.14,.064,.071);
  }
  for(const u of [-.235,.235]){
   const f=x+u;
   Y(olive,f,1.01,z+.075,.169,1.13);
   Y(enamel,f,1.51,z+.075,.171,.16);
   Y(silver,f,1.62,z+.075,.177,.084);
   Y(silver,f,.47,z+.075,.171,.083);
   Y(black,f,.40,z+.075,.11,.13);
   Y(bronze,f,1.72,z+.075,.067,.145);
   for(const y of [.60,1.30])Y(black,f,y,z+.075,.176,.025);
   rail(V,bronze,[[f,1.77,z+.075],[f,1.91,z+.075],[f,2.04,z+.010],[x,2.13,z-.13]],.027);
  }
  R(enamel,x,.44,z+.253,.66,.19,.084,.028);
  Y(silver,x,1.78,z+.35,.071,.047,Math.PI*.5);
  Y(black,x,1.78,z+.377,.052,.016,Math.PI*.5);
  Y(white,x,1.78,z+.388,.043,.005,Math.PI*.5);
  rail(V,bronze,[[x,2.09,z-.13],[x,2.21,z-.17],[x,2.51,backWall+.091],[x,3.21,backWall+.09]],.03);
  for(const y of [2.41,2.79,3.20])R(slate,x,y,backWall+.062,.10,.052,.131,.011);
  R(olive,x,3.275,backWall+.092,.17,.167,.189,.023);
 }

 // Maintenance bench at the side of the glass, never in the observation line.
 const x=-2.50,z=-2.69;
 R(enamel,x,.96,z,1.03,.095,1.37,.039);
 R(silver,x,1.009,z,.95,.012,1.30,.005);
 B(black,x,.927,z+.67,.983,.071,.071);
 for(const u of [-.406,.406])for(const v of [-.55,.55]){
  B(slate,x+u,.46,z+v,.065,.925,.062);
  B(rubber,x+u,.0165,z+v,.11,.053,.106);
 }
 B(slate,x,.333,z,1.00,.068,1.15);
 B(olive,x,.445,z-.20,.63,.162,.56);
 B(black,x,1.036,z-.05,.65,.045,.58);
 for(const zz of [-.286,.180])B(silver,x,1.068,z+zz,.606,.037,.048);
 for(const zz of [.17,.29,.45])B(black,x+.406,.89,z+zz,.068,.084,.067);
 // Pressure-rated cladding: structural uprights split recessed removable wall panels.
 const rear=backWall+.18;
 for(const x of [-3.02,-1.62,0,1.62,3.02]){
  B(black,x,1.85,rear-.025,.105,3.56,.082);
  B(silver,x,2.88,rear+.022,.028,.79,.016);
 }
 for(const x of [-.80,.80]){
  B(slate,x,1.98,rear-.043,1.47,2.93,.032);
  B(black,x,1.79,rear-.019,1.16,1.92,.025);
  B(olive,x,1.82,rear+.002,1.08,1.77,.028);
  for(const z of [-1,1])for(const bx of [-.49,.49])B(silver,x+bx,1.82+z*.79,rear+.022,.031,.031,.017);
  B(white,x,2.83,rear+.043,1.11,.018,.019);
  B(slate,x,.523,rear+.028,1.14,.20,.045);
  for(let i=0;i<13;i++)B(black,x-.50+i*.084,.52,rear+.057,.033,.097,.012);
 }
 for(const side of [-1,1]){
  // Shallow, continuously anchored supply trunks. No pipe crosses the observation opening.
  const x=side*3.24,z=-2.43;
  B(slate,x,.128,z,.48,.21,3.83);
  B(silver,x-side*.21,.228,z,.024,.021,3.56);
  B(black,x,2.77,z,.167,.40,4.14);
  B(slate,x-side*.071,2.77,z,.127,.31,4.06);
  for(const zz of [-3.98,-3.22,-2.46,-1.71,-.95]){
   B(enamel,x-side*.12,2.77,zz,.159,.36,.15);
   for(const y of [2.67,2.88])B(silver,x-side*.203,y,zz,.027,.039,.037);
  }
  for(const y of [.37,.44,2.44]){
   rail(V,y===.44?bronze:rubber,[[side*2.50,y,-4.37],[side*2.84,y,-4.30],[side*3.10,y,-4.04],[side*3.10,y,-2.95],[side*3.10,y,-1.20]],y===2.44?.042:.032);
  }
  for(const zz of [-3.90,-3.22,-2.55,-1.88,-1.22])B(black,side*3.11,.38,zz,.11,.21,.062);
  // Raised service plates are on the perimeter, leaving the central path open.
  for(const zz of [-3.82,-2.62,-1.42]){
   B(black,side*2.28,.031,zz,.73,.021,.72);
   B(slate,side*2.28,.044,zz,.66,.017,.65);
   for(let i=0;i<7;i++)B(silver,side*2.28,.055,zz-.24+i*.08,.54,.008,.013);
  }
 }
 // An operator console built as a single piece of equipment, not loose tabletop blocks.
 const deskX=x-.11,deskZ=z-.45;
 R(black,deskX,1.075,deskZ,.76,.116,.40,.038);
 R(enamel,deskX,1.207,deskZ-.091,.73,.279,.12,.041,-.15);
 R(slate,deskX,1.211,deskZ-.016,.64,.231,.065,.028,-.15);
 B(black,deskX-.072,1.226,deskZ+.021,.44,.145,.014);
 B(olive,deskX-.072,1.226,deskZ+.029,.408,.119,.012);
 for(let i=0;i<5;i++)B(silver,deskX-.217+i*.052,1.199+i*.008,deskZ+.038,.039,.006,.008);
 B(white,deskX+.218,1.26,deskZ+.024,.073,.021,.012);
 for(let i=0;i<4;i++)B(i===0?bronze:silver,deskX+.219,1.181+i*.023,deskZ+.031,.047,.012,.014);
 for(let row=0;row<3;row++)for(let i=0;i<7;i++)B(i===6?olive:silver,deskX-.24+i*.076,1.153,deskZ+.089+row*.046,.054,.013,.031);
 rail(V,rubber,[[deskX+.31,1.099,deskZ-.17],[deskX+.39,.988,deskZ-.25],[deskX+.41,.688,deskZ-.23],[deskX+.41,.392,deskZ-.24],[deskX+.19,.345,deskZ-.39]],.019);
 // Replace the other side's visual void with a manifold cart and removable cartridges.
 const px=2.53,pz=-2.51;
 R(black,px,.19,pz,.84,.13,.86,.046);for(const q of [-1,1])for(const u of [-1,1])Y(silver,px+.33*q,.617,pz+.31*u,.043,.74);
 R(enamel,px,1.045,pz,.79,.095,.79,.041);R(slate,px,.43,pz,.70,.089,.69,.038);
 rail(V,silver,[[px-.28,.80,pz+.30],[px-.27,.84,pz+.38],[px,.86,pz+.42],[px+.27,.84,pz+.38],[px+.28,.80,pz+.30]],.021);
 for(const side of [-1,1]){
  B(black,px+side*.30,.081,pz+.27,.14,.12,.17);
  B(black,px+side*.30,.081,pz-.27,.14,.12,.17);
  B(silver,px+side*.27,.955,pz+.352,.043,.19,.037);
 }
 B(enamel,px,1.105,pz-.24,.51,.071,.104);
 for(const u of [-.21,0,.21]){
  Y(olive,px+u,1.275,pz-.21,.077,.32);
  Y(black,px+u,1.387,pz-.210,.083,.05);
  Y(silver,px+u,1.448,pz-.210,.039,.08);
  rail(V,bronze,[[px+u,1.459,pz-.19],[px+u,1.51,pz-.36],[px+u,1.27,pz-.41],[px+u,.95,pz-.41]],.014);
 }
 rail(V,rubber,[[px+.34,.72,pz-.22],[px+.50,.61,pz-.52],[px+.60,.30,pz-.72],[px+.61,.23,pz-1.11]],.032);
 // Bent hollow structural members from the curved slab down into two service plinths.
 // They flank the camera axis and keep the bench/cartridge cart clear.
 for(const side of [-1,1]){
  const X=x=>side*x,z=-3.51;
  const outer=[[X(2.72),.16,z],[X(2.79),.39,z],[X(2.95),.83,z],[X(3.018),1.22,z],[X(3.018),2.88,z],[X(2.96),3.20,z],[X(2.72),3.50,z],[X(2.34),3.72,z],[X(1.97),3.74,z]];
  rail(V,black,outer,.092);
  rail(V,silver,outer.map(([x,y,d])=>[x-side*.070,y+.046,d+.068]),.027);
  rail(V,bronze,[[X(2.68),.183,z+.044],[X(2.97),.88,z+.044],[X(2.98),2.73,z+.045],[X(2.88),3.14,z+.048],[X(2.40),3.54,z+.052]],.038);
  if(machining){
   machining.cylinder(slate,X(2.72),.081,z,.235,.14);
   machining.cylinder(enamel,X(2.72),.17,z,.177,.056);
   machining.round(slate,X(2.95),1.20,z,.24,.31,.267,.068,0);
   machining.round(slate,X(2.92),3.18,z,.268,.30,.286,.068,-.12);
   machining.round(enamel,X(2.18),3.74,z,.48,.115,.277,.055,0);
  }
  const bowl=[[X(1.78),3.19,-4.60],[X(1.99),3.20,-4.56],[X(2.38),3.31,-4.35],[X(2.57),3.52,-4.12],[X(2.58),3.71,-3.94]];
  rail(V,olive,bowl,.069);
  rail(V,silver,bowl.map(([x,y,z])=>[x,y-.059,z+.048]),.024);
 }
 return {parts,serviceBenches:1,filterBanks:2,ceilingCradles:1,roofDatum:ceiling,rearPressurePanels:2,anchoredServiceTrunks:2,perimeterFloorPlates:6,operatorConsole:1,cartridgeTrolley:1,curvedSupportBents:2};
}
