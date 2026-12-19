import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inflateSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCharacterKit,createSoldier} from '../dist/soldier.js';
import {buildGun} from '../dist/weapons.js';
import {CHARACTERS} from '../dist/characters.js';
import {parsePWM} from '../dist/blender-models.js';
import {installShadowUnit} from '../dist/shadow-unit-game.js';
import {attachHeroHelmet,parseHelmetGLB,HERO_FACES,ULTIMATE_VISOR,VISOR_OPENING,openedLining} from '../dist/hero-helmets.js';

const file=f=>readFileSync(new URL('../dist/'+f,import.meta.url));
const buffer=f=>{const b=file(f);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const createHero=profile=>{
  const kit=createCharacterKit(new T.Texture());
  const mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(key=>[key,new T.MeshStandardMaterial({color:0x728499})]));
  return createSoldier(kit,()=>buildGun({mats,gloves:kit.gloves,sleeve:false,makeFlash:parent=>{const o=new T.Object3D();parent.add(o);return o;}}),profile);
};
const helmetLoad=id=>Promise.resolve({spec:{lining:id==='ghju'},...parseHelmetGLB(buffer('assets/heroes/helmet_'+id+'.glb'))});
let faceLoads=0;
const faceLoad=async id=>(faceLoads++,{pwm:parsePWM(T,buffer('assets/heroes/'+HERO_FACES[id].file)),maps:{}});

// Closed visor of a hero's helmet, in the helmet frame (LYLU's visor is articulated: end of Visiere_Fermeture).
function closedVisor(id){
  const a=parseHelmetGLB(buffer('assets/heroes/helmet_'+id+'.glb'));
  if(a.clips.length){const m=new T.AnimationMixer(a.scene),act=m.clipAction(a.clips.find(c=>c.name==='Visiere_Fermeture'));act.setLoop(T.LoopOnce,1);act.clampWhenFinished=true;act.play();m.update(5);}
  a.scene.updateMatrixWorld(true);const meshes=[];a.scene.traverse(o=>{if(o.isMesh&&o.material.name==='Visiere opaque'){o.material.side=T.DoubleSide;meshes.push(o);}});
  return meshes;
}

test('the real faces of GHJU and LYLU sit behind the closed visor, with a half mask over nose and mouth and a hood around the gaze',()=>{
  for(const id of ['ghju','lylu']){
    const face=parsePWM(T,buffer('assets/heroes/'+HERO_FACES[id].file)),by=Object.fromEntries(face.primitives.map(p=>[p.material,p]));
    for(const m of ['face_skin','face_brows','face_hood','mask_shell','mask_filter','mask_glow'])assert.ok(by[m],id+' : '+m);
    assert.ok(id==='ghju'?by.face_eyes&&by.face_lashes:by.face_iris&&by.face_pupil&&by.face_sclera,id+' : yeux du modèle du jeu');
    assert.ok(face.triangles>6000&&face.triangles<16000,id+' : '+face.triangles+' triangles');
    // Every vertex is behind the visor glass along the view axis (+z in the helmet frame), with a real gap.
    const visor=closedVisor(id),ray=new T.Raycaster(),hit=[];let worst=Infinity,tested=0;
    for(const p of face.primitives){
      const pos=p.geometry.attributes.position,v=new T.Vector3();
      for(let i=0;i<pos.count;i+=7){
        v.fromBufferAttribute(pos,i);ray.set(new T.Vector3(v.x,v.y,-.5),new T.Vector3(0,0,1));hit.length=0;ray.intersectObjects(visor,false,hit);
        const front=hit.filter(h=>h.point.z>v.z-1e-4);if(!front.length)continue;tested++;
        worst=Math.min(worst,Math.min(...front.map(h=>h.point.z))-v.z);
      }
    }
    assert.ok(tested>1000,id+' : '+tested+' points derrière la visière');
    assert.ok(worst>.002,id+' : jeu minimal '+worst.toFixed(4)+' m');
    // Eyes in the visor window, nose covered by the mask (its top is under the eyes, its bottom at the chin).
    const box=g=>(g.geometry.computeBoundingBox(),g.geometry.boundingBox);
    const eyes=box(by.face_eyes||by.face_sclera),mask=box(by.mask_shell);
    assert.ok(eyes.min.y>.09&&eyes.max.y<.15,id+' : regard dans la visière');
    assert.ok(mask.max.y<eyes.min.y+.005&&mask.min.y<.04,id+' : demi-masque du nez au menton');
  }
});

