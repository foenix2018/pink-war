// Servir dist/ sur le port 4185 ou passer en second argument un fichier HTML autonome.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const dir=process.argv[2]||'/tmp/shaheen-c';
fs.mkdirSync(dir,{recursive:true});

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',
  args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,deviceScaleFactor:1});
  page.setDefaultTimeout(150000);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
  const snap=async name=>{
   await page.screenshot({path:path.join(dir,name+'.png')});
   console.log(name,await page.textContent('#state'),await page.textContent('#readout'));
  };
  if(process.argv[3]){
   await page.context().setOffline(true);
   await page.setContent(fs.readFileSync(process.argv[3],'utf8'));
  }else await page.goto('http://127.0.0.1:4185/shaheen-c.html');
  await page.waitForSelector('#load',{state:'hidden'});
  await snap('atelier');
  await page.tap('#cockpit');
  await snap('cockpit');
  assert.equal(await page.getAttribute('#cockpit','aria-pressed'),'true');
  assert.equal(await page.isEnabled('#fire'),false);
  // Interaction avec les trois vrais écrans, par projection depuis le siège en paysage.
  const panel=async(x,y)=>page.touchscreen.tap(x,y);
  await panel(260,267);
  assert.equal(await page.getAttribute('#ship','data-range'),'60');
  await panel(422,255);
  assert.equal(await page.getAttribute('#ship','data-unit'),'kt');
  await panel(422,255);
  assert.equal(await page.getAttribute('#ship','data-unit'),'km/h');
  await page.tap('#glass');
  await page.waitForFunction(()=>document.querySelector('#state').textContent==='Verrière ouverte');
  await page.tap('#launch');
  await page.waitForFunction(()=>document.querySelector('#state').textContent==='En vol');
  assert.equal(await page.getAttribute('#glass','aria-pressed'),'false');
  assert.equal(await page.getAttribute('#motors','aria-pressed'),'true');
  await page.waitForFunction(()=>document.querySelector('#sight').classList.contains('lock'));
  await panel(578,268);
  await page.waitForFunction(()=>document.querySelector('#fire').disabled);
  await page.keyboard.press('f');
  assert.equal(await page.getAttribute('#fire','data-salvos'),'0');
  await panel(578,268);
  await page.waitForFunction(()=>!document.querySelector('#fire').disabled);
  await page.tap('#fire');
  await page.waitForFunction(()=>+document.querySelector('#fire').dataset.hits>=1);
  await snap('tir');
  // Après rotation du téléphone, toucher chaque dalle en vol, puis revenir en paysage.
  await page.setViewportSize({width:390,height:844});
  await snap('vol-portrait');
  await panel(68,464);
  assert.equal(await page.getAttribute('#ship','data-range'),'120');
  await panel(195,456);
  assert.equal(await page.getAttribute('#ship','data-unit'),'kt');
  await panel(195,456);
  await panel(320,464);
  assert.equal(await page.getAttribute('#ship','data-safety'),'true');
  await panel(320,464);
  await page.waitForFunction(()=>!document.querySelector('#fire').disabled);
  await page.setViewportSize({width:844,height:390});
  await page.keyboard.down('f');
  await page.waitForFunction(()=>document.querySelector('#fire span').textContent==='Recharge');
  await page.keyboard.up('f');
  await snap('recharge');
  await page.waitForFunction(()=>document.querySelector('#fire span').textContent==='Tir');
  assert.ok(+await page.getAttribute('#fire','data-salvos')>=9);
  await page.tap('#sound');
  assert.equal(await page.getAttribute('#sound','aria-pressed'),'true');
  await page.keyboard.press('c');
  assert.equal(await page.getAttribute('#cockpit','aria-pressed'),'false');
  const box=await page.locator('#pad').boundingBox();
  const client=await page.context().newCDPSession(page);
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width*.62,y:box.y+6}]});
  await page.waitForFunction(()=>Number(document.querySelector('#readout').textContent.match(/(\d+) m$/)?.[1])>5);
  await snap('vol');
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.tap('#cockpit');
  await page.keyboard.down('Space');
  await page.keyboard.down('ArrowLeft');
  await page.keyboard.down('z');
  await page.waitForFunction(()=>parseFloat(document.querySelector('#readout').textContent.slice(4))>5);
  await snap('montee');
  for(const key of ['Space','ArrowLeft','z'])await page.keyboard.up(key);
  await page.tap('#launch');
  await page.waitForFunction(()=>document.querySelector('#state').textContent==='Au sol');
  assert.equal(await page.getAttribute('#motors','aria-pressed'),'false');
  await page.setViewportSize({width:390,height:844});
  await snap('portrait');
  await page.tap('#cockpit');
  await page.tap('nav button:nth-child(4)');
  await snap('profil-mobile');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
