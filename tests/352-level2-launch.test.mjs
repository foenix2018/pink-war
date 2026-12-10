import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {syncMenuArtwork} from '../dist/menu-art.js';
import {createDistrictArchitecture} from '../dist/level2-architecture.js';

const text=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');

test('M02 loads its chapter artwork while preserving the chosen hero on the welcome screen',()=>{
 const cover=readFileSync(new URL('../dist/art/chapters/chapter-02.webp',import.meta.url));
 assert.equal(cover.toString('ascii',0,4),'RIFF');
 assert.equal(cover.toString('ascii',8,12),'WEBP');
 const title={textContent:''},description={textContent:''},credit={textContent:''};
 const img=(name)=>({dataset:{ghjuSrc:'art/accueil.webp',lyluSrc:'art/accueil-lylu.webp'},
   closest:selector=>selector==='#welcome-art'&&name==='welcome',attr:{src:'art/accueil.webp'},getAttribute(key){return this.attr[key];},setAttribute(key,value){this.attr[key]=value;}});
 const images=[img('welcome'),img('loading')];
 const root={querySelectorAll:()=>images,getElementById:(id)=>({'loading-title':title,'loading-description':description}[id]),
 querySelector:()=>credit};
 syncMenuArtwork('ghju','campaign2',root);
 assert.equal(images[0].attr.src,'art/accueil.webp');assert.match(images[1].attr.src,/chapter-02\.webp/);
 assert.match(title.textContent,/Les Profondeurs/);
 assert.match(description.textContent,/Directoire/);
 syncMenuArtwork('lylu','campaign2',root);
 assert.equal(images[0].attr.src,'art/accueil-lylu.webp');assert.match(images[1].attr.src,/chapter-02\.webp/);
 syncMenuArtwork('lylu','campaign',root);
 assert.equal(images[0].attr.src,'art/accueil-lylu.webp');assert.match(images[1].attr.src,/chapter-01\.webp/);
 assert.equal(title.textContent,'01 — Le Dernier Signal');
 assert.match(text('../tests/fixtures/retired-m02/level2-test.html.txt'),/mission02-cover\.webp/);
});

test('W02 advanced architecture constructs tower, market and transit decor without throwing',()=>{
 class Material{
   constructor(config={}){Object.assign(this,config);}
 }
 class Geometry {constructor(...args){this.args=args;}}
 class Mesh {
   constructor(geometry,material){
     this.geometry=geometry;this.material=material;this.position={set(){}};
     this.scale={set(){},setScalar(){}};this.rotation={set(){}};this.quaternion={setFromUnitVectors(){}};
     this.userData={};this.castShadow=false;this.receiveShadow=false;
   }
 }
 const Group=class extends Mesh{add(...children){this.children=(this.children||[]).concat(children);}};
 const T={Mesh,Group,MeshStandardMaterial:Material,MeshBasicMaterial:Material,MeshPhysicalMaterial:Material,
   CylinderGeometry:Geometry,TorusGeometry:Geometry,PlaneGeometry:Geometry,
   BoxGeometry:Geometry,OctahedronGeometry:Geometry,CanvasTexture:Geometry,
   DoubleSide:2,SRGBColorSpace:'sRGB'};
 const ctx={fillRect(){},strokeRect(){},fillText(){},stroke(){},moveTo(){},lineTo(){},beginPath(){},
  createLinearGradient(){return {addColorStop(){}};},createRadialGradient(){return {addColorStop(){}};}};
 const saved=globalThis.document;
 globalThis.document={createElement(){return {width:0,height:0,getContext(){return ctx;}}}};
 try {
   const pieces=[],collisions=[];
   const root={add(o){pieces.push(o);}};
   const mats={iron:new Material(),glass:new Material(),black:new Material(),
      cyan:new Material(),amber:new Material(),blue:new Material(),
      plaster:new Material(),warning:new Material(),wall:new Material(),
      rust:new Material(),dark:new Material()};
   const arch=createDistrictArchitecture({T,root,materials:mats,
    solid:(...args)=>{pieces.push(args);if(args[7]===true)collisions.push(args);return {};},
    beam:(...args)=>{pieces.push(args);return {};},
    sign:(...args)=>{pieces.push(args);return {};},
    collisions,low:false,rng:()=>.7});
   assert.doesNotThrow(()=>arch.residentialTower(1,43,0));
   assert.doesNotThrow(()=>arch.occupiedMarket(-1,20));
   assert.doesNotThrow(()=>arch.decorate());
   assert.ok(collisions.length>1);
   assert.ok(pieces.length>250);
 } finally {
   if(saved===undefined)delete globalThis.document;
   else globalThis.document=saved;
 }
});

test('M02 boot reports its stage and can fall back to WebGL',()=>{
 const js=text('../tests/fixtures/retired-m02/level2-test.js.txt');
 assert.match(js,/bootStep='création de la scène'/);
 assert.match(js,/bootStep='jouabilité'/);
 assert.match(js,/location\.replace\(retry\.href\)/);
 assert.match(js,/createCompatibleRenderer/);
 assert.match(js,/showChapter2Finale/);
 const html=text('../tests/fixtures/retired-m02/level2-test.html.txt');
 assert.match(html,/level2-test\.js\?v=[\w.-]+/,'the entry must load a versioned mission module');
});
