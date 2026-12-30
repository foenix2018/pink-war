import {carbonSixHelmet} from './hero-carbon-six.js';
import * as T from './vendor/three.webgpu.min.js';
import {HERO_LIGHT} from './hero-lights.js';
import {suitStage} from './armor-progression.js';
import {parsePWM} from './blender-models.js';

// Casques fournis par l'utilisateur pour les tenues 4 (Carbonatium) et 5 (Bastion).
// Préparés par tools/blender/hero_helmets.py : glTF Y vertical, face vers +Z,
// base du col à y = 0. GHJU : casque rose ; LYLU : casque bleu à visière animée.
export const HELMET_STAGES=Object.freeze([4,5,6]);
// Tenue 6 « Ultimate Carbon » (illustration Shadow Unit) : même casque, plaques en carbone usé et mouillé, visière
// noire translucide aux liserés rose (GHJU) ou bleu (LYLU) ; GHJU porte sa queue de cheval qui sort sous la calotte.
export const ULTIMATE_HELMET_STAGE=6;
export const HELMET_ACCENTS=Object.freeze({ghju:0xff2a95,lylu:0x3aa6ff});
// GHJU's trims on outfits 4 and 5 are pink (hero-lights.js); outfit 6 keeps the helmet's own vivid pink.
const PALE_TRIMS=Object.freeze({'Rose emissif':1,'Rose blanc':1,'Rose secondaire':.42});
// Tenue 6 : visière teintée translucide (liserés de couleur conservés), et derrière elle le vrai visage du héros, repris
// des modèles du jeu (tenues civiles de la planque) par tools/blender/hero_faces.py, avec un demi-masque qui couvre le
// nez et la bouche ; seul le regard reste devinable. Demande du 19 décembre 2026 : ce visage reste visible quand on JOUE
// (jeu, planque) mais n'apparaît pas dans l'atelier de fabrication : `helmet.setFace(false)` (hideout-nano-chambers.js,
// workshop-terminal-hero-live.js) ne le charge ni ne l'affiche et garde la doublure fermée derrière la visière.
export const ULTIMATE_VISOR=Object.freeze({color:0x030405,opacity:.74,roughness:.04,metalness:.3});
export const HERO_FACES=Object.freeze({
  ghju:Object.freeze({file:'face_ghju.pwm',maps:Object.freeze({face_skin:'face_ghju_skin.jpg',face_eyes:'face_ghju_eyes.jpg',face_brows:'face_ghju_brows.png',face_lashes:'face_ghju_lashes.png'})}),
  lylu:Object.freeze({file:'face_lylu.pwm',maps:Object.freeze({})})
});
// LYLU's armoured face uses flat colours in linear space.
const LYLU_FACE=Object.freeze({face_skin:[.58,.32,.22],face_sclera:[.62,.6,.56],face_pupil:[.004,.004,.005],face_iris:[.15,.064,.027],face_limbal:[.033,.014,.007],face_brows:[.026,.016,.018]});
const PLATE_MATERIALS=/^(Graphite|Titane sombre|Carbone|Sous-coque|Metal use|Joint)$/;
export const HERO_HELMETS=Object.freeze({
  // GHJU's helmet closes its face opening with an inner skin ('Sous-coque') 4 mm behind the visor: opened at outfit 6.
  ghju:Object.freeze({file:'assets/heroes/helmet_ghju.glb',name:'Casque GHJU · blindage futuriste',lining:true}),
  lylu:Object.freeze({file:'assets/heroes/helmet_lylu.glb',name:'Casque LYLU · visière articulée',visor:true})
});
// Pose sur la tête du rig (repère de liaison du personnage, face vers -Z) :
// le col coiffe le haut du cou, la calotte enveloppe la tête du rig.
// y was 1.617: seated 4 cm lower (feedback 10 Dec 2026: « le casque est trop haut par rapport au corps »).
export const HELMET_FIT=Object.freeze({position:[0,1.577,.026],scale:.86,yaw:Math.PI});
export const helmetForStage=stage=>HELMET_STAGES.includes(suitStage(stage));
// Opening behind the visor, helmet frame (glTF: y up from the neck ring, face +z) — same box as tools/blender/hero_faces.py.
export const VISOR_OPENING=Object.freeze({front:.06,x:.118,ymin:.02,ymax:.158});
// Copy of a lining geometry without the triangles that close the face opening (attributes shared, index filtered).
export function openedLining(geometry,matrix=new T.Matrix4(),box=VISOR_OPENING){
  const p=geometry.attributes.position,index=geometry.index?.array||Uint32Array.from({length:p.count},(_,i)=>i),keep=[];
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  for(let i=0;i<index.length;i+=3){
    a.fromBufferAttribute(p,index[i]).applyMatrix4(matrix);b.fromBufferAttribute(p,index[i+1]).applyMatrix4(matrix);c.fromBufferAttribute(p,index[i+2]).applyMatrix4(matrix);
    a.add(b).add(c).multiplyScalar(1/3);
    if(a.z>box.front&&Math.abs(a.x)<box.x&&a.y>box.ymin&&a.y<box.ymax)continue;
    keep.push(index[i],index[i+1],index[i+2]);
  }
  const g=new T.BufferGeometry();for(const [name,attr] of Object.entries(geometry.attributes))g.setAttribute(name,attr);
  g.setIndex(new T.BufferAttribute(p.count>65535?new Uint32Array(keep):new Uint16Array(keep),1));g.boundingSphere=geometry.boundingSphere?.clone()||null;
  g.userData.removed=index.length/3-keep.length/3;return g;
}

