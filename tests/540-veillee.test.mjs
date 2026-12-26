import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {BERCEUSE,REPLIQUES,OBJECTIFS,CACHETTES,MURS,deplacer,DANS_CHAMBRE,dureeLecture} from '../dist/veillee-script.js';
const lire=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');

test('La Veillée : quatre notes, la dernière au joueur ; l’objectif ne dit que « rentre dans ta chambre »',()=>{
 assert.equal(BERCEUSE.length,4);assert.equal(OBJECTIFS.salon,'Rentre dans ta chambre');
 const code=lire('veillee.js');assert.match(code,/\[0,acteurs\.gabrielle\],\[1,acteurs\.gabrielle\],\[2,acteurs\.carla\]/);assert.match(code,/demander\('♪ Chanter'\);note\(3/);
 assert.match(REPLIQUES.fievre.map(l=>l.texte).join(' '),/Cinq heures\. On vient vous chercher à cinq heures\./);
 for(const lignes of Object.values(REPLIQUES))for(const l of lignes)assert.ok(dureeLecture(l.texte)*17>=l.texte.length,l.texte);
});
test('on peut atteindre la cabane, les trois cachettes, la chambre et le lit sans traverser les meubles',()=>{
 const pas=.1,clef=(x,z)=>Math.round(x/pas)+','+Math.round(z/pas),vus=new Set([clef(3.2,.2)]),file=[[3.2,.2]],lieux=[];
 while(file.length){const [x,z]=file.pop();lieux.push({x,z});for(const [dx,dz] of [[pas,0],[-pas,0],[0,pas],[0,-pas]]){const p=deplacer({x,z},dx,dz),k=clef(p.x,p.z);if(!vus.has(k)){vus.add(k);file.push([p.x,p.z]);}}assert.ok(lieux.length<12000,'sortie du logement');}
 const proche=(x,z,r)=>lieux.some(p=>Math.hypot(p.x-x,p.z-z)<r);
 assert.ok(proche(-2.4,2.0,1.5),'cabane');for(const c of CACHETTES)assert.ok(proche(c.x,c.z,1.0),c.id);
 assert.ok(lieux.some(DANS_CHAMBRE),'chambre');assert.ok(proche(7.0,.75,1.1),'lit');assert.ok(MURS.length>20);
});
test('la scène mène au film, se passe, et la commande à la fenêtre arrive après le départ de l’ambulance',()=>{
 const code=lire('veillee.js');assert.ok(code.indexOf('amb.visible=false;await attendre(1)')<code.indexOf("demander('Poser la main sur la vitre')"));
 assert.match(lire('veillee.html'),/href="\.\/prologue\.html">Passer la scène/);assert.match(code,/location\.assign\('\.\/prologue\.html'\)/);
 assert.ok(existsSync(new URL('../dist/assets/veillee/veillee.glb',import.meta.url)));
});
