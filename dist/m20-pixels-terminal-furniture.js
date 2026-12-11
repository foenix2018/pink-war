// Support and service connections for the existing CRT. The tabletop and
// terminal stay in the original place; no additional light can compete with it.
export const TERMINAL_BENCH=Object.freeze({width:2.52,depth:1.38,top:1.155});
export function addTerminalFurniture(A,mats,box,rail){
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
 return {parts,leads:3,drawers:3,terminalHeight:TERMINAL_BENCH.top};
}
