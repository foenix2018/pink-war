const PROGRAM=Object.freeze({
 's16-medical-0':{upper:'medicalGlaze',lower:'medicalAmber',rail:'steel',kind:'triage'},
 's16-medical-1':{upper:'medicalIce',lower:'medicalSlate',rail:'steel',kind:'observation'},
 's16-medical-2':{upper:'archiveAlcove',lower:'medicalSlate',rail:'archiveSage',kind:'materiel'},
 's16-memory-0':{upper:'memoryStone',lower:'dark',rail:'steel',kind:'conservation-memoires'},
 's16-memory-1':{upper:'memoryFibre',lower:'walnut',rail:'copper',kind:'ecoute-memoires'},
 's16-maintenance-0':{upper:'maintenanceEnamel',lower:'maintenanceNavy',rail:'steel',kind:'diagnostic'},
 's16-maintenance-1':{upper:'maintenanceEnamel',lower:'archiveSage',rail:'copper',kind:'instrumentation'},
 's16-maintenance-2':{upper:'memoryStone',lower:'maintenanceNavy',rail:'steel',kind:'atelier'},
 's16-security-0':{upper:'securityEnamel',lower:'securitySlate',rail:'steel',kind:'controle-sas'},
 's16-security-1':{upper:'maintenanceEnamel',lower:'archiveSage',rail:'steel',kind:'poste-technique'},
 's16-arena-0':{upper:'memoryStone',lower:'securitySlate',rail:'steel',kind:'refuge-passage'},
 's16-tunnel-0':{upper:'securityEnamel',lower:'securitySlate',rail:'steel',kind:'transmissions-secours'},
 's16-tunnel-1':{upper:'medicalGlaze',lower:'medicalAmber',rail:'steel',kind:'repli'},
 's16-tunnel-2':{upper:'memoryStone',lower:'archiveSage',rail:'steel',kind:'ventilation'},
 's16-evac-0':{upper:'archiveAlcove',lower:'securitySlate',rail:'steel',kind:'evacuation'},
 's16-access-0':{upper:'gatePaint',lower:'dark',rail:'steel',kind:'sas'},
 's16-archives-0':{upper:'archiveAlcove',lower:'dark',rail:'steel',kind:'conservation'},
 's16-archives-1':{upper:'archiveAcoustic',lower:'walnut',rail:'copper',kind:'consultation'},
 's16-archives-2':{upper:'archiveAlcove',lower:'archiveSage',rail:'steel',kind:'transferts'},
});
export const M16_FAMILY_MODELS=Object.freeze(Object.fromEntries([
 ['medical-0','triage-pupitre',-Math.PI/2],['medical-1','observation-brancard',-Math.PI/2],['medical-2','assistance-chariot',-Math.PI/2],
 ['memory-0','coffre-memoires',Math.PI/2],['memory-1','index-memoires',-Math.PI/2],
 ['maintenance-0','diagnostic-banc',-Math.PI/2],['maintenance-1','instrumentation-banc',Math.PI],['maintenance-2','atelier-etau',-Math.PI/2],
 ['security-0','sas-supervision',0],['security-1','sas-relais-service',0],
 ['arena-0','abri-passage',0],['tunnel-0','radio-secours',Math.PI/2],['tunnel-1','repli-premiers-soins',-Math.PI/2],['tunnel-2','controle-air',Math.PI/2],
 ['evac-0','soute-aegis',Math.PI/2],
 ['access-0','controle-sas',Math.PI/2],['archives-0','conservation-bobines',0],
 ['archives-1','consultation-famille',Math.PI],['archives-2','registre-transferts',Math.PI],
].map(([key,name,yaw])=>['s16-'+key+'-furn',{asset:new URL('./assets/m16/'+name+'.pwm.gz?v=101-blender',import.meta.url),yaw}])));

