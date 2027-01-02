// AEGIS T-01 roulant : assemble le modèle Blender à roues mobiles, les sphères dans leurs logements et la personne à bord.
import {createCompanionModel} from './companion-model.js';
import {T01} from './t01-conduite.js';
const borne=(v,a,b)=>Math.max(a,Math.min(b,v)),doux=k=>k*k*(3-2*k);
export const T01_ROUTE=new URL('./assets/aegis-rd/aegis-t01-route.glb.gz?v=1',import.meta.url),T01_ESSAI=new URL('./assets/aegis-rd/aegis-t01-essai.glb.gz?v=1',import.meta.url);
/** Repères de la caisse : avant −Z, droite +X, zéro au sol sous le centre. Lus sur les ancrages du modèle. */
export const MAT=.62,PLATEAU=1.387,OEIL=Object.freeze({x:-.342,y:1.915,z:-.43}),PIVOT=Object.freeze({x:0,y:1.796,z:1.541});
export async function lireGLB(url){
 const [{GLTFLoader},r]=await Promise.all([import('./vendor/s19-gltf-loader.js?v=20261124b'),fetch(url)]);if(!r.ok)throw Error('T-01 : '+r.status);
 const brut=await r.arrayBuffer(),z=new Uint8Array(brut),buf=z[0]===31&&z[1]===139?await new Response(new Blob([brut]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():brut;
 return (await new GLTFLoader().parseAsync(buf,'')).scene;
}
export function monterVehicule(T,scene,glb,{hero='ghju'}={}){
 const racine=new T.Group();racine.name='AEGIS T-01 / essai routier';racine.rotation.order='YXZ';scene.add(racine);
 const caisse=new T.Group(),sol=new T.Group(),modele=new T.Group(),train=new T.Group();racine.add(caisse,sol);modele.rotation.y=train.rotation.y=-Math.PI/2;caisse.add(modele);sol.add(train);
 const pieces=new Map();glb.traverse(o=>{if(o.name)pieces.set(o.name,o);});const N=n=>{const o=pieces.get(n);if(!o)throw Error('AEGIS T-01 / pièce absente '+n);return o;};
 const avG=N('Direction_G'),avD=N('Direction_D'),arG=N('Roue_AR_G'),arD=N('Roue_AR_D'),roues=[N('Roue_AV_G'),N('Roue_AV_D'),arG,arD],essieux=[avG,avD,arG,arD],azimut=N('Azimut'),canon=N('Canon'),sortie=N('Sortie'),flash=N('Impulsion'),bouclier=N('Bouclier'),volant=N('Volant');
 for(const o of essieux)train.add(o);
 for(const o of [N('Vehicule'),volant,azimut,bouclier,N('Poste_GAB1'),N('Poste_CAR14')])modele.add(o);
 canon.attach(flash);const flashX=flash.position.x,hautAzimut=azimut.position.y,reculX=canon.position.x,hautRoues=essieux.map(o=>o.position.y),qVolant=volant.quaternion.clone(),axeVolant=new T.Vector3(22,10,0).normalize(),qt=new T.Quaternion();
 const mailles=[];glb.updateMatrixWorld(true);
 racine.traverse(o=>{if(!o.isMesh)return;mailles.push(o);const fin=o.material.transparent;o.material.envMapIntensity=1.9;o.castShadow=!fin;o.receiveShadow=!fin;if(fin){o.material=o.material.clone();o.material.depthWrite=false;}});
 for(const g of [bouclier,flash])g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=false;o.material=o.material.clone();if(g===bouclier){o.renderOrder=3;o.material.transparent=true;o.material.depthWrite=false;o.material.side=T.DoubleSide;}}});
 bouclier.visible=flash.visible=false;
 // Vraies sphères du jeu dans les logements : la bille d'exposition du banc est retirée, le socle lumineux et le dôme restent.
 const postes={};
 for(const [id,poste,proj,defensive] of [['gaby','Poste_GAB1','Gaby',true],['cara','Poste_CAR14','Cara',false]]){
  const socle=N(poste),dome=N(proj),boule=new T.Group(),teinte=defensive?0xff65b1:0x57baff;socle.add(boule);boule.scale.setScalar(.62);
  dome.traverse(o=>{if(o.isMesh&&!/Projection/.test(o.material.name))o.visible=false;else if(o.isMesh){o.material=o.material.clone();o.userData.op=o.material.opacity;}});
  const anneau=new T.Mesh(new T.TorusGeometry(.165,.007,8,40),new T.MeshBasicMaterial({color:teinte,toneMapped:false}));anneau.rotation.x=Math.PI/2;anneau.position.y=.012;socle.add(anneau);
  const model=createCompanionModel(T,boule,defensive);
  postes[id]={id,socle,dome,boule,model,anneau,k:0,voulu:false,cote:defensive?-1:1};dome.visible=boule.visible=false;
 }
 const phares=new T.SpotLight(0xdfe8ff,0,46,.46,.55,1.35);phares.position.set(0,1.12,-2.3);phares.target.position.set(0,.35,-20);phares.castShadow=false;caisse.add(phares,phares.target);
 const fut=N('Mat');let mat=0,recul=0,eclat=0,tFlash=0,personne=null,t=0;
 const v=new T.Vector3(),tete={os:null,s:null};
 const api={racine,caisse,modele,mailles,postes,phares,azimut,canon,sortie,
  get mat(){return mat;},get mains(){return mains;},get personne(){return personne;},
  seatPose(poste,az=0){return poste==='tireur'?{x:Math.sin(az)*.74,y:PLATEAU,z:PIVOT.z+Math.cos(az)*.74}:{x:OEIL.x,y:.62,z:-.36};},
  beginMontage(){if(!personne)return;if(tete.os)tete.os.scale.setScalar(1);personne.root.visible=true;racine.updateMatrixWorld(true);if(personne.root.parent!==caisse)caisse.attach(personne.root);},
  animerAcces(temps,dt,pos,yaw,access){if(!personne)return;if(tete.os)tete.os.scale.setScalar(1);personne.root.visible=true;personne.update(temps,dt,{position:{x:pos.x,z:pos.z,elevation:pos.y,grounded:false},yaw,velocity:{x:0,y:0,z:0},moving:true,speed:1.1,ground:()=>pos.y,station:null,access,visible:true,followCampaign:false});personne.root.position.set(pos.x,pos.y,pos.z);personne.root.rotation.set(0,yaw,0);personne.root.updateWorldMatrix(true,true);},
  finDescente(){if(!personne)return;personne.root.updateWorldMatrix(true,true);scene.attach(personne.root);if(tete.os)tete.os.scale.setScalar(1);personne.setSpots({});},
  animerAPied(temps,dt,p,premiere,ground){if(!personne)return;if(tete.os)tete.os.scale.setScalar(1);personne.update(temps,dt,{position:{x:p.x,z:p.z,elevation:p.elevation,grounded:p.grounded,verticalSpeed:p.vy||0},yaw:p.yaw,velocity:{x:p.vx,y:p.vy,z:p.vz},speed:p.speed,moving:p.speed>.08,sprint:p.speed>2.65,crouched:p.crouched,ground,station:null,visible:true});if(tete.os)tete.os.scale.setScalar(premiere?.001:1);},
  /** Pose l'engin d'après la conduite : châssis sur le terrain, caisse sur ses ressorts, chaque roue au sol. */
  poser(e){
   racine.position.set(e.x,e.y,e.z);racine.rotation.set(e.pente||0,e.yaw,-(e.devers||0));
   caisse.rotation.set(borne(e.tangage,-.07,.07),0,borne(e.roulis,-.08,.08));caisse.position.y=-.012*Math.abs(e.ax)/6;
   const lp=Math.sin(e.pente||0),ld=Math.sin(e.devers||0);
   essieux.forEach((o,i)=>{const long=i<2?T01.avant:-T01.arriere,cote=(i%2?-1:1)*T01.voie/2,plan=e.y+long*lp+cote*ld;o.position.y=hautRoues[i]+borne(e.roueY[i]-plan,-.44,.44);});
   avG.rotation.y=avD.rotation.y=e.braquage;for(let i=0;i<4;i++)roues[i].rotation.z=e.roue[i];
   volant.quaternion.copy(qVolant).premultiply(qt.setFromAxisAngle(axeVolant,e.braquage*4.2));
  },
  viser(az,site,occupe,dt){mat+=((occupe?1:0)-mat)*(1-Math.exp(-dt*4.5));if(mat<.002&&!occupe)mat=0;azimut.position.y=hautAzimut+MAT*mat;fut.scale.y=Math.max(1,MAT*mat/.47);azimut.rotation.y=Math.PI+az;canon.rotation.z=site;},
  /** Bouche du canon et sa direction, en repère monde. */
  bouche(pos,dir){sortie.updateWorldMatrix(true,false);sortie.getWorldPosition(pos);dir.set(1,0,0).transformDirection(sortie.matrixWorld);return pos;},
  tirer(){recul=.052;tFlash=.055;},
  choquer(k){eclat=Math.max(eclat,borne(k,.25,1));},
  implanter(id,oui){const p=postes[id];if(p.voulu===oui)return false;p.voulu=oui;return true;},
  avancer(dt,camera){
   t+=dt;recul*=Math.exp(-dt*16);canon.position.x=reculX-recul;tFlash=Math.max(0,tFlash-dt);flash.visible=tFlash>0;if(flash.visible)flash.scale.set(.16+Math.random()*.1,2.2,2.2);flash.position.x=flashX;
   eclat=Math.max(0,eclat-dt*1.25);bouclier.visible=eclat>.01;if(bouclier.visible)bouclier.traverse(o=>{if(o.isMesh)o.material.opacity=.30*eclat*(.85+.15*Math.sin(t*40));});
   for(const p of Object.values(postes)){
    p.k=borne(p.k+(p.voulu?dt:-dt)/1.15,0,1);const k=doux(p.k),ouvert=borne((p.k-.72)/.28,0,1);p.boule.visible=p.k>0;
    if(p.k>0){// arrivée en arc, puis verrouillage dans le logement sous le dôme
     p.boule.position.set((1-k)*.35,.075+(1-k)*1.05+Math.sin(k*Math.PI)*.12,p.cote*(1-k)*.95);p.boule.scale.setScalar(.62*(k<.12?k/.12:1));p.boule.rotation.y=-Math.PI/2+Math.sin(t*.7+p.cote)*.35*k;
     p.model.update(Math.min(.05,dt),{charging:p.k>.98,flight:p.k<.9,active:true});
    }
    p.dome.visible=ouvert>0;p.dome.scale.set(1,Math.max(.02,doux(ouvert)),1);p.dome.traverse(o=>{if(o.isMesh&&o.userData.op)o.material.opacity=o.userData.op*(1+.25*Math.sin(t*2.1));});
    p.anneau.material.color.setHex(p.cote<0?0xff65b1:0x57baff).multiplyScalar(p.k>.98?1.35:.22+.12*Math.sin(t*3));
   }
  },
  // ---- personne à bord : assise au volant ou debout derrière la tourelle, mains sur les commandes
  embarquer(p){personne=p;caisse.add(p.root);p.setSpots({pilote:{kind:'sit',x:OEIL.x,y:.62,z:-.36,yaw:0,tablet:false},tireur:{kind:'debout',x:0,y:PLATEAU,z:2.3,yaw:0}});p.root.traverse(o=>{if(o.isMesh)o.castShadow=true;});tete.os=p.head??p.root.getObjectByName('Head');if(!p.armor)for(const c of ['L','R'])mains[c]=calibrer(c);},
  animerPersonne(temps,dt,{poste,premiere,azimut:az=0}){
   if(!personne)return;if(personne.root.parent!==caisse)api.beginMontage();const place=api.seatPose(poste,az),yaw=poste==='tireur'?az:0;
   personne.setSpots({pilote:{kind:'sit',...place,yaw:0,tablet:false},tireur:{kind:'debout',...place,yaw}});
   if(tete.os)tete.os.scale.setScalar(1);
   personne.update(temps,dt,{position:{x:place.x,z:place.z,elevation:place.y,grounded:true},yaw,velocity:{x:0,y:0,z:0},ground:()=>place.y,station:poste,visible:true,followCampaign:false});
   racine.updateMatrixWorld(true);
   // Repère local : l'avant est +X pour la tourelle, −X pour le volant (nez du modèle). Le pouce suit la poignée ou la jante, vers le haut.
   for(const s of [1,-1]){const c=s>0?'L':'R';if(poste==='tireur')serrer(c,azimut,[-.429,.135,-s*.328],[1,-.10,s*.30],[.34,1,0]);else serrer(c,volant,[-.012,.035,s*.172],[-1,-.12,-s*.95],[.55,1,-s*.25],.012);}
   if(tete.os)tete.os.scale.setScalar(premiere?.001:1);
  }};
 // Bras à deux os : épaule et coude orientés pour que le poignet atteigne la commande, coude vers le bas et l'extérieur.
 const S=new T.Vector3(),C=new T.Vector3(),W=new T.Vector3(),D=new T.Vector3(),P=new T.Vector3(),A=new T.Vector3(),B=new T.Vector3(),qa=new T.Quaternion(),qp=new T.Quaternion();
 function tourner(os,de,vers){qa.setFromUnitVectors(de.normalize(),vers.normalize());os.parent.getWorldQuaternion(qp);const local=qp.clone().invert().multiply(qa).multiply(qp);os.quaternion.premultiply(local);os.updateWorldMatrix(false,true);}
 // Axes de la main relevés sur sa géométrie : direction des doigts et côté du pouce, dans le repère de l'os.
 const mains={},F=new T.Vector3(),U=new T.Vector3(),X=new T.Vector3(),M1=new T.Matrix4(),M2=new T.Matrix4(),G=new T.Vector3();
 function calibrer(c){
  const pts=[],b=new T.Vector3();
  personne.root.traverse(o=>{if(!o.isSkinnedMesh)return;const i=o.skeleton.bones.findIndex(k=>k.name==='Hand_'+c);if(i<0)return;const J=o.geometry.attributes.skinIndex,W=o.geometry.attributes.skinWeight,Q=o.geometry.attributes.position,m=o.skeleton.boneInverses[i].clone().multiply(o.bindMatrix);
   for(let n=0;n<Q.count;n+=2){let w=0;for(let k=0;k<4;k++)if(J.getComponent(n,k)===i)w+=W.getComponent(n,k);if(w>.9)pts.push(b.fromBufferAttribute(Q,n).applyMatrix4(m).clone());}});
  if(pts.length<40)return null;
  const loin=pts.map(p=>[p.length(),p]).sort((a,b)=>b[0]-a[0]),bouts=loin.slice(0,Math.ceil(pts.length*.12)),d=new T.Vector3();for(const [,p] of bouts)d.add(p);d.normalize();
  // le pouce est la pointe qui s'écarte le plus de l'axe des doigts, à mi-longueur de main
  let e=0;const t=new T.Vector3(),L=loin[0][0];for(const [l,p] of loin){const k=p.dot(d);if(k<L*.35||k>L*.8)continue;b.copy(p).addScaledVector(d,-k);if(b.length()>e){e=b.length();t.copy(b);}}
  return {doigts:d,pouce:t.normalize(),longueur:L};
 }
 function serrer(c,repere,point,avant,haut,ecart=.028){
  const m=mains[c];F.set(...avant).transformDirection(repere.matrixWorld);U.set(...haut).transformDirection(repere.matrixWorld);U.addScaledVector(F,-U.dot(F)).normalize();X.crossVectors(F,U);
  G.set(...point);repere.localToWorld(G);const vers=c==='L'?-1:1;G.addScaledVector(F,-(m?m.longueur*.52*personne.root.scale.x:.09)).addScaledVector(X,vers*ecart);
  if(personne.armor){personne.grip(c,repere.localToWorld(new T.Vector3(...point)),repere,F);return;}
  const os=prendre(c,G);if(!os||!m)return;
  M1.makeBasis(m.doigts,m.pouce,B.crossVectors(m.doigts,m.pouce)).transpose();M2.makeBasis(F,U,X).multiply(M1);qa.setFromRotationMatrix(M2);os.parent.getWorldQuaternion(qp);os.quaternion.copy(qp.invert().multiply(qa));os.updateWorldMatrix(false,true);
 }
 function prendre(c,cible){
  const o=n=>personne.root.getObjectByName(n+'_'+c),h=o('UpperArm'),f=o('ForeArm'),m=o('Hand');if(!h||!f||!m)return;
  h.getWorldPosition(S);f.getWorldPosition(C);m.getWorldPosition(W);const a=S.distanceTo(C),b=C.distanceTo(W);
  D.subVectors(cible,S);const l=borne(D.length(),Math.abs(a-b)+.01,a+b-.004);D.normalize();
  P.set(c==='L'?-.45:.45,-1,.15).transformDirection(caisse.matrixWorld);P.addScaledVector(D,-P.dot(D)).normalize();
  const ca=(a*a+l*l-b*b)/(2*a*l),sa=Math.sqrt(Math.max(0,1-ca*ca));A.copy(D).multiplyScalar(ca*a).addScaledVector(P,sa*a);
  tourner(h,B.subVectors(C,S),A.clone());f.getWorldPosition(C);m.getWorldPosition(W);tourner(f,B.subVectors(W,C),A.copy(S).addScaledVector(D,l).sub(C));return m;
 }
 return api;
}
/** Cibles basculantes et plots de slalom du terrain d'essai. */
export function poserEssai(T,scene,glb,{cibles,plots,sol}){
 const g=new T.Group();g.name='Terrain d’essai / matériel';scene.add(g);const C=glb.getObjectByName('Cible'),K=glb.getObjectByName('Chassis'),P=glb.getObjectByName('Plot');
 for(const o of [C,K,P])o.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true;});
 const liste=cibles.map(c=>{const r=new T.Group(),plaque=C.clone();r.position.set(c.x,sol(c.x,c.z),c.z);r.rotation.y=c.yaw;r.add(K.clone(),plaque);g.add(r);return {...c,y:sol(c.x,c.z)+1.15,rayon:.62,plaque,racine:r,pv:c.pv??68,max:c.pv??68,tombee:false,reste:0,angle:0,base:{x:c.x,z:c.z}};});
 const cones=plots.map(([x,z])=>{const m=P.clone();m.position.set(x,sol(x,z),z);g.add(m);return {x,z,x0:x,z0:z,m,vx:0,vz:0,tombe:0,cap:0,touche:false};});
 return {groupe:g,cibles:liste,plots:cones,
  frapper(c,degats){if(c.tombee)return false;c.pv-=degats;c.angle=Math.max(c.angle,.10);if(c.pv<=0){c.tombee=true;c.reste=7;return true;}return false;},
  avancer(dt,t){
   for(const c of liste){
    if(c.tombee){c.reste-=dt;if(c.reste<=0){c.tombee=false;c.pv=c.max;}}
    const but=c.tombee?1.52:0;c.angle+=(but-c.angle)*(1-Math.exp(-dt*(c.tombee?9:4)));c.plaque.rotation.x=-c.angle;
    if(c.course){const s=Math.sin(t*c.vitesse)*c.course;c.x=c.base.x+Math.cos(c.yaw)*s;c.z=c.base.z-Math.sin(c.yaw)*s;const y=sol(c.x,c.z);c.racine.position.set(c.x,y,c.z);c.y=y+1.15;}
   }
   for(const p of cones){if(!p.touche)continue;p.tombe+=((1.45)-p.tombe)*(1-Math.exp(-dt*7));p.x+=p.vx*dt;p.z+=p.vz*dt;p.vx*=Math.exp(-dt*2.4);p.vz*=Math.exp(-dt*2.4);p.m.position.set(p.x,sol(p.x,p.z)+.12*Math.sin(p.tombe),p.z);p.m.rotation.set(0,p.cap,0);p.m.rotateX(p.tombe);}
  },
  /** Plots renversés par la caisse. Renvoie le nombre touché à cette image. */
  bousculer(e){let n=0;const fx=-Math.sin(e.yaw),fz=-Math.cos(e.yaw);for(const p of cones){if(p.touche)continue;const dx=p.x-e.x,dz=p.z-e.z,l=dx*fx+dz*fz,c=-dx*fz+dz*fx;if(Math.abs(l)<2.75&&Math.abs(c)<1.2){p.touche=true;n++;const v=e.u*1.05;p.vx=fx*v-fz*Math.sign(c)*1.2;p.vz=fz*v+fx*Math.sign(c)*1.2;p.cap=Math.atan2(p.vx,p.vz);}}return n;},
  remettre(){for(const c of liste){c.tombee=false;c.pv=c.max;c.reste=0;}for(const p of cones){Object.assign(p,{x:p.x0,z:p.z0,vx:0,vz:0,tombe:0,touche:false});p.m.position.set(p.x,sol(p.x,p.z),p.z);p.m.rotation.set(0,0,0);}}};
}
