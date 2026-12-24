import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pointSurChemin,angleVers,hauteurVisible,publishGuide,guideTarget,tickGuide} from '../dist/guide-point.js';
import {levelArrow} from '../dist/objective-arrow.js';

const lire=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');

test('le repère suit le chemin réel au lieu de traverser les murs',()=>{
 const p={x:0,z:0},chemin=[{x:0,z:0},{x:0,z:-10},{x:12,z:-10}];
 const a=pointSurChemin(p,chemin);
 assert.ok(Math.abs(a.x)<.01&&a.z<0,'le premier tronçon d’abord, pas la diagonale vers le but');
 const fin=pointSurChemin({x:11.8,z:-10},chemin);
 assert.ok(Math.hypot(fin.x-12,fin.z+10)<.01,'arrivé au bout, le repère est sur le but');
});

test('au casque, la flèche indique le côté où tourner la tête',()=>{
 const p={x:0,z:0};
 assert.ok(Math.abs(angleVers(p,{x:0,z:-5},0))<1e-6,'droit devant');
 const droite=angleVers(p,{x:5,z:0},0),gauche=angleVers(p,{x:-5,z:0},0);
 assert.ok(Math.abs(Math.abs(droite)-Math.PI/2)<1e-6&&Math.sign(droite)===-Math.sign(gauche));
});

test('au pied d’un escalier le repère reste dans le champ',()=>{
 const oeil=1.7;
 assert.ok(hauteurVisible(14,oeil,25)<=oeil+4.01,'12 m plus haut : ramené sous le bandeau du HUD');
 assert.ok(hauteurVisible(-10,oeil,20)>=oeil-5.41,'en contrebas : pas sous les pieds');
 assert.equal(hauteurVisible(2.4,oeil,18),2.4,'à plat, rien ne change');
});

test('un objectif publié donne une cible, un objectif retiré n’en laisse aucune',()=>{
 publishGuide({title:'Porte',route:'8 m',at:{x:3,z:-8}});
 const c=guideTarget({x:0,z:0});
 assert.equal(c.titre,'Porte');assert.ok(c.distance>0);
 publishGuide(null);assert.equal(guideTarget({x:0,z:0}),null);tickGuide();
});

test('la flèche commune des niveaux fournit la position de l’objectif',()=>{
 const g=levelArrow([{id:'a',x:4,z:-9,y:2,label:'Console'}],{done:[],available:()=>true},{x:0,z:0},0);
 assert.deepEqual([g.at.x,g.at.z,g.at.y],[4,-9,2]);
});

test('le guidage n’est plus coupé en VR',()=>{
 for(const f of ['m01bis-play.js','m02bis-play.js','m01-creuset-play.js'])assert.match(lire(f),/guide-point|chemin|guidance/);
 const m2=lire('m02bis-play.js'),i=m2.indexOf('function showRouteGuide');
 assert.ok(!/xr\?*\.active/.test(m2.slice(i,i+420)),'niveau 2 : le calcul du guidage ne dépend pas du casque');
 assert.match(m2,/publishGuide\(routeHint\)/);
 assert.match(lire('niveau19.js'),/if\(xr\.active\)publishGuide\(guidance\)/);
 const xr=lire('mission-xr.js');assert.match(xr,/bindGuideWorld/);assert.match(xr,/guideTarget/);
});

test('la mine de l’interlude guide les étapes, le désert reste au chaud-froid',()=>{
 const s=lire('niveau21.js'),i=s.indexOf('function guideMine'),f=s.slice(i,s.indexOf('function near()',i));
 assert.match(f,/phase!=='gallery'/);
 for(const cible of ['MINE_CARD','MINE_GATE',"station('power')","station('relay')","station('archive')",'egress'])assert.ok(f.includes(cible),cible);
});