const cache=new Map();
const TYPES={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
const SIZES={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};

// Lecteur GLB minimal (géométrie, matériaux PBR sans texture, nœuds, animations)
// qui crée directement des objets de la build WebGPU du jeu.
export function parseHelmetGLB(buffer){
  const view=new DataView(buffer);
  if(view.getUint32(0,true)!==0x46546c67)throw new Error('GLB attendu');
  const jsonLength=view.getUint32(12,true),json=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,jsonLength)));
  const binStart=20+jsonLength+8;
  const accessor=i=>{const a=json.accessors[i],bv=json.bufferViews[a.bufferView],Type=TYPES[a.componentType],n=SIZES[a.type];
    const offset=binStart+(bv.byteOffset||0)+(a.byteOffset||0);return {array:new Type(buffer.slice(offset,offset+a.count*n*Type.BYTES_PER_ELEMENT)),size:n};};
  const materials=(json.materials||[]).map(m=>{const p=m.pbrMetallicRoughness||{},c=p.baseColorFactor||[1,1,1,1],e=m.emissiveFactor||[0,0,0];
    const glow=e.some(v=>v>0);
    const mat=new T.MeshStandardMaterial({name:m.name,color:new T.Color().setRGB(c[0],c[1],c[2],T.LinearSRGBColorSpace),
      metalness:p.metallicFactor??1,roughness:p.roughnessFactor??1,
      emissive:new T.Color().setRGB(e[0],e[1],e[2],T.LinearSRGBColorSpace),emissiveIntensity:glow?2.4:1});
    return mat;});
  const meshes=(json.meshes||[]).map(m=>m.primitives.map(p=>{const g=new T.BufferGeometry();
    const pos=accessor(p.attributes.POSITION);g.setAttribute('position',new T.BufferAttribute(pos.array,3));
    if(p.attributes.NORMAL!=null)g.setAttribute('normal',new T.BufferAttribute(accessor(p.attributes.NORMAL).array,3));
    if(p.indices!=null){const ix=accessor(p.indices).array;g.setIndex(new T.BufferAttribute(ix instanceof Uint8Array?new Uint16Array(ix):ix,1));}
    if(!g.attributes.normal)g.computeVertexNormals();g.computeBoundingSphere();
    return {geometry:g,material:materials[p.material]||materials[0]};}));
  const nodes=json.nodes.map((n,i)=>{const o=new T.Group();o.name=n.name||'node'+i;
    if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale);
    if(n.mesh!=null)for(const prim of meshes[n.mesh]){const mesh=new T.Mesh(prim.geometry,prim.material);mesh.castShadow=true;mesh.receiveShadow=true;o.add(mesh);}
    return o;});
  json.nodes.forEach((n,i)=>{for(const c of n.children||[])nodes[i].add(nodes[c]);});
  const scene=new T.Group();for(const i of json.scenes[json.scene||0].nodes)scene.add(nodes[i]);
  const clips=(json.animations||[]).map(a=>new T.AnimationClip(a.name,-1,a.channels.map(ch=>{const s=a.samplers[ch.sampler],node=nodes[ch.target.node];
    node.name=node.name||'node';const times=accessor(s.input).array,values=accessor(s.output).array;
    const Track=ch.target.path==='rotation'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack,prop={translation:'position',rotation:'quaternion',scale:'scale'}[ch.target.path];
    return new Track(`${node.uuid}.${prop}`,times,values);})));
  return {scene,clips,materials,geometries:meshes.flat().map(p=>p.geometry),
    triangles:meshes.flat().reduce((n,p)=>n+(p.geometry.index?p.geometry.index.count:p.geometry.attributes.position.count)/3,0)};
}

export function loadHelmetAsset(id,{base=new URL('./',import.meta.url).href,fetcher=globalThis.fetch}={}){
  const spec=HERO_HELMETS[id]||HERO_HELMETS.ghju,url=new URL(spec.file,base).href;
  if(!cache.has(url))cache.set(url,fetcher(url).then(r=>{if(!r.ok)throw new Error(`${url}: ${r.status}`);return r.arrayBuffer();}));
  return cache.get(url).then(buffer=>({spec,...parseHelmetGLB(buffer)}));
}

