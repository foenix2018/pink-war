// Support and service connections for the existing CRT. The tabletop and
// terminal stay in the original place; no additional light can compete with it.
export const TERMINAL_BENCH=Object.freeze({width:2.52,depth:1.38,top:1.155});
export function addTerminalFurniture(A,mats,box,rail,T){
 const {enamel,black,slate,silver,olive,rust,rubber,bronze}=mats;let parts=0;
 const B=(...a)=>{box(A,...a);parts++;};
 B(enamel,0,1.10,0,2.52,.11,1.38);
 B(slate,0,1.04,.642,2.50,.075,.096);
 B(rubber,0,1.068,.696,2.47,.046,.026);
 B(black,0,1.024,-.60,2.50,.099,.085);
 for(const x of [-1.12,1.12])for(const z of [-.50,.50]){
  B(slate,x,.55,z,.080,1.09,.080);
  B(black,x,.055,z,.156,.073,.156);
  B(silver,x,.118,z,.106,.043,.105);
  B(olive,x,.952,z,.105,.118,.10);
 }
 for(const x of [-1.1,1.10])B(slate,x,.52,0,.056,.084,.96);
 B(slate,0,.43,-.35,2.21,.075,.22);
 B(black,0,.840,-.37,1.66,.08,.19);
 for(const x of [-.53,.39,.66]){
  B(silver,x,.902,-.37,.028,.115,.122);
  B(black,x,.812,-.272,.112,.104,.028);
 }
 // Closed service drawer cabinet at the right knee space, hung clear of the floor.
 B(black,.804,.723,.18,.507,.560,.663);
 for(const side of [-1,1]){
  const x=.804+side*.237;
  B(enamel,x,.718,.18,.054,.555,.666);
  B(slate,x,1.016,.16,.047,.085,.595);
 }
 for(let i=0;i<3;i++){
  const y=.537+i*.17;
  B(i===1?olive:enamel,.804,y,.523,.437,.145,.045);
  B(black,.804,y+.027,.550,.178,.043,.017);
  B(silver,.804,y+.018,.574,.145,.021,.029);
  if(i===1)B(rust,.937,y-.026,.549,.085,.033,.012);
 }
 B(olive,.028,.994,-.55,1.41,.039,.096);
 const port=[.748,1.157,-.459];
 B(black,port[0],port[1],port[2],.173,.019,.15);
 for(const d of [-.062,.062])B(silver,port[0],port[1]+.015,port[2]+d,.148,.014,.026);
 B(black,.49,1.307,-.436,.031,.087,.058);
 B(bronze,.50,1.303,-.436,.029,.043,.041);
 rail(A,rubber,[[.504,1.300,-.439],[.602,1.263,-.525],[.727,1.218,-.491],port,[port[0],1.081,port[2]],[.68,.867,-.406],[.405,.83,-.355]],.0155);
 rail(A,rust,[[.405,.83,-.36],[.66,.829,-.36],[.92,.82,-.36],[1.105,.789,-.43],[1.107,.632,-.475],[1.11,.187,-.484],[1.103,.09,-.482]],.018);
 for(const y of [.22,.43,.66])B(silver,1.112,y,-.485,.073,.024,.044);
 // Flexible leads are clipped to the inner raceway, not draped across the floor.
 rail(A,rubber,[[-.56,.841,-.35],[-.81,.841,-.35],[-1.097,.835,-.36],[-1.136,.703,-.478],[-1.133,.40,-.499],[-1.127,.075,-.491]],.022);
 B(black,1.122,.141,-.480,.053,.116,.087);
 B(black,-1.12,.143,-.490,.05,.122,.089);
 // Molded keyboard: aligned key rows, different modifiers, space bar and indicator block.
 const kj=1.162,kz=.421;
 if(T){
  const wrist=loftRings(T,[[.375,.112,0,-.013],[.453,.165,0,.011],[.480,.173,0,.030],[.467,.161,0,.049],[.422,.144,0,.064]],32,.42,'y');
  wrist.rotateY(Math.PI);wrist.translate(.009,kj,kz);A.add(wrist,slate,null,false);wrist.dispose();
  const top=loftRings(T,[[.431,.135,0,.038],[.438,.139,0,.046],[.414,.122,0,.061],[0,0,0,.061]],32,.40,'y');
  top.rotateY(Math.PI);top.translate(.009,kj,kz);A.add(top,enamel,null,false);top.dispose();
 }else{
  A.box(slate,[.94,.057,.322],[.008,kj+.023,kz],[0,0,0],.023,false);
  A.box(enamel,[.895,.019,.278],[.009,kj+.054,kz],[0,0,0],.014,false);
 }
 let keys=0;
 for(let row=0;row<5;row++){
  const n=row===4?8:row===0?13:14,dz=(row-2)*.048;
  const scale=row===4?.084:.0525;
  for(let col=0;col<n;col++){
   const special=col===0||col===n-1||(row===0&&col%4===0)||(row===4);
   const x=(col-(n-1)*.5)*scale+(row===4?-.079:0),arc=1-Math.min(1,Math.abs(x)/.41),rise=.007*arc;
   if(row===4&&col>=2&&col<=4)continue;
   A.box(special?olive:silver,[scale-.007,.018,.038],[x,kj+.073+(4-row)*.002+rise,kz+dz+.007*arc],[-.10,0,0],.008,false);keys++;
   B(special?slate:enamel,x-.008,kj+.083+(4-row)*.002+rise,kz+dz-.006+.007*arc,.011,.003,.004);
  }
  if(row===4){
   A.box(enamel,[.244,.018,.036],[-.121,kj+.073,kz+dz],[-.1,0,0],.008,false);
   keys++;
  }
 }
 for(let i=0;i<3;i++)B(i===0?bronze:black,.388+i*.019,kj+.064,kz-.109,.012,.007,.013);
 rail(A,rubber,[[.411,1.203,.292],[.443,1.176,.224],[.538,1.166,.164],[.601,1.166,.030],[.576,1.222,-.220]],.0095);
 return {parts,leads:4,drawers:3,keys,roundedKeyboard:!!T,terminalHeight:TERMINAL_BENCH.top};
}


