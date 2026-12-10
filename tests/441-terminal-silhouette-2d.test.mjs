// Terminal de la planque en profil compact : la silhouette est dessinée sur un canevas 2D (aucun second contexte WebGL).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createFlatTerminalView} from '../dist/workshop-terminal-flat.js';

const strokes=[];
globalThis.Path2D??=class{constructor(){this.n=0;}moveTo(){this.n++;}lineTo(){}closePath(){}};
const fakeCanvas=()=>{
 const ctx=new Proxy({},{get:(t,k)=>k==='stroke'?p=>strokes.push(p?.n||0):k==='fill'?()=>{}:()=>{},set:()=>true});
 return{width:0,height:0,getContext:k=>k==='2d'?ctx:null};
};
const fetchImpl=async u=>{const buf=readFileSync(new URL(u));return{ok:true,arrayBuffer:async()=>buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength)};};
const make=hero=>createFlatTerminalView({T,canvas:fakeCanvas(),hero,url:s=>new URL(`../dist/assets/terminal/silhouette-${hero}-${s}.bin.gz`,import.meta.url),fetchImpl});
const suit={id:'tenue-1',model:{kind:'hero',stage:1}};

test('vue 2D : une tenue et un casque se chargent, se dessinent et exposent des repères à l’écran', async()=>{
 for(const hero of ['ghju','lylu']){
  const view=make(hero);view.resize(360,300,2);
  assert.equal(await view.show(suit),true);
  assert.equal(await view.show({id:'casque-1',model:{kind:'hero',stage:1}}),true);
  strokes.length=0;view.render();
  assert.ok(strokes.some(n=>n>1000),'des arêtes sont tracées');
  const pins=view.project();
  assert.ok(pins.length>=4,'repères de pièces projetés');
  assert.ok(pins.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
  assert.ok(pins.filter(p=>p.inside).length>=3,'des repères sont dans le cadre');
  const s=view.snapshot();assert.equal(s.flat,true);assert.ok(s.edges>10000);
  view.dispose();
 }
});

test('vue 2D : les armes restent sur le carrousel photo, le geste fait tourner la vue', async()=>{
 const view=make('ghju');view.resize(360,300,1);
 assert.equal(await view.show({id:'arme-r9',model:{kind:'weapon'}}),false);
 await view.show(suit);view.render();
 const before=view.project()[0];view.rotate(120,0);view.render();
 const after=view.project()[0];
 assert.ok(Math.hypot(before.x-after.x,before.y-after.y)>1,'la rotation déplace les repères');
 view.reset();view.dispose();
});

test('planque : le profil compact utilise la vue 2D, jamais un second contexte WebGL', ()=>{
 const src=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
 assert.match(src,/createFlatTerminalView/);
 assert.match(src,/flatView\s*=\s*stagedRefuge/);
 assert.match(src,/partsOnly\s*=\s*false/);
});
