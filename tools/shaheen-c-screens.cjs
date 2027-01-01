// Textures au repos pour Blender et pour les lecteurs GLB sans télémétrie.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
const dir=process.argv[2]||'/tmp/shaheen-c';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--disable-dev-shm-usage','--no-sandbox']});
 try{
  const page=await browser.newPage();
  const code=fs.readFileSync(path.resolve(__dirname,'../dist/shaheen-c-instruments.js'),'utf8');
  const files=await page.evaluate(async src=>{
   const {instruments,idle}=await import(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));
   const files={};
   for(const [name,panel] of Object.entries(instruments())){
    panel.draw(idle());
    files[name]=panel.canvas.toDataURL('image/png').split(',')[1];
   }
   return files;
  },code);
  for(const [name,data] of Object.entries(files))fs.writeFileSync(path.join(dir,'Ecran_'+name+'.png'),Buffer.from(data,'base64'));
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
