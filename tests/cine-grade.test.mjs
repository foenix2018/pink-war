import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {ShaderChunk,CustomToneMapping} from '../dist/vendor/three.module.min.js';
import {CINE_GRADE,cineGradeGLSL,installCineGrade} from '../dist/cine-grade.js';

// Même calcul que la courbe GLSL, sur la seule luminance : on vérifie son comportement, pas son texte.
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const courbe=l=>{const g=CINE_GRADE,bas=l*Math.max((Math.max(l,1e-5)/g.pivot)**(g.ombres-1),g.plancher),haut=1-(1-g.pivot)*(Math.max(1-l,0)/(1-g.pivot))**g.lumieres;
 const t=smooth(g.pivot*.55,g.pivot*1.9,l);return bas*(1-t)+haut*t;};

test('la courbe assombrit les ombres sans jamais les boucher ni inverser les tons',()=>{
 let avant=-1;for(let i=0;i<=400;i++){const v=courbe(i/400);assert.ok(v>=avant,`ton inversé à ${i/400}`);avant=v;}
 assert.ok(courbe(.04)<.04,'les ombres se creusent');
 for(const l of [.002,.005,.01,.03])assert.ok(courbe(l)>=l*CINE_GRADE.plancher-1e-9,'le fond garde ses dégradés');
 assert.ok(courbe(1)<=1&&courbe(1)>.98,'les lampes restent claires');
});
test('la courbe remplace une seule fois celle de three.js et se pose sans passe de rendu',()=>{
 const r={};assert.equal(installCineGrade(r),true);assert.equal(r.toneMapping,CustomToneMapping);
 assert.equal(ShaderChunk.tonemapping_pars_fragment.match(/vec3 CustomToneMapping/g).length,1);
 assert.equal(cineGradeGLSL().split('{').length,cineGradeGLSL().split('}').length);
 assert.equal(installCineGrade({backend:{isWebGPUBackend:true}}),false);assert.equal(installCineGrade(null),false);
});
test('le niveau 8 pose l’étalonnage avant sa première image',()=>{
 const s=readFileSync(new URL('../dist/niveau8.js',import.meta.url),'utf8');
 assert.ok(s.indexOf('installCineGrade(renderer)')>0&&s.indexOf('installCineGrade(renderer)')<s.indexOf('createM08Decor(T'));
});
