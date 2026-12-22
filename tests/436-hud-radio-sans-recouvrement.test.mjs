import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const lire=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const css=lire('hologram-comms.css'),RADIO="body:has(.pw-comms[data-expanded='false']:not([hidden]))";

test('quand la radio parle, le message bref se place à sa droite',()=>{
 const pc=css.match(/@media \(pointer:fine\) and \(min-width:900px\) and \(max-width:(\d+)px\)\{[^{]*#notice\{left:calc\(50vw \+ (\d+)px\);max-width:min\((\d+)px,calc\(100vw - (\d+)px\)\)/);
 assert.ok(pc,'règle ordinateur présente');const [,fin,dx,max,marge]=pc.map(Number);
 // panneau radio : de 16 à 356 px (hologram-comms.css), message centré en 50 vw + dx
 for(let w=900;w<=fin;w+=20){const l=Math.min(max,w-marge),g=w/2+dx-l/2;assert.ok(g>=356,`${w} px : message à ${g}`);assert.ok(w/2+dx+l/2<=w,`${w} px : message dans l’écran`);}
 assert.ok((fin+1)/2-200>=356,'au-delà, le message centré ne touche plus le panneau');
 const tel=css.slice(css.indexOf('@media(orientation:landscape) and (max-height:510px){'+RADIO));
 assert.ok(tel.startsWith('@media')&&/--radio:.*300px,42vw/.test(tel)&&/left:calc\(\(var\(--radio\) \+ 100vw - var\(--droite\)\) \/ 2\)/.test(tel),'règle téléphone en paysage');
});

test('en paysage, le bouton de la sphère descend sous le panneau radio',()=>{
 const r=css.match(/\.pw-hud \.pw-hud-companion\{top:max\(38%,calc\(max\(16px,env\(safe-area-inset-top\)\) \+ (\d+)px\)\)\}/);
 assert.ok(r&&css.includes(RADIO+' .pw-hud .pw-hud-companion'),'règle présente');
 const haut=16+Number(r[1]);assert.ok(haut>=179&&haut+63<=256,`entre le panneau (179) et le joystick (256) sur 852 × 393 : ${haut}`);
});

test('chapitre 18 : la lampe ne s’allume seule que dans le bunker et n’annonce la touche L qu’avec un pointeur fin',()=>{
 const js=lire('niveau18.js');
 assert.match(js,/lampeUtile=zone=>useBis\?zone==='bunker'/);
 assert.match(js,/matchMedia\('\(any-pointer:fine\)'\)\.matches\?'LAMPE FRONTALE · L POUR L’ÉTEINDRE':'LAMPE FRONTALE ALLUMÉE'/);
});
