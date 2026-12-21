// Motor wall in sector 03, facing the aisle to the south. The bay is already a solid cell.
export const I2_MOTOR_BAYS=Object.freeze({'13,6':'aux','9,4':'return','11,6':'return'});
export function i2MotorBay(b,variant){
 const aux=variant==='aux',colors=aux?['paint','iron','edge']:['dark','iron','edge'];
 const [body,steel,edge]=colors;
 b('block',0,1.77,-.80,3,3.54,1.37);
 b('dark',0,3.27,.49,2.99,.53,1.98,'bevel');
 b('iron',0,2.935,1.392,2.92,.17,.16,'bevel');
 b('deck',0,.125,.296,2.96,.24,2.38,'bevel');
 for(const s of [-1,1]){
  b('iron',s*1.392,1.53,1.24,.177,2.65,.43,'bevel');
  b('iron',s*1.375,.396,.095,.198,.39,2.46,'bevel');
  b('edge',s*1.366,2.75,1.415,.093,.132,.095,'bevel');
 }
 b('iron',-.20,.315,.50,2.02,.16,1.44,'bevel');
 for(const x of [-.90,.32]){
  b('dark',x,.438,.53,.26,.171,1.23,'bevel');
  for(const z of [.06,1.05])b('edge',x,.535,z,.094,.047,.094,'tube');
 }
 const axis=.946,z=.595;
 // Bell housing, circumferential cooling fins and coupling on a single axis.
 b(body,-.45,axis,z,.98,.79,.78,'roller');
 b(steel,-1.035,axis,z,.195,.84,.83,'roller');
 b('dark',-1.144,axis,z,.061,.686,.68,'roller');
 for(const x of [-.87,-.71,-.55,-.39,-.23,-.07])b(body,x,axis,z,.045,.926,.924,'roller');
 b('iron',.094,axis,z,.14,.845,.839,'roller');
 b('edge',.193,axis,z,.064,.713,.71,'roller');
 b('dark',.282,axis,z,.164,.215,.215,'roller');
 b('warning',.453,axis,z,.257,.577,.577,'roller');
 b('dark',.641,axis,z,.175,.25,.25,'roller');
 b(body,.945,axis,z,.566,.775,.697,'bevel');
 b('iron',.95,.42,.595,.50,.29,.63,'bevel');
  b('edge',.95,.542,.595,.39,.093,.52,'bevel');
 b('iron',.949,axis,1.003,.472,.584,.119,'bevel');
 b('dark',.945,axis,1.073,.414,.503,.033,'bevel');
 for(let n=0;n<5;n++)b('iron',.945,.768+n*.088,1.105,.368,.028,.031,'bevel');
 b('iron',-.496,1.433,.596,.448,.195,.476,'bevel');
 b('dark',-.496,1.529,.596,.411,.059,.451,'bevel');
 // Supply bends, glands, strap brackets, two parallel cooling lines tied to the rear riser.
 b('dark',-.51,1.672,.53,.091,.240,.097);
 b('edge',-.51,1.620,.53,.117,.052,.118,'tube');
 b('rubber',-.51,1.764,.206,.098,.096,.703);
 b('dark',-.51,2.253,-.104,.097,1.072,.097);
 b('iron',-.51,2.41,-.09,.168,.085,.149,'bevel');
 for(const [x,y] of [[.701,1.79],[.949,2.09]]){
  b('iron',x,y,.429,.113,.113,1.019,'bevel');
  b('iron',x,(y+2.86)*.5,-.05,.113,2.86-y+.058,.113,'bevel');
  b(edge,x,y,.862,.167,.168,.068,'bevel');
  b('iron',x,(y+1.29)*.5,.861,.101,y-1.29,.103,'bevel');
  b('edge',x,1.326,.861,.147,.072,.143,'tube');
  b('edge',x,y+.26,-.052,.171,.063,.151,'bevel');
 }
 if(aux){
  b('iron',-.94,2.218,.79,.578,.685,.277,'bevel');
  b('dark',-.94,2.218,.952,.507,.605,.083,'bevel');
  b('rubber',-1.14,1.751,.726,.078,.57,.073);
  b('rubber',-.825,1.494,.726,.675,.067,.067);
  b('iron',-1.14,1.845,.726,.114,.069,.112,'tube');
  b('view',-.94,2.323,1.004,.331,.16,.025,'bevel');
  for(const x of [-1.075,-.94,-.805])b('edge',x,2.12,1.013,.051,.056,.045,'bevel');
 }
}
export function i2AuxIndicator(command,blackout){
 return blackout?'dark':command?.used?'window':'amber';
}
