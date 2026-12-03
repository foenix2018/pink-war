import { DOORS } from './m06-layout.js';

const actualGap=(id,top)=>{
 const d=DOORS.find(d=>d.id===id);
 return {axis:d.axis,fixed:d.fixed,centre:d.centre,width:d.width,bottom:d.height,top};
};
export const M06_THRESHOLDS=Object.freeze({
 portail:Object.freeze(actualGap('portail',14)),
 chaine:Object.freeze({axis:'z',fixed:40,centre:30,width:6,bottom:6,top:15}),
 coeur:Object.freeze(actualGap('coeur',16)),
 quai:Object.freeze(actualGap('quai',16)),
});
const make=(id,side,label,sub,w,h,approach)=>{
 const s=M06_THRESHOLDS[id],normal=s.fixed+side*.244;
 return Object.freeze({id,side,label,sub,w,h,approach:Object.freeze(approach),x:s.axis==='x'?s.centre:normal,z:s.axis==='x'?normal:s.centre,
  y:s.bottom+.66,yaw:s.axis==='x'?(side>0?0:Math.PI):side*Math.PI/2});
};
export const M06_THRESHOLD_PLATES=Object.freeze([
 make('portail',1,'FONDERIE DE VESPER-NORD','HALLE DE COULÉE',3.65,.78,[0,76]),
 make('portail',-1,'QUAI D’ARRIVÉE','ACCÈS FERROVIAIRE',2.59,.66,[0,59]),
 make('chaine',-1,'CHAÎNE LOURDE','ATELIER D’ASSEMBLAGE',2.96,.68,[32,30]),
 make('chaine',1,'HALLE DE COULÉE','RETOUR AU FOUR',2.58,.65,[47,30]),
 make('coeur',1,'ACCÈS AU CŒUR','COORDINATION N-08',2.76,.70,[10,-12]),
 make('coeur',-1,'HALLE DE COULÉE','RETOUR À LA FONDERIE',2.54,.65,[10,-28]),
 make('quai',1,'QUAI DE CHARGEMENT','SORTIE DE SERVICE',2.94,.72,[-52,-68]),
]);
