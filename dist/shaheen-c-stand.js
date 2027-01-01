// Stand d'essai indépendant de la sauvegarde et des missions.
export const cockpitTilt=.158;
export function setupRange({T,scene,node,model,panels,paintTexture,sprite,telemetry,loadSound}){
 const vector=(...v)=>new T.Vector3(...v),tau=2*Math.PI;
 const clamp=T.MathUtils.clamp;
 const ray=new T.Raycaster(),displays=Object.keys(panels).map(k=>node('Ecran_'+k));
 let safety=false,muted=false;
 const stick=node('Manche'),eyes=node('Regard'),sensor=new T.PerspectiveCamera(54,1,.028,260);
 const range=new T.Group();scene.add(range);range.visible=false;
 const axes=['G','D'].map(side=>{
  const barrel=node('Canon_'+side),muzzle=node('Emetteur_'+side);
  barrel.attach(muzzle);
  const flash=sprite(muzzle,-.03,0,0,1.36,0);
  return {barrel,muzzle,flash,x:barrel.position.x};
 });
 const glass=node('Verriere').children.find(o=>o.material?.transparent);
 const glassAlpha=glass.material.opacity;
 for(const [name,panel] of Object.entries(panels)){
  const display=node('Ecran_'+name);
  panel.map=new T.CanvasTexture(panel.canvas);
  panel.map.colorSpace=T.SRGBColorSpace;panel.map.flipY=false;
  panel.map.generateMipmaps=false;panel.map.minFilter=T.LinearFilter;
  display.material=new T.MeshBasicMaterial({map:panel.map,toneMapped:false,side:T.DoubleSide});
 }
 // Le relief lointain est un panorama du stand, sans collision à proximité.
 const sky=paintTexture(2048,512,g=>{
  let seed=127;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const t=g.createLinearGradient(0,0,0,512);
  for(const [f,c] of [[0,'#050818'],[.54,'#111936'],[.76,'#354467'],[.875,'#936688'],[.93,'#2c2641'],[1,'#15131f']])t.addColorStop(f,c);
  g.fillStyle=t;g.fillRect(0,0,2048,512);
  for(let i=0;i<690;i++){g.fillStyle='rgba(202,225,255,'+rand()*.78+')';g.fillRect(rand()*2048,rand()*409,rand()*1.6+.6,1.5)}
  for(const [base,amp,color] of [[447,48,'#493951'],[452,32,'#332c47'],[461,27,'#262036']]){
   g.beginPath();g.moveTo(0,512);
   for(let x=0;x<=2048;x+=4){
    const t=x/2048*tau;
    g.lineTo(x,base-amp*(.36+.2*Math.sin(13*t+base)+.2*Math.cos(21*t)+.13*Math.sin(42*t)+.15*rand()));
   }
   g.lineTo(2048,512);g.closePath();g.fillStyle=color;g.fill();
  }
  g.fillStyle='#211d33';
  for(let i=0;i<380;i++){
   const x=rand()*2048,y=463-rand()**5*37;
   g.fillStyle='#1f1c30';g.fillRect(x,y,rand()*12+3,48);
   if(y<442){
    g.fillRect(x+1,y-2,5,3);
    if(i%2===0){g.fillStyle='#ff74a3';g.fillRect(x+1,y,4.7,.8);g.fillStyle='#211d33'}
    for(let k=0;k<8;k++){g.fillStyle=k%3?'#3e425f':'#7884ae';g.fillRect(x+1,y+4+3*k,3.8,.72)}
    g.fillStyle='#211d33';
   }
   if(y<437){g.fillRect(x+2,y-9,1,11);g.fillStyle='#ff659d';g.fillRect(x+1.6,y-9,2,2)}
   for(let j=0;j<7;j++){
    g.fillStyle=rand()>.45?'#ff8ebb':'#a1cfff';
    g.globalAlpha=rand()*.76;g.fillRect(x+6*rand(),y+4+rand()*(468-y),1.6,1.2);
   }
   g.globalAlpha=1;
  }
  const fade=g.createLinearGradient(0,448,0,492);fade.addColorStop(0,'#15131f00');fade.addColorStop(1,'#15131f');
  g.fillStyle=fade;g.fillRect(0,448,2048,64);
 });
 sky.wrapS=T.RepeatWrapping;
 // Projection du panorama à l'infini. Un virage change son azimut, sans parallaxe près des instruments.
 const backdrop=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{sky:{value:sky}},depthTest:false,depthWrite:false,
  vertexShader:`varying vec3 sight;
    void main(){vec3 v=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.);
    sight=v*mat3(viewMatrix);gl_Position=vec4(position.xy,.99999,1.);}`,
  fragmentShader:`uniform sampler2D sky;varying vec3 sight;
    void main(){vec3 d=normalize(sight);
    vec2 uv=vec2(atan(d.z,-d.x)*.31830988+.5,.078+asin(d.y)*1.46);
    gl_FragColor=texture2D(sky,uv);
    #include <colorspace_fragment>
    }`
 }));
 backdrop.renderOrder=-10;backdrop.frustumCulled=false;range.add(backdrop);
 const marker=paintTexture(256,256,g=>{
  g.translate(128,128);g.shadowColor='#ff2967';g.shadowBlur=16;
  for(let j=0;j<4;j++){
   g.rotate(Math.PI/2);g.strokeStyle='#ff567d';g.lineWidth=9;
   g.beginPath();g.arc(0,0,87,.09,1.48);g.stroke();
   g.lineWidth=3;g.strokeStyle='white';g.beginPath();g.moveTo(-20,-97);g.lineTo(0,-77);g.lineTo(20,-97);g.stroke();
  }
  g.strokeStyle='#ff91a4';g.lineWidth=4;g.beginPath();g.arc(0,0,46,0,tau);g.stroke();
  g.fillStyle='#fff';g.fillRect(-6,-6,12,12);
 });
 const targets=[[-37,4.21,0],[-66,4.2,-6.5],[-77,6,9],[-102,8,0],[-26,8,53],[51,5,21],[14,9,-45],[-48,10,-49],[84,11,-27]].map(([x,y,z])=>{
  const sign=new T.Sprite(new T.SpriteMaterial({map:marker,depthWrite:false,transparent:true,toneMapped:false,fog:false}));
  sign.scale.setScalar(3.35);range.add(sign);
  return {sign,x,y,z,cool:0};
 });
 const burst=paintTexture(256,256,g=>{
  g.translate(128,128);
  for(let i=0;i<38;i++){
   g.rotate(2.4);g.fillStyle=i%3?'#ff5089':'#fff';g.fillRect(0,10+(i*19)%53,2+i%4,8+i%6*8);
  }
  const a=g.createRadialGradient(0,0,0,0,0,65);a.addColorStop(0,'#fff');a.addColorStop(.4,'#ff4979aa');a.addColorStop(1,'#ff124400');
  g.fillStyle=a;g.fillRect(-65,-65,130,130);
 });
 const spark=new T.Sprite(new T.SpriteMaterial({map:burst,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 spark.visible=false;range.add(spark);
 const ribbon=paintTexture(8,64,g=>{
  const a=g.createLinearGradient(0,0,0,64);
  for(const [p,c] of [[0,'#ff127100'],[.32,'#ff127155'],[.45,'#ff218acc'],[.485,'#fff'],[.515,'#fff'],[.55,'#ff218acc'],[.68,'#ff127155'],[1,'#ff127100']])a.addColorStop(p,c);
  g.fillStyle=a;g.fillRect(0,0,8,64);
 });
 const beams=axes.map(()=>{
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(12),3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,1,1,0,1,1],2));
  geometry.setIndex([0,1,2,1,3,2]);
  const beam=new T.Mesh(geometry,new T.MeshBasicMaterial({map:ribbon,toneMapped:false,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));
  beam.frustumCulled=false;beam.visible=false;range.add(beam);
  return beam;
 });
 let audio,buffer;
 function enableAudio(){
  if(muted||!window.AudioContext)return;
  if(!audio){
   audio=new AudioContext();
   loadSound().then(data=>audio.decodeAudioData(data)).then(b=>buffer=b).catch(()=>{});
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }
 function sound(point,cam){
  if(muted||!buffer||audio.state!=='running')return;
  const pos=cam.worldToLocal(point.clone());
  const sample=audio.createBufferSource(),gain=audio.createGain(),p=audio.createPanner();
  p.panningModel='equalpower';p.refDistance=4;p.rolloffFactor=.65;
  p.positionX.value=pos.x;p.positionY.value=pos.y;p.positionZ.value=pos.z;
  gain.gain.value=.29;sample.buffer=buffer;sample.playbackRate.value=.95+Math.random()*.1;
  sample.connect(p).connect(gain).connect(audio.destination);sample.start();
  sample.onended=()=>{sample.disconnect();p.disconnect();gain.disconnect()};
 }

 const aim=vector(),forward=vector(),origin=vector(),contact=vector(),point=vector(),edge=vector();
 const s=telemetry;
 let lock=null,delay=0,flash=0,hit=0,refresh=0,salvos=0;
 const reticle=document.getElementById('sight'),fire=document.getElementById('fire');
 const wrap=n=>n-208*Math.round(n/208);
 function draw(force){
  for(const [name,panel] of Object.entries(panels)){
   const key=name==='Armes'?[s.armed,s.overheated,s.hits,Math.round(s.power*100)].join('/'):
    name==='Radar'?[s.range,Math.round(s.sweep*15),s.echoes.length].join('/'):
    [s.speed,s.altitude,s.climb,s.bank,s.heading,s.rpm,Number(s.knots)].map(n=>n.toFixed(3)).join('/');
   if(!force&&panel.key===key)continue;
   panel.key=key;panel.draw(s);panel.map.needsUpdate=true;
  }
 }
 function update(f,cam,dt){
  const {flight,pilot,heading,altitude,speed,rpm,climb,wx,wz,aimYaw,aimPitch,landing}=f;
  range.visible=pilot||flight;
  glass.material.opacity=pilot?.054:glassAlpha;
  stick.rotation.x=model.rotation.x*1.25;stick.rotation.z=speed*.006;
  const h=heading+aimYaw;
  model.updateWorldMatrix(true,true);
  eyes.getWorldPosition(origin);
  forward.set(-Math.cos(h)*Math.cos(aimPitch),Math.sin(aimPitch),Math.sin(h)*Math.cos(aimPitch));
  if(pilot){
   sensor.aspect=f.aspect;sensor.fov=2*Math.atan(Math.max(.423,.625/f.aspect))*180/Math.PI;
   sensor.position.copy(origin);
   // Le siège et ses écrans suivent exactement le roulis et le tangage de la cellule.
   const tilt=cockpitTilt-aimPitch;
   sensor.up.set(0,1,0).transformDirection(model.matrixWorld);
   point.set(-Math.cos(aimYaw)*Math.cos(tilt),-Math.sin(tilt),Math.sin(aimYaw)*Math.cos(tilt));
   sensor.lookAt(point.transformDirection(model.matrixWorld).add(origin));
   sensor.updateProjectionMatrix();cam=sensor;
  }
  cam.updateMatrixWorld();
  const ready=flight&&!landing&&altitude>=.74;
  const armed=ready&&!safety;
  Object.assign(s,{armed,altitude,speed,heading,climb,rpm,bank:-model.rotation.x,elevation:-model.rotation.z});
  s.sweep+=dt*1.7;s.echoes.length=0;lock=null;
  let best=.078;
  for(const t of targets){
   const dx=wrap(t.x-wx),dz=wrap(t.z-wz);
   t.cool=Math.max(0,t.cool-dt);t.sign.position.set(dx,t.y,dz);
   point.copy(t.sign.position).sub(origin);
   const d=point.length();
   t.sign.visible=flight&&d>3&&d<105&&!t.cool;
   if(!t.sign.visible)continue;
   t.sign.material.opacity=clamp((105-d)/25,0,.92);
   t.forward=-dx*Math.cos(heading)+dz*Math.sin(heading);
   t.lateral=-dx*Math.sin(heading)-dz*Math.cos(heading);
   t.locked=false;s.echoes.push(t);
   const angle=1-forward.dot(point.normalize());
   if(armed&&d>6&&angle<best*best*.5){
    lock=t;best=Math.sqrt(2*angle);
   }
  }
  aim.copy(origin).addScaledVector(forward,96);
  if(lock){aim.copy(lock.sign.position);lock.locked=true}
  else if(aim.y<0)aim.copy(origin).addScaledVector(forward,-origin.y/forward.y);
  delay=Math.max(0,delay-dt);flash=Math.max(0,flash-dt);hit=Math.max(0,hit-dt);
  if((!f.trigger&&!delay)||s.overheated)s.power=Math.min(1,s.power+dt*.43);
  if(s.overheated&&s.power>=.98)s.overheated=false;
  const shot=armed&&f.trigger&&!delay&&!s.overheated;
  if(shot){
   salvos++;flash=.145;delay=.194;s.power=Math.max(0,s.power-.1112);
   if(s.power<.07){s.power=0;s.overheated=true}
   if(lock){
    s.hits++;lock.cool=3.6;hit=.33;
    contact.copy(aim);contact.x+=wx;contact.z+=wz;
   }
   fire.dataset.salvos=String(salvos);fire.dataset.hits=String(s.hits);
  }
  for(let i=0;i<2;i++){
   const {barrel,muzzle,flash:light,x}=axes[i],beam=beams[i];
   barrel.position.x=x+.072*flash/.145;light.material.opacity=flash*8;
   if(shot){
    muzzle.getWorldPosition(point);sound(point,cam);
    const dir=aim.clone().sub(point);
    edge.crossVectors(dir,cam.position.clone().sub(point)).normalize();
    const p=beam.geometry.attributes.position;
    for(let j=0;j<4;j++){
     const v=(j<2?point:aim).clone().addScaledVector(edge,(j%2?1:-1)*(j<2?.13:.31));
     p.setXYZ(j,v.x,v.y,v.z);
    }
    p.needsUpdate=true;
   }
   beam.visible=flash>0;beam.material.opacity=Math.min(1,flash*13);
  }
  spark.visible=hit>0;
  if(hit){
   spark.position.set(contact.x-wx,contact.y,contact.z-wz);
   spark.scale.setScalar(2.4+(1-hit/.33)*4);spark.material.opacity=Math.min(1,hit*6);
  }
  point.copy(aim).project(cam);
  reticle.hidden=!flight||point.z>1||point.z<0||Math.abs(point.x)>.98||Math.abs(point.y)>.96;
  if(!reticle.hidden){
   reticle.style.left=(50+50*point.x)+'%';reticle.style.top=(50-50*point.y)+'%';
   reticle.classList.toggle('lock',!!lock);reticle.classList.toggle('impact',hit>0);
  }
  fire.disabled=!armed;
  fire.classList.toggle('safe',ready&&safety);
  const caption=safety?'Sûreté':s.overheated?'Recharge':'Tir';
  if(fire.lastElementChild.textContent!==caption)fire.lastElementChild.textContent=caption;
  fire.style.setProperty('--charge',Math.round(s.power*100)+'%');
  refresh-=dt;
  if(refresh<=0||shot||s.armed!==fire.wasArmed||!flight){
   draw(false);refresh=pilot?.066:.135;fire.wasArmed=s.armed;
  }
  return cam;
 }
 function reset(){
  safety=false;delay=hit=flash=salvos=0;s.hits=0;s.power=1;s.overheated=false;
  for(const t of targets)t.cool=0;
  fire.dataset.salvos=fire.dataset.hits='0';
 }
 draw(true);
 function screenAt(x,y){
  ray.setFromCamera({x,y},sensor);
  return ray.intersectObjects(displays,false)[0]?.object.name;
 }
 function switchMode(screen,flight){
  if(screen==='Ecran_Radar')s.range=s.range===120?60:120;
  if(screen==='Ecran_Vol')s.knots=!s.knots;
  if(screen==='Ecran_Armes'&&flight)safety=!safety;
  refresh=0;
  return {range:s.range,unit:s.knots?'kt':'km/h',safety};
 }
 function mute(value){
  muted=value;
  if(muted&&audio)audio.suspend().catch(()=>{});
  if(!muted)enableAudio();
 }
 return {update,reset,enableAudio,mute,screenAt,switchMode};
}