test('GHJU: the inner skin closing her face opening is cut away by the opening box only',()=>{
  const a=parseHelmetGLB(buffer('assets/heroes/helmet_ghju.glb'));let lining=null;
  a.scene.traverse(o=>{if(o.isMesh&&o.material.name==='Sous-coque')lining=o;});
  a.scene.updateMatrixWorld(true);
  const open=openedLining(lining.geometry,lining.matrixWorld),removed=open.userData.removed,total=lining.geometry.index.count/3;
  assert.ok(removed>300&&removed<total*.3,'triangles retirés : '+removed+' / '+total);
  assert.equal(open.attributes.position,lining.geometry.attributes.position,'attributs partagés');
  assert.ok(VISOR_OPENING.front>0&&VISOR_OPENING.ymax<.17);
});

for(const profile of CHARACTERS){
  test(profile.id+' outfit 6 helmet: tinted translucent visor, coloured trims kept, face loaded on demand, everything restored at outfit 5',async()=>{
    const model=createHero(profile),id=profile.id,before=faceLoads;
    const helmet=attachHeroHelmet(model,profile,{load:helmetLoad,loadFace:faceLoad});
    assert.ok(await helmet.ready);
    const mats={};helmet.anchor.traverse(o=>{if(o.isMesh)mats[o.material.name]=o.material;});
    const visor=mats['Visiere opaque'],trim=mats[id==='ghju'?'Rose emissif':'Bleu emissif'],glow=trim.emissive.clone(),visorColor=visor.color.clone();
    for(const level of [4,5]){model.setLevel(level);helmet.sync(level);}
    assert.equal(faceLoads,before,'aucun visage chargé avant la tenue 6');assert.equal(visor.transparent,false);
    model.setLevel(6);helmet.sync(6);
    assert.equal(await helmet.faceReady,true);assert.equal(faceLoads,before+1);
    assert.equal(visor.transparent,true);assert.equal(visor.opacity,ULTIMATE_VISOR.opacity);assert.equal(visor.depthWrite,false);
    if(id==='lylu')assert.equal(helmet.ponytail,null);else assert.equal(helmet.ponytail.visible,true);
    assert.ok(visor.opacity>.7&&visor.opacity<.9,'un peu transparente');
    for(const c of [visor.color,visor.emissive])assert.ok(id==='lylu'?c.b>c.r:c.r>c.b,'teinte de la visière');
    if(id==='ghju'){const e=trim.emissive;assert.ok(e.r>.9&&e.g<.1,'tenue 6 : liserés roses vifs du casque conservés');}
    else assert.ok(trim.emissive.equals(glow),'liserés de couleur conservés');
    assert.equal(helmet.face.visible,true);assert.equal(helmet.face.parent.parent,helmet.anchor,'visage dans le repère du casque');
    let layered=true;helmet.face.traverse(o=>{if((o.layers.mask&helmet.anchor.layers.mask)!==helmet.anchor.layers.mask)layered=false;});assert.ok(layered,'calques de la planque');
    assert.equal(helmet.openedLining,id==='ghju','doublure ouverte derrière la visière de GHJU');
    model.setLevel(5);helmet.sync(5);
    assert.equal(helmet.face.visible,false);assert.equal(visor.transparent,false);assert.equal(visor.depthWrite,true);assert.ok(visor.color.equals(visorColor),'visière des tenues 4-5 rétablie');
    assert.equal(!!helmet.ponytail?.visible,false);
    assert.equal(helmet.openedLining,false);
    // Outfits 4-5: GHJU's trims are pink (hero-lights.js), LYLU's stay blue.
    if(id==='ghju'){const e=trim.emissive;assert.ok(e.r>.6&&e.g<.1&&e.b>.15,'tenues 4-5 : liserés rose vif');}
    else assert.ok(trim.emissive.equals(glow),'tenues 4-5 : liserés bleus');
    model.setLevel(6);helmet.sync(6);assert.equal(faceLoads,before+1,'visage téléchargé une seule fois');
    helmet.dispose();model.dispose();
  });
}

