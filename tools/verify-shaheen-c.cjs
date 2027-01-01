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
  await page.tap('#glass');
  await page.waitForFunction(()=>document.querySelector('#state').textContent==='Verrière ouverte');
  await page.tap('#launch');
  await page.waitForFunction(()=>document.querySelector('#state').textContent==='En vol');
  assert.equal(await page.getAttribute('#glass','aria-pressed'),'false');
  assert.equal(await page.getAttribute('#motors','aria-pressed'),'true');
  const box=await page.locator('#pad').boundingBox();
  const client=await page.context().newCDPSession(page);
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width*.62,y:box.y+6}]});
  await page.waitForFunction(()=>Number(document.querySelector('#readout').textContent.match(/(\d+) m$/)?.[1])>5);
  await snap('vol');
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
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
  await page.tap('nav button:nth-child(4)');
  await snap('profil-mobile');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
