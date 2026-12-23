import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import {ShootingRangeGame,RANGE_EXIT} from '../dist/shooting-range.js';
import {STAND_SOLIDES} from '../dist/stand-solides.js';
import {readZone} from '../dist/m18-rendu.js';
const partie=()=>new ShootingRangeGame(STAND_SOLIDES.map(o=>({...o})),()=>.5);

test('devant la porte, l’action ramène au refuge ; plus loin elle disparaît',()=>{
 const g=partie();g.player.x=RANGE_EXIT.x;g.player.z=34.4;
 const i=g.getInteraction();assert.equal(i.kind,'range-exit');assert.match(i.label,/refuge/i);
 g.player.z=30;assert.notEqual(g.getInteraction()?.kind,'range-exit');
 g.player.x=0;g.player.z=33.2;assert.notEqual(g.getInteraction()?.kind,'range-exit','le râtelier garde son action');
});
test('la porte s’ouvre avant de changer de page, une seule fois',()=>{
 const g=partie();g.player.x=RANGE_EXIT.x;g.player.z=34.4;assert.equal(g.collectWeapon(),true);
 const debut=g.rangeExit;assert.ok(debut,'ouverture en cours');for(let i=0;i<30;i++)g.step(.05,{});assert.ok(g.rangeExit,'elle reste ouverte');
 const s=readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');assert.match(s,/hideoutURL\(/);assert.match(s,/followRangeExit\(\)/);assert.match(s,/entrance:'range'/);
});
test('le portillon modelé est une pièce mobile devant un sas, et il arrête les balles',()=>{
 const b=gunzipSync(readFileSync(new URL('../dist/assets/stand/poste.bin.gz',import.meta.url))),z=readZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
 let porte=0,sas=0;for(const g of z.groups){const p=g.arrays.position,nom=JSON.stringify(g.piece??g.part??g.name??'');if(/portillon/.test(nom))porte+=g.index.length/3;for(let i=2;i<p.length;i+=3)if(p[i]>36.4)sas++;}
 assert.ok(porte>60,'pièce portillon '+porte);assert.ok(sas>400,'sas modelé '+sas);
 assert.ok(STAND_SOLIDES.some(o=>Math.abs(RANGE_EXIT.x-o.x)<=o.hx&&o.z+o.hz>35.8&&o.y<=.1&&o.y+o.height>1.9),'le mur du fond et la porte restent pleins');
});