// Superellipse loft: actual curved sections, with a deeper shoulder and a recessed opening.
function loftRings(T,rows,segments=40,power=.5,axis='z'){
 const pos=[],uv=[],ix=[];
 for(let j=0;j<rows.length;j++){
  const [rx,ry,offset,z]=rows[j];
  for(let i=0;i<segments;i++){
   const a=2*Math.PI*i/segments,c=Math.cos(a),s=Math.sin(a);
   const x=rx*Math.sign(c)*Math.abs(c)**power,y=offset+ry*Math.sign(s)*Math.abs(s)**power;
   if(axis==='y')pos.push(x,z,-y);else pos.push(x,y,z);
   uv.push(i/segments,j/(rows.length-1));
  }
 }
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<segments;i++){
  const a=j*segments+i,b=j*segments+(i+1)%segments,c=a+segments,d=b+segments;
  ix.push(a,b,c,b,d,c);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 return g;
}

export function addTerminalHousing(T,A,{casePlastic,caseDark,black,bronze},box,{compact=false}={}){
 const n=compact?28:44;
 const add=(m,r,p=.51)=>{const g=loftRings(T,r,n,p);A.add(g,m,null,false);g.dispose();};
 add(casePlastic,[[.0,.0,.334,-.537],[.285,.224,.343,-.510],[.381,.258,.348,-.414],[.503,.334,.340,-.234],[.544,.353,.328,-.009],[.541,.357,.319,.136],[.515,.341,.315,.221],[.466,.314,.311,.270]],.54);
 add(caseDark,[[.466,.314,.311,.269],[.454,.302,.311,.283],[.430,.286,.312,.286],[.395,.260,.313,.263],[.379,.251,.313,.246]],.45);
 add(black,[[.393,.260,.313,.254],[.389,.255,.313,.250],[.379,.247,.313,.234]],.47);
 A.box(caseDark,[.708,.109,.466],[0,-.043,-.043],[0,0,0],.044,false);
 for(const side of [-1,1]){
  for(let j=0;j<8;j++){
   const y=.454-j*.025,x=side*(.526-j*.0007),z=-.124-j*.012;
   A.box(black,[.011,.010,.143],[x,y,z],[0,side*.15,0],.004,false);
  }
  for(const z of [-.173,.063])box(A,black,side*.432,-.032,z,.096,.043,.076);
 }
 box(A,casePlastic,-.235,.035,.267,.094,.018,.009);
 for(let i=0;i<3;i++)A.box(caseDark,[.038,.017,.024],[.146+i*.043,.033,.263],[.10,0,0],.008,false);
 A.box(bronze,[.036,.022,.023],[.324,.035,.260],[.10,0,0],.008,false);
 return {loftSections:16,curveSegments:n};
}
