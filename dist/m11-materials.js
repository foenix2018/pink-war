import {createGeologicalSurface} from './pw-geologic-surface.js?v=2';
import {FLOOR_SURFACES} from './m11-floor-spec.js';
import {createVesperSurfaces} from './vesper-surfaces.js';
import {createPhotoResponse,createWorldRadiance} from './world-material-response.js';

export function createM11Materials(T,scene,{low=false}={}){
 const loader=new T.TextureLoader(),photo=createPhotoResponse(T,{low,loader}),maps=new Map();
 const materials={},finish=createVesperSurfaces(T,{low}),geology=createGeologicalSurface(T,11,{compact:low});
 function scanned(name,color,roughness,metalness,source,tile){
  if(!maps.has(source)){
   const tex=loader.load(source);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
   tex.anisotropy=low?2:6;maps.set(source,tex);
  }
  const material=new T.MeshStandardMaterial({name:'M11 · '+name,color,roughness,metalness,map:maps.get(source)});
  material.userData.tile=tile;
  materials[name]=photo.bind(material,source);
 }
 function solid(name,color,roughness=.74,metalness=.1,options={}){
  materials[name]=new T.MeshStandardMaterial({name:'M11 · '+name,color,roughness,metalness,...options});
 }
 const cc=name=>'./assets/cc0/'+name+'_diff_512.jpg';
 const scan=name=>'./assets/ligne9/l9-'+name+'_diff_512.jpg';
 scanned('concrete',0xb4ad9e,.97,.015,scan('concrete_wall_006'),3.2);
 scanned('brick',0x9b7760,.96,.02,'./assets/cc0/m01-brick-diff_512.jpg',2.5);
 solid('rock',0x85848f,.94,.02);materials.rock.userData.tile=5.4;geology.bind(materials.rock);
 solid('wetRock',0x5e6773,.79,.02);materials.wetRock.userData.tile=3.2;geology.bind(materials.wetRock,{wet:true});
 scanned('steel',0x8e9798,.67,.54,scan('metal_plate'),1.9);
 scanned('paint',0x7f8983,.77,.39,cc('rusty_painted_metal'),2.0);
 scanned('civicRoofGrey',0x8195a3,.88,.13,cc('corrugated_iron'),2.1);
 scanned('civicRoofOxide',0xa18068,.91,.15,cc('corrugated_iron'),2.1);
 scanned('gate',0x94948e,.78,.50,scan('rusted_shutter'),2.0);
 solid('dark',0x252c2f,.68,.43);
 solid('edge',0x616d6a,.55,.68);
 solid('gold',0x9b7953,.64,.46);
 solid('rubber',0x222524,.89,.04);
 scanned('rust',0x96725d,.9,.25,scan('green_metal_rust'),1.8);
 solid('white',0xc2bfb0,.60,.33);
 solid('cloth',0xbeb5a1,.99,0,{side:T.DoubleSide,forceSinglePass:true});
 solid('clothShadow',0x9d9787,.98,0,{side:T.DoubleSide,forceSinglePass:true});
 for(const name of ['cloth','clothShadow']){finish.apply(materials[name],'fabric');materials[name].userData.tile=.28;}
 solid('paintRed',0x8f4134,.79,.19);
 solid('glass',0x506d76,.22,.025);
 solid('warmglass',0x666151,.45,.025,{emissive:0xda9553,emissiveIntensity:.16});
 solid('coldglass',0x36515c,.26,.025,{emissive:0x3f6576,emissiveIntensity:.14});
 // The civil glazing is a separate pane. A dark inner reveal or a warm
 // inhabited bay behind it gives true depth without pretending to be a room.
 solid('civicglass',0xb7d2de,.15,.10,{transparent:true,opacity:.165,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,envMap:scene.environment,envMapIntensity:.95});
 scanned('civicPlaster',0x8e9296,.94,.01,scan('concrete_wall_006'),2.55);
 materials.civicPlaster.emissive.setHex(0x656571);materials.civicPlaster.emissiveIntensity=.08;
 solid('civicLamp',0xd1c1a7,.48,.02,{emissive:0xf2dbae,emissiveIntensity:.42});
 solid('civicMonitor',0x64828d,.42,.12,{emissive:0x739daf,emissiveIntensity:.30});
 solid('civicReveal',0x28272a,.82,.015);
 solid('woodShutter',0x5b483c,.91,.02);
 solid('civicWarm',0x9d8162,.75,.03,{emissive:0xe9a565,emissiveIntensity:.44});

 solid('leaf',0x535f39,.96,0);
 solid('redleaf',0x79553d,.94,0);
 solid('olive',0x454d35,.92,0);
 for(const name of ['leaf','redleaf'])materials[name].side=T.DoubleSide;
 solid('line',0xbcc1c5,.92,.02);
 solid('nosing',0xa48e6b,.96,.01);
 solid('curbJoint',0x535f69,.95,.005);
 for(const [name,color] of [['red',0xe66e53],['warm',0xffd6a0],['blue',0x72bfc9],['green',0x78d6a1],['pink',0xf652a1]])
  materials[name]=new T.MeshBasicMaterial({name:'M11 · '+name,color,toneMapped:false});
 // Base colour, relief and roughness share one metric UV mapping on each surface.
 const floorCache=new Map();
 let floorLoaded=0,floorFailed=0;
 function floorMap(path,srgb){
  if(!floorCache.has(path)){
   floorCache.set(path,new Promise(resolve=>loader.load(new URL('./assets/'+path,import.meta.url).href,tex=>{
    tex.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.anisotropy=low?2:6;floorLoaded++;resolve(tex);
   },undefined,()=>{floorFailed++;resolve(null);})));
  }
  return floorCache.get(path);
 }
 const floorTasks=[];
 let floorMaterialsDisposed=false;
 for(const [name,spec] of Object.entries(FLOOR_SURFACES)){
  const material=new T.MeshStandardMaterial({name:'M11 · sol · '+name,color:spec.tint,roughness:spec.roughness,metalness:spec.metalness??0});
  materials[name]=material;material.userData.tile=spec.tile;
  material.normalScale.set(spec.normal,spec.normal);
  const mapSlots=['map','normalMap','roughnessMap'];
  spec.files.forEach((path,i)=>{
   if(low&&i===1)return;
   floorTasks.push(floorMap(path,i===0).then(tex=>{if(tex&&!floorMaterialsDisposed){material[mapSlots[i]]=tex;material.needsUpdate=true;}}));
  });
 }
 const light=createWorldRadiance(T,{cool:0x9ca4d2,warm:0xf4a1ba,low});
 scene.environment=light;scene.environmentIntensity=.64;materials.civicglass.envMap=light;
 return {materials,bindRock:geology.bind,ready:Promise.all([photo.ready,...floorTasks]),stats:()=>({...photo.stats(),floorTextures:floorLoaded,floorTextureFailures:floorFailed}),dispose(){floorMaterialsDisposed=true;for(const promise of floorCache.values())void promise.then(tex=>tex?.dispose());photo.dispose();finish.dispose();geology.dispose();for(const map of maps.values())map.dispose();
  if(scene.environment===light)scene.environment=null;light.dispose();for(const m of Object.values(materials))m.dispose();}};
}
