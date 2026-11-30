// Run against two HTTP servers serving the actual game dist/ directories.
// Usage: node tools/art-compare.mjs http://localhost:8080 http://localhost:8081 out
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const [before,after,out='art-comparison']=process.argv.slice(2);
if(!before||!after)throw Error('Provide URLs for the base and candidate game.');
const shots=[
 {n:2,zone:'marche',page:'level2-test.html',hook:'__PINK_M02',pos:[-4,94],look:[Math.PI/2,0]},
 {n:2,zone:'rue',page:'level2-test.html',hook:'__PINK_M02',pos:[2,25],look:[-Math.PI/2,0]},
 {n:3,zone:'depot',page:'niveau3.html',hook:'__PINK_M03',pos:[34,-16],cam:[34,2.4,-16,44,1,-24,65]},
 {n:3,zone:'atelier',page:'niveau3.html',hook:'__PINK_M03',pos:[30,27],cam:[27,2.2,27,30,1,30,65]},
 {n:4,zone:'hangar',page:'niveau4.html',hook:'__PINK_M04',pos:[-66,12],cam:[-66,3,12,-66,1,4.6,65]},
 {n:4,zone:'cour',page:'niveau4.html',hook:'__PINK_M04',pos:[12,18],cam:[12,2.8,18,14,.8,22,65]},
 {n:5,zone:'billetterie',page:'ligne9.html',hook:'__PINK_LIGNE9',pos:[11,-47],look:[0,0]},
 {n:5,zone:'pompes',page:'ligne9.html',hook:'__PINK_LIGNE9',pos:[-63,43],look:[Math.PI/2,-.08]},
 {n:5,zone:'ventilation',page:'ligne9.html',hook:'__PINK_LIGNE9',pos:[-22,41],look:[Math.PI,.0]},
 {n:6,zone:'presse',page:'niveau6.html',hook:'__PINK_M06',pos:[-56,68],look:[0,-.02]},
 {n:6,zone:'moules',page:'niveau6.html',hook:'__PINK_M06',pos:[-4,35],look:[0,-.12]},
 {n:7,zone:'robot-detruit',page:'foret.html',hook:'__PINK_M07',pos:[40,29],look:[0,-.12]},
 {n:8,zone:'poste-garde',page:'niveau8.html',hook:'__PINK_M08',pos:[-36,84],look:[0,-.04]},
 {n:10,zone:'balise',page:'niveau10.html',hook:'__PINK_M10',pos:[18,57],look:[0,-.05]},
 {n:6,zone:'fret',page:'niveau6.html',hook:'__PINK_M06',pos:[20,85],look:[-2.2,-.05]},
 {n:7,zone:'vehicule-abandonne',page:'foret.html',hook:'__PINK_M07',pos:[-24,62],look:[0,-.05]},
 {n:8,zone:'fret',page:'niveau8.html',hook:'__PINK_M08',pos:[78,80],look:[-Math.PI/2,-.08]},
 {n:8,zone:'atelier',page:'niveau8.html',hook:'__PINK_M08',pos:[-30,34],look:[0,-.06]},
 {n:9,zone:'serres',page:'niveau9.html',hook:'__PINK_M09',pos:[-90,64],look:[0,-.08]},
 {n:7,zone:'moulin-fragments',page:'foret.html',hook:'__PINK_M07',pos:[12,-20],look:[0,-.12]},
 {n:7,zone:'facade-endommagee',page:'foret.html',hook:'__PINK_M07',pos:[50,-13],look:[0,.10]},
 {n:7,zone:'centre-medical',page:'foret.html',hook:'__PINK_M07',pos:[50,-13],look:[0,.08]},
 {n:8,zone:'facade-helix',page:'niveau8.html',hook:'__PINK_M08',pos:[72,34],look:[0,.25]},
 {n:9,zone:'jardinieres',page:'niveau9.html',hook:'__PINK_M09',pos:[28,-76],look:[-1.2,-.12]},
 {n:10,zone:'verriere-laboratoire',page:'niveau10.html',hook:'__PINK_M10',pos:[-20,-55],look:[0,.04]},
 {n:10,zone:'esplanade',page:'niveau10.html',hook:'__PINK_M10',pos:[26,51],look:[0,-.03]},
 {n:12,zone:'generateur-refuge',page:'niveau12.html',hook:'__PINK_M12',pos:[-91,12],look:[0,-.02]},
 {n:13,zone:'pompe-bio',page:'niveau13.html',hook:'__PINK_M13',pos:[53,33],look:[0,-.06]},
 {n:13,zone:'console-archives',page:'niveau13.html',hook:'__PINK_M13',pos:[-46,25],look:[0,-.12]},
 {n:13,zone:'chariot-medical',page:'niveau13.html',hook:'__PINK_M13',pos:[-81,-25],look:[0,-.10]},
 {n:12,zone:'ambulance-refuge',page:'niveau12.html',hook:'__PINK_M12',pos:[-88,28],look:[0,-.04]},
 {n:20,zone:'porte-blindee-refuge',page:'niveau20.html',hook:'__PINK_M20',pos:[-140,99],look:[0,.03]},
 {n:15,zone:'entree-massif',page:'niveau15.html',hook:'__PINK_M15',pos:[-110,132],look:[0,.16]},
 {n:15,zone:'perimetre-securite',page:'niveau15.html',hook:'__PINK_M15',pos:[-110,57],look:[0,0]},
 {n:15,zone:'bloc-b2',page:'niveau15.html',hook:'__PINK_M15',pos:[-110,-12],look:[0,0]},
 {n:15,zone:'archives-pink',page:'niveau15.html',hook:'__PINK_M15',pos:[-110,-88],look:[0,0]},
 {n:15,zone:'quatre-caissons',page:'niveau15.html',hook:'__PINK_M15',pos:[-25,-91],look:[0,.12]},
 {n:15,zone:'centre-donnees',page:'niveau15.html',hook:'__PINK_M15',pos:[60,-88],look:[0,0]},
 {n:15,zone:'reacteur',page:'niveau15.html',hook:'__PINK_M15',pos:[125,-98],look:[0,.11]},
 {n:15,zone:'contre-attaque',page:'niveau15.html',hook:'__PINK_M15',pos:[125,-12],look:[0,.02]},
 {n:15,zone:'extraction-aegis',page:'niveau15.html',hook:'__PINK_M15',pos:[125,69],look:[-2.55,.02]},
 {n:15,zone:'sentier-montagne',page:'niveau15.html',hook:'__PINK_M15',pos:[-174,40],look:[0,.08]},
 {n:15,zone:'galerie-maintenance',page:'niveau15.html',hook:'__PINK_M15',pos:[-174,-48],look:[0,.04]},
 {n:15,zone:'ravin',page:'niveau15.html',hook:'__PINK_M15',pos:[-6,-43],look:[-.55,-.25]},
 {n:15,zone:'piste-ravitaillement',page:'niveau15.html',hook:'__PINK_M15',pos:[177,3],look:[Math.PI,-.04]},
 ...Array.from({length:10},(_,i)=>{const n=i+11;return {n,zone:'premier-objectif',page:'niveau'+n+'.html',hook:'__PINK_M'+n,objective:true,look:[0,-.04]};})
];
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const result=[];
try{
 for(const shot of shots.filter(s=>!process.env.PW_ART_CHAPTER||String(s.n)===process.env.PW_ART_CHAPTER))for(const [label,base] of [['avant',before],['apres',after]]){
  const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  try{
   const url=new URL(shot.page,base.replace(/\/?$/,'/') );url.searchParams.set('debug','1');url.searchParams.set('renderer',process.env.PW_ART_RENDERER||'webgl');url.searchParams.set('character','ghju');url.searchParams.set('view','fps');url.searchParams.set('quality',process.env.PW_ART_QUALITY||'high');url.searchParams.set('source','campaign');url.searchParams.set('autostart','1');if(shot.n===3)url.searchParams.set('chapter','3');
   await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:90000});
   await page.waitForFunction(h=>!!window[h]?.debug,shot.hook,{timeout:90000});
   const start=page.locator('#start');
   if(await start.isVisible()&&await start.isEnabled())await start.click({timeout:5000});
   await page.waitForFunction(h=>{const s=window[h]?.snapshot?.();return s?.running===true;},shot.hook,{timeout:120000});
   await page.evaluate(async s=>{const d=window[s.hook].debug;d.god?.();d.clear?.();let pos=s.pos;if(s.objective){const L=await import('./m'+s.n+'-layout.js'),it=L.INTERACTIONS[0];pos=[it.x,it.z+2.4];}d.teleport(...pos);if(s.cam&&d.cam)d.cam(...s.cam);else d.look(...s.look);},shot);
   await page.waitForTimeout(9000);
   const filename='m'+String(shot.n).padStart(2,'0')+'-'+shot.zone+'-'+label+'.png';
   const canvas=page.locator('canvas').first();
   await canvas.screenshot({path:out+'/'+filename,timeout:30000});
   result.push({chapter:shot.n,zone:shot.zone,label,filename,renderer:'webgl',errors,snapshot:await page.evaluate(h=>window[h].snapshot(),shot.hook)});
  }catch(error){result.push({chapter:shot.n,zone:shot.zone,label,error:String(error),errors});}
  finally{await context.close();}
 }
}finally{await browser.close();await writeFile(out+'/manifest.json',JSON.stringify(result,null,2));}
if(result.some(r=>r.error||r.errors.length))process.exitCode=1;
