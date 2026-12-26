// NOX-1 : état de réparation. Module pur (ni Three, ni DOM) : lu par la planque, le chapitre 6 et les tests.
//
// Histoire : NOX est retrouvé en morceaux dans les débris de la fonderie (fin du chapitre 6), ramené à l'atelier de la planque et
// branché à sa propre réserve de nano. Gold V3 : le plan des Sables muets (après N8) déverrouille toutes les étapes restantes.
// La réserve de 5 000 nano reste obligatoire ; les anciens profils qui ont atteint N18 restent valides.
export const NOX_FOUND_CHAPTER = 6;
export const NOX_FIRST_REPAIR_CHAPTER = 7;
export const NOX_FINAL_CHAPTER = 18;
export const NOX_TARGET = 5000;
export const NOX_STAGES = NOX_FINAL_CHAPTER - NOX_FIRST_REPAIR_CHAPTER + 1;   // 12
export const NOX_STEP = NOX_TARGET / NOX_STAGES;                                // 416,67 nano par étape
export const NOX_DEPOSITS = Object.freeze([500, 1000]);

// Ce qui est remonté à l'établi à chaque étape : la pièce posée, dans l'ordre.
export const NOX_STEPS = Object.freeze([
  Object.freeze({ stage: 1, part: 'head', label: 'Tête' }),
  Object.freeze({ stage: 2, part: 'torso', label: 'Torse' }),
  Object.freeze({ stage: 3, part: 'pelvis', label: 'Bassin' }),
  Object.freeze({ stage: 4, part: 'legR', label: 'Jambe droite' }),
  Object.freeze({ stage: 5, part: 'legL', label: 'Jambe gauche' }),
  Object.freeze({ stage: 6, part: 'armR', label: 'Bras droit' }),
  Object.freeze({ stage: 7, part: 'armL', label: 'Bras gauche' }),
  Object.freeze({ stage: 8, part: 'antR', label: 'Antenne droite' }),
  Object.freeze({ stage: 9, part: 'antL', label: 'Antenne gauche' }),
  Object.freeze({ stage: 10, part: null, label: 'Branchement du noyau' }),
  Object.freeze({ stage: 11, part: null, label: 'Étalonnage du visage' }),
  Object.freeze({ stage: 12, part: null, label: 'Mise en service' })
]);
export const NOX_PARTS = Object.freeze(['head', 'torso', 'pelvis', 'legR', 'legL', 'armR', 'armL', 'antR', 'antL']);

const int = (v, max = Infinity) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
export const freshNox = () => ({ found: false, reserve: 0, shown: 0, planAcquired: false });
export function normalizeNox(v) {
  if (!v || typeof v !== 'object') return freshNox();
  return { found: v.found === true, reserve: int(v.reserve, NOX_TARGET), shown: int(v.shown, NOX_STAGES), planAcquired: v.planAcquired === true };
}
// Le plan est partagé par les deux héros ; un ancien I1 terminé est accepté sans obliger à rejouer.
export function readNoxPlanAcquired(hero,storage){
 try{if(storage?.getItem('pink-war-sables-nox-plan')==='1')return true;
  const old=JSON.parse(storage?.getItem('pink-war-sables-radio-'+(hero==='lylu'?'lylu':'ghju'))||'null');
  return old?.completed===true||old?.exitReached===true;
 }catch{return false;}
}
export function noxWithPlan(profile,hero,storage){
 const nox=normalizeNox(profile?.nox);nox.planAcquired ||= readNoxPlanAcquired(hero,storage);return {...profile,nox};
}
// Combien d’étapes sont autorisées : le plan déverrouille le reste, sinon progression historique.
export function noxUnlocked(profile) {
  if(normalizeNox(profile?.nox).planAcquired)return NOX_STAGES;
  const done = profile?.completed || [];
  let n = 0;
  for (let c = NOX_FIRST_REPAIR_CHAPTER; c <= NOX_FINAL_CHAPTER; c++) if (done.includes(c)) n++;
  return n;
}
export const noxPhase = stage => stage >= NOX_STAGES ? 'done' : stage >= 9 ? 'almost' : stage >= 4 ? 'mid' : 'wreck';

