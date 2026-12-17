import {parsePWM} from './blender-models.js';
import {suitStage} from './armor-progression.js';
import {COMBAT_FINISH,combatMaterials} from './hero-combat-outfits.js';
import {ultimateMaterials,carbonUV,ULTIMATE_TILE} from './hero-ultimate-carbon.js';

// Avant-bras de la vue à la première personne selon la tenue portée (demande du 12 décembre 2026). Les bras FPS sont les
// gants RLH à longue manchette : ils ne changeaient jamais avec la tenue. Chaque gant porte maintenant les vraies
// protections d'avant-bras de la tenue (pièces Blender cs1…cs5_forearm, uc_forearm pour la tenue 6, celles du personnage
// vu de l'extérieur), posées sur sa manchette : même poignet, même axe du coude, dos de la pièce sur le dos de la main,
// rayon mis à l'échelle de la manchette. Les protections propres au gant sont masquées tant que celles de la tenue sont
// là. Les pièces ne sont téléchargées qu'à la première mise de la tenue.
const BASE=new URL('./assets/heroes/',import.meta.url).href;
const files=new Map(),textures=new Map();
const fileOf=name=>{if(!files.has(name))files.set(name,fetch(BASE+name+'.pwm').then(r=>{if(!r.ok)throw Error(name+' '+r.status);return r.arrayBuffer();}));return files.get(name);};
export const FPS_SKIP=new Set(['uc_edge']);
export const pieceName=(stage,side)=>(stage>=6?'uc':'cs'+stage)+'_forearm_'+side;

// Repère d'un avant-bras : origine au poignet, e1 vers le coude, e2 vers le dos de la main, e3 = e1 × e2.
export function forearmFrame(T,wrist,elbowDirection,indexRoot,thumbRoot,left=false){
  const e1=elbowDirection.clone().normalize(),f=indexRoot.clone().sub(wrist),r=thumbRoot.clone().sub(indexRoot);
  const back=left?r.clone().cross(f):f.clone().cross(r);
  const e2=back.addScaledVector(e1,-back.dot(e1)).normalize(),e3=e1.clone().cross(e2);
  return new T.Matrix4().makeBasis(e1,e2,e3).setPosition(wrist);
}

// Bind points of the canonical shared RLH rig. Rebuilt FPS scenes can fit the exact
// pieces without fetching/decompressing the full third-person body just to get these eight points.
const REBUILT_ARMS_BIND={
  RightHand:[.3217506,1.0049699,-.0302294],RightForeArm:[.2673818,1.2583227,.0432317],
  RightHandIndex1:[.3245071,.8917912,-.0221229],RightHandThumb1:[.3253913,.9592626,-.0540105],
  LeftHand:[-.3217514,1.0049699,-.0267011],LeftForeArm:[-.2673826,1.2583227,.0441632],
  LeftHandIndex1:[-.326962,.9114098,-.0186128],LeftHandThumb1:[-.3242561,.9605539,-.0459309],
};
export const dressRebuiltFPSArms=(T,gun,profile,options={})=>dressFPSArms(T,gun,null,profile,{...options,bindAt:n=>REBUILT_ARMS_BIND[n]?new T.Vector3(...REBUILT_ARMS_BIND[n]):null});

