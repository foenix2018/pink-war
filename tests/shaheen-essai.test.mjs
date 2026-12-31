import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.core.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {rigGoeland} from '../dist/goeland.js';
import {creerShaheenArcade,SHAHEEN_START,SHAHEEN_KEYS,SHAHEEN_TIP,supportSol,gardeSol,librePieton,valleySurface,monde,local} from '../dist/shaheen-arcade.js';
import {solTerrain,solRoulant,bloque,LIMITES} from '../dist/t01-vallee-terrain.js';
const terrain={solTerrain,solRoulant,bloque,surface:(x,z)=>valleySurface(x,z,solTerrain)};
const tick=(m,sec,inp={})=>{for(let k=0;k<Math.ceil(sec*60);k++)m.avancer(1/60,inp);};
const opening=(c,k)=>{assert(c.ouvrir(k),k);tick(c,1.7);};
const boarded=()=>{
 const c=creerShaheenArcade(terrain),e=c.e;
 assert.equal(e.mode,'pied');assert(c.procheRampe());assert(librePieton(e,e.pied,terrain));
 assert(c.action(),'un seul appui : rampe, soute, poste pilote');tick(c,9);assert.equal(e.mode,'pilote');tick(c,1.8);assert(SHAHEEN_KEYS.every(k=>e.ouvrants[k]<.02),'ouvrants refermés');
 return c;
};
test('Shaheen reprend la coque originale Blender, rampe et six nouveaux ouvrants identifiables',async()=>{
 const gz=fs.readFileSync(new URL('../dist/assets/aegis-rd/shaheen-essai.glb.gz',import.meta.url));
 assert(gz.length<900000);
 const root=(await new GLTFLoader().parseAsync(Uint8Array.from(gunzipSync(gz)).buffer,'')).scene;
 const rig=rigGoeland(root),box=new T.Box3().setFromObject(root,true),size=box.getSize(new T.Vector3());
 assert(size.x>13.3&&size.x<13.7&&size.z>9&&size.z<9.3);
 for(const n of ['Porte_laterale_G','Porte_laterale_D','Porte_cabine_G','Porte_cabine_D','Trappe_AR_G','Trappe_AR_D','Pilote','Commande_G','Commande_D','Seuil_Cabine','Cabine'])assert(root.getObjectByName(n),n);
 assert.equal(root.children.filter(o=>o.name.startsWith('Assise_')).length,10);
 assert.equal(rig.rotors.length,4);const hinge=rig.ramp.position.clone();rig.open(1);assert(rig.ramp.position.distanceTo(hinge)<1e-8);
 assert(new T.Box3().setFromObject(rig.ramp,true).min.y<.03);
 let tris=0;root.traverse(o=>{if(o.isMesh)tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;});
 assert(tris<110000);console.log('Shaheen essayage',gz.length,'octets /',tris,'tris');
});
test('Vallée réelle : rampe, allée, portes cabine, siège et sortie',()=>{
 const c=boarded(),e=c.e;
 assert.equal(c.action(),true,'un seul appui pour descendre');tick(c,12);assert.equal(e.mode,'pied');assert(c.procheRampe());assert(librePieton(e,e.pied,terrain));
});
test('Vol libre : fermeture des ouvertures avant décollage, pilotes et sphères préservés, stationnaire et posé',()=>{
 const c=boarded(),e=c.e;
 assert(c.sph('gaby'));tick(c,1.1);assert.equal(e.spheres.gaby,0);assert(e.ouvrants.trappeG>.9);assert(c.sph('gaby'));tick(c,.3);
 tick(c,.5,{climb:1});assert.equal(e.phase,'sol');tick(c,3.8,{climb:1});assert.equal(e.phase,'vol');assert(e.y>e.sol+4.0);assert(SHAHEEN_KEYS.every(k=>e.ouvrants[k]<.02));
 const start={x:e.x,y:e.y,z:e.z};tick(c,1.0);const hold={x:e.x,y:e.y,z:e.z};tick(c,1);assert(Math.abs(e.y-hold.y)<.04);
 assert.equal(c.action(),false);assert.equal(c.ouvrir('rampe'),false);assert.equal(c.sph('cara'),false);
 tick(c,.5,{z:1});tick(c,.8);assert(e.z<start.z-.8);
 tick(c,.5,{z:-1});tick(c,.8);tick(c,6,{climb:-1});assert.equal(e.phase,'sol');assert(Math.abs(e.y-gardeSol(e,terrain))<.07);
 assert(c.action());tick(c,12);assert.equal(e.mode,'pied');
});
test('Bords et obstacle visible : le véhicule fictif ne traverse pas le relief de carte',()=>{
 const c=boarded(),e=c.e;tick(c,4,{climb:1});
 tick(c,18,{x:1});assert(e.x<LIMITES.x1-3.5);assert(e.y>=gardeSol(e,terrain)-.021);
 const state={...e};tick(c,2,{climb:-1});assert(e.y>=gardeSol(e,terrain)-.021||e.phase==='sol');
 assert(Number.isFinite(e.x+e.y+e.z));assert(state.x>SHAHEEN_START.x);
});

test('Posé en pente ou en dévers jusqu’à 15°, refusé au-delà, l’appareil épouse le sol',async()=>{
 const {creerShaheenArcade,PENTE_POSE}=await import('../dist/shaheen-arcade.js?v=hud-compact-1-pied-1');
 const essai=(deg,axe)=>{const k=Math.tan(deg*Math.PI/180),h=(x,z)=>(axe==='x'?x:z)*k,t={sol:h,solRoulant:h,solTerrain:h,bloque:()=>false,surface:h,matiere:()=>'grass'};
  const c=creerShaheenArcade(t,{x:0,z:0,yaw:0}),e=c.e;Object.assign(e,{mode:'pilote',phase:'vol',x:0,z:0,y:3,yaw:0,vx:0,vz:0,vy:0});
  for(let i=0;i<600&&e.phase!=='sol';i++)c.avancer(1/60,{climb:-1});return e;};
 for(const axe of ['x','z'])for(const a of [0,5,9,13]){const e=essai(a,axe);assert.equal(e.phase,'sol',a+'° '+axe+' '+e.message);const m=Math.hypot(e.pente||0,e.devers||0)*57.3;assert.ok(Math.abs(m-a)<2.5,a+'° '+axe+' → '+m);}
 assert.equal(PENTE_POSE,15);assert.notEqual(essai(22,'x').phase,'sol');
});
