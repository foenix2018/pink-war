// iPhone : l'appareil coupe l'affichage 3D quand la mémoire graphique manque. Moins de mémoire tenue, et reprise au même endroit.
import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.core.min.js';
import {libererGPU,mettreAuRepos,geometrieRevient,textureRevient} from '../dist/sortie-memoire.js';
import {noterCoupure,lireReprise} from '../dist/refuge-startup.js';
const lire=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const memoire=()=>{const m=new Map([['progression','intacte']]);return {m,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
test('seul ce qui peut revenir est rendu à l’appareil',()=>{
 const g=new T.BoxGeometry(),vide=new T.BoxGeometry(),carte=new T.DataTexture(new Uint8Array(4),1,1),partie=new T.CompressedTexture([],4,4),mat=new T.MeshStandardMaterial({map:carte,normalMap:partie});
 vide.attributes.normal.array=null;assert.ok(geometrieRevient(g)&&!geometrieRevient(vide));assert.ok(textureRevient(carte)&&!textureRevient(partie));
 const rendus=[];for(const [n,x]of Object.entries({g,vide,carte,partie,mat}))x.addEventListener('dispose',()=>rendus.push(n));
 const r=new T.Group();r.add(new T.Mesh(g,mat),new T.Mesh(vide,mat));libererGPU(r);
 assert.deepEqual(rendus.sort(),['carte','g','mat']);assert.ok(g.attributes.position.array.length&&carte.image.data.length,'la copie du processeur reste');
});
test('première coupure : même endroit ; deuxième en cinq minutes : mode léger ; la sauvegarde n’est pas touchée',()=>{
 const s=memoire(),pose={x:66,z:36,elevation:-4.6,yaw:1,civil:true};
 assert.equal(noterCoupure(s,'ghju',pose,1000).leger,false);
 assert.deepEqual(lireReprise(s,'ghju',5000),pose);assert.equal(lireReprise(s,'ghju',5100),null,'lue une seule fois');assert.equal(lireReprise(s,'lylu',5100),null);
 assert.equal(noterCoupure(s,'ghju',pose,200000).leger,true);assert.equal(noterCoupure(s,'ghju',pose,900000).leger,false,'les anciennes coupures sont oubliées');
 assert.equal(lireReprise(s,'ghju',1100000),null,'une vieille position ne sert plus');
 noterCoupure(s,'ghju',{...pose,x:NaN},1200000);assert.equal(lireReprise(s,'ghju',1200100),null);assert.equal(s.m.get('progression'),'intacte');
 assert.equal(noterCoupure({getItem(){throw 0;},setItem(){throw 0;}},'ghju',pose).leger,true);
});
test('téléphone : un seul engin en mémoire, tout est rendu loin de la zone B, rien n’est compilé deux fois',()=>{
 const m=lire('sortie-monde.js'),p=lire('planque.js');
 assert.match(m,/if\(o\.mobile\)for\(const g of Object\.keys\(jeux\)\)if\(g!==genre\)refroidir\(g\)/);
 assert.doesNotMatch(m,/soleil\.castShadow=false/,'l’ombre coupée pendant la préparation fait compiler chaque matière une seconde fois');
 assert.match(m,/refuge\.visible=false;lampes\.tenir\(\)/);
 assert.match(p,/sortie\.liberer\(\)/);assert.match(p,/autoRefugeRecovery\(\)\|\|reprendreRefuge\(\)/);
});
test('en vol, le refuge est mis au repos : programmes gardés, textures rendues une par une, jamais une qui n’avait pas servi',()=>{
 const t=()=>new T.DataTexture(new Uint8Array(4),1,1),vue=t(),autre=t(),jamais=t(),g=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({map:vue,normalMap:autre,roughnessMap:jamais}),rendus=[],venues=[];
 for(const [n,x]of Object.entries({g,vue,autre,mat}))x.addEventListener('dispose',()=>rendus.push(n));
 const r=new T.Group();r.add(new T.Mesh(g,mat));const renderer={properties:{get:x=>({__webglTexture:x!==jamais&&{}})},initTexture:x=>venues.push(x)},repos=mettreAuRepos(r,renderer);
 assert.deepEqual(rendus.sort(),['autre','g','vue'],'la matière garde son programme');
 assert.equal(repos.reprendre(renderer,1),1);assert.equal(venues.length,1);assert.equal(repos.reprendre(renderer,4),0);assert.ok(!venues.includes(jamais)&&venues.length===2);
 const m=lire('sortie-monde.js'),p=lire('planque.js');
 assert.match(m,/if\(!o\.mobile\)return/,'ordinateur inchangé');assert.match(m,/reposer\(p,dt\)/);assert.match(p,/reposer:reposerRefuge/);assert.match(p,/if\(reposerRefuge\.retour\)reprendreTextures\(\)/);
});
test('embarquement : le refuge rend sa mémoire avant que la vallée et l’engin ne se chargent, et la reprend vers le sas',()=>{
 const p=lire('planque.js'),corps=p.slice(p.indexOf('function preparerSortie(){'),p.indexOf('function quitterZoneB('));
 assert.ok(corps.indexOf('mettreAuRepos(')>0&&corps.indexOf('mettreAuRepos(')<corps.indexOf('ouvrirSortie()'),'le repos vient avant le chargement');
 assert.match(p,/function refugeRevient\(\)\{return !!refugeAuRepos&&(!refugeCacheC&&)?\(!refugeCache\|\|/);
 // Deux repos de suite (hangar puis sortie) : ce que le premier devait renvoyer n’est pas oublié.
 const t=()=>new T.DataTexture(new Uint8Array(4),1,1),a=t(),b=t(),la=new Set([a,b]),objet=x=>{x.addEventListener('dispose',()=>la.delete(x));return new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial({map:x}));};
 const venues=[],renderer={properties:{get:x=>({__webglTexture:la.has(x)&&{}})},initTexture:x=>venues.push(x)},A=objet(a),B=objet(b);
 const un=mettreAuRepos([A,null],renderer),deux=mettreAuRepos([A,B],renderer,un);deux.reprendre(renderer,9);
 assert.equal(venues.length,2);assert.ok(venues.includes(a)&&venues.includes(b));
});
test('un décor chargé ne garde qu’un exemplaire de ses formes ; le vent n’est décodé qu’une fois',async()=>{
 const m=lire('m18-rendu.js'),zone=m.slice(m.indexOf(' async function zone('));
 assert.doesNotMatch(zone,/onUpload\(function/,'une fonction créée dans `zone` retient toute la zone décodée');
 assert.match(m,/for\(const g of fondus\)\{delete g\.arrays;delete g\.morceaux;\}/);
 const {createNatureAudio,NATURE_FILES,sonPartage}=await import('../dist/nature-audio.js'),{createRecordedZoneAudio}=await import('../dist/recorded-zone-audio.js');
 let decodes=0;const noeud=()=>({gain:{value:0,setTargetAtTime(){}},connect(){},disconnect(){}}),tampon=n=>({duration:30,sampleRate:100,length:n,numberOfChannels:1,getChannelData:()=>new Float32Array(n)});
 const ctx={state:'running',currentTime:0,destination:{},createGain:noeud,createBuffer:(c,n)=>tampon(n),decodeAudioData:async()=>{decodes++;return tampon(3000);}},fetchFile=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)});
 await createNatureAudio(ctx,{fetchFile}).ready;const z=createRecordedZoneAudio(ctx,{mix:()=>({sources:[]}),sourceCount:0,files:{wind:NATURE_FILES.wind},fetchFile});await z.ready;
 assert.equal(decodes,1);assert.equal(z.stats().files,1);assert.equal(sonPartage(ctx,'./autre.ogg',fetchFile),null);
});