export function dressFPSArms(T,gun,model,profile,{loadHeroTexture,load,bindAt}={}){
  const hand=gun.userData.hand,support=gun.userData.support;
  if(!hand?.userData.rig||!bindAt&&!model?.actor)return null;
  if(!bindAt){
    const actor=model.actor,names=actor.bones.map(b=>b.name);
    bindAt=n=>{const i=names.indexOf('mixamorig'+n);return i<0?null:new T.Vector3().setFromMatrixPosition(new T.Matrix4().fromArray(actor.data.bones[i].inverse).invert());};
  }
  const texture=loadHeroTexture?(name,srgb=true)=>loadHeroTexture(BASE+name,{srgb}):(name,srgb=true)=>{
    if(!textures.has(name))textures.set(name,new Promise((resolve,reject)=>new T.TextureLoader().load(BASE+name,t=>{t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;resolve(t);},undefined,reject)));
    return textures.get(name);};
  const sides=[{glove:hand,side:'R',left:false},{glove:support,side:'L',left:true}].filter(s=>s.glove?.userData.rig);
  // The character's bind frame of each forearm, and its suit radius from the piece itself (inner face ≈ 4 mm off the suit).
  const charFrame={};
  for(const {side,left} of sides){
    const p=left?'Left':'Right',wrist=bindAt(p+'Hand'),elbow=bindAt(p+'ForeArm'),index=bindAt(p+'HandIndex1'),thumb=bindAt(p+'HandThumb1');
    if(!wrist||!elbow||!index||!thumb)return null;
    charFrame[side]=forearmFrame(T,wrist,elbow.clone().sub(wrist),index,thumb,left);
  }
  const sets=new Map();let stage=0,disposed=false;
  const holders=sides.map(s=>{const g=new T.Group();g.name='Avant-bras de tenue / '+s.side;g.matrixAutoUpdate=false;s.glove.userData.rig.forearm.add(g);return {...s,holder:g,scale:1};});
  const loadStage=load||(async s=>{
    const pieces=await Promise.all(sides.map(({side})=>fileOf(pieceName(s,side)).then(b=>parsePWM(T,b))));
    let maps={};
    if(s>=6){const [map,normalMap,roughnessMap]=await Promise.all([texture('uc_carbon_diff.jpg'),texture('uc_carbon_nor.jpg',false),texture('uc_carbon_rough.jpg',false)]);maps={map,normalMap,roughnessMap};}
    else{const f=COMBAT_FINISH[s];const [normalMap,roughnessMap,map]=await Promise.all([texture(f.normal,false),f.rough?texture(f.rough,false):null,f.map?texture(f.map):null]);maps={normalMap,roughnessMap,map};}
    return {pieces,maps};
  });
  function start(s){
    if(sets.has(s))return sets.get(s).promise;
    const set={meshes:[],geometries:[],materials:s>=6?ultimateMaterials(profile):combatMaterials(profile,s),inner:{}};sets.set(s,set);
    set.promise=loadStage(s).then(({pieces,maps})=>{
      if(disposed)return false;
      const plate=s>=6?set.materials.uc_carbon:set.materials.co_plate;
      Object.assign(plate,maps);if(maps.normalMap)plate.normalScale.setScalar(s>=6?.4:(COMBAT_FINISH[s].normalScale??1));plate.needsUpdate=true;
      sides.forEach(({side},k)=>{
        const inverse=new T.Matrix4().copy(charFrame[side]).invert(),radii=[];
        for(const prim of pieces[k].primitives){
          // Tenue 6 wrist rim: made for the character's thin wrist, it would stand out around the wide FPS glove.
          if(FPS_SKIP.has(prim.material)){prim.geometry.dispose();continue;}
          const g=prim.geometry;g.applyMatrix4(inverse);carbonUV(g,s>=6?ULTIMATE_TILE:(COMBAT_FINISH[s].tile||.24));
          const p=g.attributes.position;for(let i=0;i<p.count;i++){const along=p.getX(i);if(along>.09&&along<.2)radii.push(Math.hypot(p.getY(i),p.getZ(i)));}
          g.computeBoundingSphere();set.geometries.push(g);
          const mesh=new T.Mesh(g,set.materials[prim.material]||plate);mesh.name='Tenue '+s+' / avant-bras '+side+' / '+prim.material;mesh.castShadow=false;mesh.frustumCulled=false;
          mesh.visible=false;holders[k].holder.add(mesh);set.meshes.push(mesh);
        }
        radii.sort((a,b)=>a-b);set.inner[side]=radii.length?radii[Math.floor(radii.length*.1)]:.045;
      });
      if(s===stage)show();
      return true;
    }).catch(error=>{console.warn('Avant-bras FPS de la tenue '+s+' indisponibles',error);return false;});
    return set.promise;
  }
  // Sleeve radius of the glove about its own cuff axis, from its skinned vertices between 9 and 20 cm from the wrist.
  const v=new T.Vector3(),wrist=new T.Vector3(),elbow=new T.Vector3(),idx=new T.Vector3(),th=new T.Vector3(),m=new T.Matrix4();
  function sleeveRadius(glove,frame){
    const inv=m.copy(frame).invert(),radii=[];
    glove.traverse(o=>{if(!o.isSkinnedMesh||!o.visible)return;o.skeleton.update();const p=o.geometry.attributes.position;for(let i=0;i<p.count;i+=4){o.getVertexPosition(i,v);v.applyMatrix4(o.matrixWorld).applyMatrix4(inv);if(v.x>.09&&v.x<.2)radii.push(Math.hypot(v.y,v.z));}});
    radii.sort((a,b)=>a-b);return radii.length?radii[Math.floor(radii.length*.5)]:.04;
  }
  // Place each holder on its glove: called after a weapon change (the cuff then points to a new elbow) and at a new outfit.
  // Placed on the next animated frame: before animateHands runs, the cuff is not yet aimed along the game's forearm.
  let dirty=false;
  const animate=gun.userData.animateHands;
  if(animate)gun.userData.animateHands=(...args)=>{const out=animate(...args);if(dirty)place();return out;};
  function fit(){dirty=true;if(!animate)place();}
  function place(){
    const set=sets.get(stage);if(!set?.meshes.length)return;dirty=false;
    gun.updateMatrixWorld(true);
    for(const h of holders){
      const rig=h.glove.userData.rig,bone=rig.forearm;
      rig.poignet.getWorldPosition(wrist);elbow.setFromMatrixColumn(bone.matrixWorld,1).negate();
      rig.doigts.index.racine.getWorldPosition(idx);rig.pouce.base.getWorldPosition(th);
      const frame=forearmFrame(T,wrist,elbow,idx,th,h.left);
      const k=(sleeveRadius(h.glove,frame)+.004)/(set.inner[h.side]||.045);h.scale=k;
      const world=frame.multiply(new T.Matrix4().makeScale(k,k,k));
      h.holder.matrix.copy(m.copy(bone.matrixWorld).invert().multiply(world));h.holder.matrixWorldNeedsUpdate=true;
      if(!set.conformed?.[h.side])conform(set,h);
    }
  }
  // The FPS cuff is wider sideways than a real forearm: wherever it would show through a piece, push that part of the
  // piece out (whole thickness, so the plate keeps its shape) to sit 3 mm over the cuff. Done once per outfit and side:
  // the cuff is rigid on its bone, so the same correction holds for every weapon.
  const ALONG=.02,ANGLE=Math.PI/12,NA=24;
  function conform(set,h){
    (set.conformed||={})[h.side]=true;
    h.holder.updateMatrixWorld(true);const inv=new T.Matrix4().copy(h.holder.matrixWorld).invert(),gap=.003/h.scale,cuff=new Map();
    const key=(i,j)=>i*NA+((j%NA)+NA)%NA;
    h.glove.traverse(o=>{if(!o.isSkinnedMesh||!o.visible)return;o.skeleton.update();const p=o.geometry.attributes.position;
      for(let n=0;n<p.count;n++){o.getVertexPosition(n,v);v.applyMatrix4(o.matrixWorld).applyMatrix4(inv);
        const i=Math.round(v.x/ALONG),j=Math.round(Math.atan2(v.z,v.y)/ANGLE),k=key(i,j),r=Math.hypot(v.y,v.z);(cuff.get(k)||cuff.set(k,[]).get(k)).push(r);}});
    for(const [k,rs] of cuff){rs.sort((a,b)=>a-b);cuff.set(k,rs[Math.floor((rs.length-1)*.9)]);}
    const meshes=set.meshes.filter(x=>x.parent===h.holder),inner=new Map();
    for(const mesh of meshes){const p=mesh.geometry.attributes.position;for(let n=0;n<p.count;n++){const x=p.getX(n),y=p.getY(n),z=p.getZ(n);
      const k=key(Math.round(x/ALONG),Math.round(Math.atan2(z,y)/ANGLE)),r=Math.hypot(y,z);inner.set(k,Math.min(inner.get(k)??9,r));}}
    const push=new Map();for(const [k,r] of inner){const c=cuff.get(k);if(c!==undefined)push.set(k,Math.max(0,c+gap-r));}
    const at=(x,a)=>{const fi=x/ALONG,fj=a/ANGLE,i0=Math.floor(fi),j0=Math.floor(fj),ti=fi-i0,tj=fj-j0;let s=0,w=0;
      for(const [di,wi] of [[0,1-ti],[1,ti]])for(const [dj,wj] of [[0,1-tj],[1,tj]]){const d=push.get(key(i0+di,j0+dj));if(d!==undefined){s+=d*wi*wj;w+=wi*wj;}}return w?s/w:0;};
    for(const mesh of meshes){const g=mesh.geometry,p=g.attributes.position;
      for(let n=0;n<p.count;n++){const x=p.getX(n),y=p.getY(n),z=p.getZ(n),r=Math.hypot(y,z);if(r<1e-6)continue;const d=at(x,Math.atan2(z,y));if(d>0){const f=(r+d)/r;p.setXYZ(n,x,y*f,z*f);}}
      p.needsUpdate=true;g.computeBoundingSphere();}
  }
  // The glove's own built-in vambrace stays only while the outfit pieces are not there (loading or unavailable).
  function show(){
    let on=false;for(const [s,set] of sets){const v=s===stage&&set.meshes.length>0;for(const mesh of set.meshes)mesh.visible=v;on||=v;}
    for(const {glove} of sides)if(glove.userData.vambrace!==!on)glove.userData.setVambrace?.(!on);
    fit();
  }
  const api={
    get stage(){return stage;},gun,holders,sets,
    get ready(){return sets.get(stage)?.promise||Promise.resolve(false);},
    setStage(level){const s=suitStage(level);if(s===stage)return api.ready;stage=s;start(s);show();return api.ready;},
    fit,
    snapshot(){const set=sets.get(stage);return{stage,loaded:[...sets].filter(([,x])=>x.meshes.length).map(([k])=>k),pieces:set?.meshes.filter(x=>x.visible).length||0,scale:holders.map(h=>+h.scale.toFixed(3))};},
    dispose(){disposed=true;if(animate)gun.userData.animateHands=animate;for(const {glove} of sides)glove.userData.setVambrace?.(true);for(const h of holders)h.holder.removeFromParent();for(const set of sets.values()){set.geometries.forEach(g=>g.dispose());Object.values(set.materials).forEach(x=>x.dispose());}}
  };
  return api;
}