// Fit panels only on faces with a real wall. Door segments and glazing are deliberately excluded.
export function planFamilyFinishes(space){
 const byId=new Map(space.walls.map(p=>[p.id,p]));
 return [...space.rooms,...space.shelters].filter(p=>PROGRAM[p.id]).map(r=>({
  ...r,...PROGRAM[r.id],
  faces:['back','side-a','side-b'].map(k=>{
   const wall=byId.get(r.id+'-'+k),axis=wall.w>wall.d?'x':'z';
   const n=Math.sign(axis==='x'?r.z-wall.z:r.x-wall.x);
   const length=(axis==='x'?wall.w:wall.d)-.34,depth=(axis==='x'?wall.d:wall.w)/2;
   return {id:wall.id,axis,n,length,wall,
    x:wall.x+(axis==='z'?n*(depth+.018):0),z:wall.z+(axis==='x'?n*(depth+.018):0)};
  }),
 }));
}
export function attachFamilyFinishes(space,{box,beam,light,compact=false}){
 const rooms=planFamilyFinishes(space);
 for(const r of rooms){
  const medical=r.room==='medical';
  for(const f of r.faces){
   const emit=(u,y,w,h,m,depth=.032,layer=0)=>box(
    f.x+(f.axis==='x'?u:f.n*layer),r.y+y,f.z+(f.axis==='z'?u:f.n*layer),
    f.axis==='x'?w:depth,h,f.axis==='x'?depth:w,m);
   const cap=f.wall.h-.17;
   emit(0,.067,f.length,.129,r.rail);
   emit(0,.62,f.length,1.0,r.lower);
   emit(0,1.143,f.length,.049,r.rail,.048,.009);
   const count=compact?3:5;
   for(let i=0;i<count;i++){
    const step=f.length/count,u=step*(i-(count-1)/2);
    emit(u,(cap+1.173)/2,step-.018,cap-1.173,r.upper);
    if(!compact||i%2===0)for(const y of [1.32,cap-.12])emit(u-step/2+.065,y,.038,.038,r.rail,.018,.021);
   }
   if(!f.id.endsWith('-back')){
    // The stowed dividing curtain belongs to a physical overhead track;
    // it stays at the side wall and never bisects the walkable bay.
    if(r.kind==='observation'&&f.id.endsWith('side-a')){
     emit(-f.length*.245,3.98,f.length*.39,.057,'steel',.16,.038);
     for(let i=0;i<8;i++){
      const u=-f.length*.39+i*.060,offset=i%2?.088:.058;
      emit(u,2.40,.065,2.98,i%2?'medicalIce':'medicalSlate',.048,offset);
      emit(u,3.932,.030,.076,'steel',.042,offset);
     }
    }
    continue;
   }
   emit(0,cap-.06,f.length-.18,.094,r.lower,.046,.017);
   if(r.kind==='conservation'){
    for(const u of [-1.53,1.53]){
     emit(u,2.50,.513,.845,'dark',.075,.045);
     for(let i=0;i<8;i++)emit(u,2.222+i*.074,.365,.029,'steel',.017,.087);
     emit(u,2.858,.163,.043,u<0?'blue':'warm',.022,.088);
    }
   }else if(r.kind==='consultation'){
    emit(0,2.17,2.79,1.28,'walnut',.063,.039);
    for(const u of [-.90,-.45,0,.45,.9]){
     emit(u,2.17,.392,1.15,'fabric',.046,.077);
    }
   }else if(r.kind==='transferts'){
    emit(0,2.38,1.83,.73,'walnut',.059,.024);
    emit(0,2.38,1.70,.615,'linen',.037,.064);
    for(const u of [-.59,0,.59]){
     emit(u,2.58,.44,.066,'archiveSage',.012,.086);
     for(const y of [2.41,2.29,2.17])emit(u,y,.44,.012,'archiveSage',.012,.086);
    }
   }else if(r.kind==='conservation-memoires'){
    for(const u of [-.79,.79]){
     emit(u,2.38,.659,.58,'dark',.069,.048);
     emit(u,2.45,.484,.293,'archiveSage',.025,.092);
     for(const v of [2.364,2.442,2.516])emit(u,v,.419,.015,'steel',.014,.111);
     emit(u,2.181,.175,.038,'medicalIce',.02,.108);
    }
   }else if(r.kind==='ecoute-memoires'){
    emit(0,2.19,3.54,1.08,'walnut',.067,.038);
    for(const u of [-1.4,-.92,-.46,0,.46,.92,1.4])emit(u,2.19,.407,.918,'fabric',.028,.084);
   }else if(['tunnel','arena','evac'].includes(r.room)){
    const kind=r.kind;
    if(kind==='ventilation'){
     emit(0,2.52,3.54,.632,'dark',.121,.056);
     for(const u of [-1.12,0,1.12]){
      emit(u,2.52,.88,.492,'steel',.030,.124);
      for(let j=0;j<6;j++)emit(u,2.322+j*.079,.748,.026,'dark',.021,.151);
     }
     emit(0,1.78,1.49,.353,'archiveSage',.085,.06);
     for(const u of [-.40,.0,.40])emit(u,1.79,.139,.058,'warm',.025,.123);
    }else if(kind==='transmissions-secours'){
     emit(0,2.106,2.59,.733,'securitySlate',.081,.058);
     for(const u of [-.774,0,.774]){
      emit(u,2.144,.651,.451,'polymer',.036,.11);
      emit(u,2.181,.374,.043,'blue',.018,.133);
      emit(u,2.050,.405,.029,'steel',.021,.139);
     }
     emit(0,2.64,4.14,.097,'steel',.082,.031);
     for(const u of [-.74,0,.74])emit(u,2.48,.038,.251,'copper',.028,.047);
    }else if(kind==='repli'){
     for(const u of [-.58,.58]){
      emit(u,2.055,.946,.729,'medicalIce',.092,.043);
      emit(u,2.048,.807,.61,'medicalGlaze',.037,.101);
      emit(u+.265,2.016,.036,.152,'steel',.031,.126);
     }
     emit(-.58,2.060,.073,.245,'redPaint',.016,.132);
     emit(-.58,2.060,.222,.074,'redPaint',.013,.145);
    }else{
     emit(0,1.96,2.92,.687,'steel',.074,.042);
     for(const u of [-.87,0,.87]){
      emit(u,1.968,.781,.549,kind==='evacuation'?'archiveSage':'securitySlate',.033,.091);
      emit(u,1.94,.361,.056,'paperFixture',.017,.116);
     }
    }
   }else if(r.room==='security'){
    const control=r.kind==='controle-sas';
    emit(0,2.52,3.94,.125,'steel',.094,.038);
    if(control){
     emit(0,1.98,2.84,.85,'securitySlate',.082,.055);
     emit(0,1.98,2.66,.711,'polymer',.032,.104);
     // A passive synoptic, not a second door control.
     emit(0,1.965,2.27,.039,'medicalIce',.014,.133);
     for(const u of [-.90,-.45,0,.45,.90]){
      emit(u,2.062,.031,.173,'medicalIce',.012,.133);
      emit(u,2.141,.135,.086,u===0?'warm':'blue',.012,.141);
      emit(u,1.825,.091,.029,'steel',.015,.134);
     }
    }else{
     for(let i=0;i<3;i++){
      const u=(i-1)*.86;
      emit(u,1.961,.743,.886,'dark',.091,.045);
      emit(u,2.066,.654,.593,i===1?'archiveSage':'maintenanceEnamel',.038,.105);
      for(const v of [1.874,2.072,2.27])emit(u,v,.456,.028,'steel',.024,.131);
      emit(u,1.668,.144,.069,'polymer',.027,.124);
      emit(u,2.465,.056,.139,'copper',.047,.063);
     }
    }
   }else if(r.room==='maintenance'){
    const face=r.kind==='atelier'?'dark':'maintenanceNavy',width=Math.min(f.length-.42,3.8);
    emit(0,1.96,width,1.105,face,.064,.043);
    if(r.kind==='atelier'){
     for(let i=0;i<11;i++)for(const v of [1.71,1.91,2.11,2.31])
      emit((i-5)*.291,v,.032,.029,'steel',.013,.079);
     for(const u of [-.84,-.35,.35,.84]){
      emit(u,2.088,.04,.45,'steel',.038,.103);
      emit(u,2.313,.113,.063,'steel',.027,.104);
     }
    }else{
     for(let i=0;i<3;i++){
      const u=(i-1)*width*.317;
      emit(u,2.02,width*.27,.657,'steel',.042,.079);
      emit(u,2.17,width*.16,.152,'polymer',.022,.107);
      for(const d of [-.13,0,.13])emit(u+d,2.19,.041,.046,i===1?'warm':'blue',.012,.122);
      emit(u,1.89,width*.17,.037,'dark',.023,.107);
     }
    }
    emit(0,2.70,f.length-.54,.123,'steel',.061,.034);
    for(const u of [-1.34,0,1.34]){
     emit(u,2.79,.084,.257,'dark',.082,.054);
     emit(u,2.80,.039,.266,'copper',.028,.105);
    }
   }else if(medical){
    emit(0,1.58,f.length-.58,.19,'steel',.076,.034);
    for(const u of [-1.22,0,1.22]){
     emit(u,1.58,.22,.115,'white',.032,.084);
     for(const k of [-1,1])emit(u+k*.052,1.577,.028,.052,'polymer',.022,.106);
    }
    if(r.kind==='triage'){
     emit(-.69,2.12,.52,.62,'medicalSlate',.115,.067);
     for(const u of [-.853,-.69,-.527]){
      emit(u,2.04,.051,.23,'dark',.049,.142);
      emit(u,2.17,.102,.056,'steel',.025,.148);
     }
     emit(.69,2.12,.713,.47,'steel',.057,.054);
     emit(.69,2.12,.624,.379,'medicalGlaze',.02,.089);
     for(let i=0;i<4;i++)emit(.63,2.24-i*.072,.30,.012,'medicalSlate',.009,.105);
    }else if(r.kind==='observation'){
     emit(0,2.31,1.42,.71,'steel',.088,.053);
     emit(0,2.31,1.27,.55,'polymer',.035,.112);
     for(let i=0;i<12;i++){
      const h=[.04,.07,.07,.19,.09,.04,.05,.05,.165,.075,.045,.045][i];
      emit(-.48+i*.082,2.22+h/2,.055,h,'blue',.020,.139);
     }
     // Short junction duct down to the headwall rail.
     emit(.52,1.85,.049,.52,'steel',.051,.058);
    }else{
     emit(0,2.36,1.82,.81,'steel',.060,.047);
     for(const u of [-.58,0,.58]){
      emit(u,2.36,.51,.725,'medicalGlaze',.040,.085);
      emit(u,2.24,.148,.030,'dark',.029,.109);
     }
    }
   }else{
    emit(.70,2.05,.704,.85,'dark',.083,.055);
    for(const u of [.47,.69,.91])emit(u,2.32,.132,.066,u===.69?'warm':'blue',.018,.106);
    for(const u of [.49,.69,.89])emit(u,1.94,.09,.143,'steel',.019,.103);
    const x=f.x+.11,z=f.z+.7;
    beam([x,r.y+2.49,z],[x,r.y+3.26,z],.042,'steel','cyl');
   }
  }
  // Light hangs from the actual ceiling, not the higher main-hall structure.
  const ceiling=r.faces[0].wall.h;
  for(const dx of [-.68,.68])box(r.x+dx,r.y+ceiling-.064,r.z,.12,.128,.16,'steel');
  box(r.x,r.y+ceiling-.156,r.z,1.91,.083,.253,'dark');
  box(r.x,r.y+ceiling-.212,r.z,1.746,.038,.167,(medical||r.room==='maintenance')?'white':r.kind.startsWith('conservation')?'blue':'warm');
  light(r.x,r.y+ceiling-.54,r.z,(medical||r.room==='maintenance')?0xe6f4ff:r.kind.startsWith('conservation')?0xc6e8ff:0xffe4c3,17,7.3);
 }
 return {rooms:rooms.map(p=>p.kind),faces:rooms.flatMap(p=>p.faces).length};
}
