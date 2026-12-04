import {batchStaticGeometry} from './static-geometry-batch.js';
import {createRangeDebrief} from './range-aegis-debrief.js';
import {createFPSChapter} from './fps-environments.js';
import {createIndustrialLightBatch} from './industrial-light.js';
import {createModernSwitch,switchVariant} from './modern-switch.js';
import {createNeonFixtures} from './neon-fixtures.js';
import {createCombatSurfaceTextures,metricSurfaceUV} from './combat-surface-textures.js';
// Self-contained covered range for desktop, mobile and WebXR.
// Existing local CC0 photo sets stream only when this scene is selected.
import { targetPosition,TRAINING_BARRIER,RANGE_CONTROLS,TARGET_OUTLINE,RANGE_ARMORY,RANGE_WEAPON_SLOTS,RANGE_ARMORY_SLOTS } from './shooting-range.js';
import {WEAPONS} from './game-logic.js';
import {bevelBox} from './geo.js';
import {createRangeMaterials} from './shooting-range-materials.js';
import {createRangeSiegeArt} from './range-siege-art.js';
import {createMapInfoPanel,paintPhysicalSign} from './world-info-panel.js';

import {createRangeShadows} from './range-shadows.js';
import {applyWorldShadows} from './world-shadows.js';

// Deterministic, locally generated PBR detail. Five shared 512px maps keep Quest
// memory and draw calls bounded, even across the full 100-metre indoor range.
function rangeSurface(T,kind,repeatX=1,repeatY=1){
  // Non-browser geometry tests and server tools have no canvas; materials stay valid.
  if(typeof document==='undefined')return null;
  const n=512,canvas=document.createElement('canvas');canvas.width=canvas.height=n;
  const c=canvas.getContext('2d'),pixels=c.createImageData(n,n);
  let seed=kind.split('').reduce((v,ch)=>(v*31+ch.charCodeAt(0))|0,8471);
  const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;};
  const base=kind==='floor'?213:kind==='wall'?207:kind==='padding'?183:kind==='canopy'?192:224;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=(y*n+x)*4,grain=(random()-.5)*(kind==='padding'?8:24);
    const stains=Math.sin(x*.034+Math.sin(y*.023)*3)*9+Math.sin(y*.051+x*.007)*6;
    const scratches=kind==='metal'?Math.sin(x*.38)*7:0;
    const value=Math.min(255,Math.max(75,base+grain+stains+scratches));
    pixels.data[i]=Math.max(0,value-(kind==='metal'?8:3));
    pixels.data[i+1]=value;pixels.data[i+2]=Math.min(255,value+3);
    pixels.data[i+3]=255;
  }
  c.putImageData(pixels,0,0);
  for(let i=0;i<75;i++){
    const x=random()*n,y=random()*n,r=12+random()*75;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,kind==='metal'?'rgba(95,49,25,.27)':'rgba(15,19,25,.19)');
    g.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  c.lineCap='round';
  if(kind==='floor'||kind==='wall'||kind==='canopy'){
    c.strokeStyle='rgba(20,27,34,.37)';c.lineWidth=2.2;
    for(let x=0;x<=n;x+=128){c.beginPath();c.moveTo(x,0);c.lineTo(x,n);c.stroke();}
    for(let y=0;y<=n;y+=128){c.beginPath();c.moveTo(0,y);c.lineTo(n,y);c.stroke();}
    for(let j=0;j<26;j++){
      let x=random()*n,y=random()*n;c.beginPath();c.moveTo(x,y);
      for(let k=0;k<5;k++){x+=(random()-.5)*20;y+=random()*11;c.lineTo(x,y);}
      c.strokeStyle='rgba(22,28,33,.4)';c.lineWidth=.55+random();c.stroke();
    }
  }
  if(kind==='metal'){
    for(let j=0;j<85;j++){
      const x=random()*n,y=random()*n;
      c.fillStyle=random()>.6?'rgba(180,95,53,.25)':'rgba(27,34,38,.33)';
      c.fillRect(x,y,1+random()*24,.5+random()*3);
    }
  }
  if(kind==='padding'){
    // Perforated acoustic panels: framed 256 px tiles, regular micro-holes and a soft fabric weave.
    c.fillStyle='rgba(12,20,26,.18)';
    for(let y=4;y<n;y+=8)for(let x=4+(y/8%2)*4;x<n;x+=8){c.beginPath();c.arc(x,y,1.35,0,Math.PI*2);c.fill();}
    c.strokeStyle='rgba(8,14,18,.55)';c.lineWidth=5;
    for(let v=0;v<=n;v+=256){c.beginPath();c.moveTo(v,0);c.lineTo(v,n);c.stroke();c.beginPath();c.moveTo(0,v);c.lineTo(n,v);c.stroke();}
    c.strokeStyle='rgba(255,255,255,.08)';c.lineWidth=2;
    for(let v=4;v<=n;v+=256){c.beginPath();c.moveTo(v,0);c.lineTo(v,n);c.stroke();c.beginPath();c.moveTo(0,v);c.lineTo(n,v);c.stroke();}
  }
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(repeatX,repeatY);tex.anisotropy=4;
  return tex;
}

