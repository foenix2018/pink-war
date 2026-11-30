// M20 armored rolling shutter. All parts stay outside the playable opening
// when open. The mission still owns the gate's binary collision state.
export function armoredGateParts({compact=false}={}){
 const fixed=[],moving=[];
 const put=(list,m,x,y,z,w,h,d)=>list.push({m,x,y,z,w,h,d});
 const F=(...a)=>put(fixed,...a),P=(...a)=>put(moving,...a);
 // Jambs start outside the 8.4m collision opening.
 for(const q of [-1,1]){
  F('steel',q*4.43,2.18,0,.42,4.36,.68);
  F('dark',q*4.265,2.16,0,.12,4.24,.49);
  F('steel',q*4.57,.14,0,.68,.28,.84);
  for(const z of [-.365,.365]){
   F('dark',q*4.43,2.16,z,.29,4.13,.035);
   for(let i=0;i<(compact?4:7);i++)F('steel',q*4.43,.34+i*3.65/((compact?4:7)-1),z*1.05,.075,.075,.035);
  }
  F('dark',q*4.43,4.58,0,.49,.48,.73);
 }
 // Roller housing and inspection covers conceal the retracted slats.
 F('dark',0,4.72,0,9.24,.82,.78);
 F('steel',0,5.17,0,9.42,.12,.87);
 for(const q of [-1,1]){
  F('steel',0,4.73,q*.405,8.94,.62,.045);
  for(let i=0;i<8;i++)F('dark',-3.85+i*1.10,4.73,q*.434,.028,.53,.018);
 }
 // Interlocking armor slats, each spanning the original collision width.
 const count=compact?10:14,step=4.26/count;
 for(let i=0;i<count;i++){
  const y=(i+.5)*step;
  P('steel',0,y,0,8.32,step-.012,.36);
  for(const q of [-1,1]){
   P('dark',0,Math.max(.016,y-step*.45),q*.19,8.28,.031,.027);
   P('steel',0,y+step*.26,q*.19,8.18,.042,.044);
  }
 }
 P('dark',0,.085,0,8.36,.17,.46);
 for(const z of [-.215,.215]){
  P('yellowPaint',0,.29,z,8.10,.075,.026);
  for(let j=0;j<7;j++)P('dark',-3.3+j*1.1,.29,z*1.07,.35,.075,.014);
 }
 return {fixed,moving};
}