export function faceMaterials(id,accent=new T.Color(HELMET_ACCENTS[id]||HELMET_ACCENTS.ghju),maps={}){
  const lin=c=>new T.Color().setRGB(c[0],c[1],c[2],T.LinearSRGBColorSpace);
  // A faint inner glow (helmet HUD) keeps the eyes readable behind the dark visor, as in the key art.
  const skin=id==='lylu'?{color:lin(LYLU_FACE.face_skin)}:{map:maps.face_skin||null,emissiveMap:maps.face_skin||null};
  const glow=id==='lylu'?lin(LYLU_FACE.face_skin):new T.Color(0xffffff);
  const M={
    face_skin:new T.MeshStandardMaterial({name:'Visage / peau',roughness:.52,metalness:0,...skin,emissive:glow.clone().multiplyScalar(id==='lylu'?.55:.16)}),
    face_eyes:new T.MeshStandardMaterial({name:'Visage / yeux',map:maps.face_eyes||null,emissiveMap:maps.face_eyes||null,emissive:new T.Color(0xffffff).multiplyScalar(.35),roughness:.12}),
    face_brows:new T.MeshStandardMaterial({name:'Visage / sourcils',map:maps.face_brows||null,color:id==='lylu'?lin(LYLU_FACE.face_brows):0xffffff,transparent:false,alphaTest:.35,side:T.DoubleSide,roughness:.8}),
    face_lashes:new T.MeshStandardMaterial({name:'Visage / cils',map:maps.face_lashes||null,alphaTest:.35,side:T.DoubleSide,roughness:.8}),
    face_hood:new T.MeshStandardMaterial({name:'Cagoule',color:0x0b0c0f,roughness:.95,metalness:0}),
    mask_shell:new T.MeshStandardMaterial({name:'Demi-masque / coque',color:0x1d2026,roughness:.42,metalness:.3}),
    mask_filter:new T.MeshStandardMaterial({name:'Demi-masque / cartouches',color:0x3a3f48,roughness:.28,metalness:.8,side:T.DoubleSide}),
    mask_glow:new T.MeshBasicMaterial({name:'Demi-masque / liseré',color:accent.clone().multiplyScalar(1.6),toneMapped:false,side:T.DoubleSide})
  };
  for(const key of ['face_sclera','face_pupil','face_iris','face_limbal']){const c=lin(LYLU_FACE[key]);M[key]=new T.MeshStandardMaterial({name:'Visage / '+key.slice(5),color:c,emissive:c.clone().multiplyScalar(.6),roughness:key==='face_sclera'?.3:.12});}
  return M;
}
export async function loadHeroFace(id,{base=new URL('./assets/heroes/',import.meta.url).href,fetcher=globalThis.fetch,loadHeroTexture}={}){
  const spec=HERO_FACES[id]||HERO_FACES.ghju;
  const buffer=await fetcher(new URL(spec.file,base).href).then(r=>{if(!r.ok)throw new Error(spec.file+': '+r.status);return r.arrayBuffer();});
  const maps=Object.fromEntries(await Promise.all(Object.entries(spec.maps).map(async ([key,file])=>{
    const url=new URL(file,base).href;
    if(loadHeroTexture)return [key,await loadHeroTexture(url,{repeat:false})];
    const t=await new T.TextureLoader().loadAsync(url);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return [key,t];
  })));
  return {pwm:parsePWM(T,buffer),maps};
}
// Builds the face group in the helmet frame (same parent as the helmet scene): one mesh per material.
export function buildHeroFace(id,{pwm,maps={}},accent){
  const group=new T.Group();group.name='Visage '+id.toUpperCase()+' · demi-masque';
  const materials=faceMaterials(id,accent,maps),geometries=[];
  for(const prim of pwm.primitives){const mesh=new T.Mesh(prim.geometry,materials[prim.material]||materials.mask_shell);mesh.name=group.name+' / '+prim.material;mesh.castShadow=false;mesh.receiveShadow=false;group.add(mesh);geometries.push(prim.geometry);}
  group.userData.triangles=pwm.triangles;
  group.userData.dispose=()=>{for(const g of geometries)g.dispose();for(const m of Object.values(materials))m.dispose();for(const t of Object.values(maps))t.dispose?.();};
  return group;
}

