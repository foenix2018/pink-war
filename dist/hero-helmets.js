import * as T from './vendor/three.webgpu.min.js';
import {suitStage} from './armor-progression.js';

// Casques fournis par l'utilisateur pour les tenues 4 (Carbonatium) et 5 (Bastion).
// Préparés par tools/blender/hero_helmets.py : glTF Y vertical, face vers +Z,
// base du col à y = 0. GHJU : casque rose ; LYLU : casque bleu à visière animée.
export const HELMET_STAGES=Object.freeze([4,5,6]);
// Tenue 6 « Ultimate Carbon » (illustration Shadow Unit) : même casque, plaques en carbone usé et mouillé, visière
// teintée et lumineuse (rose GHJU, bleue LYLU) ; GHJU porte sa queue de cheval qui sort sous la calotte.
export const ULTIMATE_HELMET_STAGE=6;
export const HELMET_ACCENTS=Object.freeze({ghju:0xff2a95,lylu:0x3aa6ff});
const PLATE_MATERIALS=/^(Graphite|Titane sombre|Carbone|Sous-coque|Metal use|Joint)$/;
export const HERO_HELMETS=Object.freeze({
  ghju:Object.freeze({file:'assets/heroes/helmet_ghju.glb',name:'Casque GHJU · blindage futuriste'}),
  lylu:Object.freeze({file:'assets/heroes/helmet_lylu.glb',name:'Casque LYLU · visière articulée',visor:true})
});
// Pose sur la tête du rig (repère de liaison du personnage, face vers -Z) :
// le col coiffe le haut du cou, la calotte enveloppe la tête du rig.
export const HELMET_FIT=Object.freeze({position:[0,1.617,.026],scale:.86,yaw:Math.PI});
export const helmetForStage=stage=>HELMET_STAGES.includes(suitStage(stage));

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

