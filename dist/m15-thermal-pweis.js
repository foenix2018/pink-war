const RULES=Object.freeze({gate:{seconds:5,label:'Engager le dégivrage du sas',started:'DÉGIVRAGE DU SAS · RESTEZ AU SÉLECTEUR',ready:'GLACE DÉGAGÉE · DÉVERROUILLAGE DU SAS'},'lab-scan':{seconds:4,label:'Réchauffer le poste de recherche',started:'POSTE B2 · STABILISATION THERMIQUE LOCALE',ready:'POSTE B2 STABILISÉ · ANALYSE EN COURS'}});
export function createThermalProgress(enabled=true){
 let active=null,elapsed=0,last=0,progress={gate:0,'lab-scan':0};
 const near=(p,it)=>Math.abs(p.elevation-it.y)<1.2&&Math.hypot(p.x-it.x,p.z-it.z)<(it.radius+.35);
 return {reset(done){active=null;elapsed=0;last=0;for(const id of Object.keys(RULES))progress[id]=done.has(id)?1:0;},
  action(it){const rule=RULES[it?.id];return enabled&&rule&&progress[it.id]<1?{...it,kind:'pweis-thermal',label:rule.label}:it;},
  start(it,now){if(!enabled||!RULES[it.id]||progress[it.id]>=1||active)return null;active=it.id;elapsed=progress[active]*RULES[active].seconds;last=now;return RULES[active].started;},
  tick(now,p,it){if(!active)return null;if(it?.id!==active||!near(p,it)){const id=active;active=null;return {id,notice:'LIAISON THERMIQUE EN PAUSE · REVENEZ AU SÉLECTEUR'};}
   const rule=RULES[active];elapsed+=Math.max(0,now-last);last=now;progress[active]=Math.min(1,elapsed/rule.seconds);
   if(progress[active]>=1){const id=active;active=null;return {id,complete:true,notice:rule.ready};}return null;},
  get active(){return active;},hold(){return active?{name:'thermal-'+active,remaining:Math.max(0,RULES[active].seconds-elapsed),total:RULES[active].seconds}:null;},
  snapshot(){return {enabled,active,gate:progress.gate,lab:progress['lab-scan']};}};
}
