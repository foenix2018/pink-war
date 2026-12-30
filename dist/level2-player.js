import {starterWeaponIndex} from './game-logic.js';
// The same approved GHJU/LYLU Shadow Unit rig, kit and native animations
// used by Pink Wars (dist/scene.js). Load after the playable scene starts:
// a slow mesh decompress cannot prevent M02 from launching.
export async function installPinkWarsSoldier(T,scene,characterId,materials,{loadHeroTexture}={}){
 const [{createCharacterKit,createSoldier},{installShadowUnit,applyShadowMaterials},{characterForId},{buildGun}]=await Promise.all([
  import('./soldier.js'),import('./shadow-unit-game.js'),import('./characters.js'),import('./weapons.js')
 ]);
 const base=characterForId(characterId);
 // Le corps de secours de GHJU ne détermine pas les couleurs d’un autre porteur.
 const character=base.id===characterId?base:{...base,astraId:characterId??''};
 const c=document.createElement('canvas');c.width=256;c.height=128;
 const ctx=c.getContext('2d');
 ctx.fillStyle=character.masculine?'#142b42':'#281d33';ctx.fillRect(0,0,256,128);
 ctx.strokeStyle=character.accent;ctx.strokeRect(5,5,246,118);
 ctx.fillStyle=character.accent;ctx.font='900 43px monospace';ctx.textAlign='center';ctx.fillText(character.name,128,77);
 const logo=new T.CanvasTexture(c);logo.colorSpace=T.SRGBColorSpace;
 const kit=createCharacterKit(logo);
 applyShadowMaterials(kit,character);
 // Weapon materials are the same classes/slots used by the main game's
 // scene: GPU maps are shared and this does not mutate the character design.
 const mats={...materials,
   armor:kit.materials.rose,armorLight:kit.materials.pearl,
   dark:kit.materials.dark,steel:kit.materials.steel,
   suit:kit.materials.suit,rose:kit.materials.glow,pale:kit.materials.pale,
   white:kit.materials.pearl,cyan:kit.materials.cyan,
   violet:kit.materials.rose};
 const createGun=options=>buildGun({mats,gloves:kit.gloves,
   sleeve:options?.sleeve!==false,
   makeFlash:parent=>{
     const sprite=new T.Mesh(new T.SphereGeometry(.075,8,6),kit.materials.glow);
     sprite.visible=false;parent.add(sprite);return sprite;
   }});
 const model=createSoldier(kit,createGun,character,{loadHeroTexture});
 installShadowUnit(model,character,{loadHeroTexture});
 // Preserve the canonical character; do not substitute a generic soldier.
 model.setWeapon(starterWeaponIndex(characterId));model.setLevel(1);
 model.root.scale.setScalar(model.heightScale);
 model.root.visible=false;
 scene.add(model.root);
 // FPS arms (long sleeve) follow the chosen outfit: glove finish and the outfit's own forearm plates.
 const {dressFPSArms}=await import('./fps-outfit-arms.js'),fpsArms=new Set();
 const levelOf=()=>model.equipmentLevel||1,dress=gun=>{
  const arms=dressFPSArms(T,gun,model,character,{loadHeroTexture});if(!arms)return;fpsArms.add(arms);gun.userData.outfitArms=arms;
  const variant=gun.userData.setVariant;
  if(variant)gun.userData.setVariant=index=>{const out=variant(index);arms.fit();return out;};
  gun.userData.setLevel?.(levelOf());arms.setStage(levelOf());
 };
 // Every level calls model.setLevel(game.hideoutArmorLevel): the FPS gun (glove finish) and its outfit plates follow.
 const stageLevel=model.setLevel;
 model.setLevel=n=>{const out=stageLevel(n);for(const arms of fpsArms){arms.gun.userData.setLevel?.(n);arms.setStage(n);}return out;};
 // Debug pages (?debug) can switch the outfit to check the FPS forearms.
 try{if(new URLSearchParams(globalThis.location?.search||'').has('debug'))globalThis.__PW_SOLDIER={model,fpsArms};}catch{}
 const fpsGun=options=>{const gun=createGun(options);if(options?.sleeve!==false)dress(gun);return gun;};
 return {model,character,kit,createGun:fpsGun,fpsArms,dispose(){
   for(const arms of fpsArms)arms.dispose();fpsArms.clear();
   model.root.removeFromParent();model.dispose();logo.dispose();
 }};
}