for(const profile of CHARACTERS){
  test(profile.id+' outfit 6 helmet: le visage reste en jeu, setFace(false) le retire dans l’atelier (doublure refermée, rien de chargé)',async()=>{
    const model=createHero(profile),id=profile.id,before=faceLoads;
    const helmet=attachHeroHelmet(model,profile,{load:helmetLoad,loadFace:faceLoad});
    assert.ok(await helmet.ready);assert.equal(helmet.faceAllowed,true,'visage autorisé par défaut (jeu, planque)');
    helmet.setFace(false);assert.equal(helmet.faceAllowed,false);
    model.setLevel(6);helmet.sync(6);
    assert.equal(await helmet.faceReady,false);assert.equal(faceLoads,before,'atelier : aucun visage chargé');
    assert.equal(helmet.face,null);assert.equal(helmet.openedLining,false,'doublure fermée : intérieur plein, sans visage');
    helmet.setFace(true);assert.equal(await helmet.faceReady,true);assert.equal(faceLoads,before+1,'visage rétabli à la demande');
    assert.equal(helmet.face.visible,true);assert.equal(helmet.openedLining,id==='ghju');
    helmet.setFace(false);assert.equal(helmet.face.visible,false);assert.equal(helmet.openedLining,false);
    helmet.dispose();model.dispose();
  });
}

test('GHJU outfit 6 : la queue de cheval reste par défaut et setPonytail(false) la retire (planque)',async()=>{
  const profile=CHARACTERS.find(c=>c.id==='ghju'),model=createHero(profile),helmet=attachHeroHelmet(model,profile,{load:helmetLoad,loadFace:null});
  assert.ok(await helmet.ready);assert.equal(helmet.ponytailAllowed,true);
  model.setLevel(6);helmet.sync(6);assert.equal(helmet.ponytail.visible,true,'jeu : queue de cheval présente');
  helmet.setPonytail(false);assert.equal(helmet.ponytail.visible,false,'planque : retirée');
  helmet.sync(5);helmet.sync(6);assert.equal(helmet.ponytail.visible,false,'reste retirée après une nouvelle synchro');
  helmet.setPonytail(true);assert.equal(helmet.ponytail.visible,true);
  helmet.dispose();model.dispose();
});

test('LYLU: the articulated visor can be settled closed where no animation clock runs (outfit page, nano chambers)',async()=>{
  const profile=CHARACTERS.find(c=>c.id==='lylu'),model=createHero(profile),helmet=attachHeroHelmet(model,profile,{load:helmetLoad,loadFace:null});
  assert.ok(await helmet.ready);model.setLevel(6);helmet.sync(6);helmet.update(.01);
  let pivot=null;helmet.anchor.traverse(o=>{if(o.name==='Visiere - articulation')pivot=o;});
  assert.ok(Math.abs(pivot.quaternion.w)<.95,'la visière part ouverte');
  helmet.settle();assert.ok(Math.abs(pivot.quaternion.w)>.999,'visière fermée');
  helmet.dispose();model.dispose();
  for(const page of ['tenues.js','hideout-nano-chambers.js'])assert.match(file(page).toString(),/helmet\??\.(update|settle)/,page);
});

