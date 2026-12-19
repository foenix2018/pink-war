/** Declarative Pink Wars prop, only interpreted inside the game's archive.
 * No general-purpose evaluation, I/O, network, or actual machine control. */
export const NOX_SOURCE=String.raw`# DIRECTOIRE // ARCHIVE TECHNIQUE LOCALE
# ASSEMBLY_SPEC // DONNÉES DE FICTION
NXR/3 NOX_01 R07 MODE=SIM_LOCAL
PART CORE.AVATAR class=AUTONOME socket=FRAME.MID
PART OPTICS.WHITE class=MONOCHROME socket=HEAD.OPT
PART ARM.L class=ARTICULE socket=FRAME.L
PART FOOT.R class=APPUI socket=LEG.R.OUT
PART FRAME.CHR class=CHASSIS socket=BASE.REF
PART ID.NOX class=IDENTITE socket=CORE.ID
PART CABLE.INTERNAL class=GAINE socket=FRAME.DUCT
PART HEAD.CASE class=CAPTEURS socket=FRAME.TOP
PART LEG.R class=ARTICULE socket=FRAME.FR
PART ARM.R class=ARTICULE socket=FRAME.R
PART FOOT.L class=APPUI socket=LEG.L.OUT
PART LEG.L class=ARTICULE socket=FRAME.FL
PART ANTENNA.PAIR class=SENSEURS socket=HEAD.PAIR
PART SHELL.BLK class=FINITION socket=FRAME.SKINS
PART LIGHT.WHITE class=NEON socket=SHELL.RIM
STEP IDENTITE requires=FINITION,OPTIQUES use=ID.NOX test=LINK_ORDRE_EQ_0
STEP FINITION requires=NOYAU,MAINS,APPUIS use=SHELL.BLK,LIGHT.WHITE test=NEON_WHITE_ONLY
STEP OPTIQUES requires=MAINS,OSSATURE use=HEAD.CASE,OPTICS.WHITE,ANTENNA.PAIR test=LEFT_RIGHT_MATCH
STEP NOYAU requires=OPTIQUES,APPUIS use=CORE.AVATAR,CABLE.INTERNAL test=OFFLINE_SELFTEST
STEP MAINS requires=APPUIS,OSSATURE use=ARM.L,ARM.R test=POSE_NEUTRAL_BOTH
STEP APPUIS requires=OSSATURE use=LEG.L,LEG.R,FOOT.L,FOOT.R test=FLOOR_CONTACT_PAIR
STEP OSSATURE requires=- use=FRAME.CHR test=AXIS_Y_UP
CHECK AXIS_Y_UP expected=FRAME_REFERENCE
CHECK FLOOR_CONTACT_PAIR expected=LEFT_RIGHT_GROUNDED
CHECK POSE_NEUTRAL_BOTH expected=LEFT_RIGHT_NEUTRAL
CHECK OFFLINE_SELFTEST expected=LOCAL_ONLY
CHECK LEFT_RIGHT_MATCH expected=MONO_WHITE
CHECK NEON_WHITE_ONLY expected=NEUTRAL_MATERIALS
CHECK LINK_ORDRE_EQ_0 expected=ZERO_OUTBOUND
SEAL stage=IDENTITE network=NONE`;