// Monte le casque sur l'os de la tête dans le repère de liaison du rig, comme
// les autres pièces d'armure. Visible aux tenues 4, 5 et 6 (finition Ultimate Carbon au stade 6) ; tant que le
// fichier n'est pas chargé, le casque Shadow d'origine reste en place.
export function attachHeroHelmet(model,profile,{armour,outfits,load=loadHelmetAsset,loadFace=typeof window==='undefined'?null:loadHeroFace,loadHeroTexture}={}){
  const id=profile?.id==='lylu'||profile?.masculine?'lylu':'ghju';
  const head=model.actor.bone('Head'),index=model.actor.bones.indexOf(head);
  const anchor=new T.Group();anchor.name='Casque tenues 4-6 · '+id.toUpperCase();
  new T.Matrix4().fromArray(model.actor.data.bones[index].inverse).decompose(anchor.position,anchor.quaternion,anchor.scale);
  // The deep-cut VI shell sits down inside the collar. Offset the entire assembly
  // in the bind frame so the face and ponytail stay aligned during head turns.
  const originalSeat=anchor.position.clone();
  const lowSeat=originalSeat.clone().add(new T.Vector3(0,id==='lylu'?-.020:-.018,0).applyQuaternion(anchor.quaternion));
  const fit=new T.Group();fit.position.fromArray(HELMET_FIT.position);fit.rotation.y=HELMET_FIT.yaw;fit.scale.setScalar(HELMET_FIT.scale);
  anchor.add(fit);head.add(anchor);anchor.visible=false;
  let six=null,asset=null,mixer=null,actions={},disposed=false,stage=0,ultimateApplied=null,clock=0;
  const accent=new T.Color(HELMET_ACCENTS[id]);
  const ponytail=id==='ghju'?createPonytail(accent):null;if(ponytail){ponytail.visible=false;fit.add(ponytail);}
  const base=new Map(),linings=[];let carbon=null,carbonPending=null,face=null,facePending=null,faceAllowed=true,ponytailAllowed=true,removed=false;
  // The face is downloaded with the stage 6 finish only, then shown while the outfit 6 helmet is worn.
  function wantFace(){
    if(!faceAllowed)return facePending;
    if(facePending||!loadFace)return facePending;
    facePending=loadFace(id,{loadHeroTexture}).then(data=>{
      if(disposed){for(const p of data.pwm.primitives)p.geometry.dispose();return false;}
      face=buildHeroFace(id,data,accent);face.traverse(o=>{o.layers.mask|=anchor.layers.mask;});fit.add(face);face.visible=faceAllowed&&anchor.visible&&stage>=ULTIMATE_HELMET_STAGE;return true;
    }).catch(error=>{if(typeof window!=='undefined')console.warn('Visage sous visière non chargé',error);return false;});
    return facePending;
  }
  // Stage 6 finish, applied to this hero's own material instances (the original values are kept for stages 4-5).
  function applyFinish(ultimate){
    if(!asset||ultimateApplied===ultimate)return;ultimateApplied=ultimate;
    // The carbon maps may finish downloading before the helmet mesh.
    if(ultimate&&carbon)for(const g of asset.geometries)if(!g.attributes.uv)helmetUV(g);
    for(const l of linings){for(const [name,attr] of Object.entries(l.full.attributes))if(l.open.attributes[name]!==attr)l.open.setAttribute(name,attr);l.mesh.geometry=ultimate&&faceAllowed?l.open:l.full;}
    for(const m of asset.materials){
      if(!base.has(m))base.set(m,{color:m.color.clone(),metalness:m.metalness,roughness:m.roughness,emissive:m.emissive.clone(),emissiveIntensity:m.emissiveIntensity,map:m.map,normalMap:m.normalMap,roughnessMap:m.roughnessMap,transparent:m.transparent,opacity:m.opacity,depthWrite:m.depthWrite});
      const b=base.get(m);
      if(!ultimate){Object.assign(m,{metalness:b.metalness,roughness:b.roughness,emissiveIntensity:b.emissiveIntensity,map:b.map,normalMap:b.normalMap,roughnessMap:b.roughnessMap,transparent:b.transparent,opacity:b.opacity,depthWrite:b.depthWrite});m.color.copy(b.color);m.emissive.copy(b.emissive);if(m.name==='Visiere opaque'){m.color.setHex(id==='lylu'?0x0b3565:0x680631);m.emissive.copy(accent);m.emissiveIntensity=.14;}
      if(id==='ghju'&&PALE_TRIMS[m.name]){const k=PALE_TRIMS[m.name];m.color.setHex(HERO_LIGHT.ghju).multiplyScalar(k);m.emissive.setHex(HERO_LIGHT.ghju).multiplyScalar(k*.85);}m.needsUpdate=true;continue;}
      // Tinted, slightly see-through glass: the coloured trims of the helmet stay lit around it.
      if(PALE_TRIMS[m.name]){m.color.copy(b.color);m.emissive.copy(b.emissive);}
      if(m.name==='Visiere opaque'){m.color.setHex(id==='lylu'?0x082852:0x51062b);m.emissive.copy(accent);m.emissiveIntensity=.075;m.metalness=ULTIMATE_VISOR.metalness;m.roughness=ULTIMATE_VISOR.roughness;m.transparent=true;m.opacity=ULTIMATE_VISOR.opacity;m.depthWrite=false;}
      else if(PLATE_MATERIALS.test(m.name)){m.color.copy(b.color).multiplyScalar(.8).lerp(new T.Color(0x2b2e34),.25);m.metalness=Math.min(.44,b.metalness);m.roughness=.52;m.emissive.setHex(0x13151b);if(carbon)Object.assign(m,carbon);}
      m.needsUpdate=true;
    }
  }
  function wantCarbon(){
    if(carbonPending||typeof window==='undefined')return;
    const load=(name,srgb)=>{const url=new URL('./assets/heroes/'+name,import.meta.url).href;
      if(loadHeroTexture)return loadHeroTexture(url,{srgb,tile:2});
      return new Promise((resolve,reject)=>new T.TextureLoader().load(url,t=>{t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(2);t.anisotropy=8;resolve(t);},undefined,reject));};
    carbonPending=Promise.all([load('uc_carbon_diff.jpg',true),load('uc_carbon_nor.jpg',false),load('uc_carbon_rough.jpg',false)]).then(([map,normalMap,roughnessMap])=>{
      if(disposed)return;carbon={map,normalMap,roughnessMap};
      if(ultimateApplied){ultimateApplied=null;applyFinish(true);}
    }).catch(()=>{});
  }
  const api={id,anchor,get loaded(){return !!asset||!!six;},get visible(){return anchor.visible;},get triangles(){return stage>=ULTIMATE_HELMET_STAGE&&six?six.triangles:asset?.triangles||0;},
    get replacesShadowHelmet(){return stage>=ULTIMATE_HELMET_STAGE||!!asset&&helmetForStage(stage);},
    sync(level=model.equipmentLevel){
      const next=suitStage(level)===7?1:suitStage(level),was=stage,replaced=api.replacesShadowHelmet;stage=next;
      const special=next>=ULTIMATE_HELMET_STAGE;
      anchor.position.copy(special?lowSeat:originalSeat);
      if(special&&!six){
        six=carbonSixHelmet(id==='lylu');anchor.add(six.group);
        six.group.traverse(o=>o.layers.mask=anchor.layers.mask);
      }
      if(six){six.group.visible=special;if(!special){six.visor(false);six.settle();}}
      if(asset)asset.scene.visible=!special;
      anchor.visible=!removed&&api.replacesShadowHelmet;
      applyFinish(next>=ULTIMATE_HELMET_STAGE);if(next>=ULTIMATE_HELMET_STAGE)wantCarbon();
      if(ponytail)ponytail.visible=ponytailAllowed&&anchor.visible&&next>=ULTIMATE_HELMET_STAGE;
      if(next>=ULTIMATE_HELMET_STAGE&&anchor.visible)wantFace();if(face)face.visible=faceAllowed&&anchor.visible&&next>=ULTIMATE_HELMET_STAGE;
      // Mise en place du casque : la visière de LYLU se referme quand la tenue est revêtue.
      if(anchor.visible&&actions.Visiere_Fermeture&&!helmetForStage(was)){actions.Visiere_Ouverture?.stop();actions.Visiere_Fermeture.reset().play();}
      if(replaced!==api.replacesShadowHelmet)outfits?.refreshHelmet?.();
    },
    visor(open){if(stage>=ULTIMATE_HELMET_STAGE&&six)return six.visor(open);if(!actions.Visiere_Ouverture)return false;const a=open?actions.Visiere_Ouverture:actions.Visiere_Fermeture,b=open?actions.Visiere_Fermeture:actions.Visiere_Ouverture;b.stop();a.reset().play();return true;},
    // Casque retiré par le joueur (hero-bare-head.js) : ni casque fourni, ni coque Shadow, ni queue de cheval du casque.
    setRemoved(on){if(removed===!!on)return;removed=!!on;api.sync();outfits?.refreshHelmet?.();},get removed(){return removed;},
    // Visage sous la visière : actif par défaut (jeu, planque), coupé dans l'atelier de fabrication.
    setFace(on){faceAllowed=!!on;for(const l of linings)l.mesh.geometry=ultimateApplied===true&&faceAllowed?l.open:l.full;
      if(face)face.visible=faceAllowed&&anchor.visible&&stage>=ULTIMATE_HELMET_STAGE;
      if(faceAllowed&&anchor.visible&&stage>=ULTIMATE_HELMET_STAGE)wantFace();return faceAllowed;},
    get faceAllowed(){return faceAllowed;},
    // Queue de cheval de GHJU (tenue 6) : active par défaut, retirée dans la planque (demande du 19 décembre 2026).
    setPonytail(on){ponytailAllowed=!!on;if(ponytail)ponytail.visible=ponytailAllowed&&anchor.visible&&stage>=ULTIMATE_HELMET_STAGE;return ponytailAllowed;},
    get ponytailAllowed(){return ponytailAllowed;},
    get ponytail(){return ponytail;},get ultimate(){return stage>=ULTIMATE_HELMET_STAGE&&!!six;},get face(){return face;},get faceReady(){return facePending||Promise.resolve(false);},get carbonReady(){return carbonPending||Promise.resolve(false);},
    update(dt){const step=Math.max(0,Math.min(.1,dt||0));six?.update(step);mixer?.update(step);clock+=step;if(ponytail?.visible)ponytail.userData.settle(step);},
    // Showcases without an animation clock (outfit page, nano chambers): put LYLU's visor in its worn, closed pose.
    settle(){six?.settle();mixer?.update(5);},
    get openedLining(){return linings.length>0&&linings.every(l=>l.mesh.geometry===l.open);},
    dispose(){disposed=true;six?.dispose();mixer?.stopAllAction();anchor.removeFromParent();ponytail?.userData.dispose();face?.userData.dispose();for(const l of linings){l.mesh.geometry=l.full;l.open.dispose();}if(asset){for(const g of asset.geometries)g.dispose();for(const m of asset.materials)m.dispose();}}
  };
  outfits?.setHelmetOverride?.(()=>removed||api.replacesShadowHelmet);
  api.ready=load(id).then(a=>{
    if(disposed){for(const g of a.geometries)g.dispose();for(const m of a.materials)m.dispose();return false;}
    asset=a;fit.add(a.scene);a.scene.traverse(o=>{o.layers.mask|=anchor.layers.mask;});
    if(a.spec?.lining)a.scene.traverse(o=>{
      if(!o.isMesh||o.material?.name!=='Sous-coque')return;
      const m=new T.Matrix4();for(let n=o;n&&n!==a.scene;n=n.parent){n.updateMatrix();m.premultiply(n.matrix);}
      const open=openedLining(o.geometry,m);if(open.userData.removed)linings.push({mesh:o,full:o.geometry,open});else open.dispose();
    });
    if(a.clips.length){mixer=new T.AnimationMixer(a.scene);for(const clip of a.clips){const action=mixer.clipAction(clip);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;actions[clip.name]=action;}}
    stage=0;api.sync();outfits?.refreshHelmet?.();return true;
  }).catch(error=>{if(typeof window!=='undefined')console.warn('Casque de tenue non chargé',error);return false;});
  return api;
}

