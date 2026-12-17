// Fictional shot silhouettes and mechanical voices. This is presentation only:
// no velocity, fire-rate, damage, target selection or hit rules are stored here.
const tone=(wave,start,end,seconds,gain,delay=0)=>Object.freeze({wave,start,end,seconds,gain,delay});
const shot=(radius,length,color,light,voice)=>Object.freeze({
  trail:Object.freeze({radius,length,color,light}),voice
});
export const ENEMY_SIGNATURES=Object.freeze({
  sp09:shot(.016,9,0xff167e,165,tone('triangle',2120,385,.14,.15)),
  seer:shot(.013,3.8,0xff863b,90,tone('sine',1840,840,.092,.10)),
  stalker:shot(.014,1.9,0xff5135,85,tone('triangle',1470,352,.049,.10)),
  synth:shot(.013,2.85,0xf572a8,95,tone('triangle',1980,590,.080,.12)),
  scuttler:shot(.012,1.18,0xffb255,76,tone('square',2750,795,.033,.071)),
  listener:shot(.021,8.2,0xffd787,165,tone('triangle',2480,505,.122,.16)),
  bulwark:shot(.032,3.3,0xff963b,135,tone('sine',122,43,.23,.145,.013)),
  brute:shot(.037,2.45,0xff5426,140,tone('triangle',225,57,.16,.135)),
  'sentinel:r9':shot(.015,2.55,0xff7350,100,tone('square',1030,260,.058,.068)),
  'sentinel:nova':shot(.033,3.6,0xff6945,140,tone('sine',213,68,.245,.14,.012)),
  'se04:r9':shot(.020,2.8,0xff5d42,114,tone('triangle',1350,320,.055,.10)),
  'se04:nova':shot(.041,4.35,0xffbe61,165,tone('sine',99,36,.32,.15,.014)),
  probe:shot(.011,1.35,0xff7654,63,tone('sine',2280,1060,.078,.115)),
  rec04:shot(.016,3.35,0xcd7aff,100,tone('triangle',3120,740,.127,.13,.006)),
  rec02:shot(.013,2.65,0x50e1ff,83,tone('sine',1110,630,.089,.092)),
  turret:shot(.017,4.7,0xff5142,112,tone('square',790,184,.072,.062,.009)),
  bastion:shot(.032,4.8,0xffae51,141,tone('sine',126,43,.27,.15,.014)),
});
// Each special weapon keeps the same signature in every renderer. AR uses its
// own combat model and may only expose the normal discharge for the same unit.
const specialByKind=Object.freeze({
 rotor:'probe',scout:'rec04',support:'rec02',sentry:'turret',bastion:'bastion',rail:'listener'
});
export function enemySignature(form,weapon,kind){
 const key=form==='sp09'?form:specialByKind[kind]||(form==='se04'||form==='sentinel'
   ?form+':'+(weapon==='nova'?'nova':'r9'):form);
 return Object.hasOwn(ENEMY_SIGNATURES,key)?ENEMY_SIGNATURES[key]:null;
}
export const MELEE_VOICES=Object.freeze({
 seer:tone('sine',1250,525,.082,.10),
 stalker:tone('triangle',525,220,.093,.13),
 synth:tone('triangle',785,300,.102,.107),
 spectre:tone('sine',1550,735,.062,.13),
 scuttler:tone('square',2050,815,.045,.089),
 listener:tone('triangle',362,170,.128,.089),
 brute:tone('sine',134,41,.205,.152),
 bulwark:tone('triangle',184,55,.165,.135),
 sentinel:tone('triangle',294,83,.145,.137),
});
export const REC03_ALERT=tone('triangle',2720,1530,.132,.13);
