import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {attachM02SectorFitout,M02_SECTOR_FITOUT} from '../dist/m02bis-sector-fitout.js';
import {canOccupy} from '../dist/m02bis-world.js';
import {transitSurface} from '../dist/m02bis-transit.js';

test('six distinct sectors have batched fixed fittings and three readable continuity states',()=>{
 const refs={market:[4.9,1.82,80.487],street:[-8.793,1.343,13.889],transit:[-7.237,3.359,-60.419],tower:[-13.636,1.396,-86.515],vault:[-18.27,1.187,-85.57],dock:[43.778,1.458,-84.807]};
 for(const sector of M02_SECTOR_FITOUT){
  const area=new T.Group();
  const f=attachM02SectorFitout(T,area,sector);
  assert.equal(f.root.parent,area);
  if(sector==='tower'||sector==='vault')assert.equal(f.root.children.length,4,'les consoles statiques sont désormais dans le GLB');
  else assert.ok(f.root.children.length>=5&&f.root.children.length<=13,sector);
  const lens=f.root.children.find(o=>o.name.endsWith('état')&&o.position.toArray().every((v,i)=>Math.abs(v-refs[sector][i])<.001));
  assert.ok(lens,sector);
  assert.equal(f.phase,'idle');assert.equal(lens.material.emissive.getHex(),0x8c3d2c);
  f.setPhase('active');assert.equal(lens.material.emissive.getHex(),0xdd8a34);
  f.setPhase('open');assert.equal(lens.material.emissive.getHex(),0x4ea87f);
 }
});

test('lighting plates, backed equipment and rails keep the six main pedestrian axes free',()=>{
 const axes={
  market:[[0,1.28,95],[0,0,-1],16],
  street:[[0,1.28,58],[0,0,-1],49],
  transit:[[6.45,12.88,-18.48],[-1,0,0],12.9],
  tower:[[0,1.3,-82],[0,0,-1],5.9],
  vault:[[-15,1.28,-88],[-1,0,0],9.2],
  dock:[[15,1.28,-88],[1,0,0],28]
 };
 for(const [sector,[origin,direction,length]] of Object.entries(axes)){
  const area=new T.Group();const {root}=attachM02SectorFitout(T,area,sector);area.updateMatrixWorld(true);
  assert.equal(new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...direction),0,length).intersectObject(root,true).length,0,sector);
 }
 assert.equal(transitSurface(0,-18.4),12);
 assert.ok(canOccupy(0,79.18,true,.27,true,true,true));
 assert.ok(!canOccupy(0,79.18,true,.27,true,true,false));
});

test('every sector is prepared before the controls are given, so no exit can open onto an unloaded street',()=>{
 const code=readFileSync(new URL('../dist/m02bis-play.js',import.meta.url),'utf8');
 assert.match(code,/const jobs=decor\.travaux\.map\(z=>\(\{label:z\.nom,load:\(\)=>decor\.charger\(z\.id\),isReady:\(\)=>decor\.pret\(z\.id\)\}\)\);/);
 const etapes=['await preloadM01Route(jobs','await decor.finir()','radioReady=marketReady=streetReady=transitReady=towerReady=vaultReady=dockReady=true','await decor.prechauffer(','keys.clear();ready=true;'].map(t=>code.indexOf(t));
 assert.ok(etapes.every((v,i)=>v>0&&(!i||v>etapes[i-1])),etapes.join(' '));
 assert.match(code,/if\(stage>=9\)setMarketExit\(1\)/);
});

test('the convoy opens on a grounded staging tunnel beyond the walking limit',()=>{
 const area=new T.Group();const {root}=attachM02SectorFitout(T,area,'dock');area.updateMatrixWorld(true);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(root,true);
 for(const x of [46.19,49.94,58.4,61.1]){
  const ground=ray([x,.72,-90.04],[0,-1,0],.85)[0];
  assert.ok(ground&&Math.abs(ground.point.y)<.06,x);
  assert.ok(!canOccupy(x,-90,true,.27,true,true,true,true,true,true,true,true,true,true),x);
 }
 assert.ok(ray([46.28,2.0,-90.04],[1,0,0],17).length>0,'fond occultant');
});

test('the worn tiled look is not used on tower and vault floors',async()=>{
 const {m01bisSurfaceFamily}=await import('../dist/m01bis-materials.js');
 assert.equal(m01bisSurfaceFamily('Carrelage technique · granit de la tour'),'towerConcrete');
 assert.equal(m01bisSurfaceFamily('Carrelage technique · dalles de salle serveur'),'vaultConcrete');
 assert.equal(m01bisSurfaceFamily('Carrelage technique · faïence du dispensaire'),'tile');
});

test('the dock return closes the side slit without blocking the convoy opening',()=>{
 const area=new T.Group();const {root}=attachM02SectorFitout(T,area,'dock');area.updateMatrixWorld(true);
 const hits=(y,z)=>new T.Raycaster(new T.Vector3(45.75,y,z),new T.Vector3(1,0,0),0,1.1).intersectObject(root,true).length;
 assert.ok(hits(3.55,-85.35));assert.ok(hits(6.52,-90.04));
 assert.equal(hits(1.50,-90.04),0);
});