// Box projection in the helmet's own frame (metres): the carbon weave keeps a 12 cm tile on the shell.
export function helmetUV(geometry,tile=.12){
  const p=geometry.attributes.position,n=geometry.attributes.normal,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));const [u,v]=ax>=ay&&ax>=az?[p.getZ(i),p.getY(i)]:ay>=az?[p.getX(i),p.getZ(i)]:[p.getX(i),p.getY(i)];uv[i*2]=u/tile;uv[i*2+1]=v/tile;}
  geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
}

// GHJU's ponytail (key art): three twisted locks gathered by a lit hair tie, leaving the back of the helmet and
// falling between the shoulder blades over the cloak. Helmet frame: y up from the neck ring, face +z, back -z.
export const PONYTAIL_HAIR=0xa98352;
export const PONYTAIL=Object.freeze({root:[0,.165,-.128],path:[[0,.165,-.128],[.019,.177,-.194],[.042,.125,-.228],[.054,.02,-.25],[.053,-.08,-.28],[.044,-.15,-.31]],radius:.038});
export function createPonytail(accent=new T.Color(0xff2a95)){
  const group=new T.Group();group.name='GHJU / queue de cheval';
  const pivot=new T.Group();pivot.position.fromArray(PONYTAIL.root);group.add(pivot);
  const curve=new T.CatmullRomCurve3(PONYTAIL.path.map(p=>new T.Vector3(p[0]-PONYTAIL.root[0],p[1]-PONYTAIL.root[1],p[2]-PONYTAIL.root[2])));
  // Golden blond of GHJU's own hair in the game (median of cheveux-longs-blond-dore.png, darker toward the tie).
  const hair=new T.MeshStandardMaterial({name:'GHJU / cheveux',color:PONYTAIL_HAIR,roughness:.46,metalness:.04});
  const tieMetal=new T.MeshStandardMaterial({name:'GHJU / attache',color:0x1b1d22,roughness:.4,metalness:.7});
  const tieGlow=new T.MeshBasicMaterial({name:'GHJU / attache lumineuse',color:accent,toneMapped:false});
  const owned=[hair,tieMetal,tieGlow],geoms=[];
  const N=32,R=8,frames=curve.computeFrenetFrames(N,false);
  // Width along the lock: gathered at the tie, full a little below, thinning to the tip.
  const width=t=>PONYTAIL.radius*(t<.08?.75+3*t:Math.max(.12,1.05-.95*Math.pow((t-.08)/.92,1.3)));
  for(let k=0;k<3;k++){
    const pos=[],idx=[];
    for(let i=0;i<=N;i++){
      const t=i/N,c=curve.getPointAt(t),n=frames.normals[i],b=frames.binormals[i],w=width(t);
      const twist=k*Math.PI*2/3+t*Math.PI*2.4,off=w*.5;
      const cx=c.x+(n.x*Math.cos(twist)+b.x*Math.sin(twist))*off,cy=c.y+(n.y*Math.cos(twist)+b.y*Math.sin(twist))*off,cz=c.z+(n.z*Math.cos(twist)+b.z*Math.sin(twist))*off;
      const r=w*.62;
      for(let j=0;j<R;j++){const a=j/R*Math.PI*2;pos.push(cx+(n.x*Math.cos(a)+b.x*Math.sin(a))*r,cy+(n.y*Math.cos(a)+b.y*Math.sin(a))*r,cz+(n.z*Math.cos(a)+b.z*Math.sin(a))*r);}
    }
    for(let i=0;i<N;i++)for(let j=0;j<R;j++){const a=i*R+j,b2=i*R+(j+1)%R,c=(i+1)*R+j,d=(i+1)*R+(j+1)%R;idx.push(a,c,b2,b2,c,d);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();geoms.push(g);
    const mesh=new T.Mesh(g,hair);mesh.castShadow=true;mesh.receiveShadow=true;mesh.name='GHJU / mèche '+(k+1);pivot.add(mesh);
  }
  const t0=curve.getPointAt(.05),tangent=curve.getTangentAt(.05);
  for(const [r,tube,mat] of [[PONYTAIL.radius*.92,.0075,tieMetal],[PONYTAIL.radius*.98,.0026,tieGlow]]){
    const g=new T.TorusGeometry(r,tube,8,24);geoms.push(g);const ring=new T.Mesh(g,mat);ring.position.copy(t0);ring.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),tangent);pivot.add(ring);
  }
  // Queue de cheval souple (décembre 2026) : chaîne de 8 nœuds simulée dans le monde (Verlet en sous-pas).
  // Chaque nœud est rappelé vers sa forme de repos (forte près de l'attache, faible au bout) et freiné par l'air :
  // la queue traîne derrière quand GHJU court, fouette dans les virages, rebondit aux sauts et aux arrêts.
  // Elle ne rentre ni dans le casque (sphère) ni dans le haut du dos (plan entre les omoplates).
  pivot.updateMatrix();
  const K=8,restNodes=[],restDirs=[],restLen=[];
  for(let i=0;i<K;i++)restNodes.push(curve.getPointAt(i/(K-1)));
  for(let i=0;i<K-1;i++){restLen.push(restNodes[i+1].distanceTo(restNodes[i]));restDirs.push(restNodes[i+1].clone().sub(restNodes[i]).normalize());}
  const totalLen=restLen.reduce((a,b)=>a+b,0);
  const locks=pivot.children.filter(o=>o.isMesh&&o.geometry.attributes.position&&o.geometry!==undefined&&/mèche/.test(o.name));
  const restPos=locks.map(m=>Float32Array.from(m.geometry.attributes.position.array));
  // Paramètre le long de la queue pour chaque sommet : anneau i/N (les sommets sont écrits anneau par anneau).
  const vertT=new Float32Array((N+1)*R);for(let i=0;i<=N;i++)for(let j=0;j<R;j++)vertT[i*R+j]=i/N;
  for(const m of locks){m.frustumCulled=false;m.geometry.attributes.position.setUsage(T.DynamicDrawUsage);}
  const rings=pivot.children.filter(o=>o.isMesh&&!locks.includes(o));
  const ringRest=rings.map(r=>({p:r.position.clone(),q:r.quaternion.clone()}));
  const world=Array.from({length:K},()=>new T.Vector3()),prev=Array.from({length:K},()=>new T.Vector3());
  const targets=Array.from({length:K},()=>new T.Vector3()),targetPrev=Array.from({length:K},()=>new T.Vector3());
  const local=Array.from({length:K},()=>new T.Vector3()),segQ=Array.from({length:K-1},()=>new T.Quaternion());
  const M=new T.Matrix4(),Minv=new T.Matrix4(),fitM=new T.Matrix4(),fitInv=new T.Matrix4(),scl=new T.Vector3(),tmp=new T.Vector3(),tmp2=new T.Vector3(),dq=new T.Quaternion(),vq=new T.Quaternion();
  const head={c:new T.Vector3(0,.13,0),r:.125},back={z:-.15,yTop:.06},crown=.27;
  let primed=false,clockAcc=0;
  const stiff=i=>{const t=i/(K-1);return 95*(1-t)**2+16;};
  function settle(dt){
    if(!group.parent)return;
    group.parent.updateWorldMatrix(true,false);group.updateMatrixWorld(true);
    M.copy(pivot.matrixWorld);Minv.copy(M).invert();fitM.copy(group.parent.matrixWorld);fitInv.copy(fitM).invert();
    M.decompose(tmp,dq,scl);const s=Math.max(1e-4,(scl.x+scl.y+scl.z)/3);
    for(let i=0;i<K;i++){targetPrev[i].copy(targets[i]);targets[i].copy(restNodes[i]).applyMatrix4(M);}
    const jump=primed&&targets[0].distanceTo(targetPrev[0])>1.5;
    if(!primed||jump||!(dt>0)){for(let i=0;i<K;i++){world[i].copy(targets[i]);prev[i].copy(targets[i]);targetPrev[i].copy(targets[i]);}primed=true;if(!(dt>0))return;}
    const steps=Math.max(1,Math.ceil(Math.min(.1,dt)*120)),h=Math.min(.1,dt)/steps;
    // Air : freine la vitesse absolue (traîne proportionnelle à la vitesse, ramenée à la taille de la queue).
    const air=1.4*(.33/Math.max(.05,totalLen)),internal=3.2,g=.5*s;
    for(let step=0;step<steps;step++){
      const a=(step+1)/steps;
      for(let i=1;i<K;i++){
        const tgt=tmp.copy(targetPrev[i]).lerp(targets[i],a);
        const tv=tmp2.copy(targets[i]).sub(targetPrev[i]).divideScalar(Math.min(.1,dt));
        const vx=(world[i].x-prev[i].x)/h,vy=(world[i].y-prev[i].y)/h,vz=(world[i].z-prev[i].z)/h,k=stiff(i);
        const ax=k*(tgt.x-world[i].x)-air*vx-internal*(vx-tv.x);
        const ay=k*(tgt.y-world[i].y)-air*vy-internal*(vy-tv.y)-g*(i/(K-1));
        const az=k*(tgt.z-world[i].z)-air*vz-internal*(vz-tv.z);
        prev[i].copy(world[i]);world[i].x+=vx*h+ax*h*h;world[i].y+=vy*h+ay*h*h;world[i].z+=vz*h+az*h*h;
      }
      world[0].copy(targetPrev[0]).lerp(targets[0],a);prev[0].copy(world[0]);
      for(let it=0;it<3;it++){
        for(let i=1;i<K;i++){
          const d=tmp.copy(world[i]).sub(world[i-1]),len=d.length()||1e-6,want=restLen[i-1]*s;
          world[i].copy(world[i-1]).addScaledVector(d,want/len);
        }
        for(let i=1;i<K;i++){
          // Casque et haut du dos, dans le repère du casque.
          const q=tmp.copy(world[i]).applyMatrix4(fitInv),d=tmp2.copy(q).sub(head.c),len=d.length();
          let moved=false;
          if(len<head.r){q.copy(head.c).addScaledVector(d,head.r/Math.max(1e-6,len));moved=true;}
          if(q.z>back.z){q.z=back.z;moved=true;}
          // Jamais au-dessus de la calotte : la queue fouette, elle ne passe pas par-dessus le casque.
          if(i>1&&q.y>crown){q.y=crown;moved=true;}
          if(moved)world[i].copy(q.applyMatrix4(fitM));
        }
      }
    }
    // Déformation : chaque sommet suit le segment de chaîne qui le porte (position + rotation, interpolées).
    for(let i=0;i<K;i++)local[i].copy(world[i]).applyMatrix4(Minv);
    for(let i=0;i<K-1;i++){tmp.copy(local[i+1]).sub(local[i]).normalize();segQ[i].setFromUnitVectors(restDirs[i],tmp);}
    const place=(tParam,src,out,qOut)=>{
      const f=Math.min(K-1-1e-6,Math.max(0,tParam*(K-1))),seg=Math.floor(f),w=f-seg;
      vq.copy(segQ[seg]).slerp(segQ[Math.min(K-2,seg+1)],w);if(qOut)qOut.copy(vq);
      tmp.copy(restNodes[seg]).lerp(restNodes[seg+1],w);
      out.copy(src).sub(tmp).applyQuaternion(vq);
      tmp.copy(local[seg]).lerp(local[seg+1],w);return out.add(tmp);
    };
    for(let m=0;m<locks.length;m++){
      const attr=locks[m].geometry.attributes.position,arr=attr.array,rest=restPos[m];
      for(let v=0;v<vertT.length;v++){
        tmp2.set(rest[v*3],rest[v*3+1],rest[v*3+2]);place(vertT[v],tmp2,scl);
        arr[v*3]=scl.x;arr[v*3+1]=scl.y;arr[v*3+2]=scl.z;
      }
      attr.needsUpdate=true;locks[m].geometry.computeVertexNormals();
    }
    for(let r=0;r<rings.length;r++){place(.05,ringRest[r].p,rings[r].position,dq);rings[r].quaternion.copy(dq).multiply(ringRest[r].q);}
  }
  group.userData.settle=settle;
  group.userData.nodes=()=>world.map(v=>v.clone());
  // Compatibilité : l'ancien balancement d'attente appelait sway(horloge) ; il fait avancer la simulation.
  group.userData.sway=time=>{const dt=Math.max(0,Math.min(.1,time-clockAcc));clockAcc=time;settle(dt||1/60);};
  group.userData.dispose=()=>{for(const g of geoms)g.dispose();for(const m of owned)m.dispose();};
  group.userData.triangles=geoms.reduce((n,g)=>n+(g.index?g.index.count/3:0),0);
  return group;
}