export function noxStatus(profile) {
  // Retrouvé = chapitre 6 terminé. Les sauvegardes qui l'avaient fini avant l'arrivée de NOX le voient donc d'office (V. docs NOX_LABORATOIRE).
  const nox = normalizeNox(profile?.nox), found = (profile?.completed || []).includes(NOX_FOUND_CHAPTER);
  const unlocked = found ? noxUnlocked(profile) : 0;
  const funded = Math.min(NOX_STAGES, Math.floor(nox.reserve / NOX_STEP + 1e-9));
  // Étape finale : plan validé OU parcours historique N18, ET 5 000 nano.
  const stage = found ? Math.min(unlocked, funded) : 0;
  const repaired = found && stage >= NOX_STAGES && (nox.planAcquired || (profile.completed || []).includes(NOX_FINAL_CHAPTER)) && nox.reserve >= NOX_TARGET;
  let blocked = null, need = 0;
  if (found && !repaired) {
    const next = stage + 1, needMission = unlocked < next, needNano = funded < next;
    blocked = needMission && needNano ? 'both' : needMission ? 'mission' : needNano ? 'nano' : null;
    need = Math.max(0, (next >= NOX_STAGES ? NOX_TARGET : Math.ceil(next * NOX_STEP - 1e-9)) - nox.reserve);
  }
  const nextChapter = found && unlocked < NOX_STAGES ? NOX_FIRST_REPAIR_CHAPTER + unlocked : null;
  return {
    found, planAcquired:nox.planAcquired, reserve: nox.reserve, shown: Math.min(nox.shown, stage), target: NOX_TARGET, step: NOX_STEP, unlocked, funded, stage, repaired,
    phase: noxPhase(repaired ? NOX_STAGES : stage), blocked, need, nextChapter,
    fillRatio: nox.reserve / NOX_TARGET, nextStep: repaired ? null : NOX_STEPS[Math.min(stage, NOX_STAGES - 1)]
  };
}
// Marque NOX retrouvé (fin du chapitre 6). Ne touche pas à une réserve déjà commencée.
export function markNoxFound(profile) {
  const nox = normalizeNox(profile.nox); nox.found = true; profile.nox = nox; return profile;
}
// Verse des nano de la réserve du héros vers celle de NOX. Retourne le montant réellement versé.
export function planNoxDeposit(profile, balance, amount) {
  const nox = normalizeNox(profile?.nox);
  if (!nox.found && !(profile?.completed || []).includes(NOX_FOUND_CHAPTER)) return 0;
  return Math.max(0, Math.min(int(amount, NOX_TARGET), int(balance), NOX_TARGET - nox.reserve));
}
export function applyNoxDeposit(profile, amount) {
  const nox = normalizeNox(profile.nox); nox.reserve = Math.min(NOX_TARGET, nox.reserve + int(amount)); profile.nox = nox; return profile;
}
// Table dans l'atelier nano (repère du monde de la planque, après le déplacement de l'atelier) et volumes pleins.
export const NOX_TABLE = Object.freeze({
  x: 8.15, z: 10.9, w: 3.0, d: .85, top: .94,
  station: Object.freeze({ id: 'nox-table', name: 'NOX-1', action: 'Parler à NOX', x: 6.0, z: 10.6, radius: 2.6, room: 'atelier' }),
  tank: Object.freeze({ x: 10.12, z: 10.9, r: .26 })
});
export const NOX_TABLE_COLLIDERS = Object.freeze([
  { kind: 'AEGIS / table de NOX', x: NOX_TABLE.x, z: NOX_TABLE.z, hx: NOX_TABLE.w / 2, hz: NOX_TABLE.d / 2, height: 1.0, y: 0 },
  { kind: 'AEGIS / réserve nano de NOX', x: NOX_TABLE.tank.x, z: NOX_TABLE.tank.z, hx: NOX_TABLE.tank.r, hz: NOX_TABLE.tank.r, height: 1.7, y: 0 }
]);
// La table coupe la bande sud de l'atelier, seul lien entre le sas d'entrée et le couloir de l'estrade des robots : tant que NOX est
// sur son établi, la borne « Appeler les compagnons » passe donc côté entrée (la sienne d'origine est conservée pour la restituer).
export const NOX_ROBOTS_BAY = Object.freeze({ x: 6.45, z: 8.7 });
// Ajoute (ou retire) la station et les volumes de NOX dans le plan de la planque. Idempotent.
export function installNoxTable(layout, found) {
  const id = NOX_TABLE.station.id, had = layout.stations.some(s => s.id === id);
  layout.stations = layout.stations.filter(s => s.id !== id);
  layout.colliders = layout.colliders.filter(c => !/^AEGIS \/ (table de NOX|réserve nano de NOX)$/.test(c.kind));
  const robots = layout.stations.find(s => s.id === 'robots');
  if (robots) {
    if (found) { robots.noxHome ||= { x: robots.x, z: robots.z }; robots.x = NOX_ROBOTS_BAY.x; robots.z = NOX_ROBOTS_BAY.z; }
    else if (robots.noxHome) { robots.x = robots.noxHome.x; robots.z = robots.noxHome.z; delete robots.noxHome; }
  }
  if (!found) return false;
  const s = NOX_TABLE.station;
  layout.stations.push({ id, name: s.name, action: s.action, x: s.x, z: s.z, y: 0, elevation: 0, room: s.room, radius: s.radius,
    copy: 'NOX-1, ramené de la fonderie, repose sur l’établi de l’atelier, relié à sa propre réserve de nano.' });
  for (const c of NOX_TABLE_COLLIDERS) layout.colliders.push({ ...c });
  return !had;
}

// Vrai quand NOX est complètement réparé sur la sauvegarde de planque d'un des deux héros (clé de hideout-state.js). Sert à l'offrir
// dans les menus ; ne dépend d'aucun module du jeu, donc utilisable par le menu d'accueil avant tout chargement 3D.
export function noxRepairedInStorage(storage) {
  try {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!store) return false;
    return ['ghju', 'lylu'].some(hero => {
      const raw = store.getItem('pink-wars-hideout-v1-' + hero); if (!raw) return false;
      const p = JSON.parse(raw); return p?.version === 1 && noxStatus(noxWithPlan(p,hero,store)).repaired;
    });
  } catch { return false; }
}
