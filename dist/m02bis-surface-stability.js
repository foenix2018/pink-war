// The rendered tower approach extends beneath the end of the transit route.
// Move only the backing slab and leave traversal, the hall and its threshold intact.
export function seatM02TowerApproach(root){
 const slab=root.getObjectByName('ApprocheTour02_Directoire_·_béton_gris_du_parvis')
  ??root.getObjectByName('ApprocheTour02_Patine_du_béton_fracassé_·_dalle_de_service');
 if(!slab||slab.userData.m02Seated)return false;
 slab.position.y-=.022;
 slab.userData.m02Seated=true;
 return true;
}
