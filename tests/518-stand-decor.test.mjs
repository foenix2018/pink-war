import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.core.min.js';
import {ShootingRangeGame,TARGET_OUTLINE,RANGE_ARMORY,RANGE_CONTROLS,RANGE_BAG,TRAINING_BARRIER} from '../dist/shooting-range.js';
import {RANGE_TERMINALS} from '../dist/range-terminal-layout.js';
import {createShootingRangeArt} from '../dist/shooting-range-art.js';
import {STAND_SOLIDES} from '../dist/stand-solides.js';
import {STAND_ZONES,STAND_JOINT,standBlenderVoulu} from '../dist/stand-decor.js';
import {readZone} from '../dist/m18-rendu.js';
import {shotIntersection} from '../dist/world-collision.js';
const D=new URL('../dist/assets/stand/',import.meta.url),VOIES=[-9.2,-4.6,0,4.6,9.2];
const zone=n=>{const b=gunzipSync(readFileSync(new URL(n+'.bin.gz',D)));return readZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));};
const tir=(a,b)=>STAND_SOLIDES.map(o=>[shotIntersection(a,b,o),o]).filter(([t])=>t!==null).sort((p,q)=>p[0]-q[0])[0]||null;

test('la halle Blender couvre les postes et le champ, sans triangle perdu',()=>{
 const lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9];let n=0;
 for(const nom of STAND_ZONES){const h=zone(nom);for(const g of h.groups){n+=g.index.length/3;const p=g.arrays.position;for(let i=0;i<p.length;i++){assert.ok(Number.isFinite(p[i]));lo[i%3]=Math.min(lo[i%3],p[i]);hi[i%3]=Math.max(hi[i%3],p[i]);}}}
 assert.ok(n>200000&&n<620000,'triangles '+n);assert.ok(lo[0]<-13&&hi[0]>13&&lo[2]<-60&&hi[2]>35.8&&hi[1]>7,'emprise '+lo+' / '+hi);
 assert.ok(STAND_JOINT<TRAINING_BARRIER.z,'le raccord des deux zones est devant la ligne de feu');
});
test('des cinq voies, debout ou accroupi, rien ne gêne le tir vers les cibles',()=>{
 for(const x of VOIES)for(const y of [1.60,1.22])for(const [z,xs] of [[7,[-5.5,0,5.5]],[-18,[-8,-3,3,8]],[-23,[-5.5,5.5]],[-42,[-5.5,0,5.5]]])for(const cx of xs)for(const cy of [.95,1.25,1.7]){
  const t=tir({x,y,z:19.85},{x:cx,y:cy,z});assert.equal(t,null,`voie ${x} hauteur ${y} vers ${cx},${cy},${z} : arrêté par ${String(JSON.stringify(t?.[1])).slice(0,160)}`);}
});
test('les tirs ne s’arrêtent que sur de la matière : jour sous la tablette, grillage des boxes',()=>{
 const devant=y=>tir({x:.2,y,z:19.9},{x:.2,y,z:10});
 assert.equal(devant(.5)?.[1].id,'range-safety-rail');assert.equal(devant(1.10)?.[1].id,'range-safety-rail');assert.equal(devant(1.0),null,'entre les sacs et la tablette');assert.equal(devant(1.35),null);
 const cote=y=>tir({x:0,y,z:20.6},{x:3.4,y,z:20.6});
 assert.ok(cote(.8),'plaque du box');assert.equal(tir({x:1.99,y:1.95,z:20.6},{x:3.4,y:1.95,z:20.6}),null,'le grillage laisse passer');
 assert.ok(tir({x:0,y:1.5,z:19.9},{x:0,y:1.5,z:-70}),'la butte arrête les balles');
 for(const dir of [[-20,3,24],[20,3,24],[0,3,40],[0,12,24]])assert.ok(tir({x:0,y:1.6,z:24},{x:dir[0],y:dir[1],z:dir[2]}),'enveloppe '+dir);
});
test('on circule du pas de tir au râtelier, à la porte, au brasero et autour du sac',()=>{
 const r=.36,libre=(x,z)=>!STAND_SOLIDES.some(o=>o.y<1.7&&o.y+o.height>.42&&Math.max(0,Math.abs(x-o.x)-o.hx)**2+Math.max(0,Math.abs(z-o.z)-o.hz)**2<r*r);
 const N=.1,X0=-13.4,Z0=19.6,nx=268,nz=164,vu=new Uint8Array(nx*nz),i0=Math.round((0-X0)/N),k0=Math.round((23.9-Z0)/N);assert.ok(libre(0,23.9));const pile=[k0*nx+i0];vu[pile[0]]=1;
 while(pile.length){const o=pile.pop(),i=o%nx,k=(o-i)/nx;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=k+b;if(u<0||v<0||u>=nx||v>=nz||vu[v*nx+u]||!libre(X0+u*N,Z0+v*N))continue;vu[v*nx+u]=1;pile.push(v*nx+u);}}
 const atteint=(x,z,d=.25)=>{for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)if(vu[k*nx+i]&&Math.hypot(X0+i*N-x,Z0+k*N-z)<=d)return true;return false;};
 for(const x of VOIES){assert.ok(atteint(x,20.4),'pas de tir '+x);assert.ok(atteint(x,33.9),'râtelier '+x);}
 for(const [x,z,n] of [[-9.7,34.6,'porte du refuge'],[-10.9,31.2,'brasero'],[RANGE_BAG.x-1.3,RANGE_BAG.z,'sac, côté ouest'],[RANGE_BAG.x+1.3,RANGE_BAG.z,'sac, côté est'],[RANGE_BAG.x,RANGE_BAG.z+1.3,'sac, côté râtelier'],[-11.9,29.6,'établi de rechargement']])assert.ok(atteint(x,z,.5),n);
});
test('les commandes du jeu répondent à travers le nouveau décor',()=>{
 const g=new ShootingRangeGame(STAND_SOLIDES.map(o=>({...o})),()=>.5);g.player.x=0;g.player.z=33.2;assert.ok(g.nearRangeArmory(),'râtelier');
 for(const t of RANGE_TERMINALS){assert.ok(STAND_SOLIDES.some(o=>o.rangeTerminal===t.id),'pupitre '+t.id);}
 for(const c of RANGE_CONTROLS)assert.ok(STAND_SOLIDES.some(o=>Math.abs(o.x-c.x)<.01&&Math.abs(o.z-c.z)<.02),'commande '+c.x);
 g.player.x=0;g.player.z=22;g.step(.05,{});assert.equal(g.collectWeapon(),true,'exercice lancé');for(let i=0;i<16;i++)g.step(.05,{});assert.ok(g.targets.length>0);
 const c=g.targets[0],o={x:0,y:1.6,z:22};g.shoot(o,{x:c.x-o.x,y:c.y-o.y,z:c.z-o.z});for(let i=0;i<8;i++)g.step(.05,{});assert.equal(g.trainingHits,1,'la cible tombe');
});
test('la cible modelée garde le contour jugé par le jeu et le mouvement d’origine',()=>{
 const o=readFileSync(new URL('cible.glb',D)),n=o.readUInt32LE(12),j=JSON.parse(o.subarray(20,20+n).toString());assert.deepEqual(j.nodes.map(q=>q.name).sort(),['charniere','mat','pied','plaque']);
 const plaque=j.meshes[j.nodes.find(q=>q.name==='plaque').mesh],p=plaque.primitives.map(q=>j.accessors[q.attributes.POSITION]),max=a=>Math.max(...p.map(q=>q.max[a])),min=a=>Math.min(...p.map(q=>q.min[a]));
 const X=TARGET_OUTLINE.map(q=>q[0]),Y=TARGET_OUTLINE.map(q=>q[1]+.94);for(const [a,b] of [[max(0),Math.max(...X)],[min(0),Math.min(...X)],[max(1),Math.max(...Y)]])assert.ok(Math.abs(a-b)<.02,a+' / '+b);
 const scene=new T.Scene(),art=createShootingRangeArt(T,scene),geo=()=>[{geometry:new T.BoxGeometry(1,1,1),material:new T.MeshStandardMaterial()}];
 assert.ok(art.vivants.every(Boolean)&&art.vivants.length>18);assert.ok(art.vivants.includes(art.lumieres.ratelier));assert.equal(art.decor,null);
 art.poserCible({plaque:geo(),charniere:geo(),mat:geo(),pied:geo()});const cible={id:3,kind:'fixed-near',born:0,speed:1,x:0,y:1.2,z:7,range:0,phase:0,radius:.6};
 art.update({time:.1,targets:[cible]});const c=art.root.getObjectByName('Cible escamotable 3'),pl=c.getObjectByName('plaque').parent;assert.ok(pl.rotation.x<-.2,'elle se relève');
 art.update({time:2,targets:[cible]});assert.ok(Math.abs(pl.rotation.x)<1e-6);assert.ok(Math.abs(pl.scale.x-.6)<1e-6);
 art.update({time:3,targets:[{...cible,hit:true,hitAt:2,impulse:.4,impacts:[{x:.1,y:.1}]}]});assert.ok(pl.rotation.x<-1.3,'elle bascule');art.update({time:4,targets:[]});assert.equal(art.targetCount,0);art.dispose();
});
test('ancien stand conservé en repli : sans WebGL ou avec ?decor=ancien',()=>{
 assert.equal(standBlenderVoulu({isWebGLRenderer:true},''),true);assert.equal(standBlenderVoulu({isWebGLRenderer:true},'?decor=ancien'),false);assert.equal(standBlenderVoulu({},''),false);assert.equal(standBlenderVoulu(null,''),false);
 assert.equal(STAND_SOLIDES.filter(o=>o.id==='range-safety-rail').length,1);assert.ok(STAND_SOLIDES.some(o=>o.x===RANGE_ARMORY.x&&Math.abs(o.z-RANGE_ARMORY.z)<.01&&Math.abs(o.height-RANGE_ARMORY.height)<.01));
 assert.ok(STAND_SOLIDES.every(o=>[o.x,o.z,o.hx,o.hz,o.y,o.height].every(Number.isFinite)&&o.hx>0&&o.hz>0&&o.height>0&&o.surface));
});
