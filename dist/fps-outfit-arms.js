import {astraMaterials,astraSleeve} from './hero-astra.js';
import {parsePWM} from './blender-models.js';
import {suitStage} from './armor-progression.js';
import {COMBAT_FINISH,combatMaterials} from './hero-combat-outfits.js';
import {ultimateMaterials,carbonUV,ULTIMATE_TILE} from './hero-ultimate-carbon.js';
import {SUIT_TILE,MATTE_BLACK} from './hero-suit.js';
import {flatSightPose} from './optics.js';
import {OPTICS,WEAPON_FRAME} from './weapons.js';
import {GRIP} from './hands.js';

// Bras de la vue à la première personne (demande du 23 décembre 2026 : « les avant-bras à refaire, bien alignés et ajustés
// parfaitement aux armes, incluant le modèle d'armure »). La manche et l'armure de chaque tenue sont modelées dans Blender
// (tools/blender/fps_bras.py) sur la section réelle de la combinaison du personnage : même bras qu'en vue extérieure,
// échelle 1, aucune pièce agrandie. Le gant RLH garde sa main et sa manchette courte ; sa longue manche est masquée.
// L'avant-bras part de la main vers un coude calculé pour chaque arme (épaule, longueurs du personnage, flexion du poignet
// limitée), et le haut du bras rejoint l'épaule hors champ.
const BASE=new URL('./assets/heroes/',import.meta.url).href;
const files=new Map(),textures=new Map();
const fileOf=name=>{if(!files.has(name))files.set(name,fetch(BASE+name+'.pwm').then(r=>{if(!r.ok)throw Error(name+' '+r.status);return r.arrayBuffer();}));return files.get(name);};
export const MANCHE='fps_manche',pieceName=stage=>'fps_bras_'+Math.max(1,Math.min(6,stage));
// Longueurs du personnage (poignet → coude → épaule), et échelle du gant dans le jeu (hands.js).
export const AVANT_BRAS=.2694,HAUT_BRAS=.252,ECHELLE_GANT=.81;
// Zone où la manchette du gant suit la main (WRIST_BLEND de rlh-gloves.js, en mètres depuis le poignet).
const SOUPLE=[.004*ECHELLE_GANT,.078*ECHELLE_GANT],PLI_COUDE=.052;
// Épaules par rapport à l'œil (x droite, y haut, z arrière) et flexion maximale du poignet depuis sa position neutre.
export const EPAULE=Object.freeze({R:Object.freeze([.185,-.235,.08]),L:Object.freeze([-.185,-.235,.08])});
// Point vers lequel l'avant-bras se dirige, sous le bord bas de l'image.
export const SORTIE=Object.freeze({R:Object.freeze([.30,-.50,-.12]),L:Object.freeze([-.27,-.62,-.30])});
// Armes de poing : bras tendu devant l'œil, coude plus bas pour ne pas masquer la vue en visée.
const SORTIE_POING=Object.freeze([.27,-.95,-.26]),POING=new Set([0,5,7]);
export const FLEXION=Object.freeze({R:.64,L:.70});
const doux=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};

// Coude : l'avant-bras garde sa longueur réelle et part de la main vers le point de sortie du bras, en bas de l'image.
// Le haut du bras relie ensuite ce coude à l'épaule ; il est tendu si l'arme est portée loin devant (il est presque
// toujours hors champ), jamais l'avant-bras.
export function coudePour(T,poignet,sortie){return sortie.clone().sub(poignet).normalize().multiplyScalar(AVANT_BRAS).add(poignet);}

