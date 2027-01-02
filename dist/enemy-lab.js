import {installPWColorGrade} from './pw-color-grade.js';
import {OT01_DISPLAY} from './ot01-identity.js';
import * as T from './vendor/three.module.min.js';
import { createEnemyFactory } from './enemies.js';
import { createSurfaceDetails } from './surfaces.js';
import { WEAPONS } from './game-logic.js';
import { loadRealLaserSample, playLaserShot } from './laser-sound.js';
import { createSaberSound } from './saber-sound.js';
const $=id=>document.getElementById(id),canvas=$('enemy-canvas');
const renderer=new T.WebGLRenderer({canvas,antialias:true});
installPWColorGrade(renderer,{three:T});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene();scene.background=new T.Color(0x111a29);scene.fog=new T.Fog(0x111a29,8,30);
const camera=new T.PerspectiveCamera(38,1,.05,80);camera.position.set(0,1.65,-4.8);camera.lookAt(0,1.08,0);
scene.add(new T.HemisphereLight(0xc8dcff,0x1a1825,2.2));
for(const [index,[color,power,position]] of [[0xf3e9d9,3.7,[-4,5,-4]],[0x8fa5b5,2.1,[3,2,2]]].entries()){const light=new T.DirectionalLight(color,power);light.position.set(...position);if(index===0){light.castShadow=true;light.shadow.mapSize.set(1024,1024);Object.assign(light.shadow.camera,{left:-3,right:3,top:4,bottom:-2,near:.1,far:20});light.shadow.bias=-.0002;light.shadow.normalBias=.015;}scene.add(light);}
const surfaces=createSurfaceDetails(),metal=(color,roughness)=>new T.MeshStandardMaterial({color,roughness,metalness:.55,roughnessMap:surfaces.coating,map:surfaces.machine,bumpMap:surfaces.machine,bumpScale:.004,envMap:surfaces.environment,envMapIntensity:.35});
const factory=createEnemyFactory({monster:metal(0x546170,.57),monsterElite:metal(0x665265,.43),monsterFace:metal(0x121b23,.36),rose:new T.MeshBasicMaterial({color:0xff84b7}),cyan:new T.MeshBasicMaterial({color:0x9bd9e8}),violet:new T.MeshBasicMaterial({color:0xac84ec}),pale:new T.MeshBasicMaterial({color:0xe7f3fc})},{detail:/iPhone|iPad|Android|Mobile/i.test(navigator.userAgent)?'low':'high'});
const floor=new T.Mesh(new T.CylinderGeometry(1.45,1.5,.06,48),metal(0x253345,.8));floor.position.y=-.04;scene.add(floor);
floor.receiveShadow=true;
const forms={sp09:['SP-09 · Spectre','Sniper d’ORDRE • 380 PV. Son optique rose signale le tir. Visez la visière pendant le verrouillage.'],spectre:[OT01_DISPLAY,'Chasseur léger à visière rouge et ailettes dorsales. Ses lames se déploient lorsqu’il engage sa cible ; il attaque au contact.'],synth:['SY-05 · Synthétique','Coque claire, tendons mécaniques et capteurs rouges en alerte. Il recherche un mur, se replie derrière, sort pour tirer puis retourne à couvert. Il utilise sa dernière perception de la cible.'],stalker:['PO-07 · Poursuivant','Coque militaire graphite usée, casque fermé et fusil tenu à deux mains. Il patrouille, contourne et alterne couvert et sorties courtes ; les capteurs passent au rouge quand il vous détecte.'],scuttler:['RPT-17 · Rampant','Six pattes articulées, vérins apparents et carapace blindée segmentée. Cette machine de maintenance passe sous les lignes de tir et avance plus vite.'],seer:['REC-01 · Reconnaissance blindée','Armure graphite, 41 os RLH et carabine tenue à deux mains. 750 PV de base ; les tirs sur le blindage perdent la moitié de leur puissance. Les optiques restent plus vulnérables.'],brute:['BR-11 · Brute','Unité de siège de 2,70 m • 340 PV de base. Visez le réacteur thoracique rouge. Passez en engagement pour voir la frappe du marteau.'],probe:['S-19 · Sonde','Quatre turbines et un œil sur cardan. Elle prend de la hauteur et annonce son tir avant de l’envoyer vers votre ancienne position.'],listener:['TR-15 · Traqueur','À partir du niveau 6 : récepteurs acoustiques directionnels, antennes et module dorsal. Il entend plus loin, enquête sur le bruit et transmet une alerte aux unités proches.'],bulwark:['R-11 · Rempart','À partir du niveau 11 : châssis lourd, canon multitube et bouclier articulé. Il protège les unités de tir fragiles. Visez le capteur de tête pour contourner sa protection.']};
let actor=null,angle=.2,time=0,previous=0,drag=null,audio=null,saber=null,alert='idle';
function setAlert(value){if(!['idle','alert','engaged'].includes(value))return;alert=value;for(const b of document.querySelectorAll('[data-alert]'))b.setAttribute('aria-pressed',String(b.dataset.alert===value));}
for(const b of document.querySelectorAll('[data-alert]'))b.onclick=()=>setAlert(b.dataset.alert);
function select(form){actor?.removeFromParent();actor=factory.create(false,['stalker','seer','probe','listener','bulwark','synth','sp09'].includes(form),form);scene.add(actor);resize();$('name').textContent=forms[form][0];$('description').textContent=forms[form][1];for(const b of $('forms').children)b.setAttribute('aria-pressed',String(b.dataset.form===form));}
for(const [form,[name]] of Object.entries(forms)){const b=document.createElement('button');b.textContent=name;b.dataset.form=form;b.onclick=()=>select(form);$('forms').append(b);}
for(const w of WEAPONS){const b=document.createElement('button');b.textContent=w.name;b.onclick=async()=>{try{audio||=new AudioContext();await audio.resume();$('sound-status').textContent='Chargement des sons…';await loadRealLaserSample(audio);if(w.melee){saber ||=createSaberSound(audio);saber.ignite();}else playLaserShot(audio,w.id,1);$('sound-status').textContent=w.name+' · '+w.label;}catch{$('sound-status').textContent='Le son est indisponible dans ce navigateur.';}};$('sounds').append(b);}
canvas.addEventListener('pointerdown',e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(drag!==null){angle+=(e.clientX-drag)*.008;drag=e.clientX;}});canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);canvas.style.touchAction='none';
function resize(){renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);camera.aspect=canvas.clientWidth/canvas.clientHeight;const brute=actor?.userData.form==='brute';
camera.position.set(0,brute?1.38:1.65,brute?-Math.max(4.8,4.27/camera.aspect): -4.8);
camera.lookAt(0,brute?1.32:1.08,0);camera.updateProjectionMatrix();}addEventListener('resize',resize);resize();const requestedForm=new URLSearchParams(location.search).get('form');select(Object.hasOwn(forms,requestedForm)?requestedForm:'stalker');
renderer.setAnimationLoop(ms=>{const dt=Math.min(.05,(ms-previous)/1000||0);previous=ms;time+=dt;if(actor){actor.rotation.y=angle;const perception=alert==='engaged'?{awareness:'engaged'}:alert==='alert'?{awareness:'search',lastHeardAt:time,alertedUntil:time+1}:{};if(actor.userData.form==='brute'&&alert==='engaged'){
 const cycle=time%3.8;
 if(cycle<.58){perception.combatPose='melee-windup';perception.chargeProgress=cycle/.58;}
 else perception.lastMeleeAt=time-cycle+.58;
}actor.userData.animate?.(time,0,false,perception,time);}renderer.render(scene,camera);});
window.__PINKWAR_ENEMIES={select,setAlert,get actor(){return actor;},renderer,scene,camera};
