import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import zlib from 'node:zlib';
import * as T from '../dist/vendor/three.core.min.js';import {createCabinSlot} from '../dist/shaheen-cockpit-slot.mjs';
import {bindShaheenCockpitGrips} from '../dist/shaheen-cockpit-grips.mjs';
const at=rel=>new URL(rel,import.meta.url),e={mode:'pilote',phase:'vol',moteurs:[true,false,true,false],y:48,sol:12,vx:3,vz:4,yaw:0};
function model(){const root=new T.Group();for(const k of ['L','R'])for(const [p,s] of [['PW_STICK_',''],['PW_BOOT_','_BAS'],['PW_BOOT_','_HAUT']]){const n=new T.Group();n.name=p+k+s;root.add(n);}return root;}
function element(){return {dataset:{},style:{setProperty(k,v){this[k]=v;},removeProperty(k){delete this[k];}}};}
const renderer=()=>({autoClear:true,draws:0,depths:0,getSize(v){return v.set(852,393);},render(){this.draws++;},clearDepth(){this.depths++;}});
test('Modèle de livraison avec écrans incorporés, deux manches, deux ancrages de main et quatre étages de soufflet, sans coque ni paysage',()=>{
 const b=zlib.gunzipSync(fs.readFileSync(at('../dist/assets/aegis-rd/shaheen-t-cockpit-v3.glb.gz')));assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(8),b.length);
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());assert.equal(j.images.length,3);const names=j.nodes.map(x=>x.name);
 for(const k of ['L','R'])for(const n of ['PW_STICK_'+k,'PW_GRIP_'+k,'PW_BOOT_'+k+'_BAS','PW_BOOT_'+k+'_HAUT'])assert.equal(names.filter(s=>s===n).length,1);
 assert.ok(!names.some(n=>/Valley|Soute|Porte_laterale|Canons/.test(n)));assert.ok(j.images.every(x=>Number.isInteger(x.bufferView)));
});
test('Manches indépendants, lissage et retour exact au neutre ; entrée du jeu immuable',()=>{
 const r=model(),g=bindShaheenCockpitGrips(r),inp=Object.freeze({x:1,z:.55,turn:0,climb:0}),a=n=>r.getObjectByName('PW_STICK_'+n).quaternion,zero=new T.Quaternion();
 for(let i=0;i<30;i++)g.update(1/60,inp);assert.ok(a('L').angleTo(zero)>.22);assert.equal(a('R').angleTo(zero),0);
 for(let i=0;i<80;i++)g.update(1/60,{climb:.9,turn:-1});assert.equal(a('L').angleTo(zero),0);assert.ok(a('R').angleTo(zero)>.2);
 for(let i=0;i<80;i++)g.update(1/60,{});assert.equal(a('R').angleTo(zero),0);
 g.update(.1,{x:Infinity,climb:NaN});assert.equal(a('L').angleTo(zero),0);
});
test('HDR/hud : un seul rendu de cabine en FPS ; jamais à pied, en extérieur ou XR ; conservation du renderer et état instrument réel',async()=>{
 const node=element(),readout=element(),r=renderer();let loads=0;const cab=createCabinSlot(T,async()=>{loads++;return {root:model()};},()=>node,()=>readout);
 assert.equal(cab.draw(r,.1,{},e,'third'),false);assert.equal(cab.draw(r,.1,{},{...e,mode:'pied'},'fps'),false);assert.equal(loads,0);
 assert.equal(cab.draw(r,.1,{},e,'fps'),false);await new Promise(setImmediate);assert.equal(loads,1);
 assert.equal(cab.draw(r,.1,{z:.8},e,'fps'),true);assert.equal(node.dataset.model,'v3');assert.equal(readout.style['clip-path'],'inset(50%)');assert.equal(r.draws,1);assert.equal(r.depths,1);assert.equal(r.autoClear,true);
 assert.deepEqual(cab.diagnostic().screens,{alt:36,speed:18,cap:0,motors:5});
 assert.equal(cab.draw(r,.1,{},e,'third'),false);assert.equal(node.dataset.model,'legacy');assert.equal(readout.style['clip-path'],undefined);assert.equal(node.style.visibility,undefined);assert.equal(cab.diagnostic().angles.L,0);
 r.xr={isPresenting:true};assert.equal(cab.draw(r,.1,{},e,'fps'),false);assert.equal(r.draws,1);cab.release();assert.equal(cab.diagnostic().status,'idle');
});
test('Un chargement retardé ne réactive pas la cabine après avoir quitté le véhicule ; panne => image d’origine, pas de requêtes en boucle',async()=>{
 let resolve,loads=0;const node=element(),r=renderer();const cab=createCabinSlot(T,()=>{loads++;return new Promise(f=>{resolve=f;});},()=>node);
 cab.draw(r,.02,{},e,'fps');cab.release();resolve({root:model()});await new Promise(setImmediate);assert.equal(cab.diagnostic().status,'idle');assert.equal(r.draws,0);assert.equal(node.dataset.model,'legacy');
 const bad=createCabinSlot(T,async()=>{loads++;throw Error('asset irrecevable (test)');},()=>node);
 bad.draw(r,.02,{},e,'fps');await new Promise(setImmediate);assert.equal(bad.diagnostic().status,'unavailable');assert.equal(node.style.visibility,undefined);
 bad.draw(r,.02,{},e,'fps');assert.equal(loads,2);bad.release();
});
test('Câblage des deux mondes sans modification des contrôles ni du cycle audio',()=>{
 const play=fs.readFileSync(at('../dist/shaheen-essai-play.js'),'utf8'),host=fs.readFileSync(at('../dist/sortie-monde.js'),'utf8');
 assert.match(play,/renderer\.render\(scene,camera\);cabine3D\.draw\(renderer,dt,inp,e,view\)/);
 assert.match(play,/apresRendu\(dt\)\{return cabine3D\.draw\(renderer,dt,inp,e,view\)/);
 assert.match(host,/renderer\.render\(scene,c\);if\(j\.genre==='shaheen'\)j\.jeu\.apresRendu\?\.\(dt\)/);
 assert.equal((play.match(/flushMotorAudio\(\);/g)||[]).length,2);
});
