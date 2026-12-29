// Exécuter avec Playwright, Chromium et le serveur "npm start" sur le port 4173.
// M06_BASE=5a85621 node tools/coeur-capture.cjs ../avant
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process');
const views=[
 ['voie',0,1.66,88,0,5.1,66],['rail',-8,1.68,86,23,3.8,92],['breche',-22,1.62,84,-54,5.3,80],
 ['ferraille',-37,1.66,77,-62,3.6,61],['presse',-56,1.64,55,-56,2,62],['tri',-76.58,1.65,38,-76.58,1.4,32],
 ['portail',3.3,1.66,75,1,3.8,66],['coulee',1,1.69,61,1,5,14],['four',-7,1.65,24,-12,4,4],
 ['securite',-23.78,1.68,-6.8,-23.78,1.35,-12],['cabine',-5,1.66,47,-25,5.86,49],['varenne',-18.2,6.14,48,-26,5.93,48],
 ['chaine',43,1.64,30,69,4.7,30],['convoyeur',58,1.66,50,68,4,20],['relais',46,1.67,55,50,2.4,60],
 ['diagnostic',48,1.6,17.2,42,1.48,17.2],['pont',91,1.66,5,89,6,-14],['kim',75,7.66,-15,58,8.2,-15],
 ['seuil',10,1.67,-9,10,3.6,-21],['coeur',10,1.7,-26,0,6,-70],['n08',-10,1.67,-51,0,5,-70],['archives',0,1.7,-59,0,1.86,-64],
 ['quai',-62,1.65,-68,-82,3.4,-61],['nox',-72,1.52,-62,-74,.57,-64],['expedition',-68,1.66,-60.9,-62,1.46,-60.9],['extraction',-77,1.67,-65,-92,2.1,-70]
];
(async()=>{
 const dir=process.argv[2];fs.mkdirSync(dir,{recursive:true});
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 try{
 const p=await b.newPage({viewport:{width:1080,height:608}});
 p.on('pageerror',console.error);p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,200))});
 p.on('response',r=>{if(!r.ok())console.log(r.status(),r.url())});
 if(process.env.M06_BASE)await p.route(/\/(m06-art|m06-layout|m06-story|m06-narrative-props|m06-horizon)\.js(\?.*)?$/,r=>{
 const file=new URL(r.request().url()).pathname;
 return r.fulfill({contentType:'text/javascript',body:execFileSync('git',['show',process.env.M06_BASE+':dist'+file])});
 });
 await p.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}));
 await p.goto('http://127.0.0.1:4173/blank.html');
 const report=await p.evaluate(async()=>{
 const T=await import('./vendor/three.webgpu.min.js'), {WebGLRenderer}=await import('./vendor/three.module.min.js'), {createM06Art}=await import('./m06-art.js'),L=await import('./m06-layout.js'), {buildMaintenancePost}=await import('./veille-props.js'),{createFoundryVigie}=await import('./m06-foundry-vigie.js');
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(70,1080/608,.06,670),renderer=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(1080,608);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;scene.add(camera);
 const art=createM06Art(T,scene,{quality:'low'});await art.prepareYard();art.build(L.buildCollisions());
 const post=buildMaintenancePost(T,L.VEILLE_POST);scene.add(post.group);art.narrativeKit?.upgradeMaintenance(post.group);
 art.applyTail?.();await art.ready;
 const vigie=createFoundryVigie(T,scene),lamp=new T.SpotLight(0xf4f1e6,0,30,.46,.6,1.15);lamp.position.set(.12,.05,0);lamp.target.position.set(0,-.4,-6);camera.add(lamp,lamp.target);
 const meshes=[];scene.updateMatrixWorld(true);
 scene.traverse(o=>{if(!o.isMesh)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
 meshes.push([o.name,o.parent.name,o.material.name,o.material.map?.image?.src?.split('/').pop()?.slice(-70),o.isInstancedMesh?o.count:0,(g.index?.count||g.attributes.position.count)/3,...bb.min.toArray(),...bb.max.toArray()])});
 window.show=([id,x,y,z,X,Y,Z],i)=>{
 camera.position.set(x,y,z);camera.lookAt(X,Y,Z);const player={x,z,elevation:y-1.66};
 lamp.intensity=L.AREAS.find(a=>a.id===L.areaAt(x,z))?.roof?55:0;
 L.DOORS.forEach((d,j)=>art.setDoor(d.id,i>=[7,18,22][j]));art.setLine(i<16);art.setCraneParked(i>=16);
 art.setCircuit(i>=16?['disj-1','disj-2','disj-3']:[]);
 vigie.update({player,time:12,blocked:()=>false},i>=16?['disj-1']:[]);
 for(let j=0;j<20;j++)art.update(10+j*.1,.1,camera,player);
 renderer.render(scene,camera);return {img:renderer.domElement.toDataURL('image/jpeg',.95),info:renderer.info.render};
 };
 return {meshes,stats:art.stats()};
 });
 fs.writeFileSync(dir+'/report.json',JSON.stringify(report));console.log(report.meshes.length,report.stats.ember);
 for(const [i,v]of views.entries()){if(process.argv[3]&&!process.argv.slice(3).includes(v[0]))continue;
 const r=await p.evaluate(([v,i])=>show(v,i),[v,i]);console.log(i,v[0],r.info.calls,r.info.triangles);
 fs.writeFileSync(dir+'/'+String(i+1).padStart(2,'0')+'-'+v[0]+'.jpg',Buffer.from(r.img.split(',')[1],'base64'));}
 }finally{await b.close()}
})()
