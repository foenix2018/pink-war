// Armes réelles du jeu pour le terminal de l’atelier (constructeur du jeu). L’héroïne en tenue est dans
// workshop-terminal-hero-live.js (rig animé), réservé à l’aperçu autonome et à la capture hors ligne : la planque
// n’importe que ce fichier-ci et les silhouettes capturées.
export async function loadTerminalWeapons(T,scene){
 const [{buildGun,WEAPON_FRAME},{createCharacterKit},{createSurfaceDetails}]=await Promise.all([import('./weapons.js'),import('./soldier.js'),import('./surfaces.js')]);
 const surfaces=createSurfaceDetails(),kit=createCharacterKit(new T.Texture(),surfaces);
 const mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(k=>[k,new T.MeshStandardMaterial({color:0x6c8299})]));
 const gun=buildGun({mats,gloves:kit.gloves,sleeve:false,makeFlash:p=>{const f=new T.Object3D();p.add(f);return f;}});
 scene.add(gun);
 const hands=()=>{for(const k of ['hand','support'])if(gun.userData[k])gun.userData[k].visible=false;};
 return{gun,frames:WEAPON_FRAME,setVariant(i){gun.userData.setVariant(i);hands();gun.updateMatrixWorld(true);}};
}
