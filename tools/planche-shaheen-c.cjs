// Planche de présentation. Chaque image provient du même fichier Blender.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
const dir=process.argv[2];
const pic=n=>'data:image/png;base64,'+fs.readFileSync(path.join(dir,n+'.png')).toString('base64');
const view=(id,title)=>'<section id="'+id+'"><img src="'+pic(id)+'"><h2>'+title+'</h2></section>';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--disable-dev-shm-usage','--no-sandbox']});
 try{
  for(const dpr of [2,1]){
   const page=await browser.newPage({viewport:{width:1280,height:890},deviceScaleFactor:dpr});
   await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    *{box-sizing:border-box}
    body{margin:0;padding:0 20px;color:#dddde9;background:rgb(8,8,19);font-family:Arial,sans-serif}
    header{height:46px;display:flex;align-items:center;justify-content:center;gap:46px}
    h1{font-size:25px;font-weight:900;letter-spacing:1.55px;transform:scaleX(1.34);margin:0}
    b{height:2px;width:62px;background:linear-gradient(to right,#a7a5b250 0%,#d1cfdd 75%,#fa419d 75%);position:relative}
    b:after{content:'';position:absolute;right:-9px;top:3px;transform:rotate(32deg);width:12px;height:2px;background:#ff4eac;box-shadow:0 0 6px #ff57b8}
    b:last-child{transform:scaleX(-1)}
    main{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:278px 224px 336px;column-gap:22px}
    section{position:relative;overflow:hidden;border-top:1px solid #9694a5}
    img{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:586px}
    h2{display:flex;align-items:center;gap:14px;letter-spacing:.058em;font-size:15px;line-height:24px;color:#c0bdca;margin:2px 6px;position:relative}
    h2:after{content:'';height:1px;background:linear-gradient(90deg,#807d8e,#56546500);width:115px}
    #profil{grid-column:span 2}#profil img{width:744px;top:49%}
    #arriere img{top:46%}
    #face img{top:49%}
    #dessus img,#dessous img{top:52%;width:535px}
    #profil:after,#face:after,#arriere:after{content:'';position:absolute;inset:auto 0 2px;height:25px;background:radial-gradient(ellipse,#000a,transparent 65%)}
    #profil:after{bottom:1px}
   </style><header><b></b><h1>SHAHEEN C</h1><b></b></header>
   <main>${view('face','FACE')}${view('arriere','ARRIÈRE')}${view('profil','PROFIL')}${view('dessus','DESSUS')}${view('dessous','DESSOUS')}</main>`);
   await page.screenshot({path:path.join(dir,dpr===2?'Shaheen-C-5-vues.jpg':'planche.jpg'),quality:96});await page.close();
  }
 }finally{await browser.close()}
})();
