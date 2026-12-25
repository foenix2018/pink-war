// Interlude III : balles traçantes, impacts, explosions et marques d'obus. Tout est en lots fixes : aucune création pendant l'assaut.
export function creerEffets(T,scene,{compact=false,sol=30.6}={}){
 const racine=new T.Group();racine.name='Interlude III / effets';scene.add(racine);
 // Bouffée irrégulière (volutes superposées, bord mangé) : un simple disque dégradé se lisait comme une bille.
 const doux=(()=>{const N=128,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let k=7;const al=()=>(k=(k*16807)%2147483647)/2147483647;
  for(let i=0;i<54;i++){const a=al()*6.283,l=Math.sqrt(al())*N*.30,x=N/2+Math.cos(a)*l,y=N/2+Math.sin(a)*l,r=N*(.07+.13*al())*(1-l/(N*.62)),d=g.createRadialGradient(x,y,0,x,y,r),v=120+Math.round(135*al());d.addColorStop(0,`rgba(${v},${v},${v},.34)`);d.addColorStop(.6,`rgba(${v},${v},${v},.13)`);d.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=d;g.fillRect(0,0,N,N);}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;})();
 const lot=(n,mat,nom,geo=new T.PlaneGeometry(1,1))=>{const m=new T.InstancedMesh(geo,mat,n);m.name=nom;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);m.instanceColor.setUsage(T.DynamicDrawUsage);racine.add(m);return m;};
 const NT=compact?40:64,NP=compact?90:170;
 const traits=lot(NT,new T.MeshBasicMaterial({color:0xffffff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false}),'traçantes',new T.BoxGeometry(1,1,1));
 const feu=lot(NP,new T.MeshBasicMaterial({map:doux,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false}),'feu'),fumee=lot(NP,new T.MeshBasicMaterial({map:doux,transparent:true,opacity:.42,depthWrite:false}),'fumée');
 const T_=Array.from({length:NT},()=>({vie:0})),F=Array.from({length:NP},()=>({vie:0})),S=Array.from({length:NP},()=>({vie:0}));let it=0,jf=0,js=0;
 const M=new T.Matrix4(),q=new T.Quaternion(),p=new T.Vector3(),e=new T.Vector3(),c=new T.Color(),AV=new T.Vector3(0,0,1),d=new T.Vector3(),r=new T.Quaternion(),h=(a,b)=>a+(b-a)*Math.random();
 const vide=new T.Matrix4().makeScale(0,0,0);
 // douilles éjectées par l'ADMT : elles tombent, rebondissent une fois et restent un moment sur la dalle
 const ND=compact?24:48,douilles=lot(ND,new T.MeshStandardMaterial({color:0xb58a45,roughness:.35,metalness:.85}),'douilles',new T.CylinderGeometry(.014,.016,.085,8)),D=Array.from({length:ND},()=>({vie:0}));let jd=0;douilles.castShadow=false;
 // cercle au sol sous un obus qui tombe
 // Une bouffée ne remplit jamais l'écran : elle s'efface en approchant de l'œil, comme une fumée que l'on traverse.
 const pres=(p,camera)=>{const l=p.distanceTo(camera.position);return l>7?1:Math.max(.02,(l-1.4)/5.6);};
 const cercles=Array.from({length:4},()=>{const m=new T.Mesh(new T.RingGeometry(.975,1,72),new T.MeshBasicMaterial({color:0xff3b2a,transparent:true,opacity:.8,depthWrite:false,toneMapped:false,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.visible=false;racine.add(m);return m;});
 // repères d'assaillants, visibles depuis l'ADMT seulement
 const NM=24,gm=new T.BufferGeometry(),pm=new Float32Array(NM*3);gm.setAttribute('position',new T.BufferAttribute(pm,3).setUsage(T.DynamicDrawUsage));const chevron=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.fillStyle='#ff4636';g.strokeStyle='#1a0506';g.lineWidth=3;g.beginPath();g.moveTo(5,8);g.lineTo(27,8);g.lineTo(16,25);g.closePath();g.stroke();g.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;})();
 const marques=new T.Points(gm,new T.PointsMaterial({map:chevron,size:11,sizeAttenuation:false,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));marques.frustumCulled=false;marques.renderOrder=9;marques.visible=false;racine.add(marques);
 const api={racine,
  reperer(liste,voir,dpr=1){marques.visible=voir;if(!voir)return;marques.material.size=11*dpr;let n=0;for(const e of liste){if(n>=NM)break;pm.set([e.x,e.y+e.T.haut+.75,e.z],n++*3);}gm.setDrawRange(0,n);gm.attributes.position.needsUpdate=true;},
  trait(a,b,{couleur=0xffb070,vitesse=230,longueur=3.4,epaisseur=.035}={}){const L=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)||1,o=T_[it++%NT];Object.assign(o,{vie:L/vitesse,t:0,ax:a.x,ay:a.y,az:a.z,dx:(b.x-a.x)/L,dy:(b.y-a.y)/L,dz:(b.z-a.z)/L,L,vitesse,longueur,epaisseur,couleur});},
  bouffee(x,y,z,{n=3,taille=.5,couleur=0x8a7f74,feu:f=0,vy=1.2,duree=.9,etale=.5}={}){
   for(let i=0;i<n;i++)Object.assign(S[js++%NP],{vie:duree*h(.7,1.3),max:duree*1.3,x:x+h(-etale,etale)*.4,y:y+h(0,.3),z:z+h(-etale,etale)*.4,vx:h(-etale,etale),vy:h(.4,1)*vy,vz:h(-etale,etale),s:taille*h(.6,1.2),g:1.5,couleur,rot:h(0,6)});
   for(let i=0;i<f;i++)Object.assign(F[jf++%NP],{vie:duree*h(.18,.4),max:duree*.4,x:x+h(-etale,etale)*.3,y:y+h(0,.35),z:z+h(-etale,etale)*.3,vx:h(-1,1)*etale*2,vy:h(.3,1.6),vz:h(-1,1)*etale*2,s:taille*h(.5,1),g:1.2,couleur:i%3?0xff8a3a:0xffe0a0,rot:h(0,6)});},
  explosion(x,y,z,k=1){api.bouffee(x,y+.3,z,{n:compact?7:12,taille:1.5*k,couleur:0x4c4540,feu:compact?6:10,vy:3.2,duree:1.9,etale:1.5*k});},
  douille(pivot,q,cote){const o=D[jd++%ND];d.set(cote*.32,-.05,-.1).applyQuaternion(q).add(pivot);e.set(cote*h(1.2,2),h(.6,1.4),h(-.8,-.2)).applyQuaternion(q);Object.assign(o,{vie:7,x:d.x,y:d.y,z:d.z,vx:e.x,vy:e.y,vz:e.z,a:h(0,6),b:h(0,6),va:h(-14,14)});},
  flash(x,y,z,s=.6,couleur=0xffc27a){Object.assign(F[jf++%NP],{vie:.05,max:.05,x,y,z,vx:0,vy:0,vz:0,s,g:0,couleur,rot:h(0,6)});},
  obus(liste,sol){cercles.forEach((m,i)=>{const o=liste[i];m.visible=!!o;if(!o)return;m.position.set(o.x,sol+.03,o.z);const k=1+Math.max(0,o.reste)*.55;m.scale.set(2.6*k,2.6*k,1);m.material.opacity=.45+.35*Math.sin(o.reste*9);});},
  avancer(dt,camera){
   for(let i=0;i<NT;i++){const o=T_[i];if(o.vie>0){o.t+=dt;o.vie-=dt;const fin=Math.min(o.L,o.t*o.vitesse+o.longueur*.5),deb=Math.max(0,fin-o.longueur),l=fin-deb;if(o.vie<=0||l<=.01){o.vie=0;traits.setMatrixAt(i,vide);continue;}const m=(deb+fin)/2;p.set(o.ax+o.dx*m,o.ay+o.dy*m,o.az+o.dz*m);const g=1+p.distanceTo(camera.position)*.022;traits.setMatrixAt(i,M.compose(p,q.setFromUnitVectors(AV,d.set(o.dx,o.dy,o.dz)),e.set(o.epaisseur*g,o.epaisseur*g,l)));traits.setColorAt(i,c.setHex(o.couleur));}else traits.setMatrixAt(i,vide);}
   for(const [L,m,brille] of [[F,feu,1],[S,fumee,0]]){for(let i=0;i<NP;i++){const o=L[i];if(o.vie>0){o.vie-=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.vx*=1-dt*1.4;o.vz*=1-dt*1.4;const a=Math.max(0,o.vie/o.max),s=o.s*(1+o.g*(1-a))*(brille?1:Math.min(1,a*3))*pres(p.set(o.x,o.y,o.z),camera);m.setMatrixAt(i,M.compose(p,q.copy(camera.quaternion).multiply(r.setFromAxisAngle(AV,o.rot)),e.set(s,s,s)));c.setHex(o.couleur);if(brille)c.multiplyScalar(.35+a);m.setColorAt(i,c);}else m.setMatrixAt(i,vide);}m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;}
   for(let i=0;i<ND;i++){const o=D[i];if(o.vie<=0){douilles.setMatrixAt(i,vide);continue;}o.vie-=dt;o.vy-=9.8*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.a+=o.va*dt;if(o.y<sol+.016&&o.vy<0&&o.z<-9.2){o.y=sol+.016;if(o.vy<-1.2){o.vy*=-.28;o.vx*=.5;o.vz*=.5;o.va*=.5;}else{o.vy=o.vx=o.vz=o.va=0;o.a=Math.PI/2;}}douilles.setMatrixAt(i,M.compose(p.set(o.x,o.y,o.z),q.setFromAxisAngle(d.set(Math.cos(o.b),0,Math.sin(o.b)),o.a),e.set(1,1,1)));}douilles.instanceMatrix.needsUpdate=true;
   traits.instanceMatrix.needsUpdate=traits.instanceColor.needsUpdate=true;},
  vider(){for(const L of [T_,F,S,D])for(const o of L)o.vie=0;for(const m of cercles)m.visible=false;}};
 return api;
}
const SONS={sirene:'assets/sfx/siren-distant.mp3',a:'audio/cc0-guns/mosin-0.wav',b:'audio/cc0-guns/mosin-1.wav',loin1:'audio/cc0-guns/sks-0.wav',loin2:'audio/cc0-guns/sks-1.wav',boum1:'audio/blast/Explode1.mp3',boum2:'audio/blast/Explode2.mp3',gravats:'audio/blast/Debris.mp3',culasse:'audio/cc0-mechanical/contact-fin.wav',vapeur:'audio/cc0-machinery/air-vent.mp3',tourne:'audio/cc0-machinery/loop-servo.ogg',levier:'audio/cc0-controls/power-a.wav'};
/** Enregistrements CC0 déjà livrés avec le jeu ; sans son disponible, l'assaut continue en silence. */
export function creerSons(contexte){
 const tampons={},pistes={};let bus=null;const pret=ctx=>{if(bus?.context===ctx)return bus;const c=ctx.createDynamicsCompressor();c.threshold.value=-12;c.ratio.value=9;c.attack.value=.002;c.release.value=.14;c.connect(ctx.destination);return bus=c;};
 const vif=()=>{const c=contexte();return c&&c.state==='running'?c:null;};
 const api={async preparer(){const ctx=contexte();if(!ctx||api.fait)return;api.fait=true;await Promise.all(Object.entries(SONS).map(async([k,f])=>{try{const r=await fetch(new URL(f,import.meta.url));if(r.ok)tampons[k]=await ctx.decodeAudioData(await r.arrayBuffer());}catch{}}));},
  coup(k,volume=1,ton=1,grave=0,duree=0){const ctx=vif();if(!ctx||!tampons[k])return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=tampons[k];s.playbackRate.value=ton;g.gain.value=volume;let n=s;if(grave){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=grave;n=s.connect(f);}n.connect(g).connect(pret(ctx));s.start();if(duree){g.gain.setTargetAtTime(0,ctx.currentTime+duree,.05);s.stop(ctx.currentTime+duree+.4);}},
  boucle(k,volume,ton=1,fondu=.12){const ctx=vif();let p=pistes[k];if(!ctx)return;if(!p){if(volume<=.001||!tampons[k])return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=tampons[k];s.loop=true;g.gain.value=0;s.connect(g).connect(pret(ctx));s.start();p=pistes[k]={s,g};}p.g.gain.setTargetAtTime(volume,ctx.currentTime,fondu);p.s.playbackRate.setTargetAtTime(ton,ctx.currentTime,.08);if(volume<=.001){delete pistes[k];try{p.s.stop(ctx.currentTime+1);}catch{}}},
  tirADMT(n){api.coup(n%2?'a':'b',.62,.62+Math.random()*.05,3200,.17);api.coup('culasse',.16,1.5);},
  loin(d){api.coup(Math.random()<.5?'loin1':'loin2',Math.max(.03,.20-d*.0022),.9+Math.random()*.25,2300,.22);},
  /** sifflement d'un obus : note qui descend jusqu'à l'impact */
  siffle(t=3){const ctx=vif();if(!ctx)return;const o=ctx.createOscillator(),g=ctx.createGain(),n=ctx.currentTime;o.type='sine';o.frequency.setValueAtTime(2300,n);o.frequency.exponentialRampToValueAtTime(520,n+t);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(.085,n+t*.75);g.gain.setTargetAtTime(0,n+t-.06,.02);o.connect(g).connect(pret(ctx));o.start(n);o.stop(n+t+.2);},
  explosion(d=0){api.coup(Math.random()<.5?'boum1':'boum2',Math.max(.08,.95-d*.012),.8+Math.random()*.15);if(d<8)api.coup('gravats',.5);},
  arreter(){for(const k of Object.keys(pistes))api.boucle(k,0);}};
 return api;
}
