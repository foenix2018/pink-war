// Mission jouée sur la vraie page : node parcours8.mjs <ghju|lylu> [pc|iphone] [port] [dossier] [qualité]
// Ne pas interroger __PINK_M08.snapshot() en boucle : l'appel répété fait gonfler la mémoire du navigateur de test.
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import {mkdirSync} from 'node:fs';
const [,,hero='ghju',mode='pc',port='4173',dos='parcours',q='low']=process.argv;mkdirSync(dos,{recursive:true});const J=[],t0=Date.now(),s=()=>((Date.now()-t0)/1000).toFixed(0)+' s',tel=mode==='iphone';
const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const pg=await b.newPage(tel?{viewport:{width:852,height:393},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'}:{viewport:{width:800,height:450}});
pg.setDefaultTimeout(90000);pg.on('response',r=>r.status()>=400&&J.push(r.status()+' '+r.url().split('/').pop()));pg.on('console',m=>m.type()==='error'&&J.push(m.text().slice(0,900)));pg.on('pageerror',e=>J.push('ERREUR '+e.message.slice(0,300)));pg.on('crash',()=>{console.log(s(),'PAGE PLANTÉE');process.exit(2);});
await pg.goto(`http://localhost:${port}/niveau8.html?debug=1&avert=0&character=${hero}`+(tel?'':'&quality='+q),{waitUntil:'domcontentloaded'});
const D=(f,a)=>pg.evaluate(f,a);let ok=false;
for(let i=0;i<60;i++){await pg.waitForTimeout(3000);if(J.some(x=>/impossible|ERREUR/.test(x)))break;if(await D(()=>{const g=window.__PINK_M08?.debug?.game?.();return !!g&&document.getElementById('shade').style.display==='none'&&g.time>0;})){ok=true;break;}}
console.log(s(),'en jeu',ok,J.slice(0,8).join('\n'));if(!ok){await b.close();process.exit(1);}
await D(()=>__PINK_M08.debug.god());let max=0,tri=0,n=0;
const S=()=>D(()=>{const d=__PINK_M08.debug,g=d.game(),r=d.renderer.info.render;return {objectif:document.getElementById('objective')?.textContent.slice(0,44),t:+g.time.toFixed(1),pos:[g.player.x,g.player.z,g.player.elevation].map(v=>+v.toFixed(1)),pv:g.player.hp,appels:r.calls,tri:r.triangles,ennemis:g.enemies.length,zone:d.art.zone,etat:g.state};});
const shot=async nom=>{await pg.waitForTimeout(900);const a=await S();max=Math.max(max,a.appels);tri=Math.max(tri,a.tri);await pg.screenshot({path:`${dos}/${hero}-${mode}-${String(n++).padStart(2,'0')}-${nom}.jpg`,type:'jpeg',quality:84}).catch(()=>console.log(s(),'capture manquée'));console.log(s(),nom,JSON.stringify(a));};
await shot('entree');
const passe=k=>D(k=>{const d=__PINK_M08.debug;for(let i=0;i<k;i++){d.clear();d.skip(1);}},k),va=(x,z)=>D(([x,z])=>{const d=__PINK_M08.debug;d.clear();d.teleport(x,z);d.skip(1);},[x,z]),use=id=>D(id=>{const d=__PINK_M08.debug;d.clear();d.use(id);d.close();return 1;},id);
const lift=await D(()=>import('./m08-layout.js').then(L=>[L.LIFT.x,L.LIFT.z]));
for(const e of [[30,75],'badge',[-30,50],'atelier',[14,-4],'noeud','surveillance','surveillance','extraction',[30,-48],[55,-66],'doc-maj','doc-kessler',[78,-68],'transmission','appel',lift]){
 if(typeof e==='string'){await use(e);await passe(/noeud|extraction|transmission|appel/.test(e)?75:3);await shot(e);}else{await va(...e);await passe(3);await shot('pas-'+e.map(Math.round).join('_'));}}
console.log('FIN',JSON.stringify(await S()),'fin affichée',await D(()=>document.getElementById('shade').classList.contains('ended')),'appels max',max,'triangles max',tri,'\n'+[...new Set(J)].slice(0,12).join('\n'));await b.close();process.exit();