const ORDER=['OSSATURE','APPUIS','MAINS','OPTIQUES','NOYAU','FINITION','IDENTITE'];
const PARTS=new Set(['CORE.AVATAR','OPTICS.WHITE','ARM.L','FOOT.R','FRAME.CHR','ID.NOX','CABLE.INTERNAL','HEAD.CASE','LEG.R','ARM.R','FOOT.L','LEG.L','ANTENNA.PAIR','SHELL.BLK','LIGHT.WHITE']);
const CHECKS=new Set(['AXIS_Y_UP','FLOOR_CONTACT_PAIR','POSE_NEUTRAL_BOTH','OFFLINE_SELFTEST','LEFT_RIGHT_MATCH','NEON_WHITE_ONLY','LINK_ORDRE_EQ_0']);
const WORD=/^[A-Z0-9._]+$/;
const helper={
 OSSATURE:['Poser l’ossature','Châssis gris chrome en position neutre. L’axe de référence passe du bassin au sommet du crâne.','Je commence par le squelette. Tant qu’il est de travers, tout le reste suivra.','Pose d’abord le châssis sur son axe de référence. Tous les contrôles d’alignement en dépendent.'],
 APPUIS:['Vérifier les deux appuis','Assembler jambes et pieds en paires, puis vérifier le contact des deux talons au sol avant de fermer les chevilles.','Vérifie les deux talons. NOX ne doit ni pencher ni reposer sur la pointe des pieds.','Jambes gauche et droite, puis pieds. Le test doit détecter deux appuis stables dans la même pose.'],
 MAINS:['Aligner bras et mains','Placer les deux bras et leurs mains en pose neutre. Contrôler que les poignets suivent bien les avant-bras.','Je regarde les poignets en premier. Si la main flotte, on reprend l’attache avant de continuer.','Teste la rotation des deux poignets en pose neutre. Les appuis ne doivent pas changer.'],
 OPTIQUES:['Monter la tête','Poser la tête, les antennes et les deux optiques, puis vérifier qu’elles passent ensemble au blanc.','Après la tête, j’allume les deux optiques. Une seule lumière, c’est un contrôle à refaire.','Confirme que les deux optiques répondent ensemble et que les antennes sont bien appairées.'],
 NOYAU:['Relier le noyau local','Raccorder les modules par les gaines internes. Exécuter uniquement l’autotest local, panneaux encore ouverts.','On laisse les panneaux ouverts. Si un module ne répond pas, on peut encore le reprendre.','Raccorde le noyau et lance le diagnostic local avant de poser le carénage. Aucune liaison externe ne doit s’ouvrir.'],
 FINITION:['Fermer le carénage','Poser les panneaux noirs et gris chrome. Vérifier la lumière blanche avant de fermer le dernier panneau.','Noir, gris chrome, lumière blanche. Je vérifie le dernier bandeau avant de fermer.','Consigne de finition : noir et gris chrome uniquement ; émission blanche sur tous les bandeaux.'],
 IDENTITE:['Démarrer NOX hors réseau','Charger l’identité NOX avec le relais d’ORDRE isolé. Le journal de simulation doit confirmer zéro liaison sortante.','Quand il s’allume, écoute bien : la voix est la sienne. ORDRE ne reçoit rien.','Charge l’identité après l’autotest. Vérifie que le compteur de liaisons sortantes reste à zéro avant de valider le réveil.']
};
const err=(m,n)=>{throw new Error(n?`Ligne ${n} : ${m}`:m)};
const exactFields=(tokens,keys,n)=>{
 if(tokens.length!==keys.length)err('champs inattendus',n);
 return Object.fromEntries(tokens.map((t,i)=>{
  const at=t.indexOf('='),key=t.slice(0,at),v=t.slice(at+1);
  if(at<1||key!==keys[i]||!v||!/^[-A-Za-z0-9.,_]+$/.test(v))err('champ invalide '+keys[i],n);
  return [key,v];
 }));
};
const unique=(map,k,v,n)=>{if(map.has(k))err('référence dupliquée '+k,n);map.set(k,v);};
export function readNoxPlan(source=NOX_SOURCE){
 if(typeof source!=='string'||source.length>12000)err('format non pris en charge');
 const parts=new Map(),steps=new Map(),checks=new Map();
 let header=false,sealed=false;
 for(const [i,line] of source.split(/\r?\n/).entries()){
  const n=i+1,text=line.trim();if(!text||text.startsWith('#'))continue;
  const [op,name,...args]=text.split(/\s+/);
  if(sealed)err('données présentes après le sceau',n);
  if(!header){if(op!=='NXR/3'||name!=='NOX_01'||args.join(' ')!=='R07 MODE=SIM_LOCAL')err('profil d’archive inconnu',n);header=true;continue;}
  if(op==='PART'){
   if(!PARTS.has(name))err('pièce inconnue '+name,n);
   const v=exactFields(args,['class','socket'],n);
   if(!WORD.test(v.class)||!WORD.test(v.socket))err('socket inconnu',n);
   unique(parts,name,{...v,line:n},n);
  }else if(op==='STEP'){
   const k=name?.toUpperCase(),v=exactFields(args,['requires','use','test'],n);
   if(!ORDER.includes(k))err('étape inconnue '+name,n);
   const requires=v.requires==='-'?[]:v.requires.split(',').map(x=>x.toUpperCase()),use=v.use.split(',');
   if(new Set(requires).size!==requires.length||new Set(use).size!==use.length)err('dépendance dupliquée',n);
   if(requires.some(dep=>!ORDER.includes(dep))||use.some(p=>!PARTS.has(p))||!CHECKS.has(v.test))err('référence manquante',n);
   unique(steps,k,{name:k,requires,use,test:v.test,line:n},n);
  }else if(op==='CHECK'){
   if(!CHECKS.has(name))err('test inconnu',n);
   unique(checks,name,{...exactFields(args,['expected'],n),line:n},n);
  }else if(op==='SEAL'){
   if(name!=='stage=IDENTITE'||args.join(' ')!=='network=NONE')err('l’archive doit rester hors réseau',n);
   sealed=true;
  }else err('instruction non reconnue',n);
 }
 if(!header||!sealed||parts.size!==PARTS.size||steps.size!==ORDER.length||checks.size!==CHECKS.size)err('archive incomplète');
 if(new Set([...parts.values()].map(p=>p.socket)).size!==parts.size)err('deux pièces pour un même socket');
 if(checks.get('LINK_ORDRE_EQ_0')?.expected!=='ZERO_OUTBOUND')err('contrôle d’isolement absent');
 const inUse=new Set(),inTest=new Set(),done=new Set(),stack=new Set(),result=[];
 function visit(k){
  if(done.has(k))return;if(stack.has(k))err('boucle dans les dépendances');
  stack.add(k);const st=steps.get(k);for(const d of st.requires)visit(d);
  for(const p of st.use){if(inUse.has(p)||!parts.has(p))err('pièce affectée deux fois : '+p,st.line);inUse.add(p);}
  if(inTest.has(st.test))err('contrôle attribué deux fois : '+st.test,st.line);inTest.add(st.test);
  const [title,detail,gaby,carla]=helper[k];
  result.push({...st,title,detail,gaby,carla,expected:checks.get(st.test).expected});done.add(k);stack.delete(k);
 }
 visit('IDENTITE');
 if(done.size!==steps.size||inUse.size!==parts.size||result.at(-1)?.name!=='IDENTITE')err('ordre de mise en service incohérent');
 return Object.freeze({revision:'R07',parts:parts.size,steps:Object.freeze(result.map(Object.freeze)),offline:sealed});
}
export function lineForCompanion(step,hero){return hero==='lylu'?step.carla:step.gaby;}