// Worn diagonal safety chevrons; `repeat` tiles them along a long rail.
function hazardStripes(T,repeat){
  if(typeof document==='undefined')return null;
  const w=256,h=64,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d');c.fillStyle='#db277d';c.fillRect(0,0,w,h);
  c.fillStyle='#14181d';
  for(let x=-h;x<w+h;x+=64){c.beginPath();c.moveTo(x,h);c.lineTo(x+32,h);c.lineTo(x+32+h,0);c.lineTo(x+h,0);c.closePath();c.fill();}
  let seed=2741;const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  for(let i=0;i<260;i++){c.fillStyle=random()>.5?'rgba(255,248,220,.10)':'rgba(30,24,16,.16)';c.fillRect(random()*w,random()*h,1+random()*7,1+random()*2);}
  c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,0,w,3);c.fillRect(0,h-3,w,3);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(repeat,1);tex.anisotropy=4;
  return tex;
}
export function createShootingRangeArt(T,scene,options={}){
  const root=new T.Group();root.name='PINK WAR / champ de tir';root.visible=false;scene.add(root);
  const textures=[
    rangeSurface(T,'floor',1,1),rangeSurface(T,'wall',20,3),
    rangeSurface(T,'metal',2,2),rangeSurface(T,'padding',3,2),
    rangeSurface(T,'canopy',8,30)
  ];
  const [floorMap,wallMap,metalMap,paddingMap,canopyMap]=textures;
  const hazardMap=hazardStripes(T,70);textures.push(hazardMap);
  // Lane partitions are 2.8 m panels: their own acoustic texture at that scale, not the 103 m ceiling's.
  const partitionMap=rangeSurface(T,'metal',1,2);textures.push(partitionMap);
  const textured=(color,map,roughness,metalness,bumpScale)=>new T.MeshStandardMaterial({
    color,map,bumpMap:map,bumpScale,roughness,metalness
  });
  const mats={
    floor:textured(0x818996,floorMap,.94,0,.009),
    floorWalk:textured(0x9ca5ab,floorMap,.87,0,.009),
    floorBay:textured(0x5d686b,floorMap,.96,0,.009),
    wall:textured(0x68707d,wallMap,.93,.025,.024),
    metal:textured(0x8994a4,metalMap,.48,.38,.004),
    trim:textured(0x414958,metalMap,.65,.28,.006),
    rust:textured(0xc7b5a0,metalMap,.82,.34,.012),
    target:textured(0xbdb4a1,metalMap,.77,.38,.008),
    scar:new T.MeshStandardMaterial({color:0x25231e,roughness:.96,metalness:.16,side:T.DoubleSide}),
    ready:new T.MeshBasicMaterial({color:0xefa84d}),
    live:new T.MeshBasicMaterial({color:0x8fbd76}),
    yellow:new T.MeshStandardMaterial({color:0xe8ad4e,roughness:.82}),
    rose:new T.MeshBasicMaterial({color:0xff7aae}),
    cyan:new T.MeshBasicMaterial({color:0x59d8ff}),
    white:new T.MeshStandardMaterial({color:0xf5f6ec,roughness:.9}),
    black:new T.MeshBasicMaterial({color:0x111923}),
    red:new T.MeshStandardMaterial({color:0xf13a99,roughness:.86,metalness:.04}),
    warning:new T.MeshStandardMaterial({color:0xffc74c,roughness:.84}),
    light:new T.MeshBasicMaterial({color:0xb9eaff}),
    padding:textured(0x303a48,paddingMap,.98,.01,.012),
    canopy:textured(0x3e485b,canopyMap,.88,.16,.019),
    partition:textured(0x727d8b,partitionMap,.82,.18,.002),
    hazard:new T.MeshStandardMaterial({color:0xffffff,map:hazardMap,emissive:0x341023,roughness:.55,metalness:.12})
  };
  // Indoor illumination: sunlight no longer reaches the range through the roof,
  // so a dedicated diffuse fill is necessary to see weapons and wall panels.
  const pbr=createRangeMaterials(T,mats,textures,options);
  const surfaces=createCombatSurfaceTextures(T,{low:!!options.low});
  for(const [name,style] of [['metal','steel'],['trim','steel'],['partition','steel'],['canopy','corrugated']])surfaces.bind(mats[name],style);
  const indoorFill=new T.HemisphereLight(0xd0e2f5,0x54495b,1.48);
  indoorFill.name='Eclairage diffus du stand';
  indoorFill.userData.indoorFill=true;
  root.add(indoorFill);
  root.add(new T.AmbientLight(0xa2bddb,.43));
  // Cool task lighting and a restrained rose fill establish the arsenal palette.
  const key=new T.DirectionalLight(0xc7e4ff,.64);key.position.set(-5,4.5,23);key.target.position.set(0,0,10);root.add(key,key.target);
  const fill=new T.DirectionalLight(0xee81bd,.31);fill.position.set(9,4,-44);fill.target.position.set(0,0,-12);root.add(fill,fill.target);
  const shadowLights=[];
  for(const z of [25,4,-20,-44]){
    const lamp=new T.SpotLight(0x9bdcff,55,34,1.18,.55,2);lamp.name='Éclairage des travées';lamp.position.set(0,4.52,z);lamp.target.position.set(0,0,z);root.add(lamp,lamp.target);shadowLights.push(lamp);
  }
  const neons=createNeonFixtures(T,root,{low:!!options.low,metal:mats.metal,back:mats.trim});
  const obstacles=[];
  const box=(name,x,y,z,w,h,d,mat=mats.metal)=>{
    const luminous=[mats.cyan,mats.yellow,mats.rose,mats.light,mats.warning].includes(mat);
    if(luminous&&!/rétro-réfléchissantes/.test(name)){
      neons.panel([w,h,d],[x,y,z],[0,0,0],mat===mats.cyan?0x27ceff:(mat===mats.yellow||mat===mats.warning)?0xffb52b:mat===mats.rose?0xff268e:0x8edfff,undefined,z>31?-1:null);
      return null;
    }
    const geometry=new T.BoxGeometry(w,h,d);
    if([mats.metal,mats.trim,mats.partition,mats.canopy].includes(mat))metricSurfaceUV(geometry,2);
    if([mats.floor,mats.floorWalk,mats.floorBay].includes(mat)){
      const p=geometry.getAttribute('position'),uv=geometry.getAttribute('uv');
      for(let i=0;i<uv.count;i++)uv.setXY(i,(p.getX(i)+x)/2.8,(p.getZ(i)+z)/2.8);
    }
    const mesh=new T.Mesh(geometry,mat);
    mesh.name=name;mesh.position.set(x,y,z);mesh.receiveShadow=true;root.add(mesh);return mesh;
  };
  const collision=(x,z,w,d,y=0,h=3)=>obstacles.push({x,z,hx:w/2,hz:d/2,y,height:h,surface:'metal'});
  // Every waist-high desk, partition and enclosure wall gets a collider in
  // the SAME coordinates as the mesh. Keep walkable floor paint non-solid.
  const solid=(name,x,y,z,w,h,d,material=mats.metal)=>{
    const mesh=box(name,x,y,z,w,h,d,material);
    collision(x,z,w,d,y-h/2,h);
    return mesh;
  };
  const cylinderGeo=new T.CylinderGeometry(1,1,1,12);
  function pipe(name,a,b,r,mat=mats.trim){
    const from=new T.Vector3(...a),to=new T.Vector3(...b),delta=to.clone().sub(from);
    const mesh=new T.Mesh(cylinderGeo,mat);mesh.name=name;mesh.position.copy(from).add(to).multiplyScalar(.5);
    mesh.scale.set(r,delta.length(),r);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
    mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);return mesh;
  }
  // Curved utility conduits, flanged I-beams and enclosed ventilation give the
  // building a readable construction instead of a featureless blue tunnel.
  for(const side of [-1,1]){
    pipe('Canalisation ventilation', [side*10.7,4.35,34],[side*10.7,4.35,-61],.16,mats.metal);
    pipe('Conduite électrique', [side*11.35,4.55,34],[side*11.35,4.55,-61],.045);
    for(let z=29;z>=-59;z-=16){
      const collar=new T.Mesh(new T.TorusGeometry(.17,.022,6,16),mats.rust);collar.name='Collier de ventilation';collar.position.set(side*10.7,4.35,z);root.add(collar);
      pipe('Suspente de ventilation',[side*10.7,4.5,z],[side*10.7,4.94,z],.018,mats.metal);
    }
  }
  const signs=[],controlGroups=[];
  for(const c of RANGE_CONTROLS){
    pipe('Pied de commande',[c.x,0,c.z],[c.x,c.y-.13,c.z],.045,mats.metal);
    const control=createModernSwitch(T,root,{x:c.x,y:c.y,z:c.z,scale:.40,variant:'touch',label:'CIBLES / STAND',onLabel:'EXERCICE ACTIF',offLabel:'PRÊT AU TIR',low:!!options.low});
    controlPlaque(c);
    controlGroups.push(control);
    collision(c.x,c.z,.20,.20,0,1.45);
  }
  // A real enamel face with a chamfered back plate and two mounting screws.
  // Readable over the button on a narrow phone, without changing its hit box.
  function controlPlaque(c){
    const y=c.y+.37,z=c.z+.10;
    const plate=new T.Mesh(bevelBox(.68,.27,.055,.018,1),mats.trim);
    plate.name='Plaque émaillée · cibles / marche-arrêt';plate.position.set(c.x,y,z);root.add(plate);
    for(const offset of [-.31,.31]){
      const screw=new T.Mesh(cylinderGeo,mats.metal);screw.name='Vis de plaque';screw.position.set(c.x+offset,y,z+.03);
      screw.rotation.x=Math.PI/2;screw.scale.set(.012,.008,.012);root.add(screw);
    }
    if(typeof document==='undefined')return;
    const canvas=document.createElement('canvas');canvas.width=384;canvas.height=144;
    const ctx=canvas.getContext('2d');if(!ctx)return;
    paintPhysicalSign(ctx,384,144,{title:'CIBLES',subtitle:'MARCHE / ARRÊT',sector:'F / ACTION',family:'aegis',wear:.10});
    const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
    const material=new T.MeshBasicMaterial({map:texture,toneMapped:false});
    const panel=new T.Mesh(new T.PlaneGeometry(.58,.235),material);
    panel.name='Émail imprimé · commande des cibles';panel.position.set(c.x,y,z+.029);root.add(panel);signs.push({panel,material,texture});
  }
  // Replacement of the actual 3D signs, not an overlay on the player's HUD.
  function sign(label,sub,x,y,z,w=2.15,h=.48,color='#ff4fac'){
    if(typeof document==='undefined')return null;
    const panel=createMapInfoPanel(T,{
      title:label,subtitle:sub,sector:'STAND DE TIR / SÉCURITÉ',
      width:w,height:Math.max(h,Math.min(.95,w*.30)),
      accent:color,low:!!options.low
    });
    panel.position.set(x,y,z);if(z>34)panel.rotation.y=Math.PI;
    root.add(panel);signs.push({panel,glass:true});return panel;

  }
  // Professional qualification bay. Shooter stands BEHIND a continuous,
  // waist-height safety railing. The simulation also enforces the shooting
  // line so jumping or sprinting cannot vault this barrier.
  exportBarrier();
  function exportBarrier(){
    const z=TRAINING_BARRIER.z;
    box('GARDE-CORPS DE SÉCURITÉ / TRAVERSE TAILLE',0,1.015,z,25.5,.17,.19,mats.hazard);
    box('Profil anti-impact',0,.89,z,25.5,.075,.22,mats.padding);
    box('Rail inférieur',0,.19,z,25.5,.07,.09,mats.metal);
    for(let x=-12;x<=12.01;x+=2.3){
      box('Poteau de la ligne de feu',x,.545,z,.11,1.09,.13,mats.metal);
      box('Bandes rétro-réfléchissantes',x,1.035,z+.103,.1,.04,.015,mats.yellow);
    }
    collision(0,z,25.5,.22,0,1.13);
    // Contrasting safety marks remain in the protected shooter area.
    for(let x=-12;x<=12;x+=1.3){
      box('Rayures de la ligne de sécurité',x,.025,20.12,.61,.018,.09,(Math.round(x*10)%2?mats.yellow:mats.warning));
    }
  }
  // Protected shooting lanes with a real stop wall behind the 60-m targets.
  const floorZones=[
    ['Dalle du couloir d’entraînement',-64.5,20.2,mats.floor],
    ['Béton protégé / postes',20.2,27,mats.floorBay],
    ['Dalle claire / accès et armurerie',27,38.5,mats.floorWalk],
  ];
  for(const [name,start,end,mat] of floorZones)box(name,0,-.115,(start+end)/2,27,.22,end-start,mat);
  // Flush expansion joints and gutter covers share three mesh draws; none is a collider.
  const expansion=Array.from({length:15},(_,i)=>[0,-.003,-61+i*7,26.8,.004,.019]);
  const drainage=[],housings=[];
  for(const side of [-1,1]){
    for(let z=-62;z<=36;z+=2.4)drainage.push([side*11.85,-.002,z,.13,.004,2.25]);
    for(let z=31;z>=-59;z-=8)for(const x of [3.8,8.6])housings.push([side*x,4.545,z,.25,.13,.31]);
  }
  function accessoryBatch(name,parts,material){
    const geometry=new T.BoxGeometry(1,1,1),mesh=new T.InstancedMesh(geometry,material,parts.length),dummy=new T.Object3D();
    for(const [i,[x,y,z,w,h,d]] of parts.entries()){dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);}
    mesh.name=name;mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh);
  }
  accessoryBatch('Joints de dilatation / béton',expansion,mats.padding);
  accessoryBatch('Caniveaux périphériques affleurants',drainage,mats.trim);
  accessoryBatch('Colliers de fixation des luminaires',housings,mats.trim);
  solid('Mur arrêt-tirs',0,3,-64,27,6,.48,mats.wall);
  // Impact wall: overlapping armored plates, staggered ribs and angled
  // ballistic shields break up the old flat infinite corridor.
  for(const z of [-63.55,-61.9]){
    for(let lane=-2;lane<=2;lane++){
      solid('Caisson absorbeur balistique',lane*4.6,2.35,z,4.15,3.9,.12,mats.padding);
      for(let y of [.5,1.52,2.54,3.56])
        box('Raidisseur pare-balles',lane*4.6,y,z+.11,4.18,.055,.045,mats.trim);
    }
  }
  for(const side of [-1,1]){
    solid('Mur latéral',side*13.5,1.40,-13,.28,2.8,103,mats.wall);
    box('Bande de sécurité',side*12.2,.015,-13,.12,.016,100,mats.yellow);
    // Repeating steel gantries give a recognizable indoor-training perspective.
    for(let z=16;z>=-58;z-=10){
      solid('Pilier de protection',side*12.5,2.6,z,.24,5.1,.26,mats.metal);
      box('Projecteur technique',side*11.95,3.65,z,.26,.14,.18,mats.cyan);
    }
  }
  const debrief=createRangeDebrief(T,root,{low:!!options.low});
  // Rear access walkway is unobstructed. Each lane has a clear 4.6 m bay.
  for(let lane=-2;lane<=2;lane++){
    const x=lane*4.6;
    box('Ligne de tir',x,.023,17,2.8,.02,.13,mats.yellow);
    box('Marquage de pas de tir',x,.022,19,3,.014,.07,mats.white);
    box('Couloir de cheminement arrière',x,.016,30.4,3.65,.012,.09,mats.cyan);
    box('Plaque acier antidérapante',x,.009,22.65,3.35,.014,1.4,mats.trim);
    for(let z=7;z>=-54;z-=9)
      box('Marquage de voie',x-2.2,.011,z,.035,.013,2.6,mats.yellow);
    sign('POSTE 0'+(lane+3),'TIR / SÉCURITÉ',x,lane===0?3.25:3.82,19.25,1.84,.43);
  }
  for(const [z,distance] of [[7,'15 M'],[-19,'40 M'],[-40,'60 M']]){
    box('Traverse horizontale',0,3.8,z,25,.11,.11,mats.metal);
    for(let lane=-2;lane<=2;lane++){
      const x=lane*4.6;
      box('Rail de cible',x,3.5,z,3.65,.075,.09,mats.trim);
      // Overhead electronic distance indicator belongs to the downrange rig.
      sign(distance,'ZONE DE CIBLES',x,3.27,z+.2,1.42,.35,'#75dfff');
    }
  }
  // Covered acoustic enclosure, visible on every lane. All ceiling components
  // remain above the unobstructed sight line; the safety rail is waist-height.
  for(const side of [-1,1])box('Auvent latéral / ciel ouvert',side*10.6,5.05,-13,5.8,.22,103,mats.canopy);
  box('Auvent de préparation arrière',0,5.05,32.5,15.4,.22,8,mats.canopy);
  for(let z=31;z>=-59;z-=8){
    box('Poutre du plafond',0,4.73,z,26.9,.23,.34,mats.metal);
    for(const y of [4.60,4.87])box('Semelle de poutre en I',0,y,z,26.9,.045,.49,mats.trim);
    box('Luminaires LED suspendus',0,4.57,z,23.4,.075,.12,mats.light);
    for(const side of [-1,1]){
      box('Panneaux antibruit',side*13.24,2.50,z,.08,2.55,6.2,mats.padding);
      box('Liseré de balisage',side*12.95,.55,z,.05,.04,5.7,mats.cyan);
    }
  }
  // Workbenches are moved BEHIND the user (z=26): the original ones sat
  // directly around the spawn and were ghost objects with no collisions.
  for(let lane=-2;lane<=2;lane++){
    const x=lane*4.6;
    solid('Tablette de préparation',x,.95,26,2.40,.16,.79,mats.metal);
    box('Tapis amortissant',x,1.045,26,2.20,.025,.65,mats.padding);
    for(const side of [-1,1]){
      solid('Support de tablette',x+side*1.08,.45,26,.10,.90,.12,mats.trim);
      box('Rangement de munitions',x+side*.82,.67,26.1,.38,.26,.32,mats.trim);
    }
    box('Console de sécurité et minuterie',x,1.20,26,.85,.28,.12,mats.black);
    box('Bandeau lumineux de console',x,1.21,26.065,.71,.045,.026,mats.cyan);
    box('Marqueur de poste lumineux',x,4.26,20.1,1.25,.11,.10,mats.yellow);
  }
  // Only four *unique* separators between the five lanes. These are
  // full-height, 3.5 m deep acoustic shields with matching physical colliders.
  for(let lane=-2;lane<=1;lane++){
    const x=(lane+.5)*4.6;
    solid('Séparateur entre deux postes',x,1.39,21.30,.15,2.78,3.25,mats.partition);
    box('Cadre de protection du séparateur',x,2.8,21.30,.21,.09,3.31,mats.metal);
    const upper=new T.Shape();upper.moveTo(-1.625,2.78);upper.lineTo(1.625,2.78);upper.lineTo(1.625,3.65);upper.lineTo(1.05,4.32);upper.lineTo(-1.625,4.32);upper.closePath();
    const upperGeo=new T.ExtrudeGeometry(upper,{depth:.15,bevelEnabled:true,bevelThickness:.018,bevelSize:.018,bevelSegments:1,steps:1});
    metricSurfaceUV(upperGeo,2);
    const shoulder=new T.Mesh(upperGeo,mats.partition);shoulder.name='Cloison blindée / épaule chanfreinée';shoulder.rotation.y=-Math.PI/2;shoulder.position.set(x+.075,0,21.3);root.add(shoulder);
    collision(x,21.3,.18,3.25,2.78,1.54);

    box('Bande LED séparateur',x,1.76,22.975,.035,.035,.07,mats.cyan);
  }
  // Behind the rear desks there is a marked access route, not an infinite room.
  for(const x of [-11.8,11.8])box('Marquage de circulation',x,.025,31,.06,.015,9,mats.yellow);
  sign('STAND DE TIR','ACCES REGLEMENTE  /  5 COULOIRS',0,3.38,35.73,5.5,.75,'#ff5fac');
  // Secondary bullet-trap panels behind each drill distance.
  for(const z of [-61]){
    solid('Blindage arrière des couloirs',0,2.55,z,25.6,4.45,.18,mats.wall);
    for(let lane=-2;lane<=2;lane++)
      box('Plaque acoustique',lane*4.6,2.55,z+.11,3.8,3.4,.07,mats.padding);
  }
  // Distinct training area behind the player does not block the VR controllers.
  solid('Fond stand',0,2.25,36,27,4.5,.3,mats.wall);
  // Rear armory is behind the preparation benches, leaving their access aisle clear.
  const cabinet=RANGE_ARMORY,displayModels=new T.Group(),displaySlots=new Map();root.add(displayModels);
  displayModels.name='Armes exposées / armoire du stand';
  collision(cabinet.x,cabinet.z,cabinet.width,cabinet.depth,0,cabinet.height);
  function cabinetBox(name,x,y,z,w,h,d,mat=mats.trim){
    const mesh=new T.Mesh(metricSurfaceUV(bevelBox(w,h,d,Math.min(.025,w/5,h/5,d/5),2),2),mat);mesh.name=name;mesh.position.set(x,y,z);root.add(mesh);return mesh;
  }
  // Wider, reinforced steel rack: ten real bays, no overlapping long barrels.
  const rackWidth=cabinet.width,edgeX=rackWidth/2-.075;
  cabinetBox('Socle élargi de l’armoire',0,.12,cabinet.z,rackWidth,.24,cabinet.depth,mats.metal);
  cabinetBox('Fond blindé / rack dix armes',0,cabinet.height/2,35.18,rackWidth-.18,cabinet.height-.26,.10,mats.padding);
  cabinetBox('Traverse supérieure du rack',0,cabinet.height-.09,cabinet.z,rackWidth,.18,cabinet.depth,mats.metal);
  for(const x of [-edgeX,edgeX]){
    cabinetBox('Montant acier du rack',x,cabinet.height/2,cabinet.z,.15,cabinet.height-.16,cabinet.depth,mats.metal);
    box('Balisage latéral du rack',x*.984,1.51,34.54,.026,2.25,.025,mats.light);
  }
  // All nine storage supports, nameplates and selection zones share one slot
  // layout. No independent index-based X offsets are allowed here.
  RANGE_ARMORY_SLOTS.forEach((slot,i)=>{
    const x=slot.x,index=slot.index;
    cabinetBox('Compartiment individuel élargi',x,.58,34.89,slot.width-.055,.09,.49,mats.trim);
    for(const y of [1.06,2.18])box('Crochet de maintien réglable',x,y,34.93,.20,.043,.18,mats.metal);
    if(i<RANGE_ARMORY_SLOTS.length-1){
      const next=RANGE_ARMORY_SLOTS[i+1];
      cabinetBox('Cloison verticale de rangement',(x+next.x)/2,1.53,35.02,.035,2.43,.28,mats.trim);
    }
    box('Repère LED d’emplacement',x,2.71,34.56,.28,.025,.035,index===8?mats.rose:mats.light);
    sign(WEAPONS[index].name,index===7?'GHJU':index===8?'36 CELLULES':index===9?'IEM · 3 SECONDES':index===10?'40 MM · 30 S':'ÉQUIPER',x,.345,cabinet.frontZ,slot.width-.055,.20,index===8?'#ffa0cf':'#e0c48b');
    const displaySlot=new T.Group();displaySlot.position.set(x,slot.y,34.78);
    displaySlot.userData.weaponIndex=index;displaySlot.userData.bayWidth=slot.width;
    displayModels.add(displaySlot);displaySlots.set(index,displaySlot);
  });
  sign('ARMURERIE  /  10 ARMES','VR : POINTER + GÂCHETTE  /  F : MENU',0,3.21,cabinet.frontZ,rackWidth-.28,.49,'#eadab5');
  const hoverHalfWidth=RANGE_ARMORY.slotWidth/2-.035,hoverHalfHeight=RANGE_ARMORY_SLOTS[0].height/2;
  const hoverGeometry=new T.BufferGeometry().setFromPoints([
    new T.Vector3(-hoverHalfWidth,-hoverHalfHeight,0),new T.Vector3(hoverHalfWidth,-hoverHalfHeight,0),
    new T.Vector3(hoverHalfWidth,hoverHalfHeight,0),new T.Vector3(-hoverHalfWidth,hoverHalfHeight,0)]);
  const armoryHover=new T.LineLoop(hoverGeometry,new T.LineBasicMaterial({color:0xe5c88e,transparent:true,opacity:.9}));
  armoryHover.name='Armoire / arme pointée';armoryHover.visible=false;armoryHover.userData.noWorldShadow=true;root.add(armoryHover);
  function setArmoryHover(index=null){const slot=RANGE_ARMORY_SLOTS.find(s=>s.index===index);armoryHover.visible=!!slot;if(slot)armoryHover.position.set(slot.x,slot.y,slot.z-.025);}
  const armoryLamp=new T.SpotLight(0xffedcf,21,9,1.32,.6,2);
  armoryLamp.name='Projecteur du grand rack';armoryLamp.position.set(0,3.65,31.6);
  armoryLamp.target.position.set(0,cabinet.y,cabinet.z);armoryLamp.castShadow=false;root.add(armoryLamp,armoryLamp.target);
  const rackFixture=createIndustrialLightBatch(T,root,[{position:[0,3.65,31.6],size:[.9,.25,.5],color:0xffedcf}],{kind:'sodium',low:!!options.low});
  pipe('Suspente du projecteur de rack',[0,3.77,31.6],[0,4.9,31.6],.025,mats.trim);
  let armoryVersion=null;
  function clearArmoryModels(){for(const slot of displaySlots.values()){slot.traverse(n=>{if(n.isInstancedMesh)n.dispose();});slot.clear();}}
  function setArmoryModels(sources,revision,characterId){
    const key=revision+':'+characterId;if(key===armoryVersion)return;
    clearArmoryModels();armoryVersion=key;
    for(const [index,slot] of displaySlots){
      if(index===7&&characterId!=='ghju')continue;
      const source=sources[index===7?0:index];if(!source)continue;
      for(let copy=0;copy<(index===7?2:1);copy++){
        const holder=new T.Group(),model=source.clone(true);model.visible=true;model.rotation.set(Math.PI/2,0,Math.PI/2);holder.add(model);holder.position.x=index===7?(copy?-.16:.16):0;slot.add(holder);
        model.traverse(n=>{if(n.name==='M12 reload shell')n.visible=false;});applyWorldShadows(holder);
        holder.updateWorldMatrix(true,true);const bounds=new T.Box3();
        model.traverseVisible(n=>{if(n.isMesh&&n.geometry){if(!n.geometry.boundingBox)n.geometry.computeBoundingBox();bounds.union(n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld));}});
        // Original weapons are cloned, not remeshed. Uniform fitting prevents
        // the ARES, THORN and VORTEX from spilling into adjacent compartments.
        if(!bounds.isEmpty()){
          const bay=RANGE_ARMORY_SLOTS.find(s=>s.index===index);
          const size=bounds.getSize(new T.Vector3());
          const maxWidth=(index===7?bay.width*.47:bay.width*.86);
          const factor=Math.min(1,maxWidth/Math.max(.001,size.x),
            bay.height*.83/Math.max(.001,size.y),.48/Math.max(.001,size.z));
          if(factor<1){
            model.scale.multiplyScalar(factor);
            holder.updateWorldMatrix(true,true);
            bounds.setFromObject(model);
          }
          const center=bounds.getCenter(new T.Vector3());
          model.position.sub(holder.worldToLocal(center));
        }
      }
    }
  }
  const siege=createRangeSiegeArt(T,root,{low:!!options.low,metalMap,obstacles,surfaces,neons});
  neons.build();
  // Group only known fixed architecture, by material and local sector. Keep
  // signs, controls, targets, armory models and collision lists independent.
  const staticNames=new Set(['Collier de ventilation','Suspente de ventilation',
    'Raidisseur pare-balles','Caisson absorbeur balistique','Pilier de protection',
    'Support de tablette']);
  const architectureBatch=batchStaticGeometry(T,root,{
    sector:28,name:'Stand / architecture groupée par travée',
    include:o=>staticNames.has(o.name),onMerge:o=>{if(o.geometry!==cylinderGeo)o.geometry.dispose();}
  });
  for(const name of ['floor','floorWalk','floorBay','metal','trim','partition']){mats[name].envMap=siege.environment;mats[name].envMapIntensity=name.startsWith('floor')?.16:.38;}
  const shadows=createRangeShadows(T,{root,lights:shadowLights,obstacles,low:!!options.low});
  // Floor stays a walkable surface, never an X/Z blocking collider.
  const targetGroups=new Map();
  const circle=new T.CircleGeometry(1,20);
  const shape=new T.Shape();TARGET_OUTLINE.forEach(([x,y],i)=>i?shape.lineTo(x,y+.94):shape.moveTo(x,y+.94));shape.closePath();
  const silhouette=new T.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2,steps:1});
  silhouette.translate(0,0,-.04);
  const outlineGeo=new T.BufferGeometry().setFromPoints(TARGET_OUTLINE.map(([x,y])=>new T.Vector3(x,y+.94,.024)));
  const outlineMat=new T.LineBasicMaterial({color:0xff77b9});
  const scoreRing=new T.RingGeometry(.24,.255,36);scoreRing.translate(0,.94,.012);
  const sensorRing=new T.RingGeometry(.11,.12,24);sensorRing.translate(0,1.80,.012);
  const scarGeo=new T.RingGeometry(.012,.035,10),dentGeo=new T.CircleGeometry(.013,10);
  const trackGeo=new T.BoxGeometry(1,1,1);
  const hardwareGeos=[outlineGeo,cylinderGeo,silhouette,scoreRing,sensorRing,scarGeo,dentGeo,trackGeo];
  function releaseTarget(item){
    item.carrier.removeFromParent();
    item.track?.removeFromParent();
    item.carrier.traverse(n=>{if(n.isMesh&&!hardwareGeos.includes(n.geometry)&&n.geometry!==circle)n.geometry.dispose();});
  }
  function makeTarget(id){
    const carrier=new T.Group();carrier.name='Cible escamotable '+id;root.add(carrier);
    const target=new T.Group();carrier.add(target);
    const steel=new T.Mesh(silhouette,mats.target);steel.name='Silhouette balistique en acier biseauté';steel.castShadow=true;steel.receiveShadow=true;target.add(steel);
    const contour=new T.LineLoop(outlineGeo,outlineMat);contour.name='Contour lumineux de la cible réelle';target.add(contour);
    target.add(new T.Mesh(scoreRing,mats.rose),new T.Mesh(sensorRing,mats.cyan));
    for(const x of [-.38,.38]){
      const bolt=new T.Mesh(new T.CylinderGeometry(.025,.025,.05,6),mats.metal);bolt.rotation.x=Math.PI/2;bolt.position.set(x,.32,.015);target.add(bolt);
    }
    const hinge=new T.Mesh(new T.CylinderGeometry(.065,.065,.8,12),mats.trim);hinge.rotation.z=Math.PI/2;hinge.position.y=-.94;carrier.add(hinge);
    // Sturdy pop-up mechanism. Pole is positioned each frame, not attached to
    // the scalable target head, so it always meets the deck.
    const pole=box('Trépied-cible',0,1,0,.09,2,.095,mats.metal);
    root.remove(pole);carrier.add(pole);
    const foot=new T.Mesh(new T.BoxGeometry(.45,.06,.5),mats.trim);carrier.add(foot);
    const item={carrier,target,pole,foot,hinge,marked:false,track:null};
    targetGroups.set(id,item);return item;
  }
  const fpsChapter=createFPSChapter(T,root,{chapter:'range',obstacles,areas:[{id:'armurerie',label:'ARMURERIE / CONFIGURATION',x1:-16,x2:16,z1:24,z2:40},{id:'pas-de-tir',label:'STAND / LIGNES DE TIR',x1:-16,x2:16,z1:-48,z2:24}],low:!!options.low,details:false});
  function update(sim){
    debrief.update(sim);
    fpsChapter.update(sim?.time||0,1/60,{x:sim?.player?.x||0,y:1.65,z:sim?.player?.z||0});
    siege.update(sim?.time||0,sim);
    for(const control of controlGroups)control.setState(!!sim?.trainingActive);
    if(!sim?.targets){for(const item of targetGroups.values())releaseTarget(item);targetGroups.clear();return;}
    const existing=new Set();
    for(const t of sim.targets){
      existing.add(t.id);
      const item=targetGroups.get(t.id)||makeTarget(t.id);
      const pos=targetPosition(t,sim.time);
      if(t.range>0&&!item.track){
        item.track=new T.Mesh(trackGeo,mats.metal);item.track.name='Rail motorisé de cible';item.track.receiveShadow=true;root.add(item.track);
        item.track.position.set(t.x,.035,t.z);item.track.scale.set(t.kind==='lateral'?t.range*2+.6:.12,.045,t.kind==='depth'?t.range*2+.6:.12);
      }
      item.carrier.position.set(pos.x,pos.y,pos.z);
      const sinceHit=t.hit?Math.max(0,sim.time-(t.hitAt??sim.time)):0;
      const hitMotion=t.hit?Math.min(1,sinceHit/(.62-(t.impulse||.35)*.22)):0;
      const eased=hitMotion*hitMotion*(3-2*hitMotion);
      const rise=Math.min(1,Math.max(0,(sim.time-t.born)/.45)),deployed=rise*rise*(3-2*rise);
      item.target.scale.setScalar(t.radius);
      item.target.rotation.y=t.hit?(t.hitOffset?.x||0)*.18*Math.sin(sinceHit*13)*Math.exp(-sinceHit*7):0;
      // The plate only folds down when a confirmed impact was registered.
      item.target.rotation.x=hitMotion>0?-1.42*eased+Math.sin(sinceHit*24)*Math.exp(-sinceHit*9)*(t.impulse||.35)*.09:deployed>=1?0:-1.42*(1-deployed);
      item.target.position.y=-.94*t.radius;
      if(t.hit&&!item.marked){
        item.marked=true;
        for(const hit of (t.impacts||[{x:0,y:0}]).slice(0,8)){
          const ring=new T.Mesh(scarGeo,mats.rust),dent=new T.Mesh(dentGeo,mats.scar);
          ring.position.set(hit.x,hit.y+.94,.018);dent.position.set(hit.x,hit.y+.94,.019);targetGroups.get(t.id).target.add(ring,dent);
        }
      }
      const hingeHeight=Math.max(.08,pos.y-.94*t.radius);
      item.hinge.position.y=-.94*t.radius;item.hinge.scale.setScalar(t.radius);
      item.pole.position.set(0,-pos.y+hingeHeight/2,-.04);
      item.pole.scale.y=hingeHeight/2;
      item.foot.position.set(0,-pos.y+.035,-.04);
    }
    for(const [id,item] of targetGroups)if(!existing.has(id)){releaseTarget(item);targetGroups.delete(id);}
  }
  function dispose(){
    debrief.dispose();fpsChapter.dispose();
    rackFixture?.dispose();controlGroups.forEach(control=>control.dispose());neons.dispose();surfaces.dispose();siege.dispose();outlineMat.dispose();hoverGeometry.dispose();armoryHover.material.dispose();
    clearArmoryModels();displayModels.removeFromParent();shadows.dispose();pbr.dispose();for(const item of targetGroups.values())releaseTarget(item);
    targetGroups.clear();for(const sign of signs){sign.panel.removeFromParent();if(sign.glass)sign.panel.userData.dispose?.();else{sign.panel.geometry.dispose();sign.material.dispose();sign.texture.dispose();}}
    signs.length=0;root.removeFromParent();
    root.traverse(node=>{if(node.isMesh&&!hardwareGeos.includes(node.geometry)&&node.geometry!==circle)node.geometry.dispose();});
    circle.dispose();hardwareGeos.forEach(g=>g.dispose());Object.values(mats).forEach(m=>m.dispose());textures.forEach(t=>t?.dispose());
  }
  return {root,obstacles,update,dispose,shadows,setArmoryModels,setArmoryHover,enableMaterials:()=>Promise.all([pbr.enable(),surfaces.enable()]),get ready(){return Promise.all([pbr.ready,surfaces.ready]);},stats:()=>({debrief:debrief.snapshot(),fps:fpsChapter.stats(),...pbr.stats(),surfaces:surfaces.stats(),architectureBatch,neons:neons.stats(),ambiance:siege.stats(),shadows:shadows.stats(),armoryModels:displayModels.children.filter(s=>s.children.length).length}),get targetCount(){return targetGroups.size;}};
}
