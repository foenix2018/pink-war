// Three postal wagons on the existing track. Geometry only; speed and collisions live in i2-play.
export function i2PostalWagon(b,n){
 const shell=n===1?'rust':'paint';
 b('dark',0,.525,0,2.24,.15,4.88,'bevel');
 b('iron',0,.638,0,2.39,.15,4.90,'bevel');
 b(shell,0,1.636,0,2.53,1.90,4.90,'bevel');
 b('cream',0,2.502,0,2.54,.133,4.91,'bevel');
 b('iron',0,2.642,0,2.48,.24,4.86,'bevel');
 b('dark',0,2.764,0,2.16,.11,4.67,'bevel');
 b('iron',0,2.833,0,1.63,.081,4.55,'bevel');
 for(const z of [-1.34,.16,1.32]){
  b('edge',0,2.773,z,2.19,.022,.081,'bevel');
  b('dark',0,2.885,z,.82,.039,.266,'bevel');
 }
 for(const s of [-1,1]){
  // Recessed-looking cargo door with upper/lower guide rails and a protected latch.
  b('dark',s*1.268,1.59,-.09,.046,1.67,1.70,'bevel');
  b(n===1?'tan':'cream',s*1.292,1.59,-.09,.046,1.51,1.53,'bevel');
  b(shell,s*1.318,1.58,-.09,.019,1.20,1.33,'bevel');
  for(const z of [-.694,.514])b('iron',s*1.325,1.59,z,.033,1.42,.067,'bevel');
  for(const y of [.812,2.386])b('edge',s*1.306,y,-.09,.051,.056,1.77,'bevel');
  b('dark',s*1.328,1.535,.412,.033,.20,.205,'bevel');
  b('edge',s*1.342,1.534,.423,.030,.064,.142,'bevel');
  b('warning',s*1.268,.748,-.082,.041,.113,2.98);
  b('iron',s*1.171,.608,-.075,.239,.062,1.53,'bevel');
  for(const z of [-1.75,1.58]){
   b('iron',s*1.268,2.117,z,.074,.60,.93,'bevel');
   b('dark',s*1.312,2.117,z,.029,.531,.826,'bevel');
   b('glass',s*1.328,2.14,z,.022,.434,.737,'bevel');
   b('edge',s*1.340,2.08,z,.013,.024,.72);
   b('iron',s*1.27,1.18,z,.076,.25,.71,'bevel');
   for(let q=0;q<4;q++) b('dark',s*1.312,1.10+q*.050,z,.018,.020,.61);
  }
  for(const z of [-1.43,1.43]){
   b('dark',s*.858,.413,z,.26,.216,.96,'bevel');
   b('iron',s*.986,.448,z,.13,.107,.82,'bevel');
   for(const a of [-.34,.34]){
    b('dark',s*.889,.34,z+a,.16,.50,.50,'roller');
    b('iron',s*.955,.34,z+a,.073,.465,.465,'roller');
    b('dark',s*.996,.34,z+a,.035,.336,.336,'roller');
    b('edge',s*1.015,.34,z+a,.045,.147,.147,'roller');
   }
   for(const a of [-.136,.136])b('iron',s*1.002,.498,z+a,.082,.130,.077,'tube');
  }
 }
 for(const end of [-1,1]){
  b('iron',0,1.62,end*2.445,2.24,1.85,.074,'bevel');
  b(shell,0,1.59,end*2.485,2.07,1.69,.041,'bevel');
  b('dark',0,1.70,end*2.51,.80,1.65,.06,'bevel');
  b('iron',0,1.67,end*2.548,.64,1.46,.030,'bevel');
  b('glass',0,2.06,end*2.565,.39,.39,.018,'bevel');
  b('iron',0,.65,end*2.485,2.28,.162,.13,'bevel');
  b('dark',0,.447,end*2.509,.66,.114,.146,'bevel');
  for(const s of [-1,1]){
   b('dark',s*.809,.651,end*2.519,.29,.220,.128,'bevel');
   if(n===0&&end===-1||n===2&&end===1){
    b('iron',s*.847,1.15,end*2.515,.30,.226,.103,'bevel');
    b(end===-1?'white':'red',s*.847,1.15,end*2.575,.171,.112,.025,'bevel');
   }
  }
 }
}
