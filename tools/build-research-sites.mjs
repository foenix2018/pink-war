// Emplacements des trouvailles de recherche : trois points par chapitre, pris sur les points de reprise (checkpoints) réels du parcours,
// là où le joueur passe et où la reprise le fait réapparaître. Sortie : dist/research-sites.js. Usage : node tools/build-research-sites.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
import { findsForLevel } from '../dist/research-finds.js';
const round = v => Math.round(v * 10) / 10;
const sites = {
  // Chapitres 1 et 2 : pas de plan de niveau, on reprend les emplacements des plans nano (nano-forge.js, SITE) décalés de 3 m.
  1: [{ x: -1, z: 59 }, { x: 3, z: 47 }, { x: -7, z: 53 }],
  2: [{ x: 23, z: 84 }, { x: 37, z: 84 }, { x: 28, z: 80 }, { x: 33, z: 79 }]
};
for (let level = 3; level <= 20; level++) {
  const nn = String(level).padStart(2, '0');
  // Chapitre 5 = Ligne 9 (ligne9-layout.js). Chapitre 7 = forêt : moteur propre (foret.js), ses points sont posés à la main dans foret.js.
  if (level === 7) continue;
  const file = level === 5 ? 'ligne9-layout.js' : `m${nn}-layout.js`;
  const m = await import(pathToFileURL(path.join(root, file)).href);
  const pts = (m.STAGES || []).map(s => {
    const c = s.checkpoint && Number.isFinite(s.checkpoint.x) ? s.checkpoint : s;
    return Number.isFinite(c?.x) && Number.isFinite(c?.z) ? { x: c.x, z: c.z, y: Number.isFinite(c.y) ? c.y : undefined } : null;
  }).filter(Boolean);
  const body = pts.slice(0, Math.max(3, pts.length - 1));
  // Un emplacement par trouvaille au minimum (3 mini) : fractions réparties sur le parcours.
  const count = Math.max(3, findsForLevel(level).length), fractions = Array.from({ length: count }, (_, i) => (i + 1) / (count + 1));
  const pick = fractions.map(f => body[Math.min(body.length - 1, Math.max(0, Math.round((body.length - 1) * f)))]);
  const used = new Set();
  const out = [];
  for (const [i, p] of pick.entries()) {
    const key = p.x + ',' + p.z;
    if (used.has(key)) continue;
    used.add(key);
    // Décalage latéral de 2,4 m, alterné, par rapport au cap vers le point suivant.
    const next = body[Math.min(body.length - 1, body.indexOf(p) + 1)] || p;
    const dx = next.x - p.x, dz = next.z - p.z, len = Math.hypot(dx, dz) || 1, side = i % 2 ? -1 : 1;
    const site = { x: round(p.x + (-dz / len) * 2.4 * side), z: round(p.z + (dx / len) * 2.4 * side) };
    if (p.y !== undefined) site.y = round(p.y);
    out.push(site);
  }
  sites[level] = out;
}
const lines = Object.entries(sites).map(([k, v]) => ` ${k}: [${v.map(s => `{x:${s.x},${s.y !== undefined ? `y:${s.y},` : ''}z:${s.z}}`).join(', ')}]`);
fs.writeFileSync(path.join(root, 'research-sites.js'),
`// Généré par tools/build-research-sites.mjs : ne pas modifier à la main.
// Trois emplacements par chapitre, à côté des points de reprise du parcours. nano-forge.js les essaie dans l'ordre (placeNanoPlan écarte
// les murs et les surplombs) et saute ceux qui ne se posent pas.
export const RESEARCH_SITES = Object.freeze({
${lines.join(',\n')}
});
`);
console.log('ok', Object.keys(sites).length, 'chapitres');
