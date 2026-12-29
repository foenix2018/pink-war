// Port 4173 • python3 -m http.server 4173 --directory dist. M07_BASE=5bf4bd70 pour figer la référence du jeu.
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process');
const views=[
 ['lisiere',-84,94,-84,82,3.55],['camion',-78,86,-72,90,1.74],['sentier',-85,73,-80,57,2],
 ['sousbois',-80,55,-70,30,2],['epars',-67,25,-61,14,1.58],['rive',-46,8,-22,5,2.4],
 ['gue',-32,6,-14,8,2.57],['treuil',-17,11,-14,7.5,1.55],['ruines',-1,-10,11,-29,4.35],
 ['vanne',12.8,-20.6,8.5,-25.5,2.62],['moulin',13,-24.3,12,-32,2.7],['arcades',10,-37,17,-52,5.75],
 ['cascade',14,-47,19,-68,6],['faille',26,-61,25.5,-70,2.37],['toise',26,-66.8,25,-71,1.8],
 ['galerie',27,-73.5,31,-81,1.66],['grotte',36,-85,47,-89,1.8],['relais',51,-89,59,-91,2.12],
 ['turbine',57,-91,60,-92,1.55],['veille',63,-88.9,81,-88.9,1.8],['controle',82,-89,88,-87,1.46],
 ['centre',27,-44,37,-31,5.59],['facade',31,-24,36,-26,4.6],['journal',47,-17,52,-20,2.72],
 ['serveurs',75,-20.56,75,-26,2.45],['baies',75,-26,75,-39,1.83],['archives',75,-5.7,75,-11,2.24],['dossier',74.1,-10,77,-9.6,1.47],
 ['cour',26,3,44,3,2.44],['infirmerie',45.27,1.28,45.27,-4,1.53],['triage',53,6,56,22,2.44],
 ['liaison',56,24,58,32,1.93],['extraction',68,23,71,33,3.5],['aqueduc',72,35,90,46,5.1],['sortie',85,50,96,55,2.64]
];
(async()=>{
 const dir=process.argv[2];fs.mkdirSync(dir,{recursive:true});
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 try{
 const p=await b.newPage({viewport:{width:1080,height:608}});
 p.on('pageerror',console.error);p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,200))});
 p.on('response',r=>{if(!r.ok())console.log(r.status(),r.url())});
 if(process.env.M07_BASE)await p.route(/\/(m07-art|m07-layout|m07-mission|m07-forest-depth|foret)\.js(\?.*)?$/,r=>{
 const file=new URL(r.request().url()).pathname;
 return r.fulfill({contentType:'text/javascript',body:execFileSync('git',['show',process.env.M07_BASE+':dist'+file])});
 });
 await p.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}));
 await p.goto('http://127.0.0.1:4173/blank.html');
 const report=await p.evaluate(async()=>{
 const T=await import('./vendor/three.webgpu.min.js'), {WebGLRenderer}=await import('./vendor/three.module.min.js'),{createM07Art}=await import('./m07-art.js'),L=await import('./m07-layout.js');
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(70,1080/608,.06,3600),renderer=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(1080,608);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;scene.add(camera);
 const art=createM07Art(T,scene,{quality:'low',iphone:true});art.build(L.buildCollisions());await art.ready;
 const lamp=new T.SpotLight(0xf4f1e6,0,30,.46,.6,1.15);lamp.position.set(.12,.05,0);lamp.target.position.set(0,-.4,-6);camera.add(lamp,lamp.target);
 const meshes=[];scene.updateMatrixWorld(true);
 scene.traverse(o=>{if(!o.isMesh)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
 meshes.push([o.name,o.parent.name,o.material.name,o.material.type,o.isInstancedMesh?o.count:0,(g.index?.count||g.attributes.position.count)/3,...bb.min.toArray(),...bb.max.toArray()])});
 const height=(x,z)=>z<=-66&&x>20?2.858:L.walkHeight(x,z);
 window.show=([id,x,z,X,Z,h],i)=>{
 const y=height(x,z);
 camera.position.set(x,y+1.67,z);camera.lookAt(X,y+h,Z);const player={x,z,elevation:y};
 lamp.intensity=(i>=14&&i<=20)?55:0;
 art.setMillFlow(i>=10);art.world.grotte?.controlBarrier?.set(i>=20,false);
 for(let j=0;j<12;j++){art.world.centre.clinicDoor.update(.1,player,[]);art.update(10+j*.1,.1,camera,player)}
 renderer.render(scene,camera);return {img:renderer.domElement.toDataURL('image/jpeg',.952),info:renderer.info.render,y};
 };
 return {meshes,stats:art.stats().sources};
 });
 fs.writeFileSync(dir+'/report.json',JSON.stringify(report));console.log(report.meshes.length,report.stats);
 for(const [i,v]of views.entries()){if(process.argv[3]&&!process.argv.slice(3).includes(v[0]))continue;
 const r=await p.evaluate(([v,i])=>show(v,i),[v,i]);console.log(i,v[0],r.info.calls,r.info.triangles,r.y.toFixed(2));
 fs.writeFileSync(dir+'/'+String(i+1).padStart(2,'0')+'-'+v[0]+'.jpg',Buffer.from(r.img.split(',')[1],'base64'));}
 }finally{await b.close()}
})()
