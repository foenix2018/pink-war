const OFFSETS={
 optic:[-8,-56],barrel:[-24,-51],laser:[-15,55],magazine:[-23,58],blade:[20,-52]
};
const limit=(v,min,max)=>Math.max(min,Math.min(max,v));

export function workshopPinLayout(kind,x,y,width,height){
 const [dx,dy]=OFFSETS[kind];
 const labelX=limit(x+dx,Math.min(54,width/2),Math.max(width-54,width/2));
 const labelY=limit(y+dy,25,Math.max(25,height-27));
 const turn=Math.atan2(labelY-y,labelX-x);
 return{labelX:labelX-x,labelY:labelY-y,angle:turn,length:Math.hypot(labelX-x,labelY-y)};
}

// Live camera in the apartment's existing scene. Uses the normal renderer and
// the player's already loaded weapon models, without a second rendering surface.
export function createNanoWorkshopView(T,{art,getGun,getGame}){
 const camera=new T.OrthographicCamera(-1,1,1,-1,.02,26);
 const display=new T.Group();display.name='Atelier nano / arme en inspection';art.workshop.root.add(display);
 const fill=new T.PointLight(0xffdfbd,3.4,2.1,2);fill.position.set(6.66,1.64,art.layout.apartmentV3?8.16:-.04);display.add(fill);
 const carrier=new T.Group();display.add(carrier);
 const center=new T.Vector3(),size=new T.Vector3(),point=new T.Vector3(),bounds=new T.Box3();
 const dock=art.layout.showcase.weapons.find(slot=>slot.index===8&&slot.bench);
 let selected=null,stage=null,slots=null,weapon=null,signature='',dirty=true;
 const observer=new ResizeObserver(()=>{dirty=true;});
 display.visible=false;
 function setWeapon(index,element,pins){
  if(stage!==element){
   observer.disconnect();stage=element;
   if(stage)observer.observe(stage);
  }
  selected=index;slots=pins;dirty=true;
  if(index===null&&stage)delete stage.dataset.projected;
  if(index===null){clearWeapon();signature='';}
 }
 function clearWeapon(){
  for(const node of carrier.children[0]?.children||[])if(node.isInstancedMesh)node.dispose();
  carrier.clear();weapon=null;
 }
 function sync(){
  const gun=getGun(),index=selected,active=index!==null&&!!gun;
  if(active!==display.visible){display.visible=active;art.setBenchWeaponVisible(!active);}
  if(!active||!stage)return false;
  const parts=getGame().nano.profile.weaponParts[index]||{};
  const key=JSON.stringify([index,gun.userData.kenneyVersion||0,parts]);
  if(signature!==key){
   signature=key;
   gun.userData.setWeaponParts(index,parts);
   clearWeapon();
   weapon=gun.userData.createWorkshopDisplay(index);
   if(weapon){
    carrier.position.set(0,0,0);carrier.rotation.y=-Math.PI/2;carrier.add(weapon);
    bounds.setFromObject(carrier);bounds.getCenter(center);bounds.getSize(size);
    carrier.position.set(dock.x-center.x,dock.y-bounds.min.y,dock.z-center.z);
    center.add(carrier.position);
    carrier.updateWorldMatrix(true,true);
    if(index===5)weapon.userData.mounts.blade=new T.Vector3(0,.12,.02);
   }
   dirty=true;
  }
  if(!weapon)return false;
  if(dirty){
   const rect=stage.getBoundingClientRect();
   if(!rect.width||!rect.height)return false;
   const width=window.innerWidth,height=window.innerHeight;
   const units=Math.max((size.x+.29)/rect.width,(size.y+.36)/rect.height);
   const shiftX=(width/2-rect.left-rect.width/2)*units,shiftY=(rect.top+rect.height/2-height/2)*units;
   camera.left=-width/2*units+shiftX;camera.right=width/2*units+shiftX;
   camera.top=height/2*units+shiftY;camera.bottom=-height/2*units+shiftY;
   camera.position.set(center.x+.06,center.y+.42,center.z+1.63);
   camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
   for(const [kind,node] of slots){
    const anchor=weapon.userData.mounts[kind];
    if(!anchor){node.hidden=true;continue;}
    node.hidden=false;
    weapon.localToWorld(point.copy(anchor)).project(camera);
    const x=(point.x+1)*width/2-rect.left,y=(1-point.y)*height/2-rect.top;
    const layout=workshopPinLayout(kind,x,y,rect.width,rect.height);
    node.style.left=x+'px';node.style.top=y+'px';
    node.style.setProperty('--pin-x',layout.labelX+'px');node.style.setProperty('--pin-y',layout.labelY+'px');
    node.style.setProperty('--pin-angle',layout.angle+'rad');node.style.setProperty('--pin-length',layout.length+'px');
   }
   stage.dataset.projected='';
   dirty=false;
  }
  return true;
 }
 return{
  setWeapon,frame(){return sync()?camera:null;},
  get active(){return display.visible;},
  dispose(){observer.disconnect();clearWeapon();display.removeFromParent();art.setBenchWeaponVisible(true);}
 };
}