export const dressRebuiltFPSArms=(T,gun,profile,options={})=>dressFPSArms(T,gun,null,profile,options);
export function dressFPSArms(T,gun,model,profile,{loadHeroTexture,load}={}){
  const hand=gun.userData.hand,support=gun.userData.support;
  if(!hand?.userData.rig)return null;
  const blue=!!profile?.masculine||profile?.id==='lylu';
  const texture=loadHeroTexture?(name,srgb=true)=>loadHeroTexture(BASE+name,{srgb}):(name,srgb=true)=>{
    if(!textures.has(name))textures.set(name,new Promise((resolve,reject)=>new T.TextureLoader().load(BASE+name,t=>{t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;resolve(t);},undefined,reject)));
    return textures.get(name);};
  const cotes=[{glove:hand,side:'R'},{glove:support,side:'L'}].filter(s=>s.glove?.userData.rig);
  // Repère du modèle (x vers le coude, y dos de la main) → os de la manchette (−y vers le coude, z dos de la main).
  const versOs=new T.Matrix4().makeBasis(new T.Vector3(0,-1,0),new T.Vector3(0,0,1),new T.Vector3(-1,0,0)).scale(new T.Vector3(1/ECHELLE_GANT,1/ECHELLE_GANT,1/ECHELLE_GANT));
  const support1=s=>{const g=new T.Group();g.name='Bras FPS / '+s.side;g.matrixAutoUpdate=false;g.matrix.copy(versOs);s.glove.userData.rig.forearm.add(g);return {...s,holder:g,scale:1,main:new T.Quaternion(),haut:new T.Quaternion(),tendu:1};};
  const holders=cotes.map(support1),libres=new Map();
  const sets=new Map();let stage=0,disposed=false,manche=null;
  const loadPart=load||(async s=>{
    if(s===7)return {piece:await astraSleeve(profile),maps:{}};
    const piece=fileOf(s?pieceName(s):MANCHE).then(b=>parsePWM(T,b));let maps={};
    if(!s){const [map,normalMap,roughnessMap]=await Promise.all([texture(blue?'suit_hex_lylu.jpg':'suit_hex_ghju.jpg'),texture('suit_hex_nor.jpg',false),texture('suit_hex_rough.jpg',false)]);maps={map,normalMap,roughnessMap};}
    else if(s>=6){const [map,normalMap,roughnessMap]=await Promise.all([texture('uc_carbon_diff.jpg'),texture('uc_carbon_nor.jpg',false),texture('uc_carbon_rough.jpg',false)]);maps={map,normalMap,roughnessMap};}
    else{const f=COMBAT_FINISH[s],[normalMap,roughnessMap,map]=await Promise.all([texture(f.normal,false),f.rough?texture(f.rough,false):null,f.map?texture(f.map):null]);maps={normalMap,roughnessMap,map};}
    return {piece:await piece,maps};
  });
  // Un maillage par côté : même modèle, sommets propres (le poignet et le coude ne plient pas pareil à gauche et à droite).
  function monter(set,piece,matiere,nom){
    set.monter=liste=>{for(const h of liste)for(const prim of piece.primitives){
      const g=prim.geometry.clone();g.userData={repos:prim.geometry.attributes.position,normales:prim.geometry.attributes.normal};
      const mesh=new T.Mesh(g,matiere(prim.material));mesh.name=nom+' / avant-bras '+h.side+' / '+prim.material;mesh.castShadow=false;mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.visible=false;mesh.userData.cote=h;
      h.holder.add(mesh);set.meshes.push(mesh);set.geometries.push(g);
    }};
    set.monter([...holders,...libres.values()]);
    for(const prim of piece.primitives)set.geometries.push(prim.geometry);
  }
  function startManche(){
    if(manche)return manche.promise;
    const tissu=new T.MeshStandardMaterial({name:'Bras FPS / combinaison',color:MATTE_BLACK,metalness:.08,roughness:.86,vertexColors:true}),cote=new T.MeshStandardMaterial({name:'Bras FPS / bord-côte',color:0x17181c,metalness:.04,roughness:.9,vertexColors:true});
    manche={meshes:[],geometries:[],materials:{tissu,cote},ok:false};
    manche.promise=loadPart(0).then(({piece,maps})=>{
      if(disposed)return false;
      for(const p of piece.primitives){const uv=p.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/SUIT_TILE,uv.getY(i)/SUIT_TILE);}
      Object.assign(tissu,maps);if(maps.normalMap)tissu.normalScale.setScalar(.30);tissu.needsUpdate=true;
      monter(manche,piece,m=>m==='cote'?cote:tissu,'Manche');manche.ok=true;show();return true;
    }).catch(error=>{console.warn('Manche FPS indisponible',error);return false;});
    return manche.promise;
  }
  function start(s){
    if(sets.has(s))return sets.get(s).promise;
    const base=s===7?astraMaterials({helmet:false,hero:profile}):s>=6?ultimateMaterials(profile):combatMaterials(profile,s),de=s>=6?{carbon:'uc_carbon',edge:'uc_edge',strap:'uc_strap',glow:'uc_glow'}:{plate:'co_plate',dark:'co_dark',edge:'co_edge',glow:'co_glow'};
    const set={meshes:[],geometries:[],materials:base};sets.set(s,set);
    // Vus à trente centimètres sous la lampe des bras, les tons clairs seraient brûlés : teinte ramenée à celle de l'extérieur.
    for(const [k,m] of Object.entries(base))if(!m.isMeshBasicMaterial){m.vertexColors=true;if(k==='co_plate'||k==='uc_carbon')m.color.multiplyScalar(s===1||s===2?.56:.74);}
    set.promise=Promise.all([loadPart(s),startManche()]).then(([{piece,maps}])=>{
      if(disposed)return false;
      if(s===7){
        base.ivoire.color.multiplyScalar(.71);
        monter(set,piece,m=>base[m],'Tenue 7 · Astra');
        if(s===stage)show();
        return true;
      }
      const plate=s>=6?base.uc_carbon:base.co_plate;Object.assign(plate,maps);
      if(maps.normalMap)plate.normalScale.setScalar(s>=6?.4:(COMBAT_FINISH[s].normalScale??1));plate.needsUpdate=true;
      for(const p of piece.primitives)carbonUV(p.geometry,(s>=6?ULTIMATE_TILE:(COMBAT_FINISH[s].tile||.24))*.6);
      monter(set,piece,m=>base[de[m]]||plate,'Tenue '+s);
      if(s===stage)show();
      return true;
    }).catch(error=>{console.warn('Avant-bras FPS de la tenue '+s+' indisponibles',error);return false;});
    return set.promise;
  }
  // Pose : après un changement d'arme ou de tenue, à la première image animée (la main a alors pris l'arme).
  let dirty=false;const animate=gun.userData.animateHands;
  if(animate)gun.userData.animateHands=(...args)=>{const out=animate(...args);if(dirty)place();return out;};
  function fit(){dirty=true;if(!animate)place();}
  const m4=new T.Matrix4(),v=new T.Vector3(),n=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),neutre=new T.Vector3(...GRIP.forearm).normalize(),q=new T.Quaternion();
  function place(){
    if(!manche?.ok)return;dirty=false;gun.updateWorldMatrix(true,true);
    const index=gun.userData.index,frame=WEAPON_FRAME[index],pose=flatSightPose(OPTICS[frame?.id],0);
    // Repère de l'œil → repère de l'arme tenue à la hanche.
    m4.compose(v.set(pose.x,pose.y,pose.z),q.setFromEuler(new T.Euler(0,pose.yaw,pose.roll)),n.set(1,1,1)).invert();const versArme=m4.clone(),monde=gun.matrixWorld,inverse=monde.clone().invert();
    for(const h of holders){
      const rig=h.glove.userData.rig,gauche=h.side==='L';
      const poignet=rig.poignet.getWorldPosition(new T.Vector3()).applyMatrix4(inverse);
      // Pistolets jumelés : la main gauche est de l'autre côté de l'arme droite, l'épaule gauche en face.
      const e=EPAULE[h.side],epaule=new T.Vector3(...e).applyMatrix4(versArme);
      const sortie=new T.Vector3(...(POING.has(index)&&(!gauche||index===7)?SORTIE_POING:SORTIE[h.side])).applyMatrix4(versArme);
      if(index===7){epaule.x=poignet.x+(gauche?-.01:.01);sortie.x=poignet.x+(gauche?-.09:.09);}
      const coude=coudePour(T,poignet,sortie);
      // Direction dans le repère du gant (miroir compris), ramenée dans le débattement d'un vrai poignet.
      const gant=new T.Matrix4().copy(h.glove.matrixWorld).invert().multiply(monde),dir=coude.sub(poignet).transformDirection(gant),max=FLEXION[h.side],angle=dir.angleTo(neutre);
      if(angle>max){a.crossVectors(neutre,dir).normalize();dir.copy(neutre).applyAxisAngle(a,max);}
      h.glove.userData.setForearm(dir.toArray());h.flexion=Math.min(angle,max);
      h.glove.updateWorldMatrix(true,true);
      mesurer(h,epaule.applyMatrix4(monde));
      for(const set of [manche,...sets.values()])for(const mesh of set.meshes)if(mesh.userData.cote===h)plier(mesh,h);
    }
  }
  // Bras gauche libre (poing, grappin, bouclier, canon à énergie) : même manche et même armure que le bras qui tient l'arme.
  // Le module pose son gant puis appelle suivre(gant) ; les plis ne sont recalculés que si le poignet ou le coude a bougé.
  const avant=new T.Quaternion(),hautAvant=new T.Quaternion();
  function suivre(glove){
    if(disposed||!glove?.userData.rig)return false;
    let h=libres.get(glove);
    if(!h){
      for(const [g,x] of libres)if(!g.parent){libres.delete(g);x.holder.removeFromParent();for(const set of [manche,...sets.values()])if(set)set.meshes=set.meshes.filter(m=>m.userData.cote!==x);}
      h=support1({glove,side:'L'});h.vu=null;libres.set(glove,h);for(const set of [manche,...sets.values()])set?.monter?.([h]);show();
    }
    if(!manche?.ok)return false;
    glove.updateWorldMatrix(true,true);const vue=gun.parent||gun;vue.updateWorldMatrix(true,false);
    avant.copy(h.main);hautAvant.copy(h.haut);b.set(...EPAULE.L).applyMatrix4(vue.matrixWorld);mesurer(h,b);
    if(h.vu===stage&&avant.angleTo(h.main)<.03&&hautAvant.angleTo(h.haut)<.16){h.main.copy(avant);h.haut.copy(hautAvant);return true;}
    h.vu=stage;for(const set of [manche,sets.get(stage)])if(set)for(const mesh of set.meshes)if(mesh.userData.cote===h)plier(mesh,h);
    return true;
  }
  // Haut du bras (du coude réel vers l'épaule, position monde) et main par rapport à la manchette, dans le repère du modèle.
  function mesurer(h,epaule){
    const rig=h.glove.userData.rig;b.copy(epaule).applyMatrix4(new T.Matrix4().copy(h.holder.matrixWorld).invert()).sub(coudeAt);
    h.tendu=Math.max(1,b.length()/HAUT_BRAS);b.normalize();if(b.x<-.35){b.x=-.35;b.normalize();}h.haut.setFromUnitVectors(a.set(1,0,0),b);
    const base=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(versOs));
    h.main.copy(base).invert().multiply(rig.forearm.quaternion.clone().invert().multiply(rig.poignet.quaternion)).multiply(base);
  }
  const p0=new T.Vector3(),p1=new T.Vector3(),coudeAt=new T.Vector3(AVANT_BRAS,0,0);
  function plier(mesh,h){
    const g=mesh.geometry,{repos,normales}=g.userData,P=g.attributes.position,N=g.attributes.normal;
    for(let i=0;i<P.count;i++){
      p0.fromBufferAttribute(repos,i);n.fromBufferAttribute(normales,i);const x=p0.x;
      if(x<SOUPLE[1]){const w=doux((SOUPLE[1]-x)/(SOUPLE[1]-SOUPLE[0]));p1.copy(p0).applyQuaternion(h.main);p0.lerp(p1,w);p1.copy(n).applyQuaternion(h.main);n.lerp(p1,w).normalize();}
      else if(x>AVANT_BRAS-PLI_COUDE){const w=doux((x-AVANT_BRAS+PLI_COUDE)/(2*PLI_COUDE));q.identity().slerp(h.haut,w);if(x>AVANT_BRAS+PLI_COUDE)p0.x+=(x-AVANT_BRAS-PLI_COUDE)*(h.tendu-1);p0.sub(coudeAt).applyQuaternion(q).add(coudeAt);n.applyQuaternion(q);}
      P.setXYZ(i,p0.x,p0.y,p0.z);N.setXYZ(i,n.x,n.y,n.z);
    }
    P.needsUpdate=N.needsUpdate=true;
  }
  // La longue manche et les protections du gant ne restent que le temps du téléchargement (ou s'il échoue).
  function show(){
    const pret=!!manche?.ok&&!!sets.get(stage)?.meshes.length;
    for(const [s,set] of sets)for(const mesh of set.meshes)mesh.visible=pret&&s===stage;
    if(manche)for(const mesh of manche.meshes)mesh.visible=pret;
    if(manche?.ok){const u=stage===6,m=manche.materials.tissu;m.color.setHex(u?0xc8c8cc:MATTE_BLACK);if(!u)m.color.multiplyScalar(.62);m.metalness=u?.10:0;m.roughness=u?.9:1.25;m.normalScale?.setScalar(u?.36:.24);}
    for(const {glove} of [...cotes,...libres.values()]){if(glove.userData.vambrace!==!pret)glove.userData.setVambrace?.(!pret);glove.userData.setManche?.(!pret);}
    fit();
  }
  const api={
    get stage(){return stage;},gun,holders,sets,get manche(){return manche;},
    get ready(){return sets.get(stage)?.promise||Promise.resolve(false);},
    setStage(level){const s=suitStage(level);if(s===stage)return api.ready;stage=s;start(s);show();return api.ready;},
    fit,suivre,libres,
    snapshot(){const set=sets.get(stage);return{stage,loaded:[...sets].filter(([,x])=>x.meshes.length).map(([k])=>k),pieces:set?.meshes.filter(x=>x.visible).length||0,scale:holders.map(h=>h.scale),flexion:holders.map(h=>+((h.flexion||0)*180/Math.PI).toFixed(1))};},
    dispose(){
      disposed=true;if(animate)gun.userData.animateHands=animate;
      for(const {glove} of cotes){glove.userData.setVambrace?.(true);glove.userData.setManche?.(true);}
      for(const h of [...holders,...libres.values()])h.holder.removeFromParent();if(gun.userData.brasFPS===api)delete gun.userData.brasFPS;
      for(const set of [manche,...sets.values()])if(set){set.geometries.forEach(g=>g.dispose());Object.values(set.materials).forEach(m=>m.dispose());}
      sets.clear();
    }
  };
  return gun.userData.brasFPS=api;
}
