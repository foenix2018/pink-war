// Display-only modules for the postal center. Coordinate units are meters.
// The lower branch is constrained by the existing 1.12-m crawl clearance.
export function i2Conveyor(put,variant,seed=0){
 const low=variant==='overhead',compact=variant==='scanner-lite';
 const b=(...part)=>put(...part);
 const bed=low?1.27:1.04,foot=low?1.22:.045;
 b('dark',0,bed,0,2.60,.19,2.92,'bevel');
 if(!low){
  for(const x of [-1.12,1.12])for(const z of [-1.11,1.11]){
   b('iron',x,foot,z,.37,.075,.36,'bevel');
   b('paint',x,.49,z,.18,.82,.20,'bevel');
   b('iron',x,.92,z,.27,.12,.27,'bevel');
   if(!compact)for(const f of [-1,1])b('edge',x+f*.115,foot+.048,z,.058,.027,.058,'tube');
  }
  for(const z of [-1.08,1.08])b('dark',0,.38,z,2.19,.12,.23,'bevel');
  b('dark',0,.64,-.33,1.86,.39,1.07,'bevel');
  b('paint',0,.64,.20,1.63,.32,.11,'bevel');
  if(!compact)for(let n=0;n<8;n++)b('iron',-.64+n*.177,.63,.26,.067,.18,.018,'bevel');
 }
 // Eleven rollers have visible, flanged bearings on both sides.
 for(let n=0;n<11;n++){
  const z=-1.33+n*.266;
  b(n%5?'rubber':'edge',0,bed+.17,z,2.37,.147,.147,'roller');
  if(!compact)for(const x of [-1.235,1.235])b('edge',x,bed+.17,z,.105,.106,.106,'roller');
 }
 for(const s of [-1,1]){
  const x=s*1.35;
  b('iron',x,bed+.018,0,.24,.247,2.97,'bevel');
  b('paint',x,bed+.18,0,.13,.115,2.96,'bevel');
  b('dark',s*1.421,bed+.032,0,.081,.090,2.70,'bevel');
  for(const z of compact?[-1.10,1.10]:[-1.14,-.38,.38,1.14]){
   if(!compact)b('edge',s*1.407,bed-.039,z,.092,.17,.10,'bevel');
   b('warning',s*1.453,bed+.099,z,.028,.093,.23);
  }
  // Protected cable trunk, open enough to read as three separate feeds.
  for(let n=0;n<(compact?1:3);n++)b(n===1?'rust':'rubber',x+s*(.05+n*.030),bed+.298,0,.018,.021,2.91,'bevel');
  if(!compact)for(const z of [-.90,0,.90])b('edge',x+s*.083,bed+.300,z,.112,.026,.067);
 }
 if(low){
  // Ceiling anchors follow the machine's load path, never crossing the walkable floor.
  for(const x of [-1.32,1.32])for(const z of [-1.05,1.05]){
   b('iron',x,2.48,z,.104,2.06,.107,'tube');
   b('dark',x,3.535,z,.27,.105,.24,'bevel');
   b('edge',x,1.524,z,.19,.075,.20,'bevel');
  }
  b('teal',0,1.185,0,.66,.027,.076,'bevel');
  b('glass',0,1.224,0,.71,.043,.115,'bevel');
 }else{
  const archZ=-.64;
  for(const s of [-1,1]){
   b('iron',s*1.24,1.55,archZ,.16,.77,.23,'bevel');
   b('paint',s*1.26,1.83,archZ,.19,.39,.33,'bevel');
   if(!compact)b('amber',s*1.26,1.89,archZ+.178,.077,.055,.018,'bevel');
  }
  b('paint',0,1.986,archZ,2.68,.22,.40,'bevel');
  b('glass',0,1.861,archZ,2.45,.048,.125,'bevel');
  if(compact)b('teal',0,1.834,archZ,2.27,.018,.068,'bevel');
  else for(let n=0;n<10;n++)b('teal',-1.071+n*.238,1.834,archZ,.151,.018,.068,'bevel');
  const x=seed%2===0?-.51:.49,z=.64;
  b('paper',x,1.41,z,.66,.38,.55,'bevel');
  b('cream',x,1.611,z,.25,.016,.18,'bevel');
  if(!compact)b('tan',x+.033,1.612,z+.18,.042,.019,.19,'bevel');
  if(!compact)for(let n=0;n<6;n++)b('dark',x-.09+n*.030,1.622,z-.018,.012,.007,.063);
  b('rust',-x,1.361,.16,.43,.27,.43,'bevel');
 }
}
