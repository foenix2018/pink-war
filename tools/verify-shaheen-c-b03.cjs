// Servir dist/ en local. Décor, caméra, personnage, entrées et tirs sont ceux du jeu.
// On avance la simulation par pas fixes entre les captures pour reproduire le trajet.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.argv[2]||'/tmp/shaheen-c-b03',url=process.argv[3]||'http://127.0.0.1:4181';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:1152,height:540},hasTouch:true}),errors=[];
  p.setDefaultTimeout(180000);
  p.on('pageerror',err=>errors.push(err.message));
  await p.route('**/studio',r=>r.fulfill({contentType:'text/html',body:'<link rel="stylesheet" href="combat-liquid-glass.css"><style>body{margin:0;color:white}</style>'}));
  await p.goto(url+'/studio');
  await p.evaluate(async()=>{
   const T=await import('./vendor/three.webgpu.min.js'),{WebGLRenderer}=await import('./vendor/three.module.min.js');
   const {loadAegisRD}=await import('./aegis-rd-art.js'),{rdPoint}=await import('./aegis-rd-layout.js');
   const scene=new T.Scene(),r=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
   r.setSize(innerWidth,innerHeight);document.body.appendChild(r.domElement);r.toneMapping=T.ACESFilmicToneMapping;
   const rd=window.rd=await loadAegisRD(T,{low:true});scene.add(rd.root,rd.research.root,rd.lights);
   if(rd.t01)await rd.t01.ready;rd.update(rdPoint(-23,67),false,0);
   const {creerSortie}=await import('./sortie-monde.js'),s=window.s=creerSortie(T,{
    renderer:r,canvas:r.domElement,rdArt:rd,profil:()=>({phone:true,artQuality:'low'}),mobile:true,compact:true,
    params:()=>({character:'ghju',suit:'civil',quality:'low'}),sansChauffe:true,environnement:()=>null,intensite:()=>1,
    suivre:p=>rd.update(p,false,0),apresRetour:r=>window.returned=r
   });
   await s.preparer('chasse');
   if(!s.entrer('chasse',{joueur:{x:-.06,z:-10.75,y:0,yaw:3.14},spheres:{gaby:true,cara:true},tenue:'civil'}))throw Error('embarquement');
   window.j=s.jeu();window.steps=n=>{for(let i=0;i<n;i++)j.image(.05)};steps(100);
  });
  const image=async name=>{
   const e=await p.evaluate(()=>{s.image(.05);return j.etat()});
   console.log(name,e.mode,e.phase,e.combat);
   await p.screenshot({path:out+'/'+name+'.png'});return e;
  };
  let e=await image('cockpit');
  assert.equal(e.mode,'pilote');assert.equal(e.view,'fps');assert.equal(e.combat.pret,false);
  assert.ok(await p.evaluate(()=>!rd.chasse.root.visible));
  await p.keyboard.down('f');await p.evaluate(()=>steps(5));await p.keyboard.up('f');
  assert.equal(await p.evaluate(()=>j.etat().combat.impacts),0);
  await p.keyboard.press('v');await p.tap('.sc-guide');await p.evaluate(()=>steps(143));
  e=await image('sas');assert.equal(e.phase,'vol');assert.ok(e.guidage);assert.equal(e.combat.pret,false);
  assert.equal(await p.evaluate(()=>s.etat().porte.open),1);
  await p.evaluate(()=>steps(140));e=await image('vallee');
  assert.ok(e.z>10&&!e.guidage&&e.combat.pret);assert.equal(e.combat.cible,'air');
  const box=await p.locator('.sc-tir').boundingBox();
  await p.mouse.move(box.x+22,box.y+22);await p.mouse.down();
  e=await image('air');assert.ok(e.combat.impacts>0);
  await p.evaluate(()=>steps(12));await p.mouse.up();
  assert.equal(await p.evaluate(()=>j.etat().combat.scores.air),1);
  await p.tap('.sc-mode');await p.keyboard.press('v');await p.evaluate(()=>steps(24));
  e=await image('sol');assert.equal(e.combat.cible,'sol');
  await p.keyboard.down('f');await p.evaluate(()=>steps(16));await p.keyboard.up('f');
  assert.equal(await p.evaluate(()=>j.etat().combat.scores.sol),1);
  await p.tap('.sc-guide');await p.evaluate(()=>steps(255));e=await image('retour');
  assert.equal(e.phase,'sol');assert.ok(Math.abs(e.x+.6)<.12&&Math.abs(e.z+7.9)<.12);assert.equal(e.combat.pret,false);
  await p.keyboard.press('e');await p.evaluate(()=>steps(45));e=await image('pied');
  assert.equal(e.mode,'pied');
  assert.ok(await p.evaluate(()=>{s.sortir();return !s.actif&&rd.chasse.root.visible&&returned.genre==='chasse';}));
  assert.deepEqual(errors,[]);console.log('Retour au refuge, chasseur garé en B03.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1)});
