// Exécuter avec Playwright contre dist/ servi en HTTP. Exemple
// node tools/verify-vesper.cjs http://127.0.0.1:4181 ghju
// Pilotage par entrées et boutons du jeu. L'horloge est avancée sans rasteriser chaque pas.
// Les captures graphiques sont un contrôle séparé.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const traverse=async (hero)=>{
 const buttons=()=>[...document.querySelectorAll('#choices button')];
 const menu=()=>document.querySelector('#title').textContent;
 const {debug:d,snapshot:s}=window.__I2,log=[];
 const {zones}=await import('./signature-story.js?v=gold-v4-vesper-1');
 const press=(code,on=true)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}));
 let t=1000;
 const run=(n=1)=>{for(let i=0;i<n;i++)tick(t+=90)};
 const tap=k=>{press(k);press(k,false);run()};
 const click=n=>{buttons()[n].click();run()};
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 function path(goal){
  const grid=zones[s().zone][3],idx=(i,j)=>15*j+i,start=idx(Math.round(s().x/3),Math.round(s().z/3)),end=idx(Math.round(goal.x/3),Math.round(goal.z/3));
  let seen=new Set(),cost={[start]:0},prev=new Map(),q=[start],drones=d.drones();
  while(q.length){
   const a=q.sort((i,j)=>cost[j]-cost[i]).pop();
   if(a===end)break;
   if(seen.has(a))continue;
   seen.add(a);
   for(const f of [-1,1,-15,15]){
    const b=a+f,i=b%15,j=Math.floor(b/15),c=grid[j]?.[i];
    if(!c||seen.has(b)||c==='#'||(b!==end&&'ABXLP'.includes(c)))continue;
    const min=Math.min(...drones.filter(p=>!p.down).map(p=>dist(p,{x:3*i,z:3*j})));
    // Traverser la voie perpendiculairement. Dans la galerie, privilégier le passage est
    // et remonter au nord après la trappe, hors de la patrouille centrale.
    const sector=s().zone;
    const detour=(sector===2&&s().step===2&&j>=4?40:0)+(sector===2&&j===10&&i!==10?45:0);
    const newCost=cost[a]+1+detour+(sector===0&&i===7?29:0)+(min<2?20:min<5?6:min<7?1.5:0);
    if(newCost<(cost[b]??Infinity)){cost[b]=newCost;prev.set(b,a);q.push(b)}
   }
  }
  if(!prev.has(end)&&end!==start)throw Error('chemin impossible '+JSON.stringify([s(),goal]));
  const steps=[];
  for(let b=end;b!==start;b=prev.get(b))steps.unshift({x:(b%15)*3,z:Math.floor(b/15)*3});
  return steps;
 }
 function walk(k){
  if(!s().crouched)tap('KeyC');
  if(s().zone===2&&k==='A')run(60);
  const goal=d.items().find(o=>o.k===k);
  let count=0;
  outer:while(dist(s(),goal)>1.86&&s().playing){
   const steps=path(goal);
   for(const b of steps.slice(0,3)){
    if(s().zone===0&&b.x===21){
     press('KeyW',false);run(4);
     for(let q=0;q<210;q++){
      const dz=b.z-__scene.trainZ;
      if(dz>14||dz< -19)break;
      run();
     }
    }
    if(s().zone===3&&k==='X'&&b.z===9){for(let q=0;q<170&&d.drones()[0].x>21.3;q++)run();d.look(2.4,0);tap('KeyG')}
    press('KeyW');
    while(s().playing&&dist(b,s())>.29){
     if(++count>1100)throw Error('bloqué '+JSON.stringify([s(),goal,b]));
     if(dist(s(),goal)<1.86)break outer;
     const a=s();d.look(Math.atan2(a.x-b.x,a.z-b.z),0);run();
    }
    press('KeyW',false);
    if(!s().playing)break;
   }
  }
  press('KeyW',false);run(2);
  if(!s().playing)throw Error('alerte '+menu()+' '+JSON.stringify(s()));
  tap('KeyF');log.push([s().zone,k,menu(),s().x.toFixed(2),s().z.toFixed(2)]);
  if(s().playing&&k!=='L'&&!s().inTalk)throw Error('action '+k+' '+JSON.stringify(s()));
  if(!s().inTalk&&!s().done&&k!=='L')click(0);
 }
 try{
  click(0);click(0);d.view('fps');run();
  for(const [z,keys] of ['ABPX','LABX','LABX','ALPBX','ABX'].entries()){
   for(const k of keys)walk(k);
   if(z===3){
    press('ControlLeft');run(160);
    if(!s().aiming||s().weaponLowered||!s().playing)throw Error('visée');
    press('ControlLeft',false);run(18);
    if(s().weaponLowered)throw Error('baisse sans action');
    tap('KeyF');run(9);
    if(!s().weaponLowered||s().playing)throw Error('arme non baissée');
    for(let i=0;i<60&&s().zone===3;i++){
     if(menu()==='« Vous avez ma signature. »')click(2);else click(0);
    }
    if(s().zone!==4)throw Error('dossier incomplet');
    click(0);
   }
  }
  if(!s().done)throw Error('pas terminé');
  return {log,end:JSON.parse(localStorage.getItem('pw-signature-1-'+hero)),out:buttons().map(b=>b.textContent)};
 }catch(e){return {log,error:String(e),state:s(),trace:e.stack}}
};
async function main(){
 const hero=process.argv[3]||'ghju';
 assert.ok(['ghju','lylu'].includes(hero));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:960,height:540}});
  const failures=[];
  page.on('pageerror',e=>failures.push(e.message));
  await page.route('**/i2-play.js*',async request=>{
   const source=await (await request.fetch()).text();
   const body=source.replace('requestAnimationFrame(tick);','window.tick=tick;window.__scene={get trainZ(){return trainZ}};')
    .replace('renderer.render(scene,camera);','')
    .replace('void fluid.prewarm(scene,camera)','void Promise.resolve()');
   await request.fulfill({contentType:'text/javascript',body});
  });
  const url=new URL('interlude2.html',process.argv[2]||'http://127.0.0.1:4181/');
  url.searchParams.set('character',hero);
  await page.goto(url.href);await page.waitForFunction(()=>window.tick&&window.__I2);
  const report=await page.evaluate(traverse,hero);
  console.log(JSON.stringify(report));
  assert.deepEqual(failures,[]);
  assert.equal(report.error,undefined);
  assert.equal(report.end.done,true);
  assert.equal(report.end.weaponLowered,true);
  assert.deepEqual(report.end.proof,[0,3]);
  assert.deepEqual(report.end.questions,[0,1,2,3,4,5]);
  assert.equal(report.end.alerts,0);
  assert.equal(await page.evaluate(()=>__I2.snapshot().blender),true);
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
