// Trajectoires de poing et de pied tirées des clips libres (CC0) pour le héros procédural de Pink Wars.
//   node tools/build-hero-melee-paths.mjs            (nécessite Playwright et un navigateur Chromium)
// Le héros jouable (soldier.js) n'a pas de squelette Mixamo : bassin, colonne, jambes et bras à cinématique inverse. Les mouvements
// libres de dist/assets/humans/human-melee.glb (Quaternius UAL et KayKit, CC0) sont donc mesurés sur le squelette Rocketbox comme
// trajectoires d'extrémités (poignets et chevilles par rapport au bassin, hauteur et lacet du bassin, lacet et inclinaison de la poitrine)
// et écrits dans dist/hero-melee-data.js. Repère de sortie = celui de soldier.js : Y haut, le personnage regarde −Z, sa droite est +X.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'dist');
const MIME = {'.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.json': 'application/json'};
const server = createServer((req, res) => {
  const f = path.join(DIST, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, {'content-type': MIME[path.extname(f)] || 'application/octet-stream'}).end(fs.readFileSync(f));
}).listen(0);
const port = server.address().port;
const PAGE = `<!doctype html><meta charset=utf-8><script type=module>
import * as T from './vendor/three.webgpu.min.js';
import {loadHumanBody, humanAssetUrl} from './human-actor.js';
const GL=(await import('./vendor/s19-gltf-loader.js')).GLTFLoader;
const body=await loadHumanBody('ordre_m1'), mel=await new GL().loadAsync(humanAssetUrl('human-melee.glb'));
const model=body.scene.clone(true);const src=[],dst=[];body.scene.traverse(o=>src.push(o));model.traverse(o=>dst.push(o));const map=new Map(src.map((o,i)=>[o,dst[i]]));
dst.forEach((o,i)=>{const s=src[i];if(s.isSkinnedMesh){o.skeleton=new T.Skeleton(s.skeleton.bones.map(x=>map.get(x)),s.skeleton.boneInverses.map(m=>m.clone()));o.bind(o.skeleton,s.bindMatrix);}});
const sc=new T.Scene();sc.add(model);const mixer=new T.AnimationMixer(model);
// glTF : le personnage regarde +Z, sa droite est −X ; soldier.js : il regarde −Z, sa droite est +X (rotation de 180° autour de Y).
const P=n=>{const v=model.getObjectByName(n).getWorldPosition(new T.Vector3());return new T.Vector3(-v.x,v.y,-v.z);};
const yaw=v=>Math.atan2(-v.z,v.x);
sc.updateMatrixWorld(true);const BIND=P('Bip01_Pelvis').y;const out={};
for(const name of ['punch_cross','punch_a','kick']){
 const clip=mel.animations.find(a=>a.name===name);mixer.stopAllAction();mixer.uncacheRoot(model);mixer.clipAction(clip).play();
 const rows=[];let pel0=null;
 for(let k=0;k<=Math.round(clip.duration*30);k++){mixer.setTime(k/30);sc.updateMatrixWorld(true);
  const pel=P('Bip01_Pelvis');if(!pel0)pel0=pel.clone();
  const hip=P('Bip01_R_Thigh').sub(P('Bip01_L_Thigh')),chest=P('Bip01_R_UpperArm').sub(P('Bip01_L_UpperArm')),lean=P('Bip01_Neck').sub(pel);
  const rel=n=>{const v=P(n).sub(pel);return [v.x,v.y,v.z];};
  rows.push({hipY:pel.y-pel0.y,hipYaw:yaw(hip),chestYaw:yaw(chest),lean:Math.atan2(-lean.z,lean.y),handL:rel('Bip01_L_Hand'),handR:rel('Bip01_R_Hand'),footL:rel('Bip01_L_Foot'),footR:rel('Bip01_R_Foot')});}
 const r3=x=>Math.round(x*1000)/1000,v3=a=>a.map(r3),y0=rows[0].hipYaw,c0=rows[0].chestYaw,l0=rows[0].lean;
 out[name]={duration:r3((rows.length-1)/30),hipY:rows.map(r=>r3(r.hipY)),hipYaw:rows.map(r=>r3(r.hipYaw-y0)),chestYaw:rows.map(r=>r3(r.chestYaw-c0)),lean:rows.map(r=>r3(r.lean-l0)),
  handL:rows.map(r=>v3(r.handL)),handR:rows.map(r=>v3(r.handR)),footL:rows.map(r=>v3(r.footL)),footR:rows.map(r=>v3(r.footR))};
}
window.__out={pelvis:Math.round(BIND*1000)/1000,clips:out};
</script>`;
fs.writeFileSync(path.join(DIST, '_melee-paths.html'), PAGE);
const browser = await chromium.launch({args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage']});
try {
  const p = await browser.newPage();
  p.on('pageerror', e => console.error('page :', e.message));
  await p.goto(`http://localhost:${port}/_melee-paths.html`);
  await p.waitForFunction(() => window.__out, null, {timeout: 60000});
  const data = {author: 'Quaternius (UAL) et Kay Lousberg (KayKit), CC0 : trajectoires mesurées par tools/build-hero-melee-paths.mjs', fps: 30, ...(await p.evaluate(() => window.__out))};
  fs.writeFileSync(path.join(DIST, 'hero-melee-data.js'),
    '// Trajectoires de poing et de pied (CC0), générées par tools/build-hero-melee-paths.mjs : ne pas éditer à la main.\n' +
    'export const HERO_MELEE_PATHS = Object.freeze(' + JSON.stringify(data) + ');\n');
  console.log('écrit dist/hero-melee-data.js', Object.keys(data.clips).map(k => k + ' ' + data.clips[k].duration + ' s').join(' · '));
} finally { await browser.close(); server.close(); fs.rmSync(path.join(DIST, '_melee-paths.html'), {force: true}); }
