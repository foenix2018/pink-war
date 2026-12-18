// Fonds d'écran (titre, affiches de chapitre) en plein écran dans les deux orientations.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
test('affiches de chapitre : cover, recadrage par le bas (titre en haut), versions de cache changées',()=>{
  const css=read('mission-briefing.css'),tail=css.slice(css.lastIndexOf('18 déc. 2026'));
  assert.match(tail,/\[data-pw-responsive-cover="true"\]\.pwb-loading[^{]*\{background-size:cover!important;background-position:center top!important\}/);
  assert.match(tail,/pwb-cover-only/);assert.ok(!/background-size:contain/.test(tail));
  assert.match(read('mission-briefing.js'),/mission-briefing\.css\?v=plein-ecran-1/);
  assert.match(read('foret-exploration.html'),/mission-briefing\.css\?v=plein-ecran-1/);
});
test('écran titre : illustration couvrante, logo gardé, vrai bouton si le bouton dessiné sort de l’écran',async()=>{
  const js=read('title-splash.js');assert.match(read('index.html'),/title-splash\.js\?v=plein-ecran-1/);
  assert.match(js,/object-fit:cover/);assert.ok(!/object-fit:contain/.test(js));
  assert.match(js,/pw-cta-float/);assert.match(js,/addEventListener\('resize',layout\)/);assert.match(js,/removeEventListener\('resize',layout\)/);
  // Même calcul que layout() : iPhone paysage → bouton de remplacement, ordinateur 16/9 → bouton de l'image.
  const lay=(vw,vh,tall)=>{const ar=tall?9/16:16/9,fw=Math.max(vw,vh*ar),fh=fw/ar,left=(vw-fw)/2,top=-Math.min(fh-vh,.02*fh);
    const c=tall?{x0:.18,x1:.82,y1:.911}:{x0:.31,x1:.69,y1:.95};return {cut:top+c.y1*fh>vh-2||left+c.x0*fw<0||left+c.x1*fw>vw,fill:fw>=vw&&top+fh>=vh&&top<=0&&left<=0};};
  assert.deepEqual(lay(852,393,false),{cut:true,fill:true});assert.deepEqual(lay(1280,720,false),{cut:false,fill:true});
  assert.deepEqual(lay(393,852,true),{cut:false,fill:true});assert.equal(lay(820,1180,true).fill,true);
});
