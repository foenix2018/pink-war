import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {rigGoeland} from '../dist/goeland.js';
import {resetMotorPanel,motorCount,toggleMotor,createMotorVisual} from '../dist/shaheen-motor-panel.js';
import {rotorMix} from '../dist/shaheen-feel.js';
import {monterHudShaheen} from '../dist/shaheen-essai-hud.js';
test('quatre interrupteurs indépendants, compte exact et aucune coupure involontaire en vol',()=>{
 const e={mode:'pilote',phase:'sol'};resetMotorPanel(e);assert.equal(motorCount(e),0);
 for(const i of [2,0,3,1])assert.equal(toggleMotor(e,i),true);assert.equal(motorCount(e),4);
 assert.equal(toggleMotor(e,3),true);assert.equal(motorCount(e),3);assert.equal(toggleMotor(e,3),true);
 e.phase='vol';assert.equal(toggleMotor(e,1),false);assert.equal(motorCount(e),4);
 resetMotorPanel(e,true);assert.equal(motorCount(e),4);assert.equal(toggleMotor(e,4),false);
 e.phase='sol';e.mode='pied';assert.equal(toggleMotor(e,0),false);
});
test('les quatre véritables ensembles de pales Blender gardent leurs centres et tournent indépendamment',async()=>{
 const gz=readFileSync(new URL('../dist/assets/aegis-rd/shaheen-essai.glb.gz',import.meta.url));
 const root=(await new GLTFLoader().parseAsync(Uint8Array.from(gunzipSync(gz)).buffer,'')).scene,rig=rigGoeland(root);root.updateMatrixWorld(true);
 const positions=rig.rotors.map(r=>r.getWorldPosition(new T.Vector3()));
 const vis=createMotorVisual(T,rig);root.updateMatrixWorld(true);rig.rotors.forEach((r,i)=>assert.ok(r.getWorldPosition(new T.Vector3()).distanceTo(positions[i])<1e-8));
 const e={phase:'sol',mode:'pilote',moteurs:[true,false,true,false]};const old=JSON.stringify(e);for(let i=0;i<60;i++)vis.step(e,1/60);
 let s=vis.snapshot();assert.ok(s[0].velocity>5&&s[2].velocity>5);assert.equal(s[1].angle,0);assert.equal(s[3].angle,0);assert.equal(JSON.stringify(e),old);
 e.moteurs.fill(true);e.phase='vol';for(let i=0;i<60;i++)vis.step(e,1/60,{x:.8,z:1});s=vis.snapshot();assert.ok(s.every(a=>a.pitch>0&&a.roll<0&&a.velocity>10));
 for(let i=0;i<90;i++)vis.step(e,1/60,{x:0,z:0});assert.ok(vis.snapshot().every(a=>Math.abs(a.pitch)<.002&&Math.abs(a.roll)<.002));
 rig.rotors.forEach((r,i)=>assert.ok(r.getWorldPosition(new T.Vector3()).distanceTo(positions[i])<1e-8));
});
test('l’animation sonore au sol suit les interrupteurs, et reste muette sans moteur',()=>{
 const e={phase:'sol',mode:'pilote',moteurs:[false,false,false,false]};assert.equal(rotorMix(e,'third').gain,0);e.moteurs[2]=true;const a=rotorMix(e,'third').gain;assert.ok(a>0);e.moteurs.fill(true);assert.ok(rotorMix(e,'third').gain>a);assert.ok(rotorMix(e,'fps').gain<rotorMix(e,'third').gain);
});
class El{
 constructor(){this.listeners={};this.nodes={};this.attrs={};this.dataset={};this.style={};this.classList={add(){},remove(){},toggle(){}};}
 set innerHTML(v){for(const m of v.matchAll(/data-(h|a|t|hold|door|c|motor)="([^"]+)"/g)){const x=new El();x.dataset[m[1]]=m[2];this.nodes[`[data-${m[1]}=${m[2]}]`]=x;}for(const m of v.matchAll(/id="([^"]+)"/g)){const x=new El();x.hidden=true;this.nodes['#'+m[1]]=x;}const s=new El(),a=new El(),b=new El();s.firstElementChild=a;a.firstElementChild=b;this.nodes['.t01-stick']=s;const drawer=new El();drawer.hidden=true;this.nodes['.shaheen-drawer']=drawer;}
 querySelector(q){return this.nodes[q.replace(/"/g,'')];}querySelectorAll(q){return Object.entries(this.nodes).filter(([k])=>k.startsWith(q.slice(0,-1)+'=')).map(([,v])=>v);}
 append(){} addEventListener(n,f){(this.listeners[n]??=[]).push(f);}emit(n){for(const f of this.listeners[n]??[])f({pointerType:'mouse',detail:0,button:0,preventDefault(){},stopPropagation(){}});}
 getAttribute(k){return this.attrs[k];}setAttribute(k,v){this.attrs[k]=v;}contains(v){return v===this;}blur(){}
 getBoundingClientRect(){return{left:0,top:0,right:100,bottom:100,width:100,height:100};}
}
test('véritable fabrique HUD : bouton ouvre/replie le panneau et les quatre touches changent leur état',()=>{
 const win=new El(),doc=new El();doc.body=new El();doc.createElement=()=>new El();globalThis.document=doc;globalThis.matchMedia=()=>({matches:true});globalThis.addEventListener=win.addEventListener.bind(win);
 const e={mode:'pilote',phase:'sol',pied:{},spheres:{gaby:1,cara:1},y:0,sol:0,vx:0,vz:0,ouvrants:{rampe:0,cabine:0,latG:0,latD:0,trappeG:0,trappeD:0}};resetMotorPanel(e);
 let hud;hud=monterHudShaheen({hero:'ghju',action:k=>k==='moteurs'?hud.toggleEngines():toggleMotor(e,+k.slice(-1))});const root=hud.racine,panel=root.querySelector('#shaheen-engines'),b=root.querySelector('[data-a=moteurs]');
 hud.maj(e,'third');assert.ok(panel.hidden);b.emit('click');assert.equal(panel.hidden,false);assert.equal(b.getAttribute('aria-expanded'),'true');
 for(let i=0;i<4;i++){const m=root.querySelector('[data-a=motor-'+i+']');m.emit('click');hud.maj(e,'third');assert.equal(m.getAttribute('aria-pressed'),'true');}
 assert.equal(root.querySelector('[data-h=motorCount]').textContent,'4/4');b.emit('click');assert.ok(panel.hidden);e.phase='vol';hud.maj(e,'third');assert.ok(root.querySelector('[data-a=motor-0]').disabled);
});
test('le jeu affiche un rappel d’allumage et conserve les entrées embarquées et autonomes',()=>{
 const s=readFileSync(new URL('../dist/shaheen-essai-play.js',import.meta.url),'utf8');
 assert.match(s,/e\.mode==='pilote'&&e\.phase==='sol'&&inp\.climb>0&&motorCount\(e\)<4/);
 assert.match(s,/Allume les quatre moteurs/);
 assert.equal([...s.matchAll(/readInput\(c,g,dt\)/g)].length,3);
 assert.match(s,/resetMotorPanel\(e,true\);e\.message='Franchissement/);
});