// Monte le casque sur l'os de la tête dans le repère de liaison du rig, comme
// les autres pièces d'armure. Visible aux tenues 4, 5 et 6 (finition Ultimate Carbon au stade 6) ; tant que le
// fichier n'est pas chargé, le casque Shadow d'origine reste en place.
export function attachHeroHelmet(model,profile,{armour,outfits,load=loadHelmetAsset}={}){
  const id=profile?.id==='lylu'||profile?.masculine?'lylu':'ghju';
  const head=model.actor.bone('Head'),index=model.actor.bones.indexOf(head);
  const anchor=new T.Group();anchor.name='Casque tenues 4-6 · '+id.toUpperCase();
  new T.Matrix4().fromArray(model.actor.data.bones[index].inverse).decompose(anchor.position,anchor.quaternion,anchor.scale);
  const fit=new T.Group();fit.position.fromArray(HELMET_FIT.position);fit.rotation.y=HELMET_FIT.yaw;fit.scale.setScalar(HELMET_FIT.scale);
  anchor.add(fit);head.add(anchor);anchor.visible=false;
  let asset=null,mixer=null,actions={},disposed=false,stage=0,ultimateApplied=null,clock=0;
  const accent=new T.Color(HELMET_ACCENTS[id]);
  const ponytail=id==='ghju'?createPonytail(accent):null;if(ponytail){ponytail.visible=false;fit.add(ponytail);}
  const base=new Map();let carbon=null;
  // Stage 6 finish, applied to this hero's own material instances (the original values are kept for stages 4-5).
  function applyFinish(ultimate){
    if(!asset||ultimateApplied===ultimate)return;ultimateApplied=ultimate;
    for(const m of asset.materials){
      if(!base.has(m))base.set(m,{color:m.color.clone(),metalness:m.metalness,roughness:m.roughness,emissive:m.emissive.clone(),emissiveIntensity:m.emissiveIntensity,map:m.map,normalMap:m.normalMap,roughnessMap:m.roughnessMap});
      const b=base.get(m);
      if(!ultimate){Object.assign(m,{metalness:b.metalness,roughness:b.roughness,emissiveIntensity:b.emissiveIntensity,map:b.map,normalMap:b.normalMap,roughnessMap:b.roughnessMap});m.color.copy(b.color);m.emissive.copy(b.emissive);m.needsUpdate=true;continue;}
      if(m.name==='Visiere opaque'){m.color.copy(accent).multiplyScalar(.16);m.emissive.copy(accent);m.emissiveIntensity=.55;m.metalness=.35;m.roughness=.1;}
      else if(PLATE_MATERIALS.test(m.name)){m.color.copy(b.color).multiplyScalar(.8).lerp(new T.Color(0x2b2e34),.25);m.metalness=Math.min(.7,b.metalness);m.roughness=.3;if(carbon)Object.assign(m,carbon);}
      m.needsUpdate=true;
    }
  }
  function wantCarbon(){
    if(carbon||typeof window==='undefined')return;
    const load=(name,srgb)=>new Promise((resolve,reject)=>new T.TextureLoader().load(new URL('./assets/heroes/'+name,import.meta.url).href,t=>{t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(2);t.anisotropy=8;resolve(t);},undefined,reject));
    Promise.all([load('uc_carbon_diff.jpg',true),load('uc_carbon_nor.jpg',false),load('uc_carbon_rough.jpg',false)]).then(([map,normalMap,roughnessMap])=>{
      if(disposed)return;carbon={map,normalMap,roughnessMap};
      for(const g of asset?.geometries||[])if(!g.attributes.uv)helmetUV(g);
      if(ultimateApplied){ultimateApplied=null;applyFinish(true);}
    }).catch(()=>{});
  }
  const api={id,anchor,get loaded(){return !!asset;},get visible(){return anchor.visible;},get triangles(){return asset?.triangles||0;},
    get replacesShadowHelmet(){return !!asset&&helmetForStage(stage);},
    sync(level=model.equipmentLevel){
      const next=suitStage(level),was=stage,replaced=api.replacesShadowHelmet;stage=next;
      anchor.visible=!!asset&&helmetForStage(next);
      applyFinish(next>=ULTIMATE_HELMET_STAGE);if(next>=ULTIMATE_HELMET_STAGE)wantCarbon();
      if(ponytail)ponytail.visible=anchor.visible&&next>=ULTIMATE_HELMET_STAGE;
      // Mise en place du casque : la visière de LYLU se referme quand la tenue est revêtue.
      if(anchor.visible&&actions.Visiere_Fermeture&&!helmetForStage(was)){actions.Visiere_Ouverture?.stop();actions.Visiere_Fermeture.reset().play();}
      if(replaced!==api.replacesShadowHelmet)outfits?.refreshHelmet?.();
    },
    visor(open){if(!actions.Visiere_Ouverture)return false;const a=open?actions.Visiere_Ouverture:actions.Visiere_Fermeture,b=open?actions.Visiere_Fermeture:actions.Visiere_Ouverture;b.stop();a.reset().play();return true;},
    get ponytail(){return ponytail;},get ultimate(){return ultimateApplied===true;},
    update(dt){const step=Math.max(0,Math.min(.1,dt||0));mixer?.update(step);clock+=step;if(ponytail?.visible)ponytail.userData.sway(clock);},
    dispose(){disposed=true;mixer?.stopAllAction();anchor.removeFromParent();ponytail?.userData.dispose();if(asset){for(const g of asset.geometries)g.dispose();for(const m of asset.materials)m.dispose();}}
  };
  outfits?.setHelmetOverride?.(()=>api.replacesShadowHelmet);
  api.ready=load(id).then(a=>{
    if(disposed){for(const g of a.geometries)g.dispose();for(const m of a.materials)m.dispose();return false;}
    asset=a;fit.add(a.scene);a.scene.traverse(o=>{o.layers.mask|=anchor.layers.mask;});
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
export const PONYTAIL=Object.freeze({root:[0,.165,-.128],path:[[0,.165,-.128],[0,.125,-.205],[0,.01,-.238],[.012,-.14,-.228],[.02,-.29,-.2],[.028,-.38,-.178]],radius:.026});
export function createPonytail(accent=new T.Color(0xff2a95)){
  const group=new T.Group();group.name='GHJU / queue de cheval';
  const pivot=new T.Group();pivot.position.fromArray(PONYTAIL.root);group.add(pivot);
  const curve=new T.CatmullRomCurve3(PONYTAIL.path.map(p=>new T.Vector3(p[0]-PONYTAIL.root[0],p[1]-PONYTAIL.root[1],p[2]-PONYTAIL.root[2])));
  const hair=new T.MeshStandardMaterial({name:'GHJU / cheveux',color:0x2a1a20,roughness:.5,metalness:.05});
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
  // Idle sway: a slow pendulum, damped toward the tip by the pivot at the tie.
  group.userData.sway=time=>{pivot.rotation.x=.05*Math.sin(time*1.7);pivot.rotation.z=.04*Math.sin(time*1.15+.8);};
  group.userData.dispose=()=>{for(const g of geoms)g.dispose();for(const m of owned)m.dispose();};
  group.userData.triangles=geoms.reduce((n,g)=>n+(g.index?g.index.count/3:0),0);
  return group;
}
