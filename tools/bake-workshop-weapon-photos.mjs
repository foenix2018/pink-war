// Run beside a local server serving dist/: node tools/bake-workshop-weapon-photos.mjs http://127.0.0.1:4173
// Uses Playwright and an optional CHROMIUM executable. No rendering code is loaded by the mobile carousel.
import {mkdir,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const dir=new URL('../dist/assets/terminal/weapons/',import.meta.url);
await mkdir(dir,{recursive:true});
try {
 const page=await browser.newPage();
 await page.goto((process.argv[2]||'http://127.0.0.1:4173')+'/robots.txt');
 const photos=await page.evaluate(async()=>{
  const [T,{WebGLRenderer,PMREMGenerator},{createWeaponModels},{WEAPONS},{createEnergyBlade}]=await Promise.all([
   import('/vendor/three.webgpu.min.js'),import('/vendor/three.module.min.js'),import('/weapons.js'),import('/game-logic.js'),import('/energy-blade.js')]);
  const w=896,h=448,r=new WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  r.setSize(w,h);r.setClearColor(0,0);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.27;
  const scene=new T.Scene(),studio=new T.Scene();
  const box=(color,intensity,x,y,z,sx,sy,sz)=>{
   const b=new T.Mesh(new T.BoxGeometry(sx,sy,sz),new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(intensity)}));
   b.position.set(x,y,z);b.lookAt(0,0,0);studio.add(b);
  };
  box(0xe4f6ff,4,3,4,1,6,3,.1);box(0xb7d9ff,2,-3,1,-1,3,5,.1);box(0xffbbd6,2,1,-2,3,3,1,.1);
  const pmrem=new PMREMGenerator(r);const env=pmrem.fromScene(studio,.08);scene.environment=env.texture;
  const light=(color,power,at)=>{const l=new T.DirectionalLight(color,power);l.position.set(...at);scene.add(l);};
  light(0xe4f4ff,2.4,[3,4,-2]);light(0x9ed3ff,1.3,[-3,1,1]);light(0xff94c1,.65,[2,-1,4]);
  scene.add(new T.HemisphereLight(0xa6c9e6,0x535160,1.0));
  const palette={dark:0x353b46,steel:0x9ba9b4,armor:0x596a76,armorLight:0xa5bed2,rose:0xe74692,pale:0xffe6f4,violet:0x997edc,cyan:0x71d8f6};
  const mats=Object.fromEntries(Object.entries(palette).map(([k,color])=>[k,new T.MeshStandardMaterial({color,envMap:env.texture})]));
  const models=createWeaponModels(mats);
  await new Promise(resolve=>{T.DefaultLoadingManager.onLoad=resolve;setTimeout(resolve,3000);});
  return models.map((model,i)=>{
   const pivot=new T.Group();scene.add(pivot);pivot.add(model);
   if(WEAPONS[i].melee){const blade=createEnergyBlade();blade.deployInstant(0);model.add(blade.root);pivot.rotation.x=-Math.PI*.43;}
   if(WEAPONS[i].dual){
    const l=model.getObjectByName('DUO left');l.position.y=-.13;l.position.z=.09;
   }
   pivot.updateMatrixWorld(true);
   const b=new T.Box3();pivot.traverseVisible(o=>{if(o.isMesh)b.expandByObject(o,true);});
   const center=b.getCenter(new T.Vector3()),cam=new T.OrthographicCamera(-1,1,1,-1,.01,100);
   cam.position.copy(center).add(new T.Vector3(5,1.75,WEAPONS[i].dual?1.95:.90));cam.lookAt(center);cam.updateMatrixWorld();
   const q=new T.Vector3(),rect=new T.Box2();
   for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){
    q.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);rect.expandByPoint(new T.Vector2(q.x,q.y));
   }
   const size=rect.getSize(new T.Vector2()),c=rect.getCenter(new T.Vector2()),half=Math.max(size.y/1.53,size.x/3.44);
   Object.assign(cam,{left:c.x-2*half,right:c.x+2*half,top:c.y+half,bottom:c.y-half});
   cam.updateProjectionMatrix();r.render(scene,cam);
   const data=r.domElement.toDataURL('image/webp',.88).split(',')[1];scene.remove(pivot);
   return {id:WEAPONS[i].id,data};
  });
 });
 for(const {id,data} of photos)await writeFile(new URL(id+'.webp',dir),Buffer.from(data,'base64'));
}finally{await browser.close();}
