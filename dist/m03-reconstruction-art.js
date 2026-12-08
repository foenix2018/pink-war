export function createM03Art(T,scene,{sector,compact=false}){
  const {avenue,annexe,ambulance,meta}=sector;
  let powered=false,nearAnnexe=false,selectionHash='';
  const devices=[],poweredMaterials=new Map(),lever=annexe.getObjectByName('Coffret de réarmement · levier');
  const rig=new T.Group();rig.name='Ambulance d’Inès';rig.add(ambulance);
  const hemisphere=new T.HemisphereLight(0xa6c5ed,0x514c4a,1.08);
  const night=new T.DirectionalLight(0xb9cafa,1.36);night.position.set(-11,27,6);
  const lamps=Array.from({length:compact?3:6},()=>new T.PointLight(0xffffff,0,12,2));
  function build(){
    scene.background=new T.Color(0x0d1523);
    scene.fog=new T.FogExp2(0x1e2839,.011);
    scene.add(avenue,annexe,rig,hemisphere,night,...lamps);
    annexe.traverse(o=>{
      if(!o.isMesh)return;
      if(compact&&o.material?.transmission>0){
        o.material.transmission=0;o.material.transparent=true;
        o.material.opacity=.26;o.material.depthWrite=false;
      }
      if(/Kit médical/.test(o.name))devices.push(o);
      const mats=Array.isArray(o.material)?o.material:[o.material];
      for(const m of mats)if(m&&/dalle médicale|voyant sous tension|écran diagnostic/.test(m.name)){
        if(!poweredMaterials.has(m))poweredMaterials.set(m,m.emissiveIntensity);
        m.emissiveIntensity=0;
      }
    });
  }
  function setPower(zone,on){
    if(zone!=='annexe'||on===powered)return;
    powered=on;selectionHash='';
    for(const [m,intensity] of poweredMaterials)m.emissiveIntensity=on?intensity:0;
  }
  function update(_time,_dt,eye,player,{van}={}){
    const view=player||eye.position;
    if(van){rig.position.set(van.x,0,van.z);rig.rotation.y=van.yaw;}
    const inside=view.x<-11&&view.x>-21.55&&view.z>-25.4&&view.z<-13.4;
    if(inside!==nearAnnexe){nearAnnexe=inside;hemisphere.intensity=inside ? .37 : 1.08;night.intensity=inside ? .06 : 1.36;}
    const key=[Math.floor(view.x/2),Math.floor(view.z/2),powered,inside].join('/');
    if(key===selectionHash)return;
    selectionHash=key;
    const selected=meta.lights
      .filter(l=>l.watts>0&&l.watts<2000&&(!l.circuit||powered)&&(!inside||l.id.startsWith('Annexe /')))
      .map(l=>({l,d:(l.position[0]-view.x)**2+(l.position[2]-view.z)**2}))
      .filter(d=>d.d<160).sort((a,b)=>a.d-b.d).slice(0,lamps.length);
    lamps.forEach((lamp,i)=>{
      const source=selected[i]?.l;
      if(!source){lamp.intensity=0;return;}
      lamp.color.setRGB(...source.color);
      lamp.position.set(...source.position);
      lamp.intensity=source.watts*(source.id.startsWith('Annexe /') ? .65 : .28);
      lamp.distance=source.id.startsWith('Annexe /')?6:14;
    });
  }
  function markDone(id,on=true){
    if(id==='kit')for(const o of devices)o.visible=!on;
    if(id==='alimentation'&&lever){
      // Mesh has world-space vertices after export; material feedback avoids rotating about the world origin.
      lever.userData.active=on;
    }
  }
  return {build,update,setPower,markDone,setMovable(){},setAvailable(){},openPortal(){},stats:()=>({bundles:2,annexePowered:powered}),collapse:{trigger(){},restore(){},dispose(){}}};
}