// Minimal PNG decoder (8-bit RGBA, non-interlaced) to measure the cloth cut-outs.
function rgba(name){
  const b=file('assets/heroes/'+name);let o=8,w=0,h=0;const idat=[];
  while(o<b.length){const len=b.readUInt32BE(o),type=b.toString('ascii',o+4,o+8),data=b.subarray(o+8,o+8+len);
    if(type==='IHDR'){w=data.readUInt32BE(0);h=data.readUInt32BE(4);assert.equal(data[8],8);assert.equal(data[9],6);}
    if(type==='IDAT')idat.push(data);o+=12+len;}
  const raw=inflateSync(Buffer.concat(idat)),stride=w*4,out=new Uint8Array(w*h*4);
  for(let y=0;y<h;y++){const f=raw[y*(stride+1)],row=raw.subarray(y*(stride+1)+1,(y+1)*(stride+1));
    for(let x=0;x<stride;x++){const a=x>=4?out[y*stride+x-4]:0,up=y?out[(y-1)*stride+x]:0,c=x>=4&&y?out[(y-1)*stride+x-4]:0;
      const p=a+up-c,pa=Math.abs(p-a),pb=Math.abs(p-up),pc=Math.abs(p-c),pred=f===0?0:f===1?a:f===2?up:f===3?(a+up)>>1:(pa<=pb&&pa<=pc?a:pb<=pc?up:c);
      out[y*stride+x]=(row[x]+pred)&255;}}
  return {w,h,data:out};
}
// Length of torn edge: alpha changes between neighbouring pixels.
const edges=({w,h,data})=>{let n=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=data[(y*w+x)*4+3]>=128;if(x+1<w&&a!==(data[(y*w+x+1)*4+3]>=128))n++;if(y+1<h&&a!==(data[((y+1)*w+x)*4+3]>=128))n++;}return n;};
const cut=({w,h,data},y0=0,y1=1)=>{let n=0,t=0;for(let y=Math.floor(h*y0);y<Math.floor(h*y1);y++)for(let x=0;x<w;x++){t++;if(data[(y*w+x)*4+3]<128)n++;}return n/t;};
const meanRGB=({w,h,data})=>{let s=0,n=0;for(let i=0;i<w*h;i+=7){if(data[i*4+3]<128)continue;s+=data[i*4]+data[i*4+1]+data[i*4+2];n++;}return s/n/3;};

test('outfit 6 cape and tabard: clean cloth, much more torn than the worn cloak, the top under the armour left whole',()=>{
  const old=rgba('cloak_ghju.png');
  for(const name of ['cloak_uc_ghju.png','cloak_uc_lylu.png','tabard_uc.png']){
    const img=rgba(name);assert.equal(img.w,old.w);assert.equal(img.h,old.h);
    assert.ok(edges(img)>edges(old)*1.5,name+' : bords déchirés '+edges(img)+' contre '+edges(old));
    assert.equal(cut(img,0,.3),0,name+' : haut intact (fixation sous les plaques)');
    // Long ribbons: cuts reach far above the hem (rows run top → bottom; 0.35 m above the hem = row 73 %).
    const high=r=>cut(r,0,1-.35/1.3);
    assert.ok(high(img)>high(old)*5,name+' : lanières longues '+high(img).toFixed(4)+' contre '+high(old).toFixed(4));
  }
  // « Nickel » : uniform clean graphite, no grime gradient between the top and the hem.
  const uc=rgba('cloak_uc_ghju.png');assert.ok(meanRGB(uc)>18&&meanRGB(uc)<45,'graphite '+meanRGB(uc).toFixed(1));
});

for(const profile of CHARACTERS){
  test(profile.id+' wears the slashed outfit 6 cloth only on outfit 6',async()=>{
    const previous=globalThis.fetch;
    globalThis.fetch=async url=>{const name=new URL(url).pathname.split('/dist/').pop();return {ok:true,arrayBuffer:async()=>buffer(name)};};
    try{
      const model=createHero(profile),{gear}=installShadowUnit(model,profile,{ultimateLoad:async()=>({pieces:[],maps:{}})});
      model.setLevel(5);assert.equal(gear.ultimateCloth.wanted,false);
      model.setLevel(6);assert.equal(gear.ultimateCloth.wanted,true);
      assert.deepEqual(gear.ultimateCloth.files,{cape:'cloak_uc_'+profile.id+'.png',tabard:'tabard_uc.png'});
      model.setLevel(3);assert.equal(gear.ultimateCloth.wanted,false);
      model.dispose();
    }finally{globalThis.fetch=previous;}
  });
}
