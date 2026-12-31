import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {vehicleIcon,vehicleIconPaths,vehicleDoorIcon} from '../dist/vehicle-hud-icons.js';
const src=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
test('un langage SVG cohérent, autonome, sans dépendance de police',()=>{
 assert.ok(Object.keys(vehicleIconPaths).length>=20);
 for(const id of Object.keys(vehicleIconPaths)){const s=vehicleIcon(id);assert.match(s,/viewBox="0 0 24 24"/);assert.match(s,/aria-hidden="true"/);assert.match(s,/(?:path|circle|rect)/);assert.doesNotMatch(s,/<text|href|<image/);}
 assert.notEqual(vehicleDoorIcon('latG'),vehicleDoorIcon('latD'));assert.notEqual(vehicleDoorIcon('latG'),vehicleDoorIcon('trappeG'));
});
test('les commandes tactiles des deux HUD ont des icônes et des noms accessibles',()=>{
 const t=src('t01-hud.js'),s=src('shaheen-essai-hud.js');
 for(const [text,keys] of [[t,['data-t="gaz"','data-t="frein"','data-t="feu"','data-a="poste"']],[s,['data-a="interact"','data-a="sortir"','data-a="ouvrants"','data-hold="up"','data-hold="down"','data-a="jump"','data-a="crouch"']]])for(const key of keys){
  const button=text.match(new RegExp('<button[^>]*'+key+'[^>]*>(.*?)</button>'))?.[0];assert.ok(button,key);assert.match(button,/aria-label=/);assert.match(button,/vehicleIcon/);assert.doesNotMatch(button,/<small|<em|>FREIN|>ACCÉL|>TIR|>MONTER|>DESCENDRE|>OUVRANTS/);
 }
 assert.match(s,/data-state/);assert.match(s,/motorCount/);assert.match(s,/data-motor=/);assert.match(t,/data-h="kmh"/);assert.match(s,/data-h="alt"/);
 assert.doesNotMatch(s,/<small data-motor|>OFF<\/small>/);
});
