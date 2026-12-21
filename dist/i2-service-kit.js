// Service exit, north face of the existing X control. All pieces stay behind the walkable boundary.
export function i2ServiceFrame(b) {
 b('block',0,5.47,0,3,5.06,3);
 b('dark',0,1.44,-1.31,2.99,2.89,.34,'bevel');
 b('deck',0,.015,.25,2.95,.065,2.43,'bevel');
 b('iron',0,2.60,.79,2.94,.37,1.15,'bevel');
 b('dark',0,2.753,1.25,2.49,.192,.44,'bevel');
 b('edge',0,2.768,1.483,2.18,.064,.021);
 b('amber',0,2.708,1.38,1.84,.026,.076);
 for(const side of [-1,1]){
  const x=side*1.225;
  b('block',x,1.29,-.38,.54,2.55,1.72,'bevel');
  b('iron',x,1.35,1.16,.54,2.60,.57,'bevel');
  b('dark',x,1.37,1.475,.46,1.86,.037,'bevel');
  b('iron',side*.974,1.22,1.392,.10,2.34,.154,'bevel');
  b('warning',x,.423,1.498,.30,.445,.024,'bevel');
  b('dark',x,2.391,1.46,.30,.17,.073,'bevel');
  b('amber',x,2.393,1.502,.164,.043,.02);
  for(let n=0;n<3;n++)b('iron',x,1.88+n*.107,1.50,.29,.043,.034);
  for(const z of [-.747,-.19,.44])b('iron',side*.959,1.18,z,.12,2.32,.109,'bevel');
 }
 // Recessed lock grille. It remains at the end of the vista, behind the two sliding shutters.
 for(let n=0;n<9;n++)b('iron',-.79+n*.197,1.217,-1.118,.053,2.34,.043,'bevel');
 for(const y of [.37,1.16,2.21])b('dark',0,y,-1.075,1.81,.074,.071,'bevel');
 b('amber',0,2.319,-1.057,.81,.031,.027);
 for(let n=0;n<7;n++)b('edge',0,.057,-.93+n*.335,1.80,.028,.049);
}
export function i2ServiceShutter(b,side){
 b('paint',0,1.246,0,.81,2.39,.141,'bevel');
 b('iron',0,1.246,.077,.71,2.29,.016,'bevel');
 b('dark',0,1.429,.088,.64,1.61,.021,'bevel');
 for(const y of [.255,2.19])b('edge',0,y,.094,.72,.095,.032,'bevel');
 b('edge',side*.357,1.384,.104,.041,1.81,.035,'bevel');
 b('warning',0,.333,.105,.62,.142,.024,'bevel');
 b('iron',-side*.25,1.28,.115,.096,.316,.044,'bevel');
}
export function i2ServiceFeed(b,grid,i,j){
 // Straight bonded trunk above the north aisle, with wall brackets, never below 3.4 m.
 if(j!==1||i<2||i>12)return;
 for(const d of [-.070,.070])b('dark',0,3.54+d,-1.41,3,.076,.083);
 for(const x of [-1.12,1.12]){
  b('iron',x,3.54,-1.40,.105,.27,.12,'bevel');
  b('iron',x,3.39,-1.41,.10,.045,.112);
 }
 if(i%3===0){
  b('iron',0,3.61,-1.396,.56,.27,.167,'bevel');
  b('dark',0,3.61,-1.302,.44,.177,.034,'bevel');
  b('teal',.121,3.608,-1.277,.082,.021,.021);
 }
}
export function i2ServiceProgress(progress,unlocked,dt){
 return !unlocked?0:Math.min(1,progress+Math.min(.1,Math.max(0,dt))*1.26);
}
