// North wall of the archives: three distinct 3 m bays, furniture behind the glazing.
export function i2MaraInteriors(b, bay) {
 const table=(cx,z,w,d)=>{
  b('edge',cx,.108,z,w,.16,d,'bevel');
  for(const x of [cx-w*.42,cx+w*.42]){
   b('iron',x,.663,z,.095,.99,d*.72,'bevel');
   b('dark',x,.158,z,.17,.08,d*.86,'bevel');
  }
  b('dark',cx,1.235,z,w,.17,d,'bevel');
  b('edge',cx,1.325,z,w*.98,.032,d*.98,'bevel');
 };
 const folder=(x,y,z,t)=>b(t,x,y,z,.225,.042,.38,'bevel');
 const led=(x,y,z,t='amber')=>b(t,x,y,z,.032,.019,.012);
 b('iron',0,2.77,-1.03,2.91,.094,.12);
 b('dark',0,2.77,-.959,2.91,.046,.025);
 for(const x of [-1.22,1.22])b('edge',x,2.77,-.94,.075,.13,.063);
 if(bay===-1){
  // Civilian transfer records: worn paper and label slots, not a row of identical props.
  b('dark',-.15,1.97,-.78,2.23,1.21,.38,'bevel');
  for(const y of [1.40,1.91,2.40]){
   b('edge',-.15,y,-.55,2.23,.047,.45);
   b('dark',-.15,y+.078,-.304,2.18,.075,.04);
  }
  const names=['cream','tan','green','paper','redbook'];
  for(let n=0;n<8;n++){
   const h=.29+(n%3)*.039,x=-1.10+n*.242;
   b(names[n%names.length],x,1.933+h/2,-.54,.18,h,.30,'bevel');
   b('offwhite',x,1.986,-.383,.10,.043,.018);
  }
  table(-.08,.12,2.24,1.12);
  for(let n=0;n<3;n++)folder(-.63,1.36+n*.043,.32,n===1?'green':'paper');
  b('dark',.59,1.437,.42,.49,.21,.36,'bevel');
  b('iron',.59,1.46,.603,.48,.045,.06,'bevel');
 }else if(bay===0){
  // Mara's desk: physical base, terminal cooling, keyboard, register, and task light.
  table(0,.14,2.68,1.20);
  b('rubber',.43,1.352,.34,.92,.020,.49,'bevel');
  b('iron',.43,1.373,-.022,.49,.052,.39,'bevel');
  b('dark',.43,1.481,-.073,.16,.179,.17,'bevel');
  b('paint',.43,1.812,-.121,.87,.61,.41,'bevel');
  b('dark',.43,1.823,.096,.76,.49,.060,'bevel');
  b('view',.43,1.849,.132,.655,.385,.026,'bevel');
  b('glass',.43,1.848,.147,.604,.337,.009);
  b('iron',.399,1.953,.153,.456,.027,.008);
  for(const [j,w] of [.37,.44,.255,.33].entries()){
   b('paint',.169+w*.5,1.897-j*.043,.154,w,.009,.009);
   b('teal',.152,1.897-j*.043,.155,.013,.008,.009);
  }
  for(let n=0;n<5;n++)b('iron',.23+n*.10,2.119,-.16,.031,.012,.22);
  led(.715,1.606,.140,'teal');
  b('iron',.43,1.380,.44,.73,.072,.287,'bevel');
  for(let n=0;n<4;n++)b('rubber',.43,1.424,.34+n*.058,.658,.014,.039,'bevel');
  b('redbook',-.70,1.373,.42,.71,.067,.435,'bevel');
  b('offwhite',-.83,1.410,.43,.270,.018,.345);
  b('paper',-.542,1.410,.43,.267,.015,.345);
  b('edge',-1.11,1.368,-.16,.31,.053,.31,'tube');
  b('iron',-1.11,1.68,-.16,.066,.58,.066,'tube');
  b('iron',-.94,1.972,-.16,.38,.064,.071,'bevel');
  b('iron',-.76,1.935,-.16,.42,.19,.31,'bevel');
  b('amber',-.76,1.838,-.16,.35,.018,.24,'bevel');
 }else{
  // Closed analog radio rack; conduits visibly terminate at the rack and ceiling.
  b('iron',-.23,1.42,-.50,1.83,2.49,.89,'bevel');
  const rackY=[.57,1.025,1.48,1.935,2.39];
  for(const [n,y] of rackY.entries()){
   b(n%2?'paint':'dark',-.23,y,-.031,1.64,.405,.075,'bevel');
   b('edge',-.89,y,.023,.13,.058,.120,'bevel');
   b('edge',.42,y,.023,.13,.058,.120,'bevel');
   if(n===0||n===4)for(let f=0;f<4;f++)b('iron',-.23,y-.105+f*.07,.014,1.03,.024,.021);
   else {
    b('glass',-.43,y+.034,.019,.57,.153,.030,'bevel');
    for(let f=0;f<3;f++)led(-.54+.108*f,y+.024,.043,n===3?'teal':'amber');
    b('dark',.158,y,.066,.28,.13,.130,'bevel');
    b('edge',.158,y+.074,.087,.044,.024,.048);
   }
  }
  for(const x of [.89,1.06,1.23]){
   b('rubber',x,1.56,-.96,.073,2.40,.075);
   b('iron',x,2.61,-.883,.11,.075,.086,'bevel');
  }
  b('iron',1.06,.394,-.92,.449,.335,.16,'bevel');
 }
 // The interview mentions a ceiling microphone. Keep its telltale confined to the booth.
 if(bay===0){
  b('dark',0,3.319,.68,.44,.101,.31,'bevel');
  b('iron',0,3.195,.68,.037,.157,.037,'tube');
  b('dark',0,3.102,.68,.18,.052,.13,'bevel');
  b('red',0,3.099,.745,.021,.015,.011);
 }
}
